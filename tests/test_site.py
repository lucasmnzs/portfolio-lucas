"""Verificações do site estático. Só biblioteca padrão.

Rodar da raiz do projeto:
    python -m unittest discover tests
"""
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SITE = RAIZ / "public"          # a pasta que vai para o ar (netlify.toml: publish)
INDEX = SITE / "index.html"
EN = SITE / "en.html"           # a mesma página, em inglês
PAGINAS = (INDEX, EN)
CV_PT = "assets/docs/curriculo-lucas-menezes.pdf"
CV_EN = "assets/docs/resume-lucas-menezes.pdf"


class _Coletor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []          # (tag, atributo, valor)
        self.ids = []
        self.aria_controls = []
        self.galerias_usadas = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for nome in ("src", "href"):
            if a.get(nome):
                self.refs.append((tag, nome, a[nome]))
        if a.get("id"):
            self.ids.append(a["id"])
        if a.get("aria-controls"):
            self.aria_controls.append(a["aria-controls"])
        if a.get("data-galeria"):
            self.galerias_usadas.append(a["data-galeria"])


def _local(url):
    return not re.match(r"^(https?:|mailto:|tel:|#|data:)", url)


def _coletar(pagina=INDEX):
    c = _Coletor()
    c.feed(pagina.read_text(encoding="utf-8"))
    return c


class TestReferencias(unittest.TestCase):
    def test_arquivos_referenciados_no_html_existem(self):
        for pagina in PAGINAS:
            with self.subTest(pagina=pagina.name):
                # "./" é a página em português (index.html)
                faltando = [v for _, _, v in _coletar(pagina).refs
                            if _local(v) and v != "./" and not (SITE / v.split("#")[0]).is_file()]
                self.assertEqual(faltando, [], f"arquivos citados no {pagina.name} que não existem")

    def test_ancoras_internas_apontam_para_ids_existentes(self):
        for pagina in PAGINAS:
            with self.subTest(pagina=pagina.name):
                c = _coletar(pagina)
                ancoras = {v[1:] for _, _, v in c.refs if v.startswith("#") and len(v) > 1}
                self.assertEqual(sorted(ancoras - set(c.ids)), [])

    def test_ids_unicos(self):
        for pagina in PAGINAS:
            with self.subTest(pagina=pagina.name):
                ids = _coletar(pagina).ids
                repetidos = sorted({i for i in ids if ids.count(i) > 1})
                self.assertEqual(repetidos, [])

    def test_aria_controls_apontam_para_ids(self):
        for pagina in PAGINAS:
            with self.subTest(pagina=pagina.name):
                c = _coletar(pagina)
                self.assertEqual(sorted(set(c.aria_controls) - set(c.ids)), [])


class TestIdiomas(unittest.TestCase):
    """As duas páginas precisam andar juntas: mesma estrutura, idioma certo, seletor apontando uma para a outra."""

    def test_paginas_tem_a_mesma_estrutura(self):
        # Mesmos ids e mesmos links: quem atualizar uma página e esquecer a outra é avisado
        pt, en = _coletar(INDEX), _coletar(EN)
        self.assertEqual(pt.ids, en.ids)
        # O currículo é o único link que muda de propósito: cada página baixa o PDF no seu idioma
        def comparaveis(c):
            return [CV_PT if v == CV_EN else v for _, _, v in c.refs if not v.startswith("https://wa.me/")]
        self.assertEqual(comparaveis(pt), comparaveis(en))
        self.assertEqual(pt.galerias_usadas, en.galerias_usadas)

    def test_cada_pagina_baixa_o_curriculo_no_seu_idioma(self):
        for pagina, certo, errado in ((INDEX, CV_PT, CV_EN), (EN, CV_EN, CV_PT)):
            with self.subTest(pagina=pagina.name):
                refs = [v for _, _, v in _coletar(pagina).refs]
                self.assertIn(certo, refs)
                self.assertNotIn(errado, refs)

    def test_idioma_declarado_e_seletor(self):
        for pagina, lang, atual in ((INDEX, "pt-BR", "./"), (EN, "en", "en.html")):
            with self.subTest(pagina=pagina.name):
                html = pagina.read_text(encoding="utf-8")
                self.assertIn(f'<html lang="{lang}">', html)
                self.assertRegex(html, rf'<a href="{re.escape(atual)}"[^>]*aria-current="page"')

    def test_formulario_igual_nas_duas(self):
        # O Netlify Forms junta os envios pelo nome do formulário e dos campos
        campos = lambda p: re.findall(r'name="([^"]+)"', p.read_text(encoding="utf-8"))
        self.assertEqual(campos(INDEX), campos(EN))

    def test_imagem_de_compartilhamento(self):
        # WhatsApp e LinkedIn só mostram a prévia com endereço completo e arquivo existente
        for pagina, arquivo in ((INDEX, "og-image.jpg"), (EN, "og-image-en.jpg")):
            with self.subTest(pagina=pagina.name):
                html = pagina.read_text(encoding="utf-8")
                for tag in ('property="og:image"', 'name="twitter:image"'):
                    url = re.search(rf'<meta {tag} content="([^"]+)"', html).group(1)
                    self.assertRegex(url, rf"^https://[^/]+/assets/img/og/{re.escape(arquivo)}$")
                self.assertTrue((SITE / "assets/img/og" / arquivo).is_file())

    def test_urls_do_css_existem(self):
        faltando = []
        for css in (SITE / "assets" / "css").glob("*.css"):
            for url in re.findall(r'url\("?([^")]+)"?\)', css.read_text(encoding="utf-8")):
                if _local(url) and not (css.parent / url).resolve().is_file():
                    faltando.append(f"{css.name}: {url}")
        self.assertEqual(faltando, [])


class TestScriptsEBibliotecas(unittest.TestCase):
    JS = SITE / "assets" / "js"

    def test_imports_dos_modulos_existem(self):
        # import "./x.js" e import("./x.js"): um nome errado derruba o 3D sem aviso
        faltando = []
        for js in self.JS.rglob("*.js"):
            texto = js.read_text(encoding="utf-8")
            for alvo in re.findall(r"""(?:from\s*|import\s*\(\s*)["'](\.{1,2}/[^"']+)["']""", texto):
                if not (js.parent / alvo).resolve().is_file():
                    faltando.append(f"{js.relative_to(SITE)}: {alvo}")
        self.assertEqual(faltando, [])

    def test_bibliotecas_de_fora_vem_com_licenca(self):
        vendor = self.JS / "vendor"
        for lib, arquivos in {"three": ("three.module.js", "three.core.js"), "lenis": ("lenis.min.js",)}.items():
            with self.subTest(lib=lib):
                for a in arquivos:
                    self.assertTrue((vendor / a).is_file(), a)
                self.assertTrue((vendor / f"{lib}.LICENSE.txt").is_file())

    def test_camadas_do_simbolo_3d_existem(self):
        # heroi3d.js lê as duas camadas para posicionar e colorir os pontos
        texto = (self.JS / "heroi3d.js").read_text(encoding="utf-8")
        for caminho in re.findall(r'"(assets/img/hero/[^"]+)"', texto):
            self.assertTrue((SITE / caminho).is_file(), caminho)


class TestGalerias(unittest.TestCase):
    def setUp(self):
        self.js = (SITE / "assets" / "js" / "galerias.js").read_text(encoding="utf-8")

    def test_imagens_das_galerias_existem(self):
        faltando, conferidas = [], 0
        # cada bloco de galeria: pasta: "..." seguido dos seus src
        for bloco in re.split(r"\n  \w+: \{", self.js)[1:]:
            pasta = re.search(r'pasta:\s*"([^"]*)"', bloco).group(1)
            for src in re.findall(r'src:"([^"]+)"', bloco):
                conferidas += 1
                if not (SITE / pasta / src).is_file():
                    faltando.append(pasta + src)
        self.assertGreater(conferidas, 0, "nenhuma imagem encontrada em galerias.js")
        self.assertEqual(faltando, [])

    def test_botoes_usam_galerias_definidas(self):
        definidas = set(re.findall(r"\n  (\w+): \{", self.js))
        usadas = set(_coletar().galerias_usadas)
        self.assertEqual(sorted(usadas - definidas), [])


class TestCabecalhosDeSeguranca(unittest.TestCase):
    """Os cabeçalhos do netlify.toml precisam cobrir todo o site, inclusive "/"."""

    def setUp(self):
        import tomllib
        with open(RAIZ / "netlify.toml", "rb") as f:
            regras = tomllib.load(f).get("headers", [])
        self.todos = next((r["values"] for r in regras if r["for"] == "/*"), {})

    def test_protecoes_valem_para_o_site_inteiro(self):
        for nome in ("Content-Security-Policy", "X-Frame-Options", "Permissions-Policy",
                     "X-Content-Type-Options", "Referrer-Policy"):
            self.assertIn(nome, self.todos, f'{nome} fora da regra "/*"')

    def test_csp_bloqueia_moldura_e_conteudo_de_fora(self):
        csp = self.todos.get("Content-Security-Policy", "")
        for diretiva in ("default-src 'self'", "frame-ancestors 'none'",
                         "object-src 'none'", "form-action 'self'"):
            self.assertIn(diretiva, csp)
        self.assertNotIn("unsafe-inline", csp)
        self.assertNotIn("unsafe-eval", csp)

    def test_html_sem_nada_que_a_csp_bloquearia(self):
        # A CSP não permite estilo/script embutido nem recurso de outro domínio.
        for pagina in PAGINAS:
            with self.subTest(pagina=pagina.name):
                html = pagina.read_text(encoding="utf-8")
                self.assertNotIn("style=", html)
                self.assertIsNone(re.search(r"\son[a-z]+=", html), "handler inline (onclick=...)")
                externos = [v for t, a, v in _coletar(pagina).refs
                            if t in ("script", "link", "img") and re.match(r"https?:", v)]
                self.assertEqual(externos, [])


class TestPublicacao(unittest.TestCase):
    """Só o site vai para o ar: nada de README, testes, .claude, .git ou .venv."""

    def test_netlify_publica_so_a_pasta_public(self):
        import tomllib
        with open(RAIZ / "netlify.toml", "rb") as f:
            self.assertEqual(tomllib.load(f)["build"]["publish"], "public")

    def test_pasta_public_so_tem_arquivos_do_site(self):
        permitidos = {".html", ".css", ".js", ".woff2", ".png", ".jpg", ".webp", ".svg", ".pdf", ".ico", ".txt", ".webmanifest"}
        intrusos = [str(p.relative_to(SITE)) for p in SITE.rglob("*")
                    if p.is_file() and (p.suffix.lower() not in permitidos
                                        or any(parte.startswith(".") for parte in p.relative_to(SITE).parts))]
        self.assertEqual(intrusos, [], "arquivo que não é do site dentro de public/")

    def test_html_css_e_js_sao_revalidados_a_cada_visita(self):
        # Os três mudam juntos a cada deploy. Se CSS ou JS ficassem em cache, a página
        # nova apareceria com o estilo velho (já aconteceu: botão do menu cru no computador).
        import tomllib
        with open(RAIZ / "netlify.toml", "rb") as f:
            regras = {r["for"]: r.get("values", {}).get("Cache-Control", "")
                      for r in tomllib.load(f).get("headers", [])}
        for caminho in ("/", "/en", "/*.html", "/assets/css/*", "/assets/js/*"):
            with self.subTest(caminho=caminho):
                self.assertIn(caminho, regras)
                self.assertIn("max-age=0", regras[caminho])
                self.assertIn("must-revalidate", regras[caminho])


class TestHigiene(unittest.TestCase):
    def test_nenhum_print_sem_tarja_no_projeto(self):
        proibidos = [p for p in RAIZ.rglob("*")
                     if ".venv" not in p.parts and ".git" not in p.parts
                     and re.search(r"-(original|sem-tarja)\.", p.name)]
        self.assertEqual(proibidos, [], "capturas sem tarja não podem ficar na pasta do site")

    def test_html_sem_estilo_ou_script_embutido(self):
        for pagina in PAGINAS:
            with self.subTest(pagina=pagina.name):
                html = pagina.read_text(encoding="utf-8")
                self.assertNotIn("<style", html)
                self.assertIsNone(re.search(r"<script>(?!\s*</script>)", html))


if __name__ == "__main__":
    unittest.main()

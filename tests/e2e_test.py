"""
Teste ponta a ponta do formulário (docs/), com o Apps Script simulado.

    pip install playwright && playwright install chromium
    python tests/e2e_test.py

Cobre: carregar cartões, arrastar para grupos, nomear, enviar,
escape de HTML vindo da planilha e fechar o modal com Esc.
"""
import functools, http.server, json, pathlib, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent / "docs"
CARDS = [["Cartão A", "<img src=x onerror=window.pwned=1>"], ["Cartão B", ""], [123, ""]]


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    handler = functools.partial(Quiet, directory=str(ROOT))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv.server_address[1]


def main():
    port, posted, errors = serve(), [], []

    def fake_script(route, req):
        body = {"status": "success"}
        if req.method == "GET":
            body["result"] = CARDS
        else:
            posted.append(req.post_data)
        route.fulfill(status=200, content_type="application/json",
                      headers={"Access-Control-Allow-Origin": "*"}, body=json.dumps(body))

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("https://script.google.com/**", fake_script)
        page.goto(f"http://127.0.0.1:{port}/index.html?gs=TESTE")

        page.fill(".intro__form input", "Maria")
        page.click(".intro__form button")
        page.wait_for_selector(".app-sidebar .app-card")
        assert page.locator(".app-sidebar .app-card").count() == len(CARDS)

        for _ in CARDS:
            page.drag_and_drop(".app-sidebar .vddl-draggable >> nth=0",
                               ".drop-group .card-group__area >> nth=0", force=True)
            page.wait_for_timeout(150)
        titles = page.locator(".card-group__title")
        for i in range(titles.count()):
            titles.nth(i).fill(f"Grupo {i + 1}")

        page.locator(".app-card__info").first.click()
        assert page.locator(".app-modal").count() == 1
        assert not page.evaluate("window.pwned"), "HTML da planilha foi executado"
        page.keyboard.press("Escape")
        assert page.locator(".app-modal").count() == 0, "Esc não fechou o modal"

        page.click(".app-header__actions .btn-primary")
        page.wait_for_selector(".intro__icon", timeout=5000)
        assert posted and "type=write" in posted[0]
        browser.close()

    assert not errors, errors
    print("ok")


if __name__ == "__main__":
    sys.exit(main())

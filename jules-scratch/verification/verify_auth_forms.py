from playwright.sync_api import sync_playwright, expect

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    # Capturer les logs de la console
    page.on("console", lambda msg: print(f"CONSOLE: {msg.text}"))

    try:
        # Naviguer vers l'application frontend
        page.goto("http://localhost:5173", wait_until="load")

        # Attendre que l'en-tête soit visible pour s'assurer que la page est chargée
        expect(page.get_by_role("heading", name="Hello World!")).to_be_visible(timeout=10000)

        # Prendre une capture d'écran de la page
        page.screenshot(path="jules-scratch/verification/verification.png")
        print("Screenshot taken successfully.")

    except Exception as e:
        print(f"An error occurred: {e}")
    finally:
        browser.close()

with sync_playwright() as playwright:
    run(playwright)
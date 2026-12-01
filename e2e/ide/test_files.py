"""Create, save, rename and delete one temporary file; existing files are never touched."""

import time

AREA = "textarea[aria-label='File content']"


def test_file_round_trip(page, login):
    folder = f"zz-e2e-{int(time.time())}"
    answers = []
    page.on("dialog", lambda d: d.accept(answers.pop(0)) if d.type == "prompt" else d.accept())
    nav = page.locator("nav[aria-label='Skill files']")
    title = page.locator("section span")

    def action(name):
        nav.get_by_role("button", name=name, exact=True).click()

    login()
    nav.locator("button[title]").first.wait_for()

    answers.append(f"{folder}/SKILL.md")
    action("New")
    title.filter(has_text=f"{folder}/SKILL.md").wait_for()
    page.fill(AREA, "hello 中文\n")
    with page.expect_response(lambda r: "/blob/" in r.url and r.request.method == "PUT") as put:
        page.keyboard.press("Control+s")
    assert put.value.ok
    page.wait_for_function("() => !document.querySelector('section span').textContent.includes('●')")

    answers.append(f"{folder}/renamed.md")
    action("Rename")
    title.filter(has_text="renamed.md").wait_for()

    page.reload()
    page.click(f"button[title='{folder}']")
    page.click(f"button[title='{folder}/renamed.md']")
    page.wait_for_selector(AREA)
    assert page.input_value(AREA) == "hello 中文\n"
    page.screenshot(path="/work/.browser/ide.png")

    answers.append("../escape")
    action("New")
    assert "relative path" in page.locator("[role=alert]").inner_text()

    action("Delete")
    page.wait_for_selector(f"button[title='{folder}']", state="detached")
    page.reload()
    nav.locator("button[title]").first.wait_for()
    assert page.locator(f"button[title='{folder}']").count() == 0

from conftest import BASE_URL

KEY = "skill-researcher:session:stage"


def stored(page):
    return page.evaluate(f"!!localStorage.getItem('{KEY}')")


def test_signed_out_visitors_go_to_login(page):
    page.goto(f"{BASE_URL}/")
    page.wait_for_url("**/login")


def test_wrong_password_stays_signed_out(page, login):
    with page.expect_response("**/api/v1/login/password") as answer:
        login("definitely-wrong-password")
    assert answer.value.status == 401
    assert page.locator("[role=alert]").inner_text() == "Wrong user name or password."
    assert not stored(page)


def test_sign_in_survives_reload_and_sign_out_clears(page, login):
    with page.expect_response("**/api/v1/login/password") as answer:
        login()
    assert answer.value.status == 200
    page.get_by_role("button", name="Sign out").wait_for()
    page.reload()
    page.get_by_role("button", name="Sign out").click()
    page.wait_for_url("**/login")
    assert not stored(page)

"""E2E against the running dev server. Credentials come from the environment only."""

import os

import pytest
from playwright.sync_api import sync_playwright

BASE_URL = os.environ.get("BASE_URL", "http://localhost:14301/skill-researcher")


def required(name):
    value = os.environ.get(name)
    if not value:
        pytest.skip(f"{name} is not set")
    return value


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        yield browser
        browser.close()


@pytest.fixture
def page(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 860})
    page = context.new_page()
    page.set_default_timeout(30_000)
    yield page
    context.close()


@pytest.fixture
def account():
    return required("E2E_USER"), required("E2E_PASSWORD")


@pytest.fixture
def login(page, account):
    def run(password=None):
        page.goto(f"{BASE_URL}/login")
        page.fill("#user-name", account[0])
        page.fill("#password", password or account[1])
        page.click("button[type=submit]")

    return run

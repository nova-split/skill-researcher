"""The job API is stubbed, so no real job is queued; the rows it creates are removed."""

import base64
import hashlib
import io
import json
import tarfile
import time

from conftest import BASE_URL

# Runs a request inside the page, with the signed-in user's token.
CALL = """async ([url, method]) => {
    const key = 'skill-researcher:session:stage';
    const headers = { Authorization: `Bearer ${JSON.parse(localStorage.getItem(key)).accessToken}` };
    const response = await fetch(url, { method, headers });
    const bytes = new Uint8Array(await response.arrayBuffer());
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return { status: response.status, body: btoa(binary) };
}"""


def get(page, url):
    answer = page.evaluate(CALL, [url, "GET"])
    assert answer["status"] == 200, (url, answer["status"])
    return base64.b64decode(answer["body"])


def test_run_uploads_the_skills_as_one_tar_and_queues_ids_only(page, login):
    sent, created, blobs = [], [], []
    name = f"zz-e2e-{int(time.time())}/{'long-' * 24}中文.md"

    def queue(route):
        request = route.request
        if request.method == "PUT":
            sent.append((request.headers, request.post_data_json))
            route.fulfill(json={"job_id": 999999, "status": "PENDING", "sanitized": 0})
        else:
            route.fulfill(json={"job": {"status": "PENDING"}})

    def remember(response):
        if response.request.method == "POST" and response.url.endswith("/rows"):
            created.append((response.url, response.json()["row_id"]))
        if response.request.method == "PUT" and "/blob/" in response.url:
            blobs.append(response.url)

    page.route("**/api/v1/job**", queue)
    page.on("response", remember)
    login()
    nav = page.locator("nav[aria-label='Skill files']")
    nav.locator("button[title]").first.wait_for()
    # A temporary file whose name needs a pax header.
    page.on("dialog", lambda d: d.accept(name) if d.type == "prompt" else d.accept())
    nav.get_by_role("button", name="New", exact=True).click()
    page.locator("section span").filter(has_text="中文.md").wait_for()
    created.clear()
    blobs.clear()
    page.get_by_role("link", name="Tasks").click()
    task = f"e2e task {int(time.time())} 中文"
    try:
        page.get_by_label("Task").fill(task)
        with page.expect_response(lambda r: r.request.method == "PATCH") as patched:
            page.get_by_role("button", name="Run").click()
        assert patched.value.ok
        page.locator("article", has_text=task).filter(has_text="queued").wait_for()
        headers, body = sent[0]
        assert headers["x-seo-workspace-id"]
        assert body["script_name"] == "skill_run.py"
        assert body["brand"] == "skill-research" and "brand_id" not in body
        assert set(body["input"]) == {"workspace_id", "run_id", "bundle_id"}
        bundle, run = created
        assert body["input"]["bundle_id"] == bundle[1]
        assert body["input"]["run_id"] == run[1]
        archive = get(page, blobs[0])
        with tarfile.open(fileobj=io.BytesIO(archive), mode="r:") as tar:
            members = tar.getmembers()
        assert all(member.isfile() for member in members)
        names = [member.name for member in members]
        assert name in names and len(names) == len(set(names))
        assert any(n.endswith("SKILL.md") for n in names)
        row = json.loads(get(page, f"{bundle[0]}/{bundle[1]}"))["row_data"]
        assert hashlib.sha256(archive).hexdigest() in row.values()
        assert len(names) in row.values()
        assert task not in json.dumps(body, ensure_ascii=False)
        page.screenshot(path="/work/.browser/tasks.png")
    finally:
        for url, row_id in created:
            status = page.evaluate(CALL, [f"{url}/{row_id}", "DELETE"])["status"]
            assert status < 300, f"left row {row_id} behind ({status}) at {BASE_URL}"
        page.get_by_role("link", name="Skills").click()
        folder = name.split("/")[0]
        nav.locator(f"button[title='{folder}']").click()
        nav.locator(f"button[title='{name}']").click()
        page.locator("section span").filter(has_text="中文.md").wait_for()
        nav.get_by_role("button", name="Delete", exact=True).click()
        nav.locator(f"button[title='{folder}']").wait_for(state="detached")

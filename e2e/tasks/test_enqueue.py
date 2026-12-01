"""The job API is stubbed, so no real job is queued; the run row it creates is removed."""

import json
import time

from conftest import BASE_URL


def test_run_records_the_task_and_queues_ids_only(page, login):
    sent, created = [], []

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

    page.route("**/api/v1/job**", queue)
    page.on("response", remember)
    login()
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
        assert set(body["input"]) == {"workspace_id", "run_id"}
        assert body["input"]["run_id"] == created[0][1]
        assert task not in json.dumps(body, ensure_ascii=False)
        page.screenshot(path="/work/.browser/tasks.png")
    finally:
        for url, row_id in created:
            status = page.evaluate(
                """async ([url]) => {
                    const key = 'skill-researcher:session:stage';
                    const token = JSON.parse(localStorage.getItem(key)).accessToken;
                    const headers = { Authorization: `Bearer ${token}` };
                    return (await fetch(url, { method: 'DELETE', headers })).status;
                }""",
                [f"{url}/{row_id}"],
            )
            assert status < 300, f"left run row {row_id} behind ({status}) at {BASE_URL}"

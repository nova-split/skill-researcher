import { api } from '$lib/backend/http';
import { JOB_BACKEND } from '$lib/backend/config';

/**
 * Queue one skill run. Only ids are sent: the task text stays in the runs table,
 * so what the model receives is exactly what was written.
 */
export async function submitJob(
	jobWorkspaceId: string,
	title: string,
	input: { workspace_id: string; run_id: number }
): Promise<number> {
	const body = {
		script_name: 'skill_run.py',
		job_type: 'skill_run',
		// The queue only accepts its known task types; this one needs no client.
		task: { task_type: 'ocr', title },
		input,
		max_try_times: 1
	};
	const response = await api(
		'/job',
		{
			method: 'PUT',
			headers: { 'X-SEO-Workspace-Id': jobWorkspaceId },
			body: JSON.stringify(body)
		},
		JOB_BACKEND
	);
	return (await response.json()).job_id;
}

export async function jobStatus(jobWorkspaceId: string, jobId: number): Promise<string> {
	const response = await api(
		`/job/${jobId}`,
		{ headers: { 'X-SEO-Workspace-Id': jobWorkspaceId } },
		JOB_BACKEND
	);
	return (await response.json()).job.status;
}

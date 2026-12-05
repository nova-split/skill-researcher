import { api } from '$lib/backend/http';
import { JOB_BACKEND } from '$lib/backend/config';

const BRAND_LABEL = 'skill-research';

/**
 * Queue one skill run. Only ids are sent: the task text and the skill tar stay in
 * their tables, so what the model receives is exactly what was written.
 */
export async function submitJob(
	jobWorkspaceId: string,
	input: { workspace_id: string; run_id: number; bundle_id: number }
): Promise<number> {
	// The existing endpoint names the script to run; no task context is needed.
	// The brand is only a label: the overview lists the job under it, and no
	// brand_id means it belongs to no client.
	const body = {
		script_name: 'skill_run.py',
		job_type: 'skill_run',
		brand: BRAND_LABEL,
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

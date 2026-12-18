
import http from './http.js';

export async function listProjectIssues(projectId, params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== '' && value !== null && value !== undefined,
    ),
  );

  const response = await http.get(`/projects/${projectId}/issues`, {
    params: cleanParams,
  });

  return response.data;
}

export async function createIssue(projectId, issue) {
  const response = await http.post(`/projects/${projectId}/issues`, issue);
  return response.data.data.issue;
}

export async function getIssue(issueId) {
  const response = await http.get(`/issues/${issueId}`);
  return response.data.data.issue;
}

export async function updateIssue(issueId, updates) {
  const response = await http.patch(`/issues/${issueId}`, updates);
  return response.data.data.issue;
}

export async function deleteIssue(issueId) {
  await http.delete(`/issues/${issueId}`);
}

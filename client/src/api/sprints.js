import http from './http.js';

export async function listProjectSprints(projectId, params) {
  const response = await http.get(`/projects/${projectId}/sprints`, { params });
  return response.data;
}

export async function createProjectSprint(projectId, sprint) {
  const response = await http.post(`/projects/${projectId}/sprints`, sprint);
  return response.data.data.sprint;
}

export async function updateSprint(sprintId, updates) {
  const response = await http.patch(`/sprints/${sprintId}`, updates);
  return response.data.data.sprint;
}

export async function startSprint(sprintId) {
  const response = await http.post(`/sprints/${sprintId}/start`);
  return response.data.data.sprint;
}

export async function completeSprint(sprintId) {
  const response = await http.post(`/sprints/${sprintId}/complete`);
  return response.data.data.sprint;
}

export async function getSprintBoard(sprintId) {
  const response = await http.get(`/sprints/${sprintId}/board`);
  return response.data.data;
}

export async function addIssueToSprint(sprintId, issueId) {
  const response = await http.post(`/sprints/${sprintId}/issues`, { issueId });
  return response.data.data.issue;
}

export async function moveSprintIssue(sprintId, issueId, status) {
  const response = await http.patch(`/sprints/${sprintId}/issues/${issueId}`, { status });
  return response.data.data.issue;
}

export async function removeIssueFromSprint(sprintId, issueId) {
  await http.delete(`/sprints/${sprintId}/issues/${issueId}`);
}

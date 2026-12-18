import http from './http.js';

export async function listProjects(params) {
  const response = await http.get('/projects', { params });
  return response.data;
}

export async function createProject(project) {
  const response = await http.post('/projects', project);
  return response.data.data.project;
}

export async function getProject(projectId) {
  const response = await http.get(`/projects/${projectId}`);
  return response.data.data.project;
}

export async function updateProject(projectId, updates) {
  const response = await http.patch(`/projects/${projectId}`, updates);
  return response.data.data.project;
}

export async function listProjectMembers(projectId) {
  const response = await http.get(`/projects/${projectId}/members`);
  return response.data.data.members;
}

export async function addProjectMember(projectId, member) {
  const response = await http.post(`/projects/${projectId}/members`, member);
  return response.data.data.member;
}

export async function updateProjectMember(projectId, userId, role) {
  const response = await http.patch(`/projects/${projectId}/members/${userId}`, { role });
  return response.data.data.member;
}

export async function removeProjectMember(projectId, userId) {
  await http.delete(`/projects/${projectId}/members/${userId}`);
}

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import IssueListPage from './IssueListPage.jsx';
import { createIssue, listProjectIssues } from '../../api/issues.js';
import { listProjectMembers } from '../../api/projects.js';

vi.mock('../../api/issues.js', () => ({
  createIssue: vi.fn(),
  listProjectIssues: vi.fn(),
}));

vi.mock('../../api/projects.js', () => ({
  listProjectMembers: vi.fn(),
}));

describe('IssueListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listProjectMembers.mockResolvedValue([{
      userId: { _id: 'member-1', name: 'Member One', email: 'member@example.com' },
    }]);
    listProjectIssues.mockResolvedValue({ data: [], meta: { page: 1, limit: 50, total: 0, pages: 0 } });
  });

  it('creates a project-scoped issue with its assignee and supports server-side filters', async () => {
    const createdIssue = {
      _id: 'issue-1',
      title: 'Fix login',
      number: 1,
      type: 'bug',
      status: 'backlog',
      priority: 'high',
      assigneeId: { name: 'Member One' },
    };
    createIssue.mockResolvedValue(createdIssue);
    listProjectIssues
      .mockResolvedValueOnce({ data: [], meta: { page: 1, limit: 50, total: 0, pages: 0 } })
      .mockResolvedValueOnce({
        data: [createdIssue],
        meta: { page: 1, limit: 50, total: 1, pages: 1 },
      });

    render(
      <MemoryRouter initialEntries={['/projects/project-1/issues']}>
        <Routes>
          <Route path="/projects/:projectId/issues" element={<IssueListPage />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(await screen.findByLabelText('Title'), { target: { value: 'Fix login' } });
    fireEvent.change(screen.getByLabelText('Type'), { target: { value: 'bug' } });
    fireEvent.change(screen.getByLabelText('Priority'), { target: { value: 'high' } });
    fireEvent.change(screen.getByLabelText('Assignee'), { target: { value: 'member-1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create issue' }));

    await waitFor(() => {
      expect(createIssue).toHaveBeenCalledWith('project-1', {
        title: 'Fix login',
        description: '',
        type: 'bug',
        priority: 'high',
        assigneeId: 'member-1',
      });
    });
    expect(await screen.findByRole('link', { name: 'Fix login (1)' })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Status filter'), { target: { value: 'todo' } });
    await waitFor(() => {
      expect(listProjectIssues).toHaveBeenLastCalledWith('project-1', {
        status: 'todo',
        priority: '',
        page: 1,
        limit: 50,
      });
    });
  });
});

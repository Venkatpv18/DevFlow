import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import IssueDetailPage from './IssueDetailPage.jsx';
import { deleteIssue, getIssue, updateIssue } from '../../api/issues.js';
import { listProjectMembers } from '../../api/projects.js';

vi.mock('../../api/issues.js', () => ({
  deleteIssue: vi.fn(),
  getIssue: vi.fn(),
  updateIssue: vi.fn(),
}));

vi.mock('../../api/projects.js', () => ({
  listProjectMembers: vi.fn(),
}));

describe('IssueDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getIssue.mockResolvedValue({
      _id: 'issue-1',
      projectId: 'project-1',
      number: 7,
      title: 'Initial issue',
      description: 'Initial description',
      status: 'backlog',
      priority: 'medium',
      assigneeId: { _id: 'member-1' },
    });
    listProjectMembers.mockResolvedValue([{
      userId: { _id: 'member-1', name: 'Member One', email: 'member@example.com' },
    }]);
    updateIssue.mockImplementation(async (_id, updates) => ({
      ...await getIssue.mock.results[0].value,
      ...updates,
      assigneeId: updates.assigneeId === null ? null : updates.assigneeId,
    }));
    deleteIssue.mockResolvedValue(undefined);
  });

  it('updates issue fields and deletes the issue back to its project list', async () => {
    render(
      <MemoryRouter initialEntries={['/issues/issue-1']}>
        <Routes>
          <Route path="/issues/:issueId" element={<IssueDetailPage />} />
          <Route path="/projects/:projectId/issues" element={<p>Project issue list</p>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(await screen.findByLabelText('Title'), { target: { value: 'Updated issue' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Updated details' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save issue' }));
    await waitFor(() => {
      expect(updateIssue).toHaveBeenCalledWith('issue-1', {
        title: 'Updated issue',
        description: 'Updated details',
      });
    });

    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'in_progress' } });
    await waitFor(() => {
      expect(updateIssue).toHaveBeenLastCalledWith('issue-1', { status: 'in_progress' });
    });

    fireEvent.change(screen.getByLabelText('Priority'), { target: { value: 'critical' } });
    await waitFor(() => {
      expect(updateIssue).toHaveBeenLastCalledWith('issue-1', { priority: 'critical' });
    });

    fireEvent.change(screen.getByLabelText('Assignee'), { target: { value: '' } });
    await waitFor(() => {
      expect(updateIssue).toHaveBeenLastCalledWith('issue-1', { assigneeId: null });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Delete issue' }));
    expect(await screen.findByText('Project issue list')).toBeInTheDocument();
    expect(deleteIssue).toHaveBeenCalledWith('issue-1');
  });
});

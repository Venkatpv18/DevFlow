import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SprintBoardPage from './SprintBoardPage.jsx';
import { listProjectIssues } from '../../api/issues.js';
import {
  addIssueToSprint,
  getSprintBoard,
  moveSprintIssue,
  removeIssueFromSprint,
} from '../../api/sprints.js';

vi.mock('../../api/issues.js', () => ({
  listProjectIssues: vi.fn(),
}));

vi.mock('../../api/sprints.js', () => ({
  addIssueToSprint: vi.fn(),
  getSprintBoard: vi.fn(),
  moveSprintIssue: vi.fn(),
  removeIssueFromSprint: vi.fn(),
}));

describe('SprintBoardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listProjectIssues.mockResolvedValue({ data: [], meta: { total: 0 } });
  });

  it('moves a sprint issue between persisted Kanban columns', async () => {
    const issue = {
      _id: 'issue-1',
      title: 'Fix login',
      number: 12,
      priority: 'high',
      status: 'todo',
    };
    const sprint = { _id: 'sprint-1', name: 'Sprint One', goal: 'Ship fixes', status: 'active' };
    getSprintBoard
      .mockResolvedValueOnce({
        sprint,
        columns: { backlog: [], todo: [issue], in_progress: [], done: [] },
      })
      .mockResolvedValueOnce({
        sprint,
        columns: { backlog: [], todo: [], in_progress: [{ ...issue, status: 'in_progress' }], done: [] },
      });
    moveSprintIssue.mockResolvedValue({ ...issue, status: 'in_progress' });

    render(
      <MemoryRouter initialEntries={['/projects/project-1/sprints/sprint-1/board']}>
        <Routes>
          <Route
            path="/projects/:projectId/sprints/:sprintId/board"
            element={<SprintBoardPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(await screen.findByLabelText('Move Fix login'), {
      target: { value: 'in_progress' },
    });

    await waitFor(() => {
      expect(moveSprintIssue).toHaveBeenCalledWith('sprint-1', 'issue-1', 'in_progress');
    });
    expect(await screen.findByRole('heading', { name: 'in progress' })).toBeInTheDocument();
    expect(addIssueToSprint).not.toHaveBeenCalled();
    expect(removeIssueFromSprint).not.toHaveBeenCalled();
  });
});

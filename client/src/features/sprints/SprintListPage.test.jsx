import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SprintListPage from './SprintListPage.jsx';
import {
  completeSprint,
  createProjectSprint,
  listProjectSprints,
  startSprint,
  updateSprint,
} from '../../api/sprints.js';

vi.mock('../../api/sprints.js', () => ({
  completeSprint: vi.fn(),
  createProjectSprint: vi.fn(),
  listProjectSprints: vi.fn(),
  startSprint: vi.fn(),
  updateSprint: vi.fn(),
}));

describe('SprintListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a project sprint, refreshes the list, and starts it through the API', async () => {
    const plannedSprint = {
      _id: 'sprint-1',
      name: 'Sprint One',
      goal: 'Deliver the board',
      startDate: '2026-07-01T00:00:00.000Z',
      endDate: '2026-07-14T00:00:00.000Z',
      status: 'planned',
    };
    listProjectSprints
      .mockResolvedValueOnce({ data: [], meta: { total: 0 } })
      .mockResolvedValueOnce({ data: [plannedSprint], meta: { total: 1 } })
      .mockResolvedValueOnce({
        data: [{ ...plannedSprint, status: 'active' }],
        meta: { total: 1 },
      });
    createProjectSprint.mockResolvedValue(plannedSprint);
    startSprint.mockResolvedValue({ ...plannedSprint, status: 'active' });

    render(
      <MemoryRouter initialEntries={['/projects/project-1/sprints']}>
        <Routes>
          <Route path="/projects/:projectId/sprints" element={<SprintListPage />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(await screen.findByLabelText('Name'), { target: { value: 'Sprint One' } });
    fireEvent.change(screen.getByLabelText('Goal'), { target: { value: 'Deliver the board' } });
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-07-01' } });
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-07-14' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create sprint' }));

    await waitFor(() => {
      expect(createProjectSprint).toHaveBeenCalledWith('project-1', {
        name: 'Sprint One',
        goal: 'Deliver the board',
        startDate: '2026-07-01',
        endDate: '2026-07-14',
      });
    });
    expect(await screen.findByRole('link', { name: 'Open Kanban board' })).toHaveAttribute(
      'href',
      '/projects/project-1/sprints/sprint-1/board',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Start sprint' }));
    await waitFor(() => expect(startSprint).toHaveBeenCalledWith('sprint-1'));
    expect(await screen.findByText(/active/i)).toBeInTheDocument();
    expect(completeSprint).not.toHaveBeenCalled();
    expect(updateSprint).not.toHaveBeenCalled();
  });
});

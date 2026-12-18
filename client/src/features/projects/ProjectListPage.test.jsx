import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProjectListPage from './ProjectListPage.jsx';
import { createProject, listProjects } from '../../api/projects.js';

vi.mock('../../api/projects.js', () => ({
  createProject: vi.fn(),
  listProjects: vi.fn(),
}));

describe('ProjectListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listProjects.mockResolvedValue({ data: [], meta: { total: 0 } });
  });

  it('creates a project through the API and refreshes the persisted project list', async () => {
    listProjects
      .mockResolvedValueOnce({ data: [], meta: { total: 0 } })
      .mockResolvedValueOnce({
        data: [{
          _id: 'project-1',
          name: 'DevFlow',
          key: 'DEV',
          description: 'Engineering workflow',
          status: 'active',
          currentRole: 'owner',
        }],
        meta: { total: 1 },
      });
    createProject.mockResolvedValue({ _id: 'project-1' });

    render(
      <MemoryRouter>
        <ProjectListPage />
      </MemoryRouter>,
    );

    fireEvent.change(await screen.findByLabelText('Name'), { target: { value: 'DevFlow' } });
    fireEvent.change(screen.getByLabelText('Project key'), { target: { value: 'DEV' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Engineering workflow' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create project' }));

    await waitFor(() => {
      expect(createProject).toHaveBeenCalledWith({
        name: 'DevFlow',
        key: 'DEV',
        description: 'Engineering workflow',
      });
    });
    expect(await screen.findByRole('link', { name: 'DevFlow (DEV)' })).toBeInTheDocument();
  });
});

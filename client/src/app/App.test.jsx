
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from './App.jsx';

const { logoutMock } = vi.hoisted(() => ({
  logoutMock: vi.fn(),
}));

vi.mock('../features/auth/AuthContext.jsx', () => ({
  useAuth: () => ({
    user: {
      id: 'user-1',
      name: 'Venkat',
      email: 'venkat@example.com',
    },
    loading: false,
    logout: logoutMock,
  }),
}));

vi.mock('../features/dashboard/DashboardPage.jsx', () => ({
  default: function DashboardPageMock() {
    return <h1>DevFlow Dashboard Test</h1>;
  },
}));

afterEach(() => {
  cleanup();
});

describe('App', () => {
  beforeEach(() => {
    logoutMock.mockReset();
    logoutMock.mockResolvedValue(undefined);
  });

  it('renders authenticated navigation and dashboard', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText('DevFlow')).toBeInTheDocument();
    expect(screen.getByText('Venkat')).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: 'Projects' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'DevFlow Dashboard Test' }),
    ).toBeInTheDocument();
  });

  it('calls logout when the Logout button is clicked', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));

    expect(logoutMock).toHaveBeenCalledTimes(1);
  });
});

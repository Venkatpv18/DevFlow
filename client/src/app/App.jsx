
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.jsx';

import LoginPage from '../features/auth/LoginPage.jsx';
import RegisterPage from '../features/auth/RegisterPage.jsx';
import ProtectedRoute from '../features/auth/ProtectedRoute.jsx';

import DashboardPage from '../features/dashboard/DashboardPage.jsx';
import ProjectListPage from '../features/projects/ProjectListPage.jsx';
import ProjectDetailPage from '../features/projects/ProjectDetailPage.jsx';
import IssueListPage from '../features/issues/IssueListPage.jsx';
import IssueDetailPage from '../features/issues/IssueDetailPage.jsx';
import SprintListPage from '../features/sprints/SprintListPage.jsx';
import SprintBoardPage from '../features/sprints/SprintBoardPage.jsx';

// Application navigation header
function AppHeader() {
  const { user, loading, logout } = useAuth();

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      console.error('Unable to log out:', error);
    }
  }

  return (
    <header className="app-header">
      {/* Brand */}
      <Link className="app-brand" to="/">
        DevFlow
      </Link>

      {/* Main navigation */}
      <nav className="app-nav" aria-label="Main navigation">
        {!loading && user && (
          <>
            <Link to="/">Dashboard</Link>
            <Link to="/projects">Projects</Link>
          </>
        )}
      </nav>

      {/* User account actions */}
      <div className="app-account">
        {!loading && user && (
          <>
            <span className="app-user">{user.name}</span>

            <button
              className="logout-button"
              type="button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        )}

        {!loading && !user && (
          <>
            <Link to="/login">Login</Link>

            <Link className="register-link" to="/register">
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

// Main application routes
export default function App() {
  return (
    <>
      <AppHeader />

      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected application routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<DashboardPage />} />

          <Route path="/projects" element={<ProjectListPage />} />

          <Route
            path="/projects/:projectId"
            element={<ProjectDetailPage />}
          />

          <Route
            path="/projects/:projectId/issues"
            element={<IssueListPage />}
          />

          <Route
            path="/issues/:issueId"
            element={<IssueDetailPage />}
          />

          <Route
            path="/projects/:projectId/sprints"
            element={<SprintListPage />}
          />

          <Route
            path="/projects/:projectId/sprints/:sprintId/board"
            element={<SprintBoardPage />}
          />
        </Route>

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

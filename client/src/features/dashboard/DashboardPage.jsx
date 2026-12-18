import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardSummary } from '../../api/dashboard.js';

function messageFrom(error) {
  return error.response?.data?.error?.message
    || 'Unable to load dashboard data';
}

function StatCard({ label, value, description }) {
  return (
    <article className="dashboard-stat-card">
      <p>{label}</p>
      <h2>{value}</h2>
      <span>{description}</span>
    </article>
  );
}

function StatusRow({ label, value, total }) {
  const percentage = total > 0
    ? Math.round((value / total) * 100)
    : 0;

  return (
    <div className="dashboard-status-row">
      <div className="dashboard-status-heading">
        <span>{label.replace('_', ' ')}</span>
        <strong>{value}</strong>
      </div>

      <div
        className="dashboard-progress-track"
        role="progressbar"
        aria-label={`${label} issues`}
        aria-valuenow={percentage}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          className="dashboard-progress-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setError('');

    try {
      const data = await getDashboardSummary();
      setSummary(data);
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <main><p role="status">Loading dashboard...</p></main>;
  }

  if (error) {
    return (
      <main>
        <h1>Dashboard</h1>
        <p role="alert">{error}</p>
        <button onClick={loadDashboard}>Try again</button>
      </main>
    );
  }

  if (!summary) {
    return <main><p>No dashboard data available.</p></main>;
  }

  const { projects, issues, sprints, projectSummaries } = summary;

  return (
    <main className="dashboard">
      <section className="dashboard-heading">
        <div>
          <p className="dashboard-eyebrow">WORKSPACE OVERVIEW</p>
          <h1>Engineering Dashboard</h1>
          <p>Monitor your projects, issues and sprint progress.</p>
        </div>

        <Link className="dashboard-primary-link" to="/projects">
          View projects
        </Link>
      </section>

      <section className="dashboard-stats" aria-label="Workspace statistics">
        <StatCard
          label="Total projects"
          value={projects.total}
          description={`${projects.active} active projects`}
        />

        <StatCard
          label="Total issues"
          value={issues.total}
          description={`${issues.byStatus.done} completed issues`}
        />

        <StatCard
          label="Active sprints"
          value={sprints.byStatus.active}
          description={`${sprints.total} total sprints`}
        />

        <StatCard
          label="Archived projects"
          value={projects.archived}
          description="Archived workspace projects"
        />
      </section>

      <section className="dashboard-panels">
        <article className="dashboard-panel">
          <h2>Issue status</h2>
          <p className="dashboard-muted">
            Distribution of issues across workflow stages.
          </p>

          {Object.entries(issues.byStatus).map(([status, count]) => (
            <StatusRow
              key={status}
              label={status}
              value={count}
              total={issues.total}
            />
          ))}
        </article>

        <article className="dashboard-panel">
          <h2>Issue priority</h2>
          <p className="dashboard-muted">
            Current issue distribution by priority.
          </p>

          {Object.entries(issues.byPriority).map(([priority, count]) => (
            <StatusRow
              key={priority}
              label={priority}
              value={count}
              total={issues.total}
            />
          ))}
        </article>
      </section>

      <section className="dashboard-panel dashboard-projects">
        <div className="dashboard-section-heading">
          <div>
            <h2>Recent projects</h2>
            <p className="dashboard-muted">
              Project activity and delivery overview.
            </p>
          </div>

          <Link to="/projects">View all</Link>
        </div>

        {projectSummaries.length === 0 ? (
          <p>No projects yet. Create your first project to get started.</p>
        ) : (
          <div className="dashboard-project-list">
            {projectSummaries.map((project) => (
              <article key={project._id} className="dashboard-project-item">
                <div>
                  <h3>
                    <Link to={`/projects/${project._id}`}>
                      {project.name}
                    </Link>
                  </h3>
                  <p>{project.key} · {project.status}</p>
                </div>

                <div className="dashboard-project-metrics">
                  <span>{project.issueCount} issues</span>
                  <span>{project.completedIssueCount} completed</span>
                  <span>{project.activeSprintCount} active sprints</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
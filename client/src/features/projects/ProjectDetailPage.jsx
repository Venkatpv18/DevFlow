
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  addProjectMember,
  getProject,
  listProjectMembers,
  removeProjectMember,
  updateProject,
  updateProjectMember,
} from '../../api/projects.js';

function messageFrom(error) {
  return (
    error.response?.data?.error?.message ||
    'Unable to complete the project request'
  );
}

export default function ProjectDetailPage() {
  const { projectId } = useParams();

  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProject = useCallback(async () => {
    setError('');

    try {
      const [projectData, memberData] = await Promise.all([
        getProject(projectId),
        listProjectMembers(projectId),
      ]);

      setProject(projectData);
      setMembers(memberData);
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  async function handleAddMember(event) {
    event.preventDefault();
    setError('');

    try {
      await addProjectMember(projectId, {
        email,
        role: 'member',
      });

      setEmail('');
      await loadProject();
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  }

  async function handleRoleChange(userId, role) {
    setError('');

    try {
      await updateProjectMember(projectId, userId, role);
      await loadProject();
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  }

  async function handleRemove(userId) {
    setError('');

    try {
      await removeProjectMember(projectId, userId);
      await loadProject();
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  }

  async function handleArchive() {
    setError('');

    try {
      const updatedProject = await updateProject(projectId, {
        status: project.status === 'active' ? 'archived' : 'active',
      });

      setProject(updatedProject);
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  }

  if (loading) {
    return (
      <main className="project-detail-page">
        <div className="project-state-card">
          <p role="status">Loading project...</p>
        </div>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="project-detail-page">
        <div className="project-state-card">
          <h1>Project unavailable</h1>
          <p role="alert">
            {error || 'Project was not found'}
          </p>
          <Link className="project-secondary-link" to="/projects">
            Back to projects
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="project-detail-page">
      <div className="project-breadcrumb">
        <Link to="/projects">Projects</Link>
        <span>/</span>
        <span>{project.key}</span>
      </div>

      <section className="project-hero">
        <div className="project-hero-content">
          <div className="project-title-row">
            <div>
              <span className="project-eyebrow">PROJECT WORKSPACE</span>
              <h1>{project.name}</h1>
              <p className="project-key">{project.key}</p>
            </div>

            <span
              className={`project-status ${
                project.status === 'active' ? 'is-active' : 'is-archived'
              }`}
            >
              {project.status}
            </span>
          </div>

          <p className="project-description">
            {project.description || 'No description has been added yet.'}
          </p>

          <div className="project-meta">
            <span>
              <strong>Your role</strong>
              {project.currentRole}
            </span>
            <span>
              <strong>Workspace</strong>
              {project.key}
            </span>
          </div>

          <div className="project-detail-actions">
            <Link
              className="project-action-primary"
              to={`/projects/${projectId}/issues`}
            >
              View issues <span aria-hidden="true">→</span>
            </Link>

            <Link
              className="project-action-secondary"
              to={`/projects/${projectId}/sprints`}
            >
              View sprints <span aria-hidden="true">→</span>
            </Link>

            {project.currentRole === 'owner' && (
              <button
                className={
                  project.status === 'active'
                    ? 'project-archive-button'
                    : 'project-restore-button'
                }
                type="button"
                onClick={handleArchive}
              >
                {project.status === 'active'
                  ? 'Archive project'
                  : 'Restore project'}
              </button>
            )}
          </div>
        </div>
      </section>

      {error && (
        <div className="project-error" role="alert">
          {error}
        </div>
      )}

      {project.currentRole === 'owner' && (
        <section className="project-section">
          <div className="section-heading">
            <div>
              <span className="project-eyebrow">TEAM MANAGEMENT</span>
              <h2>Invite a team member</h2>
              <p>Add another developer to collaborate on this project.</p>
            </div>
          </div>

          <form
            className="project-invite-form"
            onSubmit={handleAddMember}
          >
            <div className="project-form-field">
              <label htmlFor="member-email">Email address</label>
              <input
                id="member-email"
                type="email"
                placeholder="developer@example.com"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <button type="submit" className="project-invite-button">
              + Add member
            </button>
          </form>
        </section>
      )}

      <section
        className="project-section"
        aria-label="Project members"
      >
        <div className="section-heading">
          <div>
            <span className="project-eyebrow">COLLABORATION</span>
            <h2>Project members</h2>
            <p>
              People who currently have access to this workspace.
            </p>
          </div>

          <span className="member-count">
            {members.length} {members.length === 1 ? 'member' : 'members'}
          </span>
        </div>

        <div className="project-members-list">
          {members.map((membership) => {
            const member = membership.userId;
            const userId = member._id || member.id;

            return (
              <article className="project-member-card" key={userId}>
                <div className="member-identity">
                  <div className="member-avatar" aria-hidden="true">
                    {member.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>

                  <div className="member-details">
                    <strong>{member.name}</strong>
                    <span>{member.email}</span>
                  </div>
                </div>

                <div className="member-controls">
                  <span
                    className={`member-role ${
                      membership.role === 'owner'
                        ? 'owner-role'
                        : 'standard-role'
                    }`}
                  >
                    {membership.role}
                  </span>

                  {project.currentRole === 'owner' &&
                    membership.role !== 'owner' && (
                      <>
                        <label className="member-role-control">
                          <span className="visually-hidden">
                            Role for {member.email}
                          </span>

                          <select
                            aria-label={`Role for ${member.email}`}
                            value={membership.role}
                            onChange={(event) =>
                              handleRoleChange(userId, event.target.value)
                            }
                          >
                            <option value="member">Member</option>
                            <option value="owner">Owner</option>
                          </select>
                        </label>

                        <button
                          className="member-remove-button"
                          type="button"
                          onClick={() => handleRemove(userId)}
                        >
                          Remove
                        </button>
                      </>
                    )}

                  {project.currentRole === 'owner' &&
                    membership.role === 'owner' &&
                    userId !== project.ownerId && (
                      <button
                        className="member-secondary-button"
                        type="button"
                        onClick={() =>
                          handleRoleChange(userId, 'member')
                        }
                      >
                        Demote owner
                      </button>
                    )}
                </div>
              </article>
            );
          })}

          {members.length === 0 && (
            <div className="project-empty-state">
              <h3>No members yet</h3>
              <p>Invite a developer to start collaborating.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

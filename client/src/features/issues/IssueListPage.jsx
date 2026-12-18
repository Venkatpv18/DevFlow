import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { listProjectMembers } from '../../api/projects.js';
import { createIssue, listProjectIssues } from '../../api/issues.js';

const initialForm = { title: '', description: '', type: 'task', priority: 'medium', assigneeId: '' };
const issueStatuses = ['backlog', 'todo', 'in_progress', 'done'];
const issuePriorities = ['low', 'medium', 'high', 'critical'];


function messageFrom(error) {
  const apiError = error.response?.data?.error;

  if (apiError?.details?.length) {
    return apiError.details
      .map((detail) => `${detail.field}: ${detail.message}`)
      .join(' | ');
  }

  return apiError?.message || 'Unable to complete the issue request';
}

function displayUser(user) {
  return typeof user === 'object' && user !== null ? user.name : '';
}

export default function IssueListPage() {
  const { projectId } = useParams();
  const [issues, setIssues] = useState([]);
  const [members, setMembers] = useState([]);
  const [filters, setFilters] = useState({ status: '', priority: '' });
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [meta, setMeta] = useState(null);

  const loadData = useCallback(async () => {
    setError('');
    try {
      const [issueResponse, memberData] = await Promise.all([
        listProjectIssues(projectId, {
          ...filters,
          page,
          limit: 50,
        }),
        listProjectMembers(projectId),
      ]);
      setIssues(issueResponse.data);
      setMeta(issueResponse.meta);
      setMembers(memberData);
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setLoading(false);
    }
  }, [projectId, filters, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await createIssue(projectId, {
        ...form,
        assigneeId: form.assigneeId || null,
      });
      setForm(initialForm);
      await loadData();
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <Link to={`/projects/${projectId}`}>Back to project</Link>
      <h1>Issues</h1>
      <form onSubmit={handleSubmit}>
        <h2>Create an issue</h2>
        <label>
          Title
          <input
            required
            minLength="3"
            maxLength="200"
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
          />
        </label>
        <label>
          Description
          <textarea
            maxLength="5000"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </label>
        <label>
          Type
          <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
            <option value="bug">Bug</option>
            <option value="feature">Feature</option>
            <option value="task">Task</option>
          </select>
        </label>
        <label>
          Priority
          <select
            value={form.priority}
            onChange={(event) => setForm({ ...form, priority: event.target.value })}
          >
            {issuePriorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
          </select>
        </label>
        <label>
          Assignee
          <select
            value={form.assigneeId}
            onChange={(event) => setForm({ ...form, assigneeId: event.target.value })}
          >
            <option value="">Unassigned</option>
            {members.map(({ userId }) => (
              <option key={userId._id} value={userId._id}>{userId.name} ({userId.email})</option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={saving}>{saving ? 'Creating…' : 'Create issue'}</button>
      </form>

      <section aria-label="Issue filters">
        <label>
          Status filter
          <select
            value={filters.status}
            onChange={(event) => {
              setPage(1);
              setFilters({ ...filters, status: event.target.value });
            }}
          >
            <option value="">All statuses</option>
            {issueStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        <label>
          Priority filter
          <select
            value={filters.priority}
            onChange={(event) => {
              setPage(1);
              setFilters({ ...filters, priority: event.target.value });
            }}
          >
            <option value="">All priorities</option>
            {issuePriorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
          </select>
        </label>
      </section>

      {error && <p role="alert">{error}</p>}
      {loading ? <p role="status">Loading issues…</p> : (
        <section aria-label="Issue list">
          {issues.length === 0 ? <p>No issues match this project and filter.</p> : issues.map((issue) => (
            <article key={issue._id}>
              <h2>
                <Link to={`/issues/${issue._id}`}>{issue.title} ({issue.number})</Link>
              </h2>
              <p>{issue.type} · {issue.status} · {issue.priority}</p>
              <p>{issue.assigneeId ? `Assigned to ${displayUser(issue.assigneeId)}` : 'Unassigned'}</p>
            </article>
          ))}
          {meta && <p>{meta.total} issue(s) · page {meta.page} of {meta.pages || 1}</p>}
          {meta && meta.pages > 1 && (
            <nav aria-label="Issue pages">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= meta.pages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </button>
            </nav>
          )}
        </section>
      )}
    </main>
  );
}

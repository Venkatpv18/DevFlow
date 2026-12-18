import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteIssue, getIssue, updateIssue } from '../../api/issues.js';
import { listProjectMembers } from '../../api/projects.js';

const statuses = ['backlog', 'todo', 'in_progress', 'done'];
const priorities = ['low', 'medium', 'high', 'critical'];

function messageFrom(error) {
  return error.response?.data?.error?.message || 'Unable to complete the issue request';
}

function idFrom(value) {
  return typeof value === 'string' ? value : value?._id || '';
}

export default function IssueDetailPage() {
  const { issueId } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState({ title: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadIssue = useCallback(async () => {
    setError('');
    try {
      const issueData = await getIssue(issueId);
      const memberData = await listProjectMembers(idFrom(issueData.projectId));
      setIssue(issueData);
      setMembers(memberData);
      setForm({ title: issueData.title, description: issueData.description || '' });
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setLoading(false);
    }
  }, [issueId]);

  useEffect(() => {
    loadIssue();
  }, [loadIssue]);

  async function changeIssue(field, value) {
    setError('');
    try {
      const updated = await updateIssue(issueId, { [field]: value });
      setIssue(updated);
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  }

  async function handleDelete() {
    setError('');
    try {
      await deleteIssue(issueId);
      navigate(`/projects/${idFrom(issue.projectId)}/issues`);
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  }

  async function handleSave(event) {
    event.preventDefault();
    setError('');
    try {
      const updated = await updateIssue(issueId, form);
      setIssue(updated);
      setForm({ title: updated.title, description: updated.description || '' });
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  }

  if (loading) {
    return <main><p role="status">Loading issue…</p></main>;
  }

  if (!issue) {
    return <main><p role="alert">{error || 'Issue was not found'}</p></main>;
  }

  return (
    <main>
      <Link to={`/projects/${idFrom(issue.projectId)}/issues`}>Back to issues</Link>
      <h1>{issue.title} ({issue.number})</h1>
      {error && <p role="alert">{error}</p>}
      <form onSubmit={handleSave}>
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
        <button type="submit">Save issue</button>
      </form>
      <label>
        Status
        <select value={issue.status} onChange={(event) => changeIssue('status', event.target.value)}>
          {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </label>
      <label>
        Priority
        <select value={issue.priority} onChange={(event) => changeIssue('priority', event.target.value)}>
          {priorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
        </select>
      </label>
      <label>
        Assignee
        <select
          value={idFrom(issue.assigneeId)}
          onChange={(event) => changeIssue('assigneeId', event.target.value || null)}
        >
          <option value="">Unassigned</option>
          {members.map(({ userId }) => (
            <option key={userId._id} value={userId._id}>{userId.name} ({userId.email})</option>
          ))}
        </select>
      </label>
      <button type="button" onClick={handleDelete}>Delete issue</button>
    </main>
  );
}

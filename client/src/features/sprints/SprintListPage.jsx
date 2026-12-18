import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  completeSprint,
  createProjectSprint,
  listProjectSprints,
  startSprint,
  updateSprint,
} from '../../api/sprints.js';

const initialForm = { name: '', goal: '', startDate: '', endDate: '' };

function messageFrom(error) {
  return error.response?.data?.error?.message || 'Unable to complete the sprint request';
}

export default function SprintListPage() {
  const { projectId } = useParams();
  const [sprints, setSprints] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState('');
  const [editingForm, setEditingForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadSprints = useCallback(async () => {
    setError('');
    try {
      const response = await listProjectSprints(projectId, { page: 1, limit: 100 });
      setSprints(response.data);
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadSprints();
  }, [loadSprints]);

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await createProjectSprint(projectId, form);
      setForm(initialForm);
      await loadSprints();
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleTransition(sprint, action) {
    setError('');
    try {
      if (action === 'start') {
        await startSprint(sprint._id);
      } else {
        await completeSprint(sprint._id);
      }
      await loadSprints();
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  }

  function beginEdit(sprint) {
    setEditingId(sprint._id);
    setEditingForm({
      name: sprint.name,
      goal: sprint.goal || '',
      startDate: new Date(sprint.startDate).toISOString().slice(0, 10),
      endDate: new Date(sprint.endDate).toISOString().slice(0, 10),
    });
  }

  async function handleUpdate(event) {
    event.preventDefault();
    setError('');
    try {
      await updateSprint(editingId, editingForm);
      setEditingId('');
      await loadSprints();
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  }

  return (
    <main>
      <Link to={`/projects/${projectId}`}>Back to project</Link>
      <h1>Sprints</h1>
      <form onSubmit={handleCreate}>
        <h2>Create a sprint</h2>
        <label>
          Name
          <input
            required
            minLength="3"
            maxLength="100"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        </label>
        <label>
          Goal
          <textarea
            maxLength="1000"
            value={form.goal}
            onChange={(event) => setForm({ ...form, goal: event.target.value })}
          />
        </label>
        <label>
          Start date
          <input
            type="date"
            required
            value={form.startDate}
            onChange={(event) => setForm({ ...form, startDate: event.target.value })}
          />
        </label>
        <label>
          End date
          <input
            type="date"
            required
            value={form.endDate}
            onChange={(event) => setForm({ ...form, endDate: event.target.value })}
          />
        </label>
        <button type="submit" disabled={saving}>{saving ? 'Creating…' : 'Create sprint'}</button>
      </form>

      {error && <p role="alert">{error}</p>}
      {loading ? <p role="status">Loading sprints…</p> : (
        <section aria-label="Sprint list">
          {sprints.length === 0 ? <p>No sprints for this project yet.</p> : sprints.map((sprint) => (
            <article key={sprint._id}>
              <h2>{sprint.name}</h2>
              <p>{sprint.goal || 'No sprint goal'}</p>
              <p>
                {new Date(sprint.startDate).toLocaleDateString()}
                {' – '}
                {new Date(sprint.endDate).toLocaleDateString()}
                {' · '}
                {sprint.status}
              </p>
              <Link to={`/projects/${projectId}/sprints/${sprint._id}/board`}>Open Kanban board</Link>
              {sprint.status === 'planned' && (
                <>
                  <button type="button" onClick={() => handleTransition(sprint, 'start')}>Start sprint</button>
                  <button type="button" onClick={() => beginEdit(sprint)}>Edit sprint</button>
                </>
              )}
              {sprint.status === 'active' && (
                <button type="button" onClick={() => handleTransition(sprint, 'complete')}>
                  Complete sprint
                </button>
              )}
              {editingId === sprint._id && (
                <form onSubmit={handleUpdate}>
                  <h3>Edit sprint</h3>
                  <label>
                    Name
                    <input
                      required
                      minLength="3"
                      maxLength="100"
                      value={editingForm.name}
                      onChange={(event) => setEditingForm({ ...editingForm, name: event.target.value })}
                    />
                  </label>
                  <label>
                    Goal
                    <textarea
                      maxLength="1000"
                      value={editingForm.goal}
                      onChange={(event) => setEditingForm({ ...editingForm, goal: event.target.value })}
                    />
                  </label>
                  <label>
                    Start date
                    <input
                      type="date"
                      required
                      value={editingForm.startDate}
                      onChange={(event) => setEditingForm({ ...editingForm, startDate: event.target.value })}
                    />
                  </label>
                  <label>
                    End date
                    <input
                      type="date"
                      required
                      value={editingForm.endDate}
                      onChange={(event) => setEditingForm({ ...editingForm, endDate: event.target.value })}
                    />
                  </label>
                  <button type="submit">Save sprint</button>
                  <button type="button" onClick={() => setEditingId('')}>Cancel</button>
                </form>
              )}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

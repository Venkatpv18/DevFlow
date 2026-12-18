import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createProject, listProjects } from '../../api/projects.js';

const initialForm = { name: '', key: '', description: '' };

function messageFrom(error) {
  return error.response?.data?.error?.message || 'Unable to complete the project request';
}

export default function ProjectListPage() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadProjects = useCallback(async () => {
    setError('');
    try {
      const response = await listProjects();
      setProjects(response.data);
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      await createProject(form);
      setForm(initialForm);
      await loadProjects();
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <h1>Projects</h1>
      <form onSubmit={handleSubmit}>
        <h2>Create a project</h2>
        <label>
          Name
          <input
            name="name"
            minLength="3"
            maxLength="100"
            required
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        </label>
        <label>
          Project key
          <input
            name="key"
            minLength="2"
            maxLength="12"
            pattern="[A-Za-z0-9][A-Za-z0-9-]{1,11}"
            required
            value={form.key}
            onChange={(event) => setForm({ ...form, key: event.target.value.toUpperCase() })}
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            maxLength="1000"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </label>
        <button type="submit" disabled={saving}>{saving ? 'Creating…' : 'Create project'}</button>
      </form>

      {error && <p role="alert">{error}</p>}
      {loading ? <p role="status">Loading projects…</p> : (
        <section aria-label="Project list">
          {projects.length === 0 ? <p>No projects yet.</p> : projects.map((project) => (
            <article key={project._id}>
              <h2><Link to={`/projects/${project._id}`}>{project.name} ({project.key})</Link></h2>
              <p>{project.description || 'No description'}</p>
              <p>{project.status} · {project.currentRole}</p>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

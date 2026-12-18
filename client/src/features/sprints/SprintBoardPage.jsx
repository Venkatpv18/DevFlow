import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { listProjectIssues } from '../../api/issues.js';
import {
  addIssueToSprint,
  getSprintBoard,
  moveSprintIssue,
  removeIssueFromSprint,
} from '../../api/sprints.js';

const issueStatuses = ['backlog', 'todo', 'in_progress', 'done'];

function messageFrom(error) {
  return error.response?.data?.error?.message || 'Unable to complete the board request';
}

export default function SprintBoardPage() {
  const { projectId, sprintId } = useParams();
  const [board, setBoard] = useState(null);
  const [backlog, setBacklog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBoard = useCallback(async () => {
    setError('');
    try {
      const [boardData, issueResponse] = await Promise.all([
        getSprintBoard(sprintId),
        listProjectIssues(projectId, { status: 'backlog', page: 1, limit: 100 }),
      ]);
      setBoard(boardData);
      const assignedIssueIds = new Set(
        boardData.columns.backlog.map((issue) => issue._id),
      );
      setBacklog(issueResponse.data.filter((issue) => (
        !issue.sprintId && !assignedIssueIds.has(issue._id)
      )));
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setLoading(false);
    }
  }, [projectId, sprintId]);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  async function runBoardAction(action) {
    setError('');
    try {
      await action();
      await loadBoard();
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  }

  if (loading) {
    return <main><p role="status">Loading sprint board…</p></main>;
  }

  if (!board) {
    return (
      <main>
        <p role="alert">{error || 'Sprint was not found'}</p>
        <Link to={`/projects/${projectId}/sprints`}>Back to sprints</Link>
      </main>
    );
  }

  return (
    <main>
      <Link to={`/projects/${projectId}/sprints`}>Back to sprints</Link>
      <h1>{board.sprint.name} — Kanban board</h1>
      <p>{board.sprint.goal || 'No sprint goal'} · {board.sprint.status}</p>
      {error && <p role="alert">{error}</p>}

      <section aria-label="Available backlog issues">
        <h2>Backlog</h2>
        {backlog.length === 0 ? <p>No unassigned backlog issues.</p> : backlog.map((issue) => (
          <article key={issue._id}>
            <span>{issue.title} ({issue.number}) · {issue.priority}</span>
            <button
              type="button"
              disabled={board.sprint.status === 'completed'}
              onClick={() => runBoardAction(() => addIssueToSprint(board.sprint._id, issue._id))}
            >
              Add to sprint
            </button>
          </article>
        ))}
      </section>

      <section aria-label="Sprint Kanban board">
        {issueStatuses.map((status) => (
          <section key={status} aria-label={`${status} issues`}>
            <h2>{status.replace('_', ' ')}</h2>
            {board.columns[status].length === 0 ? <p>No issues</p> : (
              board.columns[status].map((issue) => (
                <article key={issue._id}>
                  <h3>
                    <Link to={`/issues/${issue._id}`}>{issue.title} ({issue.number})</Link>
                  </h3>
                  <p>{issue.priority}</p>
                  <label>
                    Move issue
                    <select
                      aria-label={`Move ${issue.title}`}
                      value={issue.status}
                      disabled={board.sprint.status === 'completed'}
                      onChange={(event) => runBoardAction(() => moveSprintIssue(
                        board.sprint._id,
                        issue._id,
                        event.target.value,
                      ))}
                    >
                      {issueStatuses.map((nextStatus) => (
                        <option key={nextStatus} value={nextStatus}>{nextStatus}</option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    disabled={board.sprint.status === 'completed'}
                    onClick={() => runBoardAction(() => (
                      removeIssueFromSprint(board.sprint._id, issue._id)
                    ))}
                  >
                    Remove from sprint
                  </button>
                </article>
              ))
            )}
          </section>
        ))}
      </section>
    </main>
  );
}

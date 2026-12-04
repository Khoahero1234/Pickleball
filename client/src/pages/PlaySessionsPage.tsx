import { useEffect, useState, type FormEvent } from 'react';
import {
  deletePlaySession,
  getPlaySession,
  listPlaySessions,
  requestToJoin,
  savePlaySession,
  type PlaySession,
  type PlaySessionInput,
} from '../api/playSessions';

function selectedId() {
  return new URLSearchParams(window.location.search).get('session');
}

function sessionLink(id: number) {
  return `?session=${id}`;
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Unable to complete the request.';
}

interface SessionFormProps {
  session?: PlaySession;
  busy: boolean;
  onSave: (input: PlaySessionInput) => Promise<void>;
  onCancel: () => void;
}

function SessionForm({ session, busy, onSave, onCancel }: SessionFormProps) {
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const fields = new FormData(event.currentTarget);
    const venueOrArea = String(fields.get('venueOrArea') ?? '').trim();
    const date = String(fields.get('date') ?? '');
    const time = String(fields.get('time') ?? '');
    const spotsValue = String(fields.get('openSpots') ?? '').trim();
    const openSpots = Number(spotsValue);

    if (!venueOrArea || !date || !time) {
      setError('Enter a venue or area, a date, and a time.');
      return;
    }
    if (!spotsValue || !Number.isInteger(openSpots) || openSpots < 0 || openSpots > 2_147_483_647) {
      setError('Enter a whole number of open spots between 0 and 2,147,483,647.');
      return;
    }

    try {
      await onSave({ venueOrArea, date, time, openSpots });
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <fieldset disabled={busy}>
        <label>
          Venue or area
          <input name="venueOrArea" defaultValue={session?.venueOrArea} required />
        </label>
        <div className="form-row">
          <label>
            Date
            <input name="date" type="date" defaultValue={session?.date} required />
          </label>
          <label>
            Time
            <input name="time" type="time" defaultValue={session?.time} required />
          </label>
        </div>
        <label>
          Open spots
          <input name="openSpots" type="number" min="0" step="1" defaultValue={session?.openSpots} required />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <div className="actions">
          <button type="submit">{busy ? 'Saving…' : 'Save session'}</button>
          <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
        </div>
      </fieldset>
    </form>
  );
}

function JoinRequestForm({ sessionId, disabled }: { sessionId: number; disabled: boolean }) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const playerName = String(fields.get('playerName') ?? '').trim();
    if (!playerName) {
      setError('Enter a player name.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await requestToJoin(sessionId, playerName);
      setSubmitted(true);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) return <p role="status">Join request submitted.</p>;

  return (
    <form onSubmit={submit} noValidate>
      <fieldset disabled={disabled || submitting}>
        <label>
          Player name
          <input name="playerName" autoComplete="name" required />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <div className="actions">
          <button type="submit">{submitting ? 'Submitting…' : 'Request to join'}</button>
        </div>
      </fieldset>
    </form>
  );
}

export function PlaySessionsPage() {
  const [id, setId] = useState(selectedId);
  const [sessions, setSessions] = useState<PlaySession[] | null>(null);
  const [dateFilter, setDateFilter] = useState('');
  const [listError, setListError] = useState('');
  const [detail, setDetail] = useState<{ id: string; session?: PlaySession; error?: string }>();
  const [mode, setMode] = useState<'detail' | 'create' | 'edit'>('detail');
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [revision, setRevision] = useState(0);
  const current = detail?.id === id ? detail : undefined;
  const session = current?.session;
  const visibleSessions = dateFilter ? sessions?.filter((item) => item.date === dateFilter) : sessions;

  useEffect(() => {
    function restoreSelection() {
      setId(selectedId());
      setMode('detail');
      setDeleteError('');
    }
    window.addEventListener('popstate', restoreSelection);
    return () => window.removeEventListener('popstate', restoreSelection);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    listPlaySessions(signal).then((result) => {
      if (signal.aborted) return;
      setSessions(result);
      setListError('');
    }).catch((error: unknown) => {
      if (!signal.aborted) setListError(errorMessage(error));
    });
    return () => controller.abort();
  }, [revision]);

  useEffect(() => {
    if (id === null) return;
    const controller = new AbortController();
    const { signal } = controller;
    getPlaySession(id, signal).then((result) => {
      if (!signal.aborted) setDetail({ id, session: result });
    }).catch((error: unknown) => {
      if (!signal.aborted) setDetail({ id, error: errorMessage(error) });
    });
    return () => controller.abort();
  }, [id, revision]);

  function navigate(nextId: number | null) {
    const next = nextId === null ? null : String(nextId);
    if (selectedId() !== next) {
      window.history.pushState(null, '', nextId === null ? window.location.pathname : sessionLink(nextId));
    }
    setId(next);
    setMode('detail');
    setDeleteError('');
  }

  async function save(input: PlaySessionInput) {
    setBusy(true);
    try {
      const saved = await savePlaySession(input, mode === 'edit' ? session?.id : undefined);
      setDetail({ id: String(saved.id), session: saved });
      navigate(saved.id);
      setRevision((value) => value + 1);
    } finally {
      setBusy(false);
    }
  }

  async function remove(target: PlaySession) {
    if (!window.confirm(`Delete the session at ${target.venueOrArea}?`)) return;
    setBusy(true);
    setDeleteError('');
    try {
      await deletePlaySession(target.id);
      setDetail(undefined);
      navigate(null);
      setRevision((value) => value + 1);
    } catch (error) {
      setDeleteError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <header className="page-header">
        <h1>Play sessions</h1>
        <button type="button" disabled={busy || mode === 'create'} onClick={() => setMode('create')}>
          Create session
        </button>
      </header>

      <div className="layout">
        <section className="panel" aria-labelledby="list-heading">
          <h2 id="list-heading">Saved sessions</h2>
          <label>
            Date
            <input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.currentTarget.value)} />
          </label>
          {listError && <p role="alert" className="error">{listError}</p>}
          {!sessions && !listError && <p role="status">Loading sessions…</p>}
          {visibleSessions?.length === 0 && (
            <p role="status">{dateFilter ? 'No sessions match the selected date.' : 'No sessions saved yet.'}</p>
          )}
          {visibleSessions && visibleSessions.length > 0 && (
            <ul className="session-list">
              {visibleSessions.map((item) => (
                <li key={item.id}>
                  <a
                    href={sessionLink(item.id)}
                    aria-current={String(item.id) === id && mode !== 'create' ? 'page' : undefined}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      if (!busy) navigate(item.id);
                    }}
                  >
                    <strong>{item.venueOrArea}</strong>
                    <span>{item.date} · {item.time} · {item.openSpots} open</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel" aria-labelledby="detail-heading">
          <h2 id="detail-heading">
            {mode === 'create' ? 'Create session' : mode === 'edit' ? 'Edit session' : 'Session details'}
          </h2>
          {mode === 'create' && (
            <SessionForm key="create" busy={busy} onSave={save} onCancel={() => setMode('detail')} />
          )}
          {mode === 'edit' && session && (
            <SessionForm key={session.id} session={session} busy={busy} onSave={save} onCancel={() => setMode('detail')} />
          )}
          {mode === 'detail' && (
            <>
              {id === null && <p>Select a saved session to view its details.</p>}
              {id !== null && !current && <p role="status">Loading session…</p>}
              {current?.error && <p role="alert" className="error">{current.error}</p>}
              {session && (
                <>
                  <dl>
                    <dt>Venue or area</dt><dd>{session.venueOrArea}</dd>
                    <dt>Date</dt><dd>{session.date}</dd>
                    <dt>Time</dt><dd>{session.time}</dd>
                    <dt>Open spots</dt><dd>{session.openSpots}</dd>
                  </dl>
                  {session.openSpots === 0 && <p>Full</p>}
                  {deleteError && <p role="alert" className="error">{deleteError}</p>}
                  <div className="actions">
                    <button type="button" disabled={busy} onClick={() => setMode('edit')}>Edit session</button>
                    <button type="button" className="danger" disabled={busy} onClick={() => void remove(session)}>
                      {busy ? 'Deleting…' : 'Delete session'}
                    </button>
                  </div>
                  {session.openSpots > 0 && (
                    <JoinRequestForm key={session.id} sessionId={session.id} disabled={busy} />
                  )}
                </>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}

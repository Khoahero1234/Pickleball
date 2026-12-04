export interface PlaySessionInput {
  venueOrArea: string;
  date: string;
  time: string;
  openSpots: number;
}

export interface PlaySession extends PlaySessionInput {
  id: number;
}

const resource = '/api/play-sessions';

async function request(path: string, options?: RequestInit): Promise<Response> {
  const response = await fetch(`${resource}${path}`, options);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(typeof body?.error === 'string' ? body.error : `Request failed (${response.status}).`);
  }
  return response;
}

export async function listPlaySessions(signal: AbortSignal): Promise<PlaySession[]> {
  return (await request('', { signal })).json();
}

export async function getPlaySession(id: string, signal: AbortSignal): Promise<PlaySession> {
  return (await request(`/${encodeURIComponent(id)}`, { signal })).json();
}

export async function savePlaySession(input: PlaySessionInput, id?: number): Promise<PlaySession> {
  const response = await request(id === undefined ? '' : `/${id}`, {
    method: id === undefined ? 'POST' : 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return response.json();
}

export async function deletePlaySession(id: number): Promise<void> {
  await request(`/${id}`, { method: 'DELETE' });
}

export async function requestToJoin(id: number, playerName: string): Promise<void> {
  await request(`/${id}/join-requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerName }),
  });
}

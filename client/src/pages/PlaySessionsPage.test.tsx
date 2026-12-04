import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { getPlaySession, listPlaySessions, requestToJoin, type PlaySession } from '../api/playSessions';
import { PlaySessionsPage } from './PlaySessionsPage';

vi.mock('../api/playSessions', () => ({
  getPlaySession: vi.fn(),
  listPlaySessions: vi.fn(),
  requestToJoin: vi.fn(),
}));

const session: PlaySession = {
  id: 42,
  venueOrArea: 'Son Tra',
  date: '2027-01-15',
  time: '18:30',
  openSpots: 3,
};

afterEach(() => {
  vi.resetAllMocks();
  window.history.replaceState(null, '', '/');
});

it('renders the empty state after the session list loads', async () => {
  vi.mocked(listPlaySessions).mockResolvedValue([]);

  render(<PlaySessionsPage />);

  expect(await screen.findByText('No sessions saved yet.')).toBeVisible();
});

it('submits a join request for the selected session and shows confirmation', async () => {
  vi.mocked(listPlaySessions).mockResolvedValue([session]);
  vi.mocked(getPlaySession).mockResolvedValue(session);
  vi.mocked(requestToJoin).mockResolvedValue(undefined);

  render(<PlaySessionsPage />);
  fireEvent.click(await screen.findByRole('link', { name: /Son Tra/ }));

  const details = within(screen.getByRole('region', { name: 'Session details' }));
  fireEvent.change(await details.findByRole('textbox', { name: 'Player name' }), {
    target: { value: 'Linh Nguyen' },
  });
  fireEvent.click(details.getByRole('button', { name: 'Request to join' }));

  expect(await details.findByText('Join request submitted.')).toBeVisible();
  expect(requestToJoin).toHaveBeenCalledExactlyOnceWith(session.id, 'Linh Nguyen');
});

it('shows that a full session cannot be joined', async () => {
  const fullSession = { ...session, openSpots: 0 };
  vi.mocked(listPlaySessions).mockResolvedValue([fullSession]);
  vi.mocked(getPlaySession).mockResolvedValue(fullSession);

  render(<PlaySessionsPage />);
  fireEvent.click(await screen.findByRole('link', { name: /Son Tra/ }));

  const details = within(screen.getByRole('region', { name: 'Session details' }));
  expect(await details.findByText('Full')).toBeVisible();
  expect(details.queryByRole('button', { name: 'Request to join' })).not.toBeInTheDocument();
});

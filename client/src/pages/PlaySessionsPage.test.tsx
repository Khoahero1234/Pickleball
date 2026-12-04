import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { listPlaySessions } from '../api/playSessions';
import { PlaySessionsPage } from './PlaySessionsPage';

vi.mock('../api/playSessions', () => ({
  listPlaySessions: vi.fn(),
}));

it('renders the empty state after the session list loads', async () => {
  vi.mocked(listPlaySessions).mockResolvedValue([]);

  render(<PlaySessionsPage />);

  expect(await screen.findByText('No sessions saved yet.')).toBeTruthy();
});

import { expect, test } from '@playwright/test';

test('creates a session through the Vite proxy and reloads it from SQLite', async ({ page, request, baseURL }) => {
  const resource = '/api/play-sessions';
  const proxyUrl = new URL(resource, baseURL).href;
  const [list] = await Promise.all([
    page.waitForResponse((response) => response.url() === proxyUrl && response.request().method() === 'GET'),
    page.goto('/'),
  ]);
  expect(list.status()).toBe(200);
  expect(await list.json()).toEqual([]);

  await page.getByRole('button', { name: 'Create session' }).click();
  const form = page.locator('form');
  await form.getByLabel('Venue or area').fill('Son Tra');
  await form.getByLabel('Date').fill('2027-01-15');
  await form.getByLabel('Time').fill('18:30');
  await form.getByLabel('Open spots').fill('3');

  const [created] = await Promise.all([
    page.waitForResponse((response) => response.url() === proxyUrl && response.request().method() === 'POST'),
    form.getByRole('button', { name: 'Save session' }).click(),
  ]);
  expect(created.status()).toBe(201);
  const session = await created.json();
  expect(session).toEqual({
    id: expect.any(Number),
    venueOrArea: 'Son Tra',
    date: '2027-01-15',
    time: '18:30',
    openSpots: 3,
  });

  const direct = await request.get(`http://127.0.0.1:3100${resource}/${session.id}`);
  await expect(direct).toBeOK();
  expect(await direct.json()).toEqual(session);

  await expect(page).toHaveURL(new RegExp(`\\?session=${session.id}$`));
  await page.reload();
  await expect(page.getByRole('region', { name: 'Session details' }).getByText('Son Tra')).toBeVisible();
});

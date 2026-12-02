# PRD – PickleballProject (v1)

## 1. Goal

Help recreational pickleball players in Da Nang find suitable sessions and help organizers fill open spots when their usual group is short of players. The problem statement describes organizers asking friends or posting in local chat groups, where messages can get buried and venue, time, and availability details can end up spread across replies. The team still plans to validate this problem with local players and organizers.

## 2. Users & roles

The target users are recreational pickleball players in Da Nang who want to play at a specific time and do not have enough people in their usual group.

| Role | Description | What they can do in the product |
| --- | --- | --- |
| Session organizer | A recreational player arranging a session and looking to fill open spots. | Manage a session, review and confirm join requests, and mark the session as full. |
| Player | A recreational player looking for a session that fits their schedule and location. | Browse and filter sessions, request to join, and see when their request is confirmed. |

## 3. User stories & acceptance criteria

All five stories are Must priorities for the product. US-01 is the M1 implementation scope. US-02 through US-05 are planned for later implementation.

### US-01 (Must) – Manage a play session

**As a** session organizer, **I want to** create, view, edit, and delete a PlaySession **so that** players can see accurate session information.

- **US-01-AC1** — **Given** the organizer has valid venue or area, date, time, and open-spot values, **when** they submit the creation form, **then** the new session appears in the session list.
- **US-01-AC2** — **Given** two distinct sessions are saved, **when** the organizer opens the session list, **then** both sessions appear as separate entries.
- **US-01-AC3** — **Given** a session appears in the list, **when** the organizer opens it, **then** the detail view shows its saved venue or area, date, time, and number of open spots.
- **US-01-AC4** — **Given** a session is saved, **when** the organizer changes its time to another valid value and saves, **then** the detail view shows the updated time and the other saved values.
- **US-01-AC5** — **Given** the organizer has saved an update, **when** they refresh the detail page, **then** the page still displays the updated value.
- **US-01-AC6** — **Given** a session is saved, **when** the organizer deletes it through the web UI, **then** it disappears from the list and its detail view no longer returns the session.
- **US-01-AC7** — **Given** a create or edit submission contains invalid data, such as a nonnumeric open-spot count, **when** it is submitted, **then** the web UI shows a validation error, the REST API rejects the invalid payload if sent directly, and no new or modified record is persisted.

### US-02 (Must) – Find a suitable session

**As a** player, **I want to** browse sessions and filter them by date or area **so that** I can find a session that fits my schedule and location.

- **US-02-AC1** — **Given** two sessions are available to browse, **when** the player opens the session list without filters, **then** both sessions appear and can be opened.
- **US-02-AC2** — **Given** the list includes sessions on different dates, **when** the player selects a date filter, **then** the results show the sessions on that date and omit sessions on other dates.
- **US-02-AC3** — **Given** the list includes sessions in different areas, **when** the player selects an area filter, **then** the results show the sessions in that area and omit sessions in other areas.

### US-03 (Must) – Request to join

**As a** player, **I want to** send a join request for a session with an open spot **so that** the organizer can consider me.

- **US-03-AC1** — **Given** a session has an open spot and is accepting requests, **when** the player sends a join request, **then** the request is recorded for that session and the player sees that it was submitted.
- **US-03-AC2** — **Given** a session is marked full, **when** the player opens its details, **then** the page shows that the session is full and provides no way to send a join request.

### US-04 (Must) – Confirm a participant

**As a** session organizer, **I want to** view and confirm join requests **so that** players know whether they can participate.

- **US-04-AC1** — **Given** a session has two submitted join requests, **when** the organizer views its requests, **then** both requests appear for that session.
- **US-04-AC2** — **Given** an organizer is viewing two unconfirmed requests for a session, **when** they confirm one request, **then** that request is shown as confirmed to the organizer and to the player who submitted it, while the other request remains unconfirmed.

### US-05 (Must) – Close a full session

**As a** session organizer, **I want to** mark a session as full **so that** it stops accepting new join requests.

- **US-05-AC1** — **Given** a session is accepting join requests, **when** the organizer marks it as full, **then** the session is shown as full when its details are opened again.
- **US-05-AC2** — **Given** a player opened the session while it was accepting requests and the organizer has since marked it as full, **when** the player submits a request from the earlier view, **then** no new join request is recorded.

## 4. Data model (first version)

| Entity | Confirmed fields | Relations |
| --- | --- | --- |
| PlaySession | Venue or area, date, time, number of open spots. | Ownership and join-request relations are open design questions. |

## 5. Main screens / flow

### M1 scope

M1 implements US-01 only. It delivers full PlaySession CRUD through a web UI and REST API, with session records persisted in SQLite.

1. Open the session list to see saved sessions.
2. Open the create form, enter session information, and save the session.
3. Open a saved session from the list to view its details, edit and save it, or delete it.

### Later product flow

A player browses sessions, filters by date or area, opens a suitable session, and sends a join request. The organizer views and confirms requests. The player can see that their request is confirmed. The organizer can mark the session as full to stop new requests.

## 6. Non-functional requirements

- **Persistence** — A saved session change remains visible after a page refresh, as checked by US-01-AC5.

## 7. Out of scope

- Court booking
- Payments
- Chat
- Push notifications

## 8. Constraints

- Use the Lab 02 stack of React, Vite, TypeScript, Express, Prisma, SQLite, Zod, and npm workspaces.

## 9. Open questions

- Is M1 a local demo without login? What authentication, if any, is needed in M1 and in later milestones?
- Who can edit or delete a session, and how should organizer ownership and permissions be represented?
- What additional PlaySession fields are needed, including how records are identified? Should venue and area be separate fields, and how should area filtering work for a venue-only entry?
- Which fields are required, and what validation rules should apply to location, date, time, and open spots, including whether sessions in the past or zero open spots are allowed?
- How should a join request identify the player, and how should the player see that it was confirmed?
- How should repeated join requests from the same player for the same session be handled?
- Does confirming a request change the number of open spots? If so, when and by how much?
- Can a full session be reopened? If so, who can reopen it and under what conditions?
- How should organizers handle cancellations and no-shows? How often do plans change?
- Are date and area the most useful filters for players?
- Do local players and organizers experience the problems described in the problem statement, and will enough organizers post in the same area to keep listings useful?

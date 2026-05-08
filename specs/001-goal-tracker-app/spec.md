# Feature Specification: Do It — Goal Tracking App

**Feature Branch**: `001-goal-tracker-app`  
**Created**: 2026-05-08  
**Status**: Draft  
**Input**: User description: "initial app setup - This application is a goal tracking web app called do it. There should be two columns: a left one where current goals are shown along with how many days left the user has to achieve the goal and a right one where completed goals are. Each goal can be checked using a checkbox and then either moved to the completed column or permanently deleted. To add new goals, a user can click on a button to open a new goal form in a modal title and end date fields. Goals reaching their end date within 3 days are highlighted. For the UI theme, use the design files in /design/orange folders. For storage, use an environment variable to switch between localStorage (demo mode) and Postgres (production mode)"

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — View and Manage Current Goals (Priority: P1)

A user opens the app and immediately sees all their active (incomplete) goals in the left column. Each goal shows its title and the number of days remaining until its end date. Goals expiring within 3 days are visually highlighted to draw attention. The user can check a goal's checkbox to mark it for action, then choose to either move it to the completed column or permanently delete it.

**Why this priority**: This is the core loop of the app — without the ability to view, track, and act on goals, the app has no value. All other features depend on goals existing and being manageable.

**Independent Test**: Load the app with pre-seeded goals. Verify goals appear in the left column with countdown labels, urgent goals are highlighted, and checking a goal enables move/delete actions.

**Acceptance Scenarios**:

1. **Given** the app has active goals, **When** the user opens the app, **Then** the left column displays each goal's title and the number of days remaining (e.g., "5 days left").
2. **Given** an active goal whose end date is 3 or fewer days away, **When** the user views the left column, **Then** that goal is visually highlighted (e.g., distinct background or accent color) to signal urgency.
3. **Given** a goal is checked via its checkbox, **When** the user selects "Mark Complete," **Then** the goal disappears from the left column and appears in the right (completed) column.
4. **Given** a goal is checked via its checkbox, **When** the user selects "Delete," **Then** the goal is permanently removed from both columns and cannot be recovered.
5. **Given** a goal with 0 days remaining (end date is today or past), **When** the user views the left column, **Then** the goal is highlighted as urgent and still appears in the active column until the user acts on it.

---

### User Story 2 — Add a New Goal (Priority: P2)

A user clicks an "Add Goal" button to open a modal form. They enter a title and an end date, then submit to create the goal. The new goal immediately appears in the left column with the correct days-remaining countdown.

**Why this priority**: Without goal creation, the app cannot be seeded with meaningful data. This story is the entry point for all user data.

**Independent Test**: Starting from an empty state, click "Add Goal," fill in title and end date, submit, and confirm the goal appears in the left column with a correct countdown.

**Acceptance Scenarios**:

1. **Given** the user is on the main dashboard, **When** they click the "Add Goal" button, **Then** a modal opens containing a title field and an end date field.
2. **Given** the modal is open with a valid title and end date, **When** the user submits the form, **Then** the modal closes and the new goal appears in the left column with the correct days-remaining label.
3. **Given** the modal is open, **When** the user submits without entering a title, **Then** the form displays a validation error and does not create the goal.
4. **Given** the modal is open, **When** the user submits without selecting an end date, **Then** the form displays a validation error and does not create the goal.
5. **Given** the modal is open, **When** the user clicks Cancel or closes the modal, **Then** no goal is created and the dashboard state is unchanged.

---

### User Story 3 — View Completed Goals (Priority: P3)

A user views the right column to see all goals they have marked as complete. Completed goals show their title, giving the user a sense of accomplishment and a record of progress.

**Why this priority**: This is a supporting feature that adds motivational value. The app functions without it, but it greatly enhances the user experience by providing a history of achievement.

**Independent Test**: Mark at least one goal as complete, then verify it appears in the right column and no longer appears in the left column.

**Acceptance Scenarios**:

1. **Given** a goal has been marked complete, **When** the user views the dashboard, **Then** the goal appears in the right (completed) column and is absent from the left (active) column.
2. **Given** no goals have been completed yet, **When** the user views the right column, **Then** an empty state message is displayed (e.g., "No completed goals yet").
3. **Given** multiple completed goals exist, **When** the user views the right column, **Then** all completed goals are listed.

---

### User Story 4 — Storage Mode Configuration (Priority: P4)

An operator configures the app's storage backend via an environment variable before deployment. In demo mode (localStorage), goals persist in the user's browser only. In production mode (Postgres), goals persist server-side and survive across sessions and devices.

**Why this priority**: This is an infrastructure concern that does not affect day-to-day user interactions but is critical for deployment flexibility.

**Independent Test**: Configure the environment variable to demo mode, add goals, refresh the browser, and confirm goals persist. Configure to production mode and confirm goals are saved to and retrieved from the database.

**Acceptance Scenarios**:

1. **Given** the storage environment variable is set to demo mode, **When** the user adds or modifies goals, **Then** all data is stored in the browser's localStorage and persists across page refreshes.
2. **Given** the storage environment variable is set to production mode, **When** the user adds or modifies goals, **Then** all data is stored in and retrieved from a Postgres database.
3. **Given** the storage mode is switched via the environment variable and the app restarts, **When** the user opens the app, **Then** the correct backend is used without any code changes.

---

### Edge Cases

- What happens when a goal's end date has already passed when the app loads? (It remains in the active column, highlighted as urgent/overdue, until the user acts on it.)
- What happens when the user checks a goal but then unchecks it before taking action? (The goal returns to its normal, non-selected state with no changes persisted.)
- What happens when the end date entered in the form is in the past? (The goal is accepted but immediately appears highlighted as urgent in the active column.)
- What happens when localStorage is unavailable (e.g., private browsing with storage restrictions)? (The app displays an informative error rather than silently failing.)
- What happens with a very long goal title? (The title truncates gracefully within the card without breaking the layout.)
- What happens if there are no active goals? (The left column displays an empty state message encouraging the user to add their first goal.)

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST display a two-column layout: the left column for active goals and the right column for completed goals.
- **FR-002**: Each active goal MUST display its title and the number of days remaining until its end date (e.g., "5 days left," "1 day left," "0 days left").
- **FR-003**: Active goals with an end date within 3 calendar days (inclusive of the current day and past-due goals) MUST be visually highlighted to signal urgency.
- **FR-004**: Each active goal MUST have a checkbox; when checked, the user MUST be presented with options to mark the goal complete or permanently delete it.
- **FR-005**: The app MUST provide an "Add Goal" button that opens a modal form containing a title text field and an end date field.
- **FR-006**: The modal form MUST prevent submission and display inline validation errors when the title field is empty or the end date field is blank.
- **FR-007**: Upon successful form submission, the new goal MUST immediately appear in the active goals column with the correct days-remaining value without requiring a page reload.
- **FR-008**: Marking a goal complete MUST move it from the active column to the completed column and persist that state in the configured storage backend.
- **FR-009**: Deleting a goal MUST permanently remove it from all views with no recovery mechanism.
- **FR-010**: The visual design MUST follow the "Radiant Editorial" orange design system: warm cream/orange color palette, gradient primary action buttons, rounded interactive elements, tonal layering for section separation (no 1px divider lines), and Plus Jakarta Sans typography.
- **FR-011**: The storage backend MUST be switchable via a single environment variable: one value activates browser localStorage (demo mode) and another activates Postgres (production mode).
- **FR-012**: The app MUST function fully in demo mode without any server-side infrastructure or network requests.

### Key Entities

- **Goal**: Represents a single user objective. Key attributes: title (text), end date (date), status (active or completed), creation timestamp. The days-remaining value is derived at runtime from the end date and the current date.
- **Storage Adapter**: An abstraction that routes all read/write operations to either localStorage or Postgres depending on the configured environment variable. Transparent to the user.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can add a new goal — from clicking "Add Goal" to seeing it in the active list — in under 30 seconds.
- **SC-002**: The days-remaining label on every goal accurately reflects the current calendar date each time the app is loaded.
- **SC-003**: 100% of active goals expiring within 3 days are visually distinguished from non-urgent goals without any user action required.
- **SC-004**: A goal marked complete transitions from the active column to the completed column without a page reload.
- **SC-005**: The app loads and is fully interactive in demo mode without any network requests to a backend server.
- **SC-006**: Switching the storage environment variable and restarting the app results in the correct backend being used, verifiable by data persisting as expected for the selected mode.
- **SC-007**: The visual presentation matches the orange/cream "Radiant Editorial" design system, including warm background tones, gradient primary actions, rounded interactive elements, and no hard borders between sections.

---

## Assumptions

- A single user context is assumed — there is no authentication, login, or multi-user support in this initial version.
- The two-column layout targets desktop and tablet viewports; mobile responsiveness is a secondary concern for this initial release.
- In demo mode, goals are stored per browser; there is no cross-device synchronization.
- The "days remaining" calculation uses whole calendar days, counting from the current local date to the end date (not hours or minutes).
- Completed goals are read-only in the right column — there is no ability to un-complete or edit them in this initial version.
- In production mode, a Postgres database is already provisioned and its connection details are supplied via the environment variable; the app does not manage database creation or migrations autonomously.
- The app is a single-page web application; no native mobile shell or app store deployment is required.
- End dates are selected via a standard date picker input; time-of-day precision is not relevant.

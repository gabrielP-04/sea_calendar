# SEA Shared Calendar — Project Specification

## 1. Project Overview

Build a web application called **SEA Shared Calendar** for the Spanish Entrepreneurship Association (SEA).

SEA consists of multiple university entrepreneurship clubs. The purpose of this application is to centralize events from all clubs into a single shared calendar.

Users should be able to:
- View events from all SEA clubs.
- Filter events by club.
- Navigate between months.
- View event details.
- Create, edit and delete events.

The application should prioritize simplicity, usability, and a polished user experience.

This is a hackathon MVP. Avoid unnecessary complexity.

## 2. Scope and Constraints

### In scope
- Monthly calendar view.
- Navigation between months.
- Global calendar containing events from all clubs.
- Filtering by club.
- Visual distinction between clubs using colors.
- Event details.
- Event creation.
- Event editing.
- Event deletion.
- Persistent storage in AWS DynamoDB.
- REST API connected to the frontend.

### Out of scope
- User registration and authentication.
- User management.
- Roles and permissions.
- Authorization and multi-tenant security.
- Event registration and attendee management.
- Notifications and reminders.
- Google Calendar integration.
- Payment functionality.
- Chat or messaging.

There is no authentication in this MVP. All CRUD endpoints are accessible without login. This is a deliberate hackathon simplification and must not be considered production-ready.

## 3. Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- FullCalendar React

### Backend
- AWS Lambda
- Node.js with TypeScript
- Amazon API Gateway HTTP API
- AWS SDK for JavaScript v3

### Database
- Amazon DynamoDB

### Infrastructure and deployment
- AWS SAM for infrastructure as code.
- AWS Amplify Hosting for the frontend.
- GitHub for version control.

Do not introduce additional infrastructure services unless strictly necessary.

## 4. Functional Requirements

### FR-01: Global Calendar

The application must display a monthly calendar containing events from all SEA clubs.

Requirements:
- Display events on their corresponding dates.
- Show event title and club identity.
- Use a different consistent color for each club.
- Allow navigation to previous and next months.
- Provide a button to return to the current date.
- Load events dynamically from the backend.

### FR-02: Club Filtering

Users must be able to filter events by club.

Requirements:
- Display a list of available clubs.
- Allow selecting one or multiple clubs.
- Allow clearing all filters.
- Update the calendar immediately when filters change.
- Show all clubs' events by default.

For the MVP, use a predefined club configuration in the frontend. Do not build a club management system.

Initial example clubs:
- UCM
- UPM
- UC3M
- Other SEA clubs

These are demo configuration values, not an exhaustive official club list.

### FR-03: Event Details

Clicking an event must open a detail modal or panel.

Display:
- Event title.
- Description.
- Club.
- Start date and time.
- End date and time.
- Location.
- Category.

### FR-04: Create Event

Provide a form to create an event.

Required fields:
- Title.
- Club.
- Start date and time.
- End date and time.

Optional fields:
- Description.
- Location.
- Category.

Validation:
- Title cannot be empty.
- Club must be selected.
- End date/time must be after start date/time.
- Dates must be valid.
- Display understandable validation errors.

After successful creation, update the calendar without requiring a full page reload.

### FR-05: Edit Event

Users must be able to edit all event fields.

The form should be prefilled with the existing event information.

After successful editing, update the calendar.

### FR-06: Delete Event

Users must be able to delete events.

Before deletion, display a confirmation dialog.

After successful deletion, remove the event from the calendar.

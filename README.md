# CloudOps — Incident Management System

Full-stack MERN application built for the **Software Developer Internship Assessment at Frigga Cloud Labs**. CloudOps provides IT and DevOps teams with a centralized console to report, monitor, assign, filter, and resolve technical incidents.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Problem Statement](#problem-statement)
3. [Features](#features)
4. [Technologies](#technologies)
5. [Architecture](#architecture)
6. [Folder Structure](#folder-structure)
7. [Installation](#installation)
8. [Environment Variables](#environment-variables)
9. [Frontend & Backend Commands](#frontend--backend-commands)
10. [API Documentation](#api-documentation)
11. [Actual Testing Results](#actual-testing-results)
12. [Screenshots (Placeholders)](#screenshots-placeholders)
13. [Deployment (Placeholders)](#deployment-placeholders)
14. [Known Limitations](#known-limitations)
15. [Code0 AI Development Activities (Placeholders)](#code0-ai-development-activities-placeholders)

---

## Project Overview

CloudOps is organized as a separated client/server MERN repository:
- **`server/`**: Express.js REST API backed by Mongoose and MongoDB Atlas, featuring request validation, centralized error formatting, a health-check endpoint, and automated endpoint tests.
- **`client/`**: React + Vite single-page SaaS dashboard using React Router and Axios, featuring a dark navy navigation sidebar, KPI summary cards, searchable/filterable incident table, reusable create/edit forms, confirmation modal, and incident detail views.

---

## Problem Statement

IT and operations teams often track outages and technical disruptions across fragmented spreadsheets, chat threads, or email chains. Without a single source of truth, incidents lack consistent severity classification, clear ownership, accurate status counts, and traceable creation/update timestamps. CloudOps centralizes incident intake, triage, assignment, and resolution into one responsive web application.

---

## Features

- **Operations Dashboard**: Displays Total, Open, In Progress, and Resolved incident counts aggregated from backend records; KPI cards double as quick status filters.
- **Full Incident CRUD**:
  - **Create**: Report new incidents with client- and server-side validation (`title`, `serviceName`, `category`, `priority`, `status`, `assignedTo`, `description`).
  - **Read**: View all incidents sorted newest first, or inspect an individual incident on its dedicated details page.
  - **Update**: Edit any incident via a pre-populated form, or trigger one-click `Start Progress` / `Mark Resolved` status updates from the details page.
  - **Delete**: Remove incidents safely through a confirmation modal (`ConfirmModal`).
- **Search & Filtering**: Debounced title search plus Status (`Open`, `In Progress`, `Resolved`) and Priority (`Low`, `Medium`, `High`, `Critical`) filters, with `Clear Filters`.
- **Timestamps**: Automatic `createdAt` and `updatedAt` timestamps stored by Mongoose and formatted in both the table and details view.
- **Live API & DB Health Indicator**: Sidebar health pill polls `/api/health` and distinguishes between `API: Connected`, `API: Connected (DB Down)`, and `API: Offline`.
- **Resilient UX States**: Dedicated loading spinner, empty state prompts, inline field validation errors, and error banners with retry actions.
- **Responsive Design**: Desktop dark navy sidebar collapses into a slide-out mobile drawer (`<= 900px`), and the incident table stacks into mobile cards (`<= 720px`).

---

## Technologies

| Layer | Technology / Package | Version / Spec |
| --- | --- | --- |
| Runtime | Node.js | `v24.14.1` (verified locally) |
| Backend Framework | Express.js | `^4.21.2` |
| Database & ODM | MongoDB Atlas / Mongoose | `^8.9.5` |
| Backend Utilities | `cors`, `dotenv` | `^2.8.5`, `^16.4.7` |
| Backend Testing | `node:test`, `supertest` | Built-in / `^7.0.0` |
| Frontend Library | React & React DOM | `^18.3.1` |
| Build Tool | Vite (`@vitejs/plugin-react`) | `^6.0.7` (`^4.3.4`) |
| Routing | React Router (`react-router-dom`) | `^7.1.1` |
| HTTP Client | Axios | `^1.7.9` |
| Styling | Custom CSS (`client/src/index.css`) | — |

---

## Architecture

```text
+-----------------------------------+        HTTP / JSON (Axios)        +-------------------------------------+
|        React + Vite Client        |  <----------------------------->  |       Express.js REST Server        |
|  - Pages (Dashboard, Details,     |    Dev proxy: /api -> :5000       |  - Routes (/api/health,             |
|    Create, Edit)                  |    or VITE_API_URL                |    /api/incidents, /stats)          |
|  - Hooks (useIncidents,           |                                   |  - Middleware (validateIncident,    |
|    useIncident, useDebounce)      |                                   |    errorHandler, cors)              |
|  - Services (apiClient,           |                                   |  - Controllers (incidentController) |
|    incidentService)               |                                   +------------------+------------------+
+-----------------------------------+                                                      |
                                                                                           | Mongoose ODM
                                                                                           v
                                                                        +-------------------------------------+
                                                                        |       MongoDB Atlas Database        |
                                                                        |  - incidents collection             |
                                                                        |  - timestamps & indexes             |
                                                                        +-------------------------------------+
```

- **Security Boundary**: Database credentials (`MONGO_URI`) live strictly in `server/.env` and are never referenced or bundled in `client/`.
- **App vs. Server Separation**: `server/app.js` exports the Express application independently from `server/server.js` so `supertest` can exercise routes without binding a port.

---

## Folder Structure

```text
CloudOps-Incident-Manager/
├── .gitignore
├── README.md
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── app.js
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── incidentController.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── validateIncident.js
│   ├── models/
│   │   └── Incident.js
│   ├── routes/
│   │   └── incidentRoutes.js
│   └── tests/
│       └── incident.test.js
└── client/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── Badges.jsx
        │   ├── ConfirmModal.jsx
        │   ├── FilterBar.jsx
        │   ├── IncidentForm.jsx
        │   ├── IncidentTable.jsx
        │   ├── Sidebar.jsx
        │   ├── StateFeedback.jsx
        │   └── SummaryCards.jsx
        ├── constants/
        │   └── incidents.js
        ├── hooks/
        │   ├── useDebounce.js
        │   ├── useIncident.js
        │   └── useIncidents.js
        ├── pages/
        │   ├── CreateIncidentPage.jsx
        │   ├── DashboardPage.jsx
        │   ├── EditIncidentPage.jsx
        │   ├── IncidentDetailsPage.jsx
        │   └── NotFoundPage.jsx
        └── services/
            ├── apiClient.js
            └── incidentService.js
```

---

## Installation

### Prerequisites
- Node.js (tested with `v24.14.1`) and npm (tested with `11.12.1`)
- A MongoDB Atlas cluster connection string

### Steps

1. Install backend dependencies:
   ```bash
   cd server
   npm install
   ```

2. Install frontend dependencies:
   ```bash
   cd ../client
   npm install
   ```

3. Create `server/.env` from `server/.env.example` and add your MongoDB Atlas `MONGO_URI`.
4. (Optional) Create `client/.env` from `client/.env.example` to override the API base URL.

---

## Environment Variables

### Backend (`server/.env`)

Template provided in [`server/.env.example`](server/.env.example):

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | Port the Express server listens on |
| `NODE_ENV` | No | `development` | Environment mode (`development` or `production`) |
| `MONGO_URI` | **Yes** | — | MongoDB Atlas connection string (`mongodb+srv://...`) |
| `CLIENT_ORIGIN` | No | `*` | Allowed CORS origin(s), e.g., `http://localhost:5173` |

### Frontend (`client/.env`)

Template provided in [`client/.env.example`](client/.env.example):

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `/api` | Backend base URL (`http://localhost:5000/api` or Vite dev proxy `/api`) |

---

## Frontend & Backend Commands

### Backend (`server/`)

| Command | Action |
| --- | --- |
| `npm --prefix server run dev` | Start Express server with Node `--watch` auto-reload |
| `npm --prefix server start` | Start Express server in standard mode |
| `npm --prefix server test` | Run backend test suite (`node --test tests/incident.test.js`) |

### Frontend (`client/`)

| Command | Action |
| --- | --- |
| `npm --prefix client run dev` | Start Vite dev server on `http://localhost:5173` |
| `npm --prefix client run build` | Build production bundle into `client/dist/` |
| `npm --prefix client run preview` | Preview production build locally |

---

## API Documentation

Base URL (local): `http://localhost:5000/api`

### Endpoints

| Method | Endpoint | Description | Success Status |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Service health & MongoDB connection state | `200 OK` |
| `GET` | `/api/incidents/stats` | Aggregated counts: `{ total, open, inProgress, resolved }` | `200 OK` |
| `GET` | `/api/incidents` | List incidents sorted newest first (`?search=`, `?status=`, `?priority=`) | `200 OK` |
| `GET` | `/api/incidents/:id` | Fetch a single incident by MongoDB ObjectId | `200 OK` |
| `POST` | `/api/incidents` | Create a new incident | `201 Created` |
| `PUT` | `/api/incidents/:id` | Update one or more fields on an existing incident | `200 OK` |
| `DELETE` | `/api/incidents/:id` | Permanently delete an incident by ID | `200 OK` |

### Incident Schema & Validation Rules

| Field | Type | Rules / Allowed Values |
| --- | --- | --- |
| `title` | String | Required on create; trimmed; `3–120` characters |
| `description` | String | Required on create; trimmed; `10–2000` characters |
| `serviceName` | String | Required on create; trimmed; `1–80` characters |
| `category` | String | Required on create; trimmed; `1–60` characters |
| `priority` | String | Enum: `Low`, `Medium` (default), `High`, `Critical` |
| `status` | String | Enum: `Open` (default), `In Progress`, `Resolved` |
| `assignedTo` | String | Optional; trimmed; max `80` characters; blank defaults to `"Unassigned"` |
| `createdAt` | Date | Auto-generated by Mongoose |
| `updatedAt` | Date | Auto-updated by Mongoose |

### Error Status Codes
- `400 Bad Request`: Validation error (`errors` array with `{ field, message }`), malformed JSON, invalid `ObjectId`, or invalid query filter (`?status=`, `?priority=`, non-string `?search=`).
- `404 Not Found`: Incident ID not found or unknown API route.
- `413 Payload Too Large`: JSON body exceeds `100kb`.
- `500 Internal Server Error`: Unexpected server/database failure (stack trace omitted outside `development`).

---

## Actual Testing Results

All automated checks below were executed on the current codebase after the final edits:

1. **Backend API & Validation Suite (`npm --prefix server test`)**:
   - **Result**: **18 passed, 0 failed, 0 skipped** across **8 suites** (`1859.61ms`).
   - **Verified**: `GET /api/health` (including absence of `x-powered-by`), `POST /api/incidents` (`201`, defaults, `400` validation & malformed JSON), `GET /api/incidents` (`200`, newest-first sorting, regex-safe title search, status/priority filters, `400` invalid filters & non-string search), `GET /api/incidents/stats` (`200`), `GET /api/incidents/:id` (`200`, `400`, `404`), `PUT /api/incidents/:id` (`200`, blank `assignedTo` normalization to `'Unassigned'`, `400`, `404`), `DELETE /api/incidents/:id` (`200`, `400`, `404`), unknown route `404`, Mongoose `ValidationError`/`CastError` formatting, and missing `MONGO_URI` guard.
   - **Scope Note**: Uses an in-memory `Incident` persistence stub in `server/tests/incident.test.js` backed by real Mongoose `validateSync()` schema checks and `supertest` HTTP calls.
2. **Frontend Production Build (`npm --prefix client run build`)**:
   - **Result**: **Passed** (`118` modules transformed into `client/dist/` in `2.33s`).
3. **Headless Browser End-to-End Verification (Google Chrome CDP against `client/dist` + `server/app.js`)**:
   - **Result**: **10/10 E2E scenarios passed** (`PASS 1` through `PASS 10`).
   - **Verified**: API health badge, empty state, Create form validation, Create `POST` + Details timestamps, `Start Progress` & `Mark Resolved` quick actions, Edit form pre-population & `Save Changes`, KPI card filter, title search + clear search, priority filter + `Clear Filters`, Delete modal `Cancel` & `Confirm Delete`, `/incidents` route, `Refresh`, `View` link, form `Cancel`, and mobile responsive drawer (`375×812`).
   - **Scope Note**: Run against `server/app.js` with the in-memory `Incident` persistence stub.
4. **Frontend Credential Scan (`Select-String` across `client/`)**:
   - **Result**: **Passed** (`0` occurrences of `MONGO_URI`, `mongodb+srv`, or `mongodb://`).
5. **Live MongoDB Atlas Startup Check (`node server/server.js`)**:
   - **Result**: **Failed as expected (Exit Code `1`)** — `Failed to start server: MONGO_URI environment variable is required to connect to MongoDB.` because `server/.env` has not been created in this environment yet.

---

## Screenshots (Placeholders)

> **Status**: Pending local run with a live MongoDB Atlas `.env` and manual screenshot capture.

- **Operations Dashboard (Desktop)**: `[Placeholder: Add screenshot after running locally with MongoDB Atlas]`
- **Create / Edit Incident Form**: `[Placeholder: Add screenshot after capturing form validation and submission]`
- **Incident Details & Timestamps View**: `[Placeholder: Add screenshot after capturing details page]`
- **Delete Confirmation Modal**: `[Placeholder: Add screenshot after capturing confirmation modal]`
- **Responsive Mobile Layout**: `[Placeholder: Add screenshot after capturing <= 720px mobile view]`

---

## Deployment (Placeholders)

> **Status**: Application has not been deployed yet.

- **Frontend Live URL**: `[Pending Deployment — Add Vercel / Netlify URL once deployed]`
- **Backend API Live URL**: `[Pending Deployment — Add Render / Railway / Cloud URL once deployed]`
- **Database Hosting**: `[Pending Configuration — MongoDB Atlas Cluster Details]`

---

## Known Limitations

1. **Live MongoDB Atlas Connectivity Not Yet Verified**: Because `server/.env` with a live `MONGO_URI` is not configured in this workspace, automated tests used an in-memory persistence stub backed by Mongoose `validateSync()`. End-to-end persistence, Atlas network/TLS connectivity, and `Incident.aggregate` against a live MongoDB Atlas cluster remain to be verified locally with your `server/.env`.
2. **No Authentication or Role-Based Access Control (RBAC)**: All incident routes and dashboard actions are open without login/JWT protection.
3. **No Dedicated Frontend Component Unit Test Suite**: UI workflows were verified end-to-end with headless Chrome against `client/dist` rather than a `vitest` / `@testing-library/react` unit test suite.
4. **No Pagination**: `GET /api/incidents` returns all matching incidents; pagination (`?page=&limit=`) should be added for large incident volumes.

---

## Code0 AI Development Activities (Placeholders)

> **Notice**: No verified Code0 usage logs exist in this repository yet. The five sections below are structured placeholders to be completed only after running and verifying corresponding Code0 activities.

### Activity 1 — Project Architecture & Planning
- **Status**: `[Pending Verification]`
- **Prompt / Goal**: `[Placeholder: Record the verified Code0 prompt used for architecture & folder planning]`
- **Artifacts / Files Affected**: `[Placeholder: List verified files]`
- **Verified Outcome**: `[Placeholder: Summarize verified output]`

### Activity 2 — Backend REST API & Validation
- **Status**: `[Pending Verification]`
- **Prompt / Goal**: `[Placeholder: Record the verified Code0 prompt used for Express, Mongoose & tests]`
- **Artifacts / Files Affected**: `[Placeholder: List verified files]`
- **Verified Outcome**: `[Placeholder: Summarize verified output and test counts]`

### Activity 3 — React SaaS Frontend & UI Components
- **Status**: `[Pending Verification]`
- **Prompt / Goal**: `[Placeholder: Record the verified Code0 prompt used for Vite, React Router & Axios UI]`
- **Artifacts / Files Affected**: `[Placeholder: List verified files]`
- **Verified Outcome**: `[Placeholder: Summarize verified build & UI checks]`

### Activity 4 — Full-Stack Integration & MongoDB Atlas Wiring
- **Status**: `[Pending Verification]`
- **Prompt / Goal**: `[Placeholder: Record the verified Code0 prompt used for frontend-backend-Atlas integration]`
- **Artifacts / Files Affected**: `[Placeholder: List verified files]`
- **Verified Outcome**: `[Placeholder: Summarize verified CRUD & Atlas connectivity results]`

### Activity 5 — Code Review, Bug Fixes & Verification
- **Status**: `[Pending Verification]`
- **Prompt / Goal**: `[Placeholder: Record the verified Code0 prompt used for security, bug & test review]`
- **Artifacts / Files Affected**: `[Placeholder: List verified files]`
- **Verified Outcome**: `[Placeholder: Summarize verified fixes & final test status]`

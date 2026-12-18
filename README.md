# DevFlow – Software Development Lifecycle & Engineering Workflow Management Platform

DevFlow is a MERN-stack application that helps software teams manage projects, collaborate with team members, track development issues, organize sprints, and monitor engineering progress through a centralized dashboard.

## Features

### Authentication and access control
- User registration and login.
- Short-lived JWT authentication using HttpOnly cookies.
- CSRF protection and request-origin validation.
- Owner and member roles.
- Project-scoped access control.

### Project management
- Create and manage projects.
- Assign project owners and members.
- Add, update roles, and remove project members.
- Archive and restore projects.

### Issue tracking
- Create, view, update, and delete project issues.
- Track issue status and priority.
- Assign issues to project members.
- Filter and paginate issue lists.
- Validate project membership and issue relationships.

### Sprint and Kanban management
- Create, edit, start, and complete sprints.
- Add eligible project issues to a sprint.
- Move issues across backlog, todo, in-progress, and done columns.
- Return issues to the project backlog.
- Enforce project and sprint membership rules.

### Engineering dashboard
- View project, issue, and sprint summaries.
- Monitor issue status and priority distributions.
- View project-level summaries.
- Restrict dashboard data to projects accessible to the authenticated user.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt, HttpOnly cookies |
| Security | CSRF tokens, CORS, origin validation, role-based authorization |
| API communication | Axios, REST APIs |
| Testing | Node.js Test Runner, Vitest, React Testing Library, MongoMemoryServer |
| Version control | Git, GitHub |

## Architecture

DevFlow follows a modular MERN architecture.

- **Client:** React application organized into API clients, authentication, dashboard, projects, issues, and sprint features.
- **Server:** Express application organized into modules, controllers, services, routes, models, middleware, and configuration.
- **Database:** MongoDB collections managed through Mongoose models.
- **API:** REST endpoints organized under `/api/v1`.

### Main application modules

- Authentication and users
- Projects and memberships
- Issue tracking
- Sprint and Kanban workflows
- Dashboard and project summaries

## Project structure

```text
DevFlow/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── app/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── projects/
│   │   │   ├── issues/
│   │   │   └── sprints/
│   │   └── styles/
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   └── utils/
│   ├── test/
│   └── package.json
├── .env.example
├── .gitignore
├── package.json
└── package-lock.json
```

## Requirements

- Node.js 20.19 or later
- npm
- MongoDB Atlas account or local MongoDB instance

## Installation and setup

### 1. Clone the repository

```bash
git clone https://github.com/Venkatpv18/DevFlow.git
cd DevFlow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the root example environment file into the server directory.

PowerShell:

```powershell
Copy-Item .env.example server/.env
```

Configure `server/.env`:

```env
NODE_ENV=development
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/devflow
JWT_SECRET=your-unique-secret-at-least-32-characters
CSRF_SECRET=your-different-secret-at-least-32-characters
```

Use separate, randomly generated secrets of at least 32 characters. Replace the example MongoDB URI with your actual database connection string if using MongoDB Atlas.

Never commit real environment files or credentials.

### 4. Start the application

```bash
npm run dev
```

The local application runs at:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- Health endpoint: `http://localhost:4000/api/v1/health`

The Vite development server proxies `/api` requests to the backend.

## API overview

The backend API is organized under `/api/v1`.

| Module | Base route | Purpose |
|---|---|---|
| Authentication | `/api/v1/auth` | Registration, login, logout, current user and CSRF |
| Projects | `/api/v1/projects` | Project management and memberships |
| Issues | `/api/v1/projects/:projectId/issues` | Project issue tracking |
| Sprints | `/api/v1/projects/:projectId/sprints` and `/api/v1/sprints` | Sprint and Kanban operations |
| Dashboard | `/api/v1/dashboard/summary` | Dashboard statistics |
| Health | `/api/v1/health` | API health check |

## Testing and verification

Run the backend and frontend test suites:

```bash
npm test
```

Create the production frontend build:

```bash
npm run build
```

### Latest local verification

| Verification | Result |
|---|---:|
| Backend tests | 30 passed |
| Frontend tests | 7 passed |
| Frontend test files | 6 passed |
| Production build | Successful |

The backend integration tests use isolated MongoMemoryServer databases. They verify API behavior, persistence, authorization, membership boundaries, issue operations, sprint transitions, and dashboard statistics.

The frontend tests cover important project, issue, sprint, Kanban, and application navigation workflows.

These results represent the latest local verification performed before publication.

## AI-assisted development – Code0

Code0, the VS Code development extension, was used during the development process.

Documented Code0-assisted activities included:

1. **Architecture planning:** Assisted with the initial MERN architecture, folder structure, data models, API design, implementation sequence, and technical risks.
2. **Application foundation:** Assisted with establishing the application foundation and test harnesses.
3. **Authentication and authorization:** Assisted with secure authentication and project-role implementation.
4. **Project management:** Assisted with project and membership implementation.
5. **Issue tracking and sprint workflows:** Assisted with issue tracking, sprint management, and Kanban workflow development.

The application was also independently reviewed, tested, debugged, and refined during development. Dashboard implementation and subsequent visual refinements were completed separately and are not attributed to Code0.

Code0 was used as a development assistant; implementation decisions and final verification remained part of the development process.

## Known limitations and future improvements

- Persisted code review management is not implemented.
- Persisted release management is not implemented.
- Additional concurrency testing and race-condition hardening remain useful areas for improvement.
- MongoDB driver dependency audit findings require further review. The current Mongoose 8 dependency path has reported advisories; a breaking major-version upgrade was not forced without compatibility testing.

These optional capabilities are not represented as completed features.

## Author

**Peddavenkatappa Gari Venkat**

GitHub: https://github.com/Venkatpv18

Repository: https://github.com/Venkatpv18/DevFlow

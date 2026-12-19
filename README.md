# DevFlow

### Software Development Lifecycle & Engineering Workflow Management Platform

**DevFlow** is a full-stack MERN application designed to help software development teams organize projects, manage team members, track issues, plan sprints, and monitor engineering workflows through a centralized workspace.

It brings essential software development activities together with project-level access control, issue management, sprint planning, Kanban workflows, and dashboard summaries.

**Live Application:** [Open DevFlow](https://devflow-nu-ten.vercel.app/login)  
**Backend Health:** [Check API Status](https://devflow-nu-ten.vercel.app/api/v1/health)  
**GitHub Repository:** [Venkatpv18/DevFlow](https://github.com/Venkatpv18/DevFlow)

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Application Screenshots](#application-screenshots)
4. [Technology Stack](#technology-stack)
5. [System Architecture](#system-architecture)
6. [Project Structure](#project-structure)
7. [Getting Started](#getting-started)
8. [Environment Configuration](#environment-configuration)
9. [Available Commands](#available-commands)
10. [API Overview](#api-overview)
11. [Testing and Verification](#testing-and-verification)
12. [Deployment](#deployment)
13. [AI-Assisted Development Using Code0](#ai-assisted-development-using-code0)
14. [Limitations and Future Improvements](#limitations-and-future-improvements)
15. [Author](#author)

---

## 1. Overview

Software development teams need an organized way to coordinate projects, assign responsibilities, track development issues, and monitor sprint progress.

DevFlow addresses these requirements by providing a centralized engineering workflow management platform.

The application follows a modular architecture:

- **Frontend:** React and Vite for the user interface.
- **Backend:** Node.js and Express.js for REST API development.
- **Database:** MongoDB with Mongoose for persistent data storage.
- **Authentication:** JWT-based authentication using secure HttpOnly cookies.
- **Authorization:** Project-level owner and member permissions.

The application supports the core workflow from project creation and team collaboration to issue tracking and sprint execution.

## 2. Features

### Authentication and Access Control

- User registration and login.
- JWT-based authentication using HttpOnly cookies.
- Secure cookie configuration for production.
- CSRF protection and origin validation.
- Protected application routes.
- Project-level role-based authorization.

### Project Management

- Create and manage software projects.
- Store project names, keys, and descriptions.
- View project information.
- Add and manage project members.
- Support project owner and member roles.
- Restrict owner-only operations, including project archiving.

### Issue Management

- Create and view development issues.
- Manage issue information and workflow status.
- Assign issues to project members.
- Associate issues with projects and sprints.
- Maintain project-level access restrictions.

### Sprint Planning and Kanban

- Create and manage project sprints.
- Start and complete sprint workflows.
- Organize issues into sprints.
- View sprint work through a Kanban board.
- Move issues through workflow statuses.
- Track sprint progress.

### Dashboard

- Display project and issue summaries.
- View issue status totals.
- Monitor project-level workflow information.
- Retrieve dashboard information through backend aggregation logic.

## 3. Application Screenshots

The following screenshots demonstrate the main application interfaces and workflows.

### Login Page

![DevFlow Login Page](docs/screenshots/login.png)

### Registration Page

![DevFlow Registration Page](docs/screenshots/registration.png)

### Dashboard

![DevFlow Dashboard](docs/screenshots/dashboard.png)

### Projects Section

![DevFlow Projects](docs/screenshots/projects.png)

### Project Details

![DevFlow Project Details](docs/screenshots/project-details.png)

### Issue Management

![DevFlow Issue Management](docs/screenshots/issues.png)

### Sprint and Kanban Board

![DevFlow Sprint Board](docs/screenshots/sprints.png)

## 4. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| API | REST APIs |
| Authentication | JWT, HttpOnly Cookies |
| Security | CSRF Protection, Origin Validation, Role-Based Authorization |
| Frontend Testing | Vitest, React Testing Library |
| Backend Testing | Node.js Built-in Test Runner |
| Deployment | Vercel, Render |
| Database Hosting | MongoDB Atlas |
| Version Control | Git, GitHub |

## 5. System Architecture

DevFlow uses a modular client-server architecture.

```text
                 USER / BROWSER
                       |
                       v
              REACT + VITE CLIENT
                    (Vercel)
                       |
                       | /api/v1/*
                       v
                VERCEL API REWRITE
                       |
                       v
               EXPRESS REST API
                    (Render)
                       |
          +------------+------------+
          |            |            |
          v            v            v
     Authentication  Projects     Issues
          |            |            |
          +------------+------------+
                       |
                 Sprint Services
                       |
                 Dashboard Services
                       |
                       v
                   MONGOOSE
                       |
                       v
                 MONGODB ATLAS
```

The React frontend communicates with the backend through versioned REST API endpoints under `/api/v1`.

A Vercel rewrite forwards API requests to the Express backend hosted on Render. Mongoose handles database operations with MongoDB Atlas.

## 6. Project Structure

```text
DevFlow/
│
├── client/
│   └── src/
│       ├── api/
│       ├── app/
│       ├── features/
│       │   ├── auth/
│       │   ├── dashboard/
│       │   ├── issues/
│       │   ├── projects/
│       │   └── sprints/
│       ├── styles/
│       └── test/
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── issues/
│   │   │   ├── projects/
│   │   │   ├── sprints/
│   │   │   └── users/
│   │   ├── utils/
│   │   └── server.js
│   └── test/
│
├── docs/
│   └── screenshots/
│       ├── login.png
│       ├── registration.png
│       ├── dashboard.png
│       ├── projects.png
│       ├── project-details.png
│       ├── issues.png
│       └── sprints.png
│
├── .env.example
├── .gitignore
├── CODE0_DEVELOPMENT_LOG.md
├── package.json
├── package-lock.json
├── vercel.json
└── README.md
```

## 7. Getting Started

### Prerequisites

Install the following before running the application:

- Node.js 20.19 or later.
- npm.
- MongoDB Atlas account or a local MongoDB instance.
- Git.

### Step 1: Clone the Repository

```bash
git clone https://github.com/Venkatpv18/DevFlow.git
cd DevFlow
```

### Step 2: Install Dependencies

Run the following command from the project root:

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the `server` directory using the root `.env.example` as a reference.

Configure the required database connection and security variables.

### Step 4: Start the Application

Run the following command from the project root:

```bash
npm run dev
```

### Step 5: Open the Application

Default local development addresses:

| Service | Address |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:4000 |
| API Health | http://localhost:4000/api/v1/health |

## 8. Environment Configuration

Configure the following variables in `server/.env`:

| Variable | Description |
|---|---|
| `NODE_ENV` | Application runtime environment |
| `PORT` | Backend server port |
| `CLIENT_ORIGIN` | Allowed frontend application origin |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for JWT signing |
| `CSRF_SECRET` | Secret used for CSRF protection |

**Security considerations:**

- Use strong, unique values for JWT and CSRF secrets.
- Never commit real environment credentials to GitHub.
- Keep the local `.env` file excluded from version control.
- Configure production environment variables through the hosting provider.

## 9. Available Commands

Run these commands from the project root.

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start frontend and backend development servers |
| `npm test` | Run configured automated tests |
| `npm run build` | Build the frontend for production |

## 10. API Overview

All backend API routes use the `/api/v1` prefix.

| API Endpoint | Purpose |
|---|---|
| `/api/v1/health` | Backend health check |
| `/api/v1/auth` | Registration, login, logout, and current-user authentication |
| `/api/v1/projects` | Project and membership management |
| `/api/v1/issues` | Issue management |
| `/api/v1/sprints` | Sprint management |
| `/api/v1/dashboard` | Dashboard summaries |

The route modules under `server/src/modules/` contain the implemented HTTP methods, validation, and endpoint-specific logic.

## 11. Testing and Verification

Testing was performed using the Node.js built-in test runner for backend tests and Vitest with React Testing Library for frontend tests.

### Recorded Automated Test Results

| Test Area | Result |
|---|---:|
| Backend Tests | 30 Passed |
| Frontend Tests | 7 Passed |
| **Total Tests** | **37 Passed** |
| Frontend Production Build | Successful |

### Manual Workflow Verification

The following application workflows were manually checked during development:

- User registration and login.
- Project creation.
- Adding project members.
- Owner and member permission checks.
- Issue creation and status updates.
- Sprint workflows.
- Dashboard display.
- Backend health endpoint.

These results represent recorded development verification. They do not imply that every production workflow has complete end-to-end test coverage.

To rerun the tests:

```bash
npm test
```

To generate a production frontend build:

```bash
npm run build
```

## 12. Deployment

The application is deployed using separate frontend and backend hosting services.

| Component | Platform | Deployment |
|---|---|---|
| Frontend | Vercel | [DevFlow Application](https://devflow-nu-ten.vercel.app/login) |
| Backend | Render | [Backend Service](https://devflow-6tgp.onrender.com) |
| Backend Health | Render | [Health Endpoint](https://devflow-6tgp.onrender.com/api/v1/health) |
| Database | MongoDB Atlas | Managed cloud database |

The frontend uses a Vercel rewrite to forward `/api/v1` requests to the Render backend.

The backend root URL is an API service and may return `NOT_FOUND` at `/`. Use the health endpoint to verify backend availability.

## 13. AI-Assisted Development Using Code0

Code0, the VS Code AI development extension specified in the technical assessment, was incorporated into the DevFlow development workflow.

The recorded development plan covered the following five activities:

| No. | Development Activity | Independent Review and Verification |
|---|---|---|
| 1 | Application understanding and architecture planning | Reviewed the proposed MERN structure and selected the modular client-server approach. |
| 2 | Backend foundation and test harness | Reviewed backend configuration and test structure; verified backend behavior through automated tests. |
| 3 | Authentication and project role management | Reviewed authentication and authorization behavior and checked protected operations and role permissions. |
| 4 | Project and membership management | Reviewed project and membership workflows and verified project creation and member-related operations. |
| 5 | Issue tracking and sprint/Kanban workflows | Reviewed issue and sprint workflows and verified the relevant API and application behavior. |

**Important development note:** These activities describe the recorded Code0 development plan and workflow. They do not claim that Code0 independently generated every corresponding implementation or that every feature was completed by AI.

After the available Code0 usage allowance was exhausted, dashboard implementation, additional interface refinements, deployment configuration, integration work, and further verification continued independently.

The project was reviewed, integrated, debugged, and tested throughout development.

For further details, see [CODE0_DEVELOPMENT_LOG.md](CODE0_DEVELOPMENT_LOG.md).

## 14. Limitations and Future Improvements

The current implementation focuses on authentication, project and membership management, issue tracking, sprint workflows, and dashboard summaries.

Potential future improvements include:

- Persistent code review workflows.
- Release management.
- Notifications and activity feeds.
- Advanced issue filtering and search.
- Expanded project reporting and analytics.
- Additional automated end-to-end and concurrency testing.
- Further accessibility and responsive-interface refinements.

## 15. Author

**Peddavenkatappa Gari Venkat**

Computer Science and Engineering Undergraduate

- **GitHub:** [Venkatpv18](https://github.com/Venkatpv18)
- **Project Repository:** [DevFlow](https://github.com/Venkatpv18/DevFlow)

---

*DevFlow — Plan projects, track issues, and coordinate engineering work.*
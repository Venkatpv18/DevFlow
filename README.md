# DevFlow
### Software Development Lifecycle & Engineering Workflow Management Platform

DevFlow is a full-stack MERN application designed to help software development teams organize projects, coordinate team members, track issues and manage sprint-based development workflows through a centralized engineering workspace.

**Live Application:** https://devflow-nu-ten.vercel.app/login  
**GitHub Repository:** https://github.com/Venkatpv18/DevFlow  
**Backend Health Check:** https://devflow-6tgp.onrender.com/api/v1/health

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Screenshots](#screenshots)
4. [Technology Stack](#technology-stack)
5. [Application Architecture](#application-architecture)
6. [Project Structure](#project-structure)
7. [Getting Started](#getting-started)
8. [Environment Variables](#environment-variables)
9. [Available Commands](#available-commands)
10. [API Overview](#api-overview)
11. [Testing and Verification](#testing-and-verification)
12. [Deployment](#deployment)
13. [AI-Assisted Development Using Code0](#ai-assisted-development-using-code0)
14. [Known Limitations and Future Improvements](#known-limitations-and-future-improvements)
15. [Author](#author)

---

## 1. Overview

Software development teams need an organized way to manage projects, assign responsibilities, track development issues and monitor sprint progress.

DevFlow addresses this requirement by providing a centralized workspace for essential software engineering workflows.

The application follows a modular client-server architecture. The React frontend communicates with a Node.js and Express REST API, while MongoDB provides persistent data storage through Mongoose.

Authentication, project membership and role-based authorization help protect application operations.

## 2. Features

### Authentication and Access Control
- User registration and login.
- JWT-based authentication using HttpOnly cookies.
- CSRF protection and allowed-origin validation.
- Protected application routes.
- Project owner and member roles.
- Role-based access restrictions.

### Project Management
- Create and view projects.
- Manage project names, keys and descriptions.
- Add and manage project members.
- Apply owner and member permissions.
- Restrict owner-only operations, including project archiving.

### Issue Tracking
- Create and view project issues.
- Assign issues to project members.
- Update issue details and workflow status.
- Organize issues within projects and sprints.

### Sprint Management and Kanban
- Create and manage sprints.
- Start and track sprint progress.
- View sprint work through a Kanban board.
- Move issues through workflow statuses.

### Dashboard
- View project and issue summaries.
- Review issue status totals.
- Monitor project-level workflow information.

## 3. Screenshots

The following screenshots demonstrate the main application interfaces and workflows.

### Login Page
![DevFlow Login Page](docs/screenshots/login.png)

### Registration Page
![DevFlow Registration Page](docs/screenshots/registration.png)

### Dashboard
![DevFlow Dashboard](docs/screenshots/dashboard.png)

### Projects
![DevFlow Projects](docs/screenshots/projects.png)

### Project Details
![DevFlow Project Details](docs/screenshots/project-details.png)

### Issue Management
![DevFlow Issue Management](docs/screenshots/issues.png)

### Sprint Board
![DevFlow Sprint Board](docs/screenshots/sprints.png)

## 4. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| API | REST APIs |
| Authentication | JWT, HttpOnly Cookies |
| Security | CSRF Protection, Origin Validation, Role-Based Authorization |
| Frontend Testing | Vitest, React Testing Library |
| Backend Testing | Node.js Built-in Test Runner |
| Deployment | Vercel, Render, MongoDB Atlas |
| Version Control | Git, GitHub |

## 5. Application Architecture

```text
                    Browser
                       |
                       v
             React + Vite Frontend
                    (Vercel)
                       |
                       | /api/v1/*
                       v
               Vercel API Rewrite
                       |
                       v
               Express REST API
                    (Render)
                       |
          +------------+------------+
          |            |            |
          v            v            v
     Authentication  Projects    Issues
     & Authorization & Members   & Sprints
          |            |            |
          +------------+------------+
                       |
                       v
                    Mongoose
                       |
                       v
                 MongoDB Atlas
```

The browser communicates with the frontend hosted on Vercel. API requests under `/api/v1` are forwarded to the Express backend hosted on Render.

The backend handles authentication, authorization and application operations. Mongoose manages database interactions with MongoDB Atlas.

## 6. Project Structure

```text
DevFlow/
|
|-- client/
|   |-- src/
|       |-- api/
|       |-- app/
|       |-- features/
|       |   |-- auth/
|       |   |-- dashboard/
|       |   |-- issues/
|       |   |-- projects/
|       |   |-- sprints/
|       |-- styles/
|       |-- test/
|
|-- server/
|   |-- src/
|   |   |-- config/
|   |   |-- middleware/
|   |   |-- modules/
|   |   |   |-- auth/
|   |   |   |-- dashboard/
|   |   |   |-- issues/
|   |   |   |-- projects/
|   |   |   |-- sprints/
|   |   |   |-- users/
|   |   |-- utils/
|   |   |-- server.js
|   |-- test/
|
|-- docs/
|   |-- screenshots/
|
|-- .env.example
|-- .gitignore
|-- package.json
|-- package-lock.json
|-- vercel.json
|-- CODE0_DEVELOPMENT_LOG.md
|-- README.md
```

## 7. Getting Started

### Prerequisites

Install the following before running the project:

- Node.js
- npm
- Git
- MongoDB Atlas account or a local MongoDB instance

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

Configure the required database connection string and application secrets.

### Step 4: Start the Application

From the project root, run:

```bash
npm run dev
```

The frontend and backend development servers will start using the configured workspace scripts.

**Default local addresses:**

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- API Health: `http://localhost:4000/api/v1/health`

## 8. Environment Variables

Configure the following variables in `server/.env`:

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Application runtime environment |
| `PORT` | Backend server port |
| `CLIENT_ORIGIN` | Allowed frontend origin |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for JWT signing |
| `CSRF_SECRET` | Secret used for CSRF protection |

Use strong, separate values for `JWT_SECRET` and `CSRF_SECRET`.

**Security note:** Never commit real environment variables, database credentials or application secrets to GitHub. Configure production values through the hosting provider's environment settings.

## 9. Available Commands

Run these commands from the repository root.

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start frontend and backend development servers |
| `npm test` | Run configured test suites |
| `npm run build` | Build the frontend for production |

## 10. API Overview

The backend API is organized under the `/api/v1` prefix.

| API Route | Purpose |
|---|---|
| `/api/v1/health` | Backend health check |
| `/api/v1/auth` | Registration, login, logout and authentication |
| `/api/v1/projects` | Project and membership operations |
| `/api/v1/issues` | Issue management |
| `/api/v1/sprints` | Sprint management |
| `/api/v1/dashboard` | Dashboard summaries |

Refer to the corresponding route modules under `server/src/modules/` for implemented HTTP methods, validation and endpoint details.

## 11. Testing and Verification

Testing was performed to verify the major application components and workflows.

### Automated Test Results

| Test Area | Result |
|---|---:|
| Backend Tests | 30 passed |
| Frontend Tests | 7 passed |
| **Total Tests** | **37 passed** |
| Frontend Production Build | Successful |

### Verification Activities

- Backend API and application behavior.
- Authentication and protected access.
- Project and membership operations.
- Owner and member permissions.
- Issue and sprint workflows.
- Frontend component behavior.
- Production frontend build.

The recorded automated test results do not represent complete end-to-end coverage of every production workflow.

To run the tests again:

```bash
npm test
```

To build the frontend:

```bash
npm run build
```

## 12. Deployment

DevFlow is deployed using the following services:

| Component | Platform | Link |
|---|---|---|
| Frontend | Vercel | https://devflow-nu-ten.vercel.app/login |
| Backend | Render | https://devflow-6tgp.onrender.com |
| Backend Health | Render | https://devflow-6tgp.onrender.com/api/v1/health |
| Database | MongoDB Atlas | Managed cloud database |

The frontend uses a Vercel rewrite to forward API requests to the deployed backend.

## 13. AI-Assisted Development Using Code0

Code0, the VS Code AI development extension, was incorporated into the development workflow for selected planning and development assistance.

The following five activities are documented in the development activity log:

| No. | Development Activity | Independent Review and Verification |
|---|---|---|
| 1 | Application understanding and architecture planning | Reviewed the application structure and technology choices. |
| 2 | Backend foundation and test harness | Reviewed backend organization and test configuration. |
| 3 | Authentication and project role management | Reviewed authentication behavior and permission handling. |
| 4 | Project and membership management | Reviewed project operations and membership access. |
| 5 | Issue tracking and sprint/Kanban workflows | Reviewed workflow behavior and tested relevant operations. |

### Independent Development and Verification

Code0 was used as an assistance tool during selected development activities. Its suggestions and planned tasks were not treated as proof that every feature was independently generated by the tool.

The dashboard implementation, subsequent UI refinements, deployment configuration and additional verification were completed independently after the available Code0 allowance was exhausted.

The implementation was reviewed, integrated, debugged and tested as part of the development process.

For further details, refer to the [Code0 Development Activity Log](CODE0_DEVELOPMENT_LOG.md).

## 14. Known Limitations and Future Improvements

The current implementation focuses on core project management and engineering workflows.

Potential future improvements include:

- Dedicated code review workflows.
- Release and deployment management.
- Expanded activity history and notifications.
- Advanced filtering and reporting.
- Additional end-to-end and concurrency testing.
- Further accessibility and responsive-design improvements.

## 15. Author

**Peddavenkatappa Gari Venkat**

Computer Science and Engineering Undergraduate

- **GitHub:** https://github.com/Venkatpv18
- **Project Repository:** https://github.com/Venkatpv18/DevFlow

---

*DevFlow – Plan projects, track issues and coordinate engineering work.*
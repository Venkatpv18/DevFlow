# DevFlow
### Software Development Lifecycle & Engineering Workflow Management Platform

DevFlow is a full-stack MERN application designed to simplify software development workflows. It provides a centralized workspace for project management, team collaboration, issue tracking, sprint planning, Kanban boards, and project analytics.

**Live Application:** [https://devflow-nu-ten.vercel.app](https://devflow-nu-ten.vercel.app)  
**Backend API Health:** [Check API Status](https://devflow-nu-ten.vercel.app/api/v1/health)  
**GitHub Repository:** [Venkatpv18/DevFlow](https://github.com/Venkatpv18/DevFlow)

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Screenshots](#screenshots)
4. [Technology Stack](#technology-stack)
5. [Application Architecture](#application-architecture)
6. [Project Structure](#project-structure)
7. [Installation and Setup](#installation-and-setup)
8. [Environment Variables](#environment-variables)
9. [API Overview](#api-overview)
10. [Testing](#testing)
11. [Deployment](#deployment)
12. [AI-Assisted Development](#ai-assisted-development)
13. [Future Improvements](#future-improvements)
14. [Author](#author)

---

## Project Overview

DevFlow is a software development lifecycle management platform that helps development teams organize projects, coordinate members, track issues, and manage sprint activities.

The application follows a modular architecture using React for the frontend, Node.js and Express.js for the backend, and MongoDB for persistent data storage.

It provides project-level access control, secure authentication, REST API integration, and dashboard analytics.

## Features

### 1. Authentication and Authorization
- User registration and login.
- JWT-based authentication using HttpOnly cookies.
- CSRF protection for state-changing requests.
- Allowed-origin validation.
- Role-based access control for project owners and members.

### 2. Project Management
- Create and manage development projects.
- Add project names, keys, and descriptions.
- Manage project memberships.
- Owner and member permission management.
- Restrict owner-only operations such as project archiving.

### 3. Issue Tracking
- Create and manage development issues.
- Assign issues to project members.
- Update issue details and statuses.
- Organize issues within individual projects.
- Track issue progress throughout development.

### 4. Sprint Management
- Create and manage development sprints.
- Organize issues into sprints.
- Start and track sprint progress.
- Kanban board for visual workflow management.
- Move issues through different workflow statuses.

### 5. Dashboard
- Project and issue statistics.
- Issue status distribution.
- Project-level summaries.
- Centralized project progress overview.

## Screenshots

Application screenshots can be added to the `docs/screenshots/` directory.

| Application Screen | Screenshot File |
|---|---|
| Login Page | `login.png` |
| Registration Page | `register.png` |
| Dashboard | `dashboard.png` |
| Projects | `projects.png` |
| Project Details | `project-details.png` |
| Issue Management | `issues.png` |
| Sprint Board | `sprint-board.png` |

Once the screenshot files are uploaded, display them using:

```markdown
![DevFlow Dashboard](docs/screenshots/dashboard.png)
```

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| API Architecture | REST APIs |
| Authentication | JWT, HttpOnly Cookies |
| Security | CSRF Protection, Origin Validation |
| Frontend Testing | Vitest, React Testing Library |
| Backend Testing | Node.js Test Runner |
| Deployment | Vercel, Render |
| Database Hosting | MongoDB Atlas |
| Version Control | Git, GitHub |

## Application Architecture

```text
                  DEVFLOW APPLICATION
                           |
                           |
                 React Frontend (Vercel)
                           |
                           |
                    API Requests
                     /api/v1/*
                           |
                           |
                  Vercel API Rewrite
                           |
                           |
                Express Backend (Render)
                           |
             +-------------+-------------+
             |             |             |
             |             |             |
          Auth         Projects        Issues
             |             |             |
             +-------------+-------------+
                           |
                     Sprint Services
                           |
                    Dashboard Services
                           |
                           |
                    Mongoose ODM
                           |
                           |
                     MongoDB Atlas
```

The React frontend communicates with the Express backend through REST API endpoints. Vercel forwards API requests to Render, while MongoDB Atlas provides persistent data storage.

## Project Structure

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
│   │
│   └── test/
│
├── .env.example
├── package.json
├── package-lock.json
├── vercel.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm.
- MongoDB Atlas account or local MongoDB installation.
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

Create a `.env` file inside the `server` directory using the root `.env.example` file as a reference.

### Step 4: Start the Application

Run both frontend and backend development servers:

```bash
npm run dev
```

### Local Application URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:4000 |
| API Health | http://localhost:4000/api/v1/health |

## Environment Variables

Configure the following variables in `server/.env`:

| Variable | Description |
|---|---|
| `NODE_ENV` | Application environment |
| `PORT` | Backend server port |
| `CLIENT_ORIGIN` | Allowed frontend origin |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for JWT signing |
| `CSRF_SECRET` | Separate secret used for CSRF protection |

Example:

```env
NODE_ENV=development
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CSRF_SECRET=your_different_secure_random_secret
```

**Security:** Use strong, different values for JWT and CSRF secrets. Never commit actual credentials or the `server/.env` file to GitHub.

## API Overview

All backend API routes are organized under `/api/v1`.

| API Endpoint | Functionality |
|---|---|
| `/api/v1/health` | Backend health check |
| `/api/v1/auth` | User registration and authentication |
| `/api/v1/projects` | Project and membership management |
| `/api/v1/issues` | Issue management |
| `/api/v1/sprints` | Sprint management |
| `/api/v1/dashboard` | Dashboard statistics |

Refer to the backend route modules for the implemented HTTP methods, validations, and request details.

## Testing

DevFlow includes automated backend and frontend tests.

### Run Tests

```bash
npm test
```

### Build Frontend

```bash
npm run build
```

### Verified Development Results

| Test Category | Result |
|---|---:|
| Backend Tests | 30 Passed |
| Frontend Tests | 7 Passed |
| Total Automated Tests | 37 Passed |
| Production Frontend Build | Successful |

These results represent the development verification run. Production end-to-end testing should be performed separately.

## Deployment

The application is deployed using separate hosting services for the frontend, backend, and database.

| Component | Platform | Deployment |
|---|---|---|
| Frontend | Vercel | [DevFlow Application](https://devflow-nu-ten.vercel.app) |
| Backend | Render | [Backend Service](https://devflow-6tgp.onrender.com) |
| API Health | Vercel → Render | [Health Check](https://devflow-nu-ten.vercel.app/api/v1/health) |
| Database | MongoDB Atlas | Managed Cloud Database |

**Note:** The backend root URL is an API service and may return `NOT_FOUND` at `/`. Use the health endpoint to verify backend availability.

## AI-Assisted Development

Code0, the VS Code AI development extension, was used for selected development activities.

The development process also involved independent implementation, integration, debugging, UI refinement, and testing.

AI-assisted contributions should be documented accurately, including:
- Development task or prompt.
- Assistance provided by Code0.
- Independent review and modifications.
- Testing and verification of the resulting implementation.

Only activities actually performed with Code0 should be reported as AI-assisted work.

## Future Improvements

- Persistent code review management.
- Release management and deployment workflows.
- Enhanced activity history and reporting.
- Additional end-to-end testing.
- Further accessibility and responsive UI improvements.

## Author

**Venkat Peddavenkatappa Gari**

Computer Science and Engineering Undergraduate

- GitHub: [Venkatpv18](https://github.com/Venkatpv18)
- Project Repository: [DevFlow](https://github.com/Venkatpv18/DevFlow)
- Live Application: [DevFlow](https://devflow-nu-ten.vercel.app)

---

**DevFlow — Plan Projects. Track Issues. Manage Sprints.**

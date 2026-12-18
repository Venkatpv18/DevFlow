# DevFlow – Software Development Lifecycle Management Platform

**DevFlow** is a full-stack MERN application designed to manage software development projects and engineering workflows in one place. It provides project management, issue tracking, sprint planning, Kanban boards, team collaboration, and dashboard analytics.

\<p align="center">   \<a href="[https://devflow-nu-ten.vercel.app](https://devflow-nu-ten.vercel.app)">Live Application\</a> •   \<a href="[https://devflow-6tgp.onrender.com/api/v1/health](https://devflow-6tgp.onrender.com/api/v1/health)">API Health\</a> •   \<a href="[https://github.com/Venkatpv18/DevFlow](https://github.com/Venkatpv18/DevFlow)">GitHub Repository\</a> \</p>

---

## Overview

DevFlow helps development teams organize their work throughout the software development lifecycle. Users can create projects, manage team memberships, track issues, organize sprints, and monitor project progress through a centralized dashboard.

## Features

### Authentication and Authorization

- User registration and login.
- JWT-based authentication using HttpOnly cookies.
- CSRF protection for state-changing requests.
- Role-based project access for owners and members.

### Project Management

- Create and manage development projects.
- Assign project keys and descriptions.
- Manage project memberships.
- Control project actions based on user roles.

### Issue Tracking

- Create and manage development issues.
- Assign issues to project members.
- Update issue details and statuses.
- Track issues within individual projects.

### Sprint Management

- Create and manage development sprints.
- Organize issues into sprints.
- Manage sprint progress.
- Use a Kanban board to visualize issue workflows.

### Dashboard

- View project and issue statistics.
- Monitor issue status distribution.
- Review project-level progress.
- Access development activities from one dashboard.

## Technology Stack

| Layer           | Technologies                                       |
| --------------- | -------------------------------------------------- |
| Frontend        | React, Vite, JavaScript                            |
| Backend         | Node.js, Express.js                                |
| Database        | MongoDB, Mongoose                                  |
| Authentication  | JWT, HttpOnly Cookies                              |
| Security        | CSRF Protection, Origin Validation                 |
| API             | REST API                                           |
| Testing         | Node.js Test Runner, Vitest, React Testing Library |
| Deployment      | Vercel, Render                                     |
| Version Control | Git, GitHub                                        |

## Application Architecture

```text
                 DevFlow Application
                         |
             React Frontend (Vercel)
                         |
                  /api/v1 requests
                         |
                 Vercel API Rewrite
                         |
              Express Backend (Render)
                         |
          Authentication and Authorization
                         |
             Modular REST API Services
                         |
                 Mongoose ODM
                         |
                MongoDB Atlas
```

The frontend communicates with the backend through the `/api/v1` API route. Vercel rewrites API requests to the Render-hosted Express service. MongoDB Atlas stores application data.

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
│   └── test/
│
├── .env.example
├── package.json
├── package-lock.json
├── vercel.json
└── README.md
```

## Installation and Local Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB instance
- Git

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

Create a `.env` file inside the `server` directory using `.env.example` as a reference.

```env
NODE_ENV=development
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CSRF_SECRET=your_different_secure_random_secret
```

Use separate, strong secrets for JWT and CSRF. Never commit actual credentials to GitHub.

### 4. Run the application

Start both frontend and backend using the root development script:

```bash
npm run dev
```

Default local addresses:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- API Health: `http://localhost:4000/api/v1/health`

## API Overview

The backend exposes REST endpoints under `/api/v1`.

| Module              | Purpose                                |
| ------------------- | -------------------------------------- |
| `/api/v1/health`    | API health check                       |
| `/api/v1/auth`      | Registration, login and authentication |
| `/api/v1/projects`  | Project and membership management      |
| `/api/v1/issues`    | Issue tracking                         |
| `/api/v1/sprints`   | Sprint management                      |
| `/api/v1/dashboard` | Dashboard statistics                   |

## Testing

DevFlow includes backend and frontend automated tests.

Run all tests:

```bash
npm test
```

Build the production frontend:

```bash
npm run build
```

### Verified Development Results

| Verification              |     Result |
| ------------------------- | ---------: |
| Backend tests             |  30 passed |
| Frontend tests            |   7 passed |
| Total automated tests     |  37 passed |
| Production frontend build | Successful |

These results reflect the development test run; production workflows should also be verified after deployment.

## Deployment

| Component  | Platform              | URL                                                             |
| ---------- | --------------------- | --------------------------------------------------------------- |
| Frontend   | Vercel                | [Open DevFlow](https://devflow-nu-ten.vercel.app)               |
| Backend    | Render                | [Backend Service](https://devflow-6tgp.onrender.com)            |
| API Health | Render through Vercel | [Health Check](https://devflow-nu-ten.vercel.app/api/v1/health) |
| Database   | MongoDB Atlas         | Managed cloud database                                          |

## AI-Assisted Development

Code0, the VS Code AI development extension, was used during the development process to assist with application planning and selected implementation activities.

AI-assisted work was reviewed and tested during development. Additional implementation, integration, debugging, UI refinement, and verification were performed independently.

The final documentation should describe only the specific Code0 activities actually completed and independently verified.

## Future Improvements

- Persistent code review management.
- Release and deployment management.
- Enhanced activity history and reporting.
- Additional integration and end-to-end tests.
- Further UI and accessibility improvements.

## Author

**Venkat Peddavenkatappa Gari**

Computer Science and Engineering Undergraduate

- GitHub: [Venkatpv18](https://github.com/Venkatpv18)
- Project: [DevFlow](https://github.com/Venkatpv18/DevFlow)

---

*DevFlow – Organize projects. Track issues. Deliver software efficiently.*

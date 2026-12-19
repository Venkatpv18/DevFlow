# DevFlow – Software Development Lifecycle & Engineering Workflow Management Platform

A full-stack MERN application designed to organize software development projects, manage team collaboration, track issues and coordinate sprint-based workflows.

<p align="center">
  <strong>Live Application:</strong>
  <a href="https://devflow-nu-ten.vercel.app/login">Open DevFlow</a>
  &nbsp; | &nbsp;
  <strong>Backend Health:</strong>
  <a href="https://devflow-6tgp.onrender.com/api/v1/health">API Health Check</a>
</p>

---

## 1. Project Overview

**DevFlow** is a Software Development Lifecycle (SDLC) and Engineering Workflow Management Platform built using the MERN stack (MongoDB, Express.js, React.js and Node.js).

The application provides a centralized platform for managing software development activities, including user authentication, project creation, team membership, issue tracking, sprint planning and Kanban-based task management.

It is designed to simplify project organization, improve visibility into development progress and provide a structured workflow for software engineering teams.

### Problem Statement

Software development teams need an organized way to manage projects, assign responsibilities, track development issues and monitor progress. Managing these activities separately can make collaboration and project tracking difficult.

DevFlow addresses this problem by bringing essential engineering workflows together in one application.

### Objectives

- Develop a functional full-stack application using the MERN stack.
- Implement secure user authentication.
- Provide project and team membership management.
- Support issue tracking and status updates.
- Organize development tasks into sprints.
- Provide a Kanban-based workflow.
- Display project and issue summaries through a dashboard.
- Apply validation, authorization and error handling.

---

## 2. Features and Functionality

### User Authentication
- User registration and login.
- User logout.
- Authenticated user information.
- Protected application routes.
- JWT-based authentication using HttpOnly cookies.

### Project Management
- Create and view projects.
- Access project details.
- Manage project ownership.
- Archive projects with appropriate permissions.

### Team and Membership Management
- Add members to projects.
- Manage project membership.
- Support owner and member roles.
- Apply role-based access restrictions.

### Issue Management
- Create development issues.
- View issue details.
- Update issue information.
- Manage issue status.
- Organize issues within project workflows.

### Sprint Management
- Create and manage sprints.
- Define sprint dates.
- Update sprint status.
- Organize development issues into sprint workflows.

### Kanban Board
- Visualize issue progress.
- Organize tasks by development status.
- Track work through the sprint workflow.

### Dashboard
- View project and issue summaries.
- Display project-level activity information.
- Retrieve summary information through backend aggregation logic.

---

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| MongoDB Atlas | Cloud database |
| Express.js | Backend web framework |
| React.js | Frontend user interface |
| Node.js | Backend runtime |
| Vite | Frontend development and build tool |
| Mongoose | MongoDB object modeling |
| JWT | Authentication |
| HttpOnly Cookies | Secure session cookie handling |
| Axios | HTTP requests between frontend and backend |
| Vitest | Frontend testing |
| React Testing Library | Frontend component testing |
| Node.js Test Runner | Backend automated testing |
| Git and GitHub | Version control and source code hosting |
| Vercel | Frontend deployment |
| Render | Backend deployment |

---

## 4. Application Architecture

DevFlow follows a modular client-server architecture with three primary layers.

### Frontend Layer
- Built using React.js and Vite.
- Provides the user interface and application navigation.
- Contains feature-based pages and reusable components.
- Communicates with the backend using Axios.

### Backend Layer
- Built using Node.js and Express.js.
- Handles application logic and REST API requests.
- Uses routes, controllers, services and middleware.
- Implements authentication, authorization, validation and error handling.

### Database Layer
- Uses MongoDB Atlas for cloud data storage.
- Uses Mongoose models to organize application data.
- Stores users, projects, memberships, issues and sprints.

### Request Flow

1. The user interacts with the React frontend.
2. The frontend sends an HTTP request to the backend.
3. Express routes the request to the appropriate application logic.
4. The backend validates the request and checks permissions.
5. Mongoose communicates with MongoDB.
6. The backend returns a response to the frontend.
7. The frontend updates the displayed information.

### Architecture Diagram

```text
                 USER
                   |
                   v
          REACT.JS FRONTEND
              (Vite)
                   |
              Axios / HTTP
                   |
                   v
          EXPRESS.JS BACKEND
              (Node.js)
                   |
          ---------------------
          |        |          |
          v        v          v
       Routes  Controllers  Middleware
                   |
                   v
               Services
                   |
                   v
               Mongoose
                   |
                   v
             MONGODB ATLAS
```

### Project Structure

```text
DevFlow/
│
├── client/
│   └── React frontend application
│
├── server/
│   └── Express backend application
│
├── docs/
│   ├── screenshots/
│   │   ├── login.png
│   │   ├── registration.png
│   │   ├── dashboard.png
│   │   ├── projects.png
│   │   ├── project-details.png
│   │   ├── issues.png
│   │   └── sprints.png
│   │
│   └── DEVFLOW_TECHNICAL_REPORT.md
│
├── CODE0_DEVELOPMENT_LOG.md
├── README.md
├── package.json
└── vercel.json
```

---

## 5. Setup and Installation Instructions

### Prerequisites

Install the following before running the application locally:

- Node.js
- npm
- MongoDB Atlas account or a local MongoDB instance
- Git
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/Venkatpv18/DevFlow.git
```

Navigate into the project directory:

```bash
cd DevFlow
```

### Step 2: Install Dependencies

Install the project dependencies from the repository root:

```bash
npm install
```

### Step 3: Configure Environment Variables

Configure the backend environment variables using the provided `.env.example` template.

Create the backend environment file at the location expected by the server configuration and provide the following values:

```env
NODE_ENV=development
PORT=4000
CLIENT_ORIGIN=http://localhost:5173

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_random_jwt_secret
CSRF_SECRET=your_different_random_csrf_secret
```

**Important:**
- Replace the MongoDB URI with your own database connection string.
- Use separate, sufficiently long random values for the JWT and CSRF secrets.
- Never commit actual `.env` files, database credentials or secrets to GitHub.

---

## 6. Instructions to Run the Application

After installing the dependencies and configuring the environment variables, run the application from the repository root.

### Start the Development Application

```bash
npm run dev
```

If the project scripts are run separately, start the backend and frontend using their respective workspace development scripts.

### Local Application URLs

| Component | URL |
|---|---|
| React frontend | http://localhost:5173 |
| Backend API | http://localhost:4000 |
| Backend health check | http://localhost:4000/api/v1/health |

### Run Automated Tests

Run the backend and frontend test suites:

```bash
npm test
```

### Create the Frontend Production Build

```bash
npm run build
```

---

## 7. Screenshots and Application Demonstration

The following screenshots demonstrate the main application interfaces and workflows.

### Login Page

![DevFlow Login](docs/screenshots/login.png)

### Registration Page

![DevFlow Registration](docs/screenshots/registration.png)

### Dashboard

![DevFlow Dashboard](docs/screenshots/dashboard.png)

### Project Management

![DevFlow Projects](docs/screenshots/projects.png)

### Project Details and Membership

![DevFlow Project Details](docs/screenshots/project-details.png)

### Issue Management

![DevFlow Issues](docs/screenshots/issues.png)

### Sprint Management and Kanban Board

![DevFlow Sprints](docs/screenshots/sprints.png)

### Live Demonstration

Access the deployed application:

**https://devflow-nu-ten.vercel.app/login**

---

## 8. AI Development Experience – Code0

Code0, the VS Code extension specified in the Frigga Cloud technical assessment, was incorporated into the DevFlow development workflow.

It was used as an AI-assisted development tool during the planning and organization of core application development activities.

The recorded Code0 development plan covered application architecture, backend foundation, authentication, project management, issue tracking and sprint workflows.

The development process also included independent code review, testing, debugging and verification to understand the implementation and validate application behavior.

After the available Code0 usage allowance was exhausted, additional development was continued independently. This included dashboard implementation, further UI refinements, deployment configuration and additional verification.

The Code0 activity record distinguishes the tasks covered by the development plan from work continued independently.

---

## 9. Specific Development Activities Involving Code0

The following five activities represent the core areas recorded in the Code0 development plan.

### Activity 1: Application Architecture and Development Planning

**Development area:** Application structure and planning.

- Used the Code0-assisted planning workflow to organize the MERN application structure.
- Identified the main application modules and development tasks.
- Organized the development work into manageable stages.

**Verification:** Reviewed the application structure and development plan.

### Activity 2: Backend Foundation and Test Harness

**Development area:** Backend foundation and testing structure.

- Included backend foundation and test harness work in the Code0 development plan.
- Organized the backend development tasks and testing approach.
- Reviewed the backend structure and test execution independently.

**Verification:** Backend automated tests were executed to validate the implementation.

### Activity 3: Authentication and Project Role Management

**Development area:** Authentication and authorization.

- Included authentication and project role management in the Code0 development plan.
- Organized the development requirements for user authentication and owner/member permissions.
- Independently checked authentication behavior and project-level access restrictions.

**Verification:** Registration, login and owner/member permission workflows were tested.

### Activity 4: Project and Membership Management

**Development area:** Project creation and team membership.

- Included project and membership management in the Code0 development plan.
- Organized the project management and membership workflows.
- Reviewed the implementation and verified the behavior of project roles.

**Verification:** Project creation, member addition and role-based access were checked.

### Activity 5: Issue Tracking and Sprint/Kanban Workflows

**Development area:** Development issues and sprint management.

- Included issue tracking and sprint/Kanban workflows in the Code0 development plan.
- Organized the development tasks for issue and sprint functionality.
- Independently tested issue management and sprint-related workflows.

**Verification:** Issue creation, status changes and sprint workflows were checked.

**Note:** These activities describe the areas recorded in the Code0 development plan. They do not claim that Code0 independently generated every line of code or that all subsequent development was performed using Code0. Additional development and verification were completed independently.

For the detailed activity record, refer to:

[CODE0_DEVELOPMENT_LOG.md](CODE0_DEVELOPMENT_LOG.md)

---

## 10. Testing and Verification

Testing was performed to validate the backend, frontend and major application workflows.

### Backend Testing

The backend uses the Node.js built-in test runner.

Recorded test coverage includes:

- API foundation.
- Authentication.
- Environment configuration.
- Dashboard integration.
- Issue integration.
- Project integration.
- Project role authorization.
- Project and membership APIs.
- Sprint integration.

**Result: 30 tests passed across 11 suites.**

### Frontend Testing

The frontend uses Vitest and React Testing Library.

Recorded test coverage includes:

- Application behavior.
- Dashboard-related application behavior.
- Project listing.
- Issue details.
- Issue listing.
- Sprint listing.
- Sprint board.

**Result: 7 tests passed across 6 test files.**

### Build Verification

The Vite production build completed successfully.

| Verification | Result |
|---|---|
| Backend tests | 30 passed |
| Frontend tests | 7 passed |
| Total automated tests | 37 passed |
| Frontend production build | Successful |

Manual verification also included registration, login, project creation, member management, role permissions, issue workflows, sprint workflows, dashboard display and backend health checks.

---

## 11. Deployment

The application is deployed using separate frontend and backend hosting services.

| Component | Platform | Deployment |
|---|---|---|
| Frontend | Vercel | https://devflow-nu-ten.vercel.app/login |
| Backend | Render | https://devflow-6tgp.onrender.com |
| Backend health | Render | https://devflow-6tgp.onrender.com/api/v1/health |
| Database | MongoDB Atlas | Cloud database |

The frontend uses a Vercel rewrite configuration to forward `/api/v1` requests to the deployed Render backend.

Environment-specific configuration and sensitive credentials are maintained separately from the public source code.

---

## 12. Future Enhancements

Potential improvements for future versions include:

- Real-time notifications and activity feeds.
- Advanced issue filtering and search.
- More detailed project analytics and reporting.
- Code review management.
- Release management.
- Additional automated end-to-end testing.
- Expanded role and permission configuration.
- Further accessibility and responsive interface improvements.

These are potential future enhancements and are not represented as completed functionality.

---

## 13. Project Links

| Resource | Link |
|---|---|
| GitHub Repository | https://github.com/Venkatpv18/DevFlow |
| Live Application | https://devflow-nu-ten.vercel.app/login |
| Backend Health Check | https://devflow-6tgp.onrender.com/api/v1/health |
| Code0 Development Log | [CODE0_DEVELOPMENT_LOG.md](CODE0_DEVELOPMENT_LOG.md) |

---

## 14. Author

**Peddavenkatappa Gari Venkat**

Software Developer Intern Candidate

GitHub: https://github.com/Venkatpv18

---

**DevFlow – Software Development Lifecycle & Engineering Workflow Management Platform**
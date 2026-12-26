# 🎓 JoinEazy Campus

### Student, Professor, Group & Assignment Management System

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&duration=2500&pause=1000&color=36BCF7&center=true&vCenter=true&width=750&lines=Welcome+to+JoinEazy+Campus;Manage+Courses+and+Assignments;Collaborate+with+Your+Groups;Track+Submission+Progress;Simplifying+Campus+Collaboration" alt="Typing SVG" />
</p>

<p align="center">
  A web-based campus management platform for managing students, professors, courses, groups, assignments, and submissions in one centralized environment.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-Frontend-blue?logo=react" />
  <img src="https://img.shields.io/badge/Node.js-Backend-green?logo=node.js" />
  <img src="https://img.shields.io/badge/Express.js-Framework-black?logo=express" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-blue?logo=postgresql" />
  <img src="https://img.shields.io/badge/Vercel-Deployed-black?logo=vercel" />
  <img src="https://img.shields.io/badge/Render-Backend-purple?logo=render" />
</p>

---

## 🌐 Live Deployment

| Service | URL |
|---|---|
| 💻 Frontend Application | [Open JoinEazy Campus](https://joineazy-frontend-iota.vercel.app/) |
| ⚙️ Backend API | [Backend Server](https://joineazy-campus.onrender.com/) |
| 📂 GitHub Repository | [View Source Code](https://github.com/Nivedha2912/joineazy-campus) |

---

## ✨ Features

### 👨‍🎓 Student Features

- Secure student registration and login.
- Access a personalized student dashboard.
- View enrolled courses and available courses.
- View assignments associated with enrolled courses.
- Access assignment PDF documents through OneDrive links.
- Create groups and add members using student email or ID.
- Rename or delete groups created by you, subject to permissions.
- View assignments allocated to your group.
- Submit individual assignments.
- Participate in group assignment submissions.
- Confirm assignment submissions using a confirmation process.
- Track completed and pending assignments.
- Monitor personal assignment progress.

### 👨‍🏫 Professor Features

- Secure professor login.
- Access a personalized professor dashboard.
- View assigned courses.
- Monitor course statistics and student activity.
- Manage assignments associated with assigned courses.
- Attach PDF documents to assignments using OneDrive links.
- Update assignment PDF attachment links.
- Allow students to open assignment documents.
- Monitor individual and group submissions.
- Track assignment completion and submission progress.

### 🛡️ Administrator Features

- Secure administrator login.
- Access the administrator dashboard.
- Manage users and roles.
- Create, view, and update courses and assignments according to permissions.
- View registered students and groups.
- Monitor group-wise assignment progress.
- View student submission confirmation records.
- Monitor academic activities and submission statistics.
- View assignment PDF attachments.

---

## 📚 Task 2 Improvements

The second phase extends the original application with course-based academic management and assignment-level document attachments.

### Course Management

- Organize academic activities around courses.
- Associate professors with their courses.
- Maintain student course enrollments.
- Display enrolled and available courses to students.
- Provide course-specific assignment information.

### Assignment PDF Attachments

- Attach PDF documents to individual assignments through OneDrive URLs.
- Allow professors to manage PDF attachment links for their assignments.
- Allow students to open assignment documents in OneDrive.
- Provide administrators with read-only access to assignment attachments.
- Reuse the existing assignment attachment field instead of creating a duplicate attachment system.

### Enhanced Dashboards

- Student dashboard with course and assignment statistics.
- Professor dashboard with teaching and submission statistics.
- Administrator dashboard for monitoring academic activities.

### Individual and Group Assignment Workflows

- Support individual assignment submissions.
- Support group-based assignment submissions.
- Track submission records and completion progress.

---

## 🧰 Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS, Axios |
| Backend | Node.js, Express.js |
| Authentication | JWT, bcryptjs |
| Database | PostgreSQL |
| Database Hosting | Neon PostgreSQL |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git, GitHub |
| Containerization | Docker, Docker Compose |
| Document Access | OneDrive |

---

## 🏗️ Application Architecture

The application follows a client-server architecture with a centralized PostgreSQL database.

```text
             STUDENT / PROFESSOR / ADMIN
                         |
                         ▼
                  React Frontend
                 (Vite + Tailwind)
                         |
                         ▼
                   Axios Requests
                         |
                         ▼
                  Express REST API
                  (Node.js + JWT)
                         |
                         ▼
                 Authentication and
                  Business Logic
                         |
                         ▼
                 PostgreSQL Database
                      (Neon)

             Assignment PDF Documents
                         |
                         ▼
                      OneDrive
```

### Architecture Overview

- **Frontend:** React provides role-based interfaces for students, professors, and administrators.
- **Backend:** Node.js and Express handle API requests, authentication, authorization, and application logic.
- **Database:** PostgreSQL stores user, course, enrollment, group, assignment, and submission information.
- **Authentication:** JWT authentication protects application routes and supports role-based permissions.
- **Document Access:** OneDrive links provide access to assignment PDF attachments.
- **Deployment:** Vercel hosts the frontend, Render hosts the backend, and Neon provides the production database.

---

## 📁 Project Structure

```text
joineazy-campus/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── tests/
│   ├── .env.example
│   ├── Dockerfile
│   └── server.js
│
├── database/
│   └── schema-only.sql
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── Dockerfile
│   └── package.json
│
├── .env.example
├── docker-compose.yml
└── README.md
```

---

## 🚀 Run Locally Using Docker

### Prerequisites

- Git
- Docker Desktop
- Node.js and npm (for running without Docker)

### 1. Clone the Repository

```bash
git clone https://github.com/Nivedha2912/joineazy-campus.git

cd joineazy-campus
```

### 2. Configure Environment Variables

Create a root `.env` file:

```env
POSTGRES_PASSWORD=your_database_password
```

Create a `backend/.env` file:

```env
PORT=5000
DB_HOST=database
DB_USER=postgres
DB_PASSWORD=your_database_password
DB_NAME=joineazy_db
DB_PORT=5432
JWT_SECRET=your_long_random_secret
FRONTEND_URL=http://localhost:5173
```

Use the same database password in both files.

For the deployed application, configure the corresponding production environment variables in Render and Vercel.

**Important:** Never commit `.env` files or expose database credentials, JWT secrets, or other sensitive configuration in your repository.

### 3. Build and Start the Application

```bash
docker compose up --build -d
```

### 4. Stop the Application

```bash
docker compose down
```

To stop the application and remove its database volume:

```bash
docker compose down -v
```

⚠️ **Warning:** The `-v` option permanently removes the stored database volume and its data.

---

## 🔌 API Endpoints

The backend provides REST API endpoints for authentication, course management, group management, assignments, submissions, and dashboards.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a student |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/groups` | Retrieve groups |
| POST | `/api/groups` | Create a group |
| GET | `/api/groups/:groupId` | Retrieve group details |
| POST | `/api/groups/:groupId/members` | Add group members |
| PATCH | `/api/groups/:groupId` | Rename a group |
| DELETE | `/api/groups/:groupId` | Delete a group |
| GET | `/api/courses/available` | Retrieve available courses for a student |
| GET | `/api/assignments` | Retrieve assignments |
| POST | `/api/assignments` | Create an assignment |
| PUT | `/api/assignments/:assignmentId` | Update an assignment |
| POST | `/api/submissions/:assignmentId/confirm` | Confirm submission |
| GET | `/api/submissions/records` | View submission records |
| GET | `/api/dashboard/student` | Student dashboard |
| GET | `/api/dashboard/professor` | Professor dashboard |
| GET | `/api/dashboard/admin` | Admin dashboard |
| GET | `/api/dashboard/group-progress` | Group progress |

*Note: Refer to the backend route files for the complete, current endpoint definitions and required permissions.*

---

## 🔐 Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Protected routes enforce authentication and role-based permissions.
- Environment variables are used for sensitive configuration.
- Database credentials and secrets are excluded from version control.
- CORS configuration restricts cross-origin access to approved frontend domains.

---

## 🧪 Testing and Validation

The application has been validated through the following development checks:

- User authentication and role-based access.
- Course and assignment API operations.
- Student dashboard functionality.
- Professor dashboard functionality.
- Administrator dashboard functionality.
- Assignment PDF attachment functionality.
- Individual and group submission workflows.
- Backend API endpoint verification.
- Frontend production build.
- Backend deployment verification.
- Frontend-backend CORS verification.

---

## 🎯 Project Objective

JoinEazy Campus aims to make academic management more organized and transparent by bringing course administration, assignment distribution, group collaboration, document access, and submission tracking into one centralized platform.

The platform connects students, professors, and administrators through role-based functionality and provides a structured environment for managing academic activities.

---

## 👩‍💻 Developed By

**Nivedha B**

[![GitHub](https://img.shields.io/badge/GitHub-Nivedha2912-black?logo=github)](https://github.com/Nivedha2912)

**Project Repository:**  
https://github.com/Nivedha2912/joineazy-campus

---

<p align="center">
  <b>JoinEazy Campus — Simplifying Campus Collaboration.</b>
</p>

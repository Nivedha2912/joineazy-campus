\# JoinEazy Campus



A web-based campus assignment management system that helps students manage groups, access assignments, and confirm submissions. Administrators can manage assignments and monitor student and group progress.



\## Features



\### Student

\- Register and log in securely.

\- Create groups and add members.

\- Rename or delete groups created by you.

\- View assigned tasks.

\- Access assignment files through OneDrive links.

\- Confirm assignment submissions.

\- View personal dashboard and progress.



\### Administrator

\- Log in through the admin account.

\- Create and update assignments.

\- Allocate assignments to groups.

\- View registered students and groups.

\- Monitor group-wise assignment progress.

\- View submission confirmation records.



\## Technology Stack



\*\*Frontend\*\*

\- React

\- Vite

\- Tailwind CSS

\- Axios



\*\*Backend\*\*

\- Node.js

\- Express.js

\- JWT authentication

\- bcryptjs



\*\*Database and Deployment\*\*

\- PostgreSQL

\- Docker

\- Docker Compose



\## Project Structure



```text

joineazy-campus/

├── backend/

│   ├── config/

│   ├── controllers/

│   ├── middleware/

│   ├── routes/

│   ├── .env.example

│   ├── Dockerfile

│   └── server.js

├── database/

│   └── schema-only.sql

├── frontend/

│   ├── src/

│   │   ├── components/

│   │   ├── context/

│   │   ├── pages/

│   │   └── services/

│   └── Dockerfile

├── .env.example

├── docker-compose.yml

└── README.md

```



\## Run Locally Using Docker



\### Prerequisites

\- Docker Desktop

\- Git



\### 1. Clone the repository



```bash

git clone YOUR\_GITHUB\_REPOSITORY\_URL

cd joineazy-campus

```



\### 2. Configure environment variables



Create a root `.env` file:



```env

POSTGRES\_PASSWORD=your\_database\_password

```



Create `backend/.env`:



```env

PORT=5000

DB\_HOST=database

DB\_USER=postgres

DB\_PASSWORD=your\_database\_password

DB\_NAME=joineazy\_db

DB\_PORT=5432

JWT\_SECRET=your\_long\_random\_secret

```



Use the same database password in both files. Do not commit either `.env` file.



\### 3. Start the application



```bash

docker compose up --build -d

```



\### 4. Access the application



\- Frontend: http://localhost:5173

\- Backend API: http://localhost:5000

\- PostgreSQL: localhost:5433



\### 5. Stop the application



```bash

docker compose down

```



To stop the application and remove its database volume as well:



```bash

docker compose down -v

```



\*\*Warning:\*\* The `-v` option deletes the stored database data.



\## API Endpoints



| Method | Endpoint | Purpose |

|---|---|---|

| POST | `/api/auth/register` | Student registration |

| POST | `/api/auth/login` | User login |

| GET | `/api/groups` | Retrieve groups |

| POST | `/api/groups` | Create a group |

| GET | `/api/groups/:groupId` | Retrieve group details |

| POST | `/api/groups/:groupId/members` | Add group members |

| PATCH | `/api/groups/:groupId` | Rename a group |

| DELETE | `/api/groups/:groupId` | Delete a group |

| GET | `/api/assignments` | Retrieve assignments |

| POST | `/api/assignments` | Create an assignment (admin) |

| PUT | `/api/assignments/:assignmentId` | Update an assignment (admin) |

| POST | `/api/submissions/:assignmentId/confirm` | Confirm submission |

| GET | `/api/submissions/records` | View submission records (admin) |

| GET | `/api/dashboard/student` | Student dashboard |

| GET | `/api/dashboard/admin` | Admin dashboard |

| GET | `/api/dashboard/group-progress` | Group progress (admin) |



\## Security



\- Passwords are hashed using bcryptjs.

\- JWT is used for authentication.

\- Protected routes enforce user roles and permissions.

\- Environment files and sensitive database data are excluded from version control.



\## Internship Assignment



This project was developed as part of the JoinEazy Campus internship selection process.

# Hospital Appointment Booking System (HABS)

A web app for booking hospital appointments online. Patients search doctors, see free time slots and book,
reschedule or cancel. Doctors manage their schedule, receptionists book for walk-in patients, and admins manage
the hospital data and see reports. Built with the **MERN stack** (MongoDB, Express, React + Vite, Node.js) and
hosted on **AWS Lightsail** at the lowest possible cost.

Agile Scrum course project · 1–7 December 2026 · 4 sprints

## Team
| Member | Scrum role | Technical role |
|---|---|---|
| Rajan Kafle | Scrum Master & Lead Developer | Full-stack (Node/Express, MongoDB, React), DevOps |
| Santosh Shrestha | Product Owner & Front-end Developer | React (Vite) pages and components |
| Aman Shah | UI Designer & QA Tester | React UI, test cases, usability testing |

## Product backlog (10 user stories, 49 story points)
| ID | Feature | MoSCoW | Points | Sprint | Owner |
|---|---|---|---|---|---|
| US-01 | F1 User Registration & Login | Must | 8 | Sprint 1 | Rajan Kafle |
| US-02 | F2 Doctor Search & Profiles | Must | 3 | Sprint 1 | Santosh Shrestha |
| US-03 | F3 Slot Availability Calendar | Must | 3 | Sprint 1 | Aman Shah |
| US-04 | F4 Book Appointment | Must | 8 | Sprint 2 | Rajan Kafle |
| US-05 | F5 Patient Dashboard & History | Must | 3 | Sprint 2 | Santosh Shrestha |
| US-06 | F6 Reschedule / Cancel Appointment | Should | 3 | Sprint 2 | Aman Shah |
| US-07 | F7 Doctor Schedule & Daily List | Should | 8 | Sprint 3 | Rajan Kafle |
| US-08 | F8 Email Reminders & Notifications | Should | 2 | Sprint 3 | Aman Shah |
| US-09 | F9 Admin Panel & Reports | Could | 8 | Sprint 4 | Rajan Kafle |
| US-10 | F10 Receptionist Walk-in & Check-in | Could | 3 | Sprint 4 | Santosh Shrestha |

The full stories with acceptance criteria are in [`docs/project-management`](docs/project-management) and on the Trello board.

## Sprints
| Sprint | Dates | Stories | Goal |
|---|---|---|---|
| Sprint 0 | Tue 01 Dec | Planning & design | Plan the project: backlog, requirements, design diagrams, architecture, test plan and repository set-up. |
| Sprint 1 | Wed 02 Dec – Thu 03 Dec | US-01, US-02, US-03 | Users can register, log in by role, search doctors and see free time slots. |
| Sprint 2 | Fri 04 Dec | US-04, US-05, US-06 | Patients can book, view, reschedule and cancel appointments. |
| Sprint 3 | Sat 05 Dec | US-07, US-08 | Doctors manage their schedule and patients receive email reminders. |
| Sprint 4 | Sun 06 Dec | US-09, US-10 | Admin and receptionist tools are complete and the app is live on AWS Lightsail. |
| Test day | Mon 07 Dec | – | Usability testing with 4 users, final fixes and submission |

## Tech stack
| Layer | Technology |
|---|---|
| Front end | React 19 + Vite, React Router, Axios, Tailwind CSS |
| Back end | Node.js 22 LTS + Express |
| Database | MongoDB Atlas M0 (free) with Mongoose |
| Authentication | bcrypt + JSON Web Tokens (JWT) |
| Email | Nodemailer via Gmail SMTP (app password) + node-cron |
| Charts / export | Recharts, json2csv |
| Hosting | AWS Lightsail Linux instance (Ubuntu 22.04), Nginx, PM2 |
| HTTPS | Let's Encrypt (Certbot) on a free sslip.io hostname |
| Tools | GitHub, Trello, draw.io, VS Code, Postman |

## Repository structure
```
client/                 React + Vite front end
  src/api/              Axios instance (adds the JWT to requests)
  src/pages/            One page per screen
  src/components/       Shared UI components
  src/context/          Auth context
server/                 Node.js + Express REST API
  src/config/           Database connection
  src/models/           Mongoose models
  src/controllers/      Route handlers
  src/routes/           Express routers (/api/...)
  src/middleware/       JWT auth, role guard, validation
  src/services/         Email and slot logic
  src/jobs/             node-cron reminder job
docs/
  project-management/   Product backlog, sprint plan, Gantt, burndown, Trello guide
  requirements/         Requirements, stakeholder analysis, technical design
  design/               draw.io UML, architecture and deployment diagrams (+ PNG)
  testing/              Test cases and usability test plan
```

## Running locally
Requirements: Node.js 22+, a free MongoDB Atlas cluster.

```bash
# API
cd server
cp .env.example .env      # fill in MONGODB_URI, JWT_SECRET, SMTP_*
npm install
npm run dev               # http://localhost:5001/api/health

# Web app (second terminal)
cd client
npm install
npm run dev               # http://localhost:5173 (calls to /api go to port 5001)
```

## Workflow
- `main` always holds working code. Each user story is built on its own branch, e.g. `feature/US-01-auth`.
- Every change goes in through a pull request that another member reviews.
- The Trello card moves **In Progress → Review / Testing → Done** together with the pull request.

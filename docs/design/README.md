# Design – UML and Architecture Diagrams

All diagrams are in one draw.io file: **[HABS-UML-Diagrams.drawio](HABS-UML-Diagrams.drawio)** (25 pages).
You can open it at [app.diagrams.net](https://app.diagrams.net) (File → Open from → Device) or in the draw.io desktop app / VS Code extension. Each page is also saved as a PNG in the [`png/`](png/) folder.

## Overview diagrams

| # | Diagram | PNG | What it shows |
|---|---|---|---|
| 1 | Use Case | [1-Use-Case.png](png/1-Use-Case.png) | All actors (Patient, Doctor, Receptionist, Admin, Email Service, Scheduler) and the use cases for the 10 features F1–F10 |
| 2 | Class | [2-Class.png](png/2-Class.png) | Domain classes (User, Department, Doctor, Schedule, Appointment, Notification, AuditLog), attributes, methods and multiplicities |
| 3 | ER / Data Model | [3-ER-Data-Model.png](png/3-ER-Data-Model.png) | MongoDB collections, fields, references and the unique index that stops double booking |
| 4 | System Architecture | [4-System-Architecture.png](png/4-System-Architecture.png) | MERN stack: React (Vite) client, Express middleware/routes/controllers/services, Mongoose, MongoDB Atlas, Nodemailer + node-cron |
| 5 | Deployment | [5-Deployment-Lightsail.png](png/5-Deployment-Lightsail.png) | AWS Lightsail instance with Nginx + PM2, MongoDB Atlas, Gmail SMTP, GitHub deploy flow and monthly cost |

## Sequence diagrams (one per feature)

| Feature | Story | PNG |
|---|---|---|
| F1 User Registration & Login | US-01 | [6a-Seq-F1-Registration-Login.png](png/6a-Seq-F1-Registration-Login.png) |
| F2 Doctor Search & Profiles | US-02 | [6b-Seq-F2-Doctor-Search.png](png/6b-Seq-F2-Doctor-Search.png) |
| F3 Slot Availability Calendar | US-03 | [6c-Seq-F3-Slot-Calendar.png](png/6c-Seq-F3-Slot-Calendar.png) |
| F4 Book Appointment (double-booking protection) | US-04 | [6d-Seq-F4-Book-Appointment.png](png/6d-Seq-F4-Book-Appointment.png) |
| F5 Patient Dashboard & History | US-05 | [6e-Seq-F5-Patient-Dashboard.png](png/6e-Seq-F5-Patient-Dashboard.png) |
| F6 Reschedule / Cancel Appointment | US-06 | [6f-Seq-F6-Reschedule-Cancel.png](png/6f-Seq-F6-Reschedule-Cancel.png) |
| F7 Doctor Schedule & Daily List | US-07 | [6g-Seq-F7-Doctor-Schedule.png](png/6g-Seq-F7-Doctor-Schedule.png) |
| F8 Email Reminders & Notifications | US-08 | [6h-Seq-F8-Email-Reminders.png](png/6h-Seq-F8-Email-Reminders.png) |
| F9 Admin Panel & Reports | US-09 | [6i-Seq-F9-Admin-Reports.png](png/6i-Seq-F9-Admin-Reports.png) |
| F10 Receptionist Walk-in & Check-in | US-10 | [6j-Seq-F10-Receptionist.png](png/6j-Seq-F10-Receptionist.png) |

## Activity diagrams (swimlanes, one per feature)

| Feature | Story | PNG |
|---|---|---|
| F1 User Registration & Login | US-01 | [7a-Act-F1-Registration-Login.png](png/7a-Act-F1-Registration-Login.png) |
| F2 Doctor Search & Profiles | US-02 | [7b-Act-F2-Doctor-Search.png](png/7b-Act-F2-Doctor-Search.png) |
| F3 Slot Availability Calendar | US-03 | [7c-Act-F3-Slot-Calendar.png](png/7c-Act-F3-Slot-Calendar.png) |
| F4 Book Appointment | US-04 | [7d-Act-F4-Book-Appointment.png](png/7d-Act-F4-Book-Appointment.png) |
| F5 Patient Dashboard & History | US-05 | [7e-Act-F5-Patient-Dashboard.png](png/7e-Act-F5-Patient-Dashboard.png) |
| F6 Reschedule / Cancel Appointment | US-06 | [7f-Act-F6-Reschedule-Cancel.png](png/7f-Act-F6-Reschedule-Cancel.png) |
| F7 Doctor Schedule & Daily List | US-07 | [7g-Act-F7-Doctor-Schedule.png](png/7g-Act-F7-Doctor-Schedule.png) |
| F8 Email Reminders & Notifications | US-08 | [7h-Act-F8-Email-Reminders.png](png/7h-Act-F8-Email-Reminders.png) |
| F9 Admin Panel & Reports | US-09 | [7i-Act-F9-Admin-Reports.png](png/7i-Act-F9-Admin-Reports.png) |
| F10 Receptionist Walk-in & Check-in | US-10 | [7j-Act-F10-Receptionist.png](png/7j-Act-F10-Receptionist.png) |

The decisions in the activity diagrams follow the acceptance criteria on each user story card in Trello.

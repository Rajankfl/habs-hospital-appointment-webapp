# Trello Board Setup Guide – Hospital Appointment Booking System (HABS)

The board follows Scrum: one **Product Backlog**, one backlog list per sprint, and a shared workflow
(**In Progress → Review / Testing → Done**). Every user story card has a MoSCoW label, story points,
an owner, a start and due date, acceptance criteria and a task checklist.

Time needed: about 40 minutes. Rajan creates the board; Santosh and Aman join and do some of the card moves
themselves, so all three names show in the activity log.

---

## 1. Create the board and add the team
1. Go to trello.com → **Create → Create board**. Title: **Hospital Appointment Booking System (HABS) – Scrum Board**. Visibility: **Workspace** (or **Public** if the instructor needs a link).
2. Click **Share** and invite **Santosh Shrestha** and **Aman Shah** by email. (Each needs a free Trello account. They must accept the invite before you can add them to cards.)
3. Board menu (…) → **About this board** → description:
   ```
   Agile Scrum board for the HABS MERN web app. 10 user stories, 4 sprints, 1–7 Dec 2026. Team: Rajan Kafle (Scrum Master & Lead Developer), Santosh Shrestha (Product Owner & Front-end), Aman Shah (UI Designer & QA).
   ```

## 2. Create the lists (left to right)
`Team Info` · `Product Backlog` · `Sprint 1 Backlog` · `Sprint 2 Backlog` · `Sprint 3 Backlog` · `Sprint 4 Backlog` · `In Progress` · `Review / Testing` · `Done`

## 3. Create the labels (open any card → Labels → Create a new label)
| Label | Colour | Used for |
|---|---|---|
| Must | red | MoSCoW – must have |
| Should | orange | MoSCoW – should have |
| Could | yellow | MoSCoW – could have |
| Won't | grey | MoSCoW – not in this release |
| User Story | green | Story cards |
| Task | sky blue | Sprint 0 task cards |
| Bug | purple | Problems found in testing |

## 4. Turn on story points
Board menu (…) → **Power-Ups** → add **Custom Fields** → create a **Number** field named **Story Points** and tick
*Show field on front of card*. If Custom Fields is not available on your plan, the points are already in the card
titles, e.g. "(8 pts)", so nothing is lost.

## 5. Team Info list (3 cards)
**Card 1: Team & Roles.** Paste this into the description:
```
Rajan Kafle – Scrum Master & Lead Developer (full-stack, DevOps)
Santosh Shrestha – Product Owner & Front-end Developer
Aman Shah – UI Designer & QA Tester
Usability testers: Rohit Thapa, Ashwani Rai, Sumit Khatri, Saurav Rana (7 Dec)
```

**Card 2: Definition of Done.** Add a checklist named `Definition of Done` and paste these lines:
```
Code is on a feature branch and merged to main through a reviewed pull request
All acceptance criteria on the Trello card are met and ticked
Related test cases are run and pass
Works on Chrome desktop and on a 360 px phone screen
No secrets in the code; settings come from the .env file
Card moved to Done by the Product Owner after the sprint review
```

**Card 3: Sprint Calendar.** Paste this into the description:
```
Sprint 0: Tue 01 Dec – Plan the project: backlog, requirements, design diagrams, architecture, test plan and repository set-up.
Sprint 1: Wed 02 Dec – Thu 03 Dec – Users can register, log in by role, search doctors and see free time slots.
Sprint 2: Fri 04 Dec – Patients can book, view, reschedule and cancel appointments.
Sprint 3: Sat 05 Dec – Doctors manage their schedule and patients receive email reminders.
Sprint 4: Sun 06 Dec – Admin and receptionist tools are complete and the app is live on AWS Lightsail.
Test day & submission: Mon 07 Dec, 11:59 PM
```

## 6. Product Backlog – add the 10 story cards
Paste these 10 lines into **Add a card** in `Product Backlog` (Trello creates one card per line):
```
(8 pts) US-01 User Registration & Login
(3 pts) US-02 Doctor Search & Profiles
(3 pts) US-03 Slot Availability Calendar
(8 pts) US-04 Book Appointment
(3 pts) US-05 Patient Dashboard & History
(3 pts) US-06 Reschedule / Cancel Appointment
(8 pts) US-07 Doctor Schedule & Daily List
(2 pts) US-08 Email Reminders & Notifications
(8 pts) US-09 Admin Panel & Reports
(3 pts) US-10 Receptionist Walk-in & Check-in
```
Then open each card and fill it in from section 7.

## 7. Story card details
### (8 pts) US-01 User Registration & Login
| Field | Value |
|---|---|
| List | **Sprint 1 Backlog** |
| Labels | **Must** + **User Story** |
| Member | **Rajan Kafle** |
| Start date | Wed 02 Dec 2026 |
| Due date | **Thu 03 Dec 2026, 6:00 PM** |
| Story Points (custom field) | **8** |

**Description** (paste):
```
As a patient, I want to register and log in securely with my email and password so that I can book and manage my own appointments and every user sees only the pages for their role.

Feature: F1 – User Registration & Login
Story points: 8 | Priority: Must | Sprint: Sprint 1
Requirements: FR-01, FR-02, FR-03, FR-04
```
**Checklist 1 – name it `Acceptance Criteria`** (paste all lines at once; Trello makes one item per line):
```
Given the registration form, when I submit name, phone, email and a password of 8+ characters with a letter and a number, then my account is created and I am logged in
Given an email that is already registered, when I submit the form, then I see "Email already in use" and no account is created
Given valid credentials, when I log in, then I receive a JWT session and land on the dashboard for my role (patient, doctor, receptionist or admin)
Given 5 wrong passwords in a row, when I try again, then the account is locked for 15 minutes
Given I am a patient, when I open an admin URL, then I get "403 Not allowed"
```
**Checklist 2 – name it `Tasks`**:
```
T-07 User model, bcrypt hashing, register/login API with JWT and lockout (RK, due Wed 02 Dec)
T-08 Role-based route guard (API middleware + React protected routes) (RK, due Thu 03 Dec)
T-09 Register and Login pages with form validation (SS, due Wed 02 Dec)
```

### (3 pts) US-02 Doctor Search & Profiles
| Field | Value |
|---|---|
| List | **Sprint 1 Backlog** |
| Labels | **Must** + **User Story** |
| Member | **Santosh Shrestha** |
| Start date | Wed 02 Dec 2026 |
| Due date | **Thu 03 Dec 2026, 6:00 PM** |
| Story Points (custom field) | **3** |

**Description** (paste):
```
As a patient, I want to search doctors by department, specialty or name and open their profile so that I can quickly find the right doctor.

Feature: F2 – Doctor Search & Profiles
Story points: 3 | Priority: Must | Sprint: Sprint 1
Requirements: FR-05, FR-06
```
**Checklist 1 – name it `Acceptance Criteria`** (paste all lines at once; Trello makes one item per line):
```
Given the search page, when I choose a department or type a name, then matching active doctors are listed with photo, specialty, department and fee
Given no doctor matches, when I search, then I see "No doctors found" and a clear-filters button
Given a doctor card, when I click it, then the profile shows qualification, experience, bio and a Book button
```
**Checklist 2 – name it `Tasks`**:
```
T-10 Doctor and Department models with seed data (RK, due Wed 02 Dec)
T-11 Doctor search API with filters (SS, due Wed 02 Dec)
T-12 Search page, doctor cards and profile page (SS, due Thu 03 Dec)
```

### (3 pts) US-03 Slot Availability Calendar
| Field | Value |
|---|---|
| List | **Sprint 1 Backlog** |
| Labels | **Must** + **User Story** |
| Member | **Aman Shah** |
| Start date | Wed 02 Dec 2026 |
| Due date | **Thu 03 Dec 2026, 6:00 PM** |
| Story Points (custom field) | **3** |

**Description** (paste):
```
As a patient, I want to see a doctor's free time slots on a calendar so that I can choose a time that suits me.

Feature: F3 – Slot Availability Calendar
Story points: 3 | Priority: Must | Sprint: Sprint 1
Requirements: FR-07
```
**Checklist 1 – name it `Acceptance Criteria`** (paste all lines at once; Trello makes one item per line):
```
Given a doctor profile, when I pick a date in the next 30 days, then free slots are shown as buttons
Given a slot is booked, past, or on the doctor's leave day, then it is greyed out and cannot be clicked
Given a phone screen 360 px wide, when I open the calendar, then it fits without side scrolling
```
**Checklist 2 – name it `Tasks`**:
```
T-13 Available-slots API (from schedule minus bookings) (RK, due Thu 03 Dec)
T-14 Calendar and slot picker component (AS, due Thu 03 Dec)
```

### (8 pts) US-04 Book Appointment
| Field | Value |
|---|---|
| List | **Sprint 2 Backlog** |
| Labels | **Must** + **User Story** |
| Member | **Rajan Kafle** |
| Start date | Fri 04 Dec 2026 |
| Due date | **Fri 04 Dec 2026, 6:00 PM** |
| Story Points (custom field) | **8** |

**Description** (paste):
```
As a patient, I want to book a free slot and get a confirmation so that I know my appointment is secured.

Feature: F4 – Book Appointment
Story points: 8 | Priority: Must | Sprint: Sprint 2
Requirements: FR-08, FR-09, FR-10
```
**Checklist 1 – name it `Acceptance Criteria`** (paste all lines at once; Trello makes one item per line):
```
Given a free slot, when I confirm with a reason for visit, then the appointment is saved with status Booked and a reference like HABS-20261204-0012
Given two patients choose the same slot at the same time, when both confirm, then only one booking succeeds and the other sees "Slot just taken"
Given I already have 3 upcoming appointments or one with this doctor that day, when I book, then the booking is refused with the reason
Given a successful booking, then a confirmation email is sent and the slot disappears for other patients
```
**Checklist 2 – name it `Tasks`**:
```
T-15 Appointment model with unique index to stop double booking (RK, due Fri 04 Dec)
T-16 Booking API: rules (max 3 upcoming, 1 per doctor/day), reference number (RK, due Fri 04 Dec)
T-17 Booking confirmation page and confirmation email (RK, due Fri 04 Dec)
```

### (3 pts) US-05 Patient Dashboard & History
| Field | Value |
|---|---|
| List | **Sprint 2 Backlog** |
| Labels | **Must** + **User Story** |
| Member | **Santosh Shrestha** |
| Start date | Fri 04 Dec 2026 |
| Due date | **Fri 04 Dec 2026, 6:00 PM** |
| Story Points (custom field) | **3** |

**Description** (paste):
```
As a patient, I want to see my upcoming and past appointments on a dashboard so that I can keep track of my visits.

Feature: F5 – Patient Dashboard & History
Story points: 3 | Priority: Must | Sprint: Sprint 2
Requirements: FR-11
```
**Checklist 1 – name it `Acceptance Criteria`** (paste all lines at once; Trello makes one item per line):
```
Given I am logged in as a patient, when I open My Appointments, then upcoming ones are shown first with date, time, doctor and status
Given past appointments, then they are shown under a History tab with status Completed, Cancelled or No-show
Given I have no appointments, then I see "No appointments yet" and a Book now button
```
**Checklist 2 – name it `Tasks`**:
```
T-18 My Appointments dashboard (Upcoming / History tabs) (SS, due Fri 04 Dec)
```

### (3 pts) US-06 Reschedule / Cancel Appointment
| Field | Value |
|---|---|
| List | **Sprint 2 Backlog** |
| Labels | **Should** + **User Story** |
| Member | **Aman Shah** |
| Start date | Fri 04 Dec 2026 |
| Due date | **Fri 04 Dec 2026, 6:00 PM** |
| Story Points (custom field) | **3** |

**Description** (paste):
```
As a patient, I want to reschedule or cancel my appointment online so that I can change my plans without calling the hospital.

Feature: F6 – Reschedule / Cancel Appointment
Story points: 3 | Priority: Should | Sprint: Sprint 2
Requirements: FR-12, FR-13
```
**Checklist 1 – name it `Acceptance Criteria`** (paste all lines at once; Trello makes one item per line):
```
Given an appointment more than 2 hours away, when I cancel and confirm, then its status becomes Cancelled and the slot is free again
Given an appointment more than 2 hours away, when I choose a new free slot, then the appointment moves and the old slot is released
Given an appointment less than 2 hours away, then the Reschedule and Cancel buttons are disabled with a note to call the hospital
```
**Checklist 2 – name it `Tasks`**:
```
T-19 Reschedule and cancel buttons with 2-hour rule (AS, due Fri 04 Dec)
```

### (8 pts) US-07 Doctor Schedule & Daily List
| Field | Value |
|---|---|
| List | **Sprint 3 Backlog** |
| Labels | **Should** + **User Story** |
| Member | **Rajan Kafle** |
| Start date | Sat 05 Dec 2026 |
| Due date | **Sat 05 Dec 2026, 6:00 PM** |
| Story Points (custom field) | **8** |

**Description** (paste):
```
As a doctor, I want to set my working hours, slot length and leave days and see my daily list so that patients can only book when I am available and I know who is coming.

Feature: F7 – Doctor Schedule & Daily List
Story points: 8 | Priority: Should | Sprint: Sprint 3
Requirements: FR-14, FR-15, FR-16
```
**Checklist 1 – name it `Acceptance Criteria`** (paste all lines at once; Trello makes one item per line):
```
Given the My Schedule page, when I set working days, start/end time and slot length (15/20/30 min), then the free slots are generated from these rules
Given I add a leave date, then no slots are offered that day and patients already booked are notified by email
Given today's list, when I mark a visit Completed or No-show, then its status is saved and shown to the patient
Given I change hours that clash with existing bookings, then the system warns me and lists the affected appointments
```
**Checklist 2 – name it `Tasks`**:
```
T-20 Schedule model and API (working days, hours, slot length, leave) (RK, due Sat 05 Dec)
T-21 Clash check and notify affected patients (RK, due Sat 05 Dec)
T-22 Doctor My Schedule page and daily list with status buttons (RK, due Sat 05 Dec)
```

### (2 pts) US-08 Email Reminders & Notifications
| Field | Value |
|---|---|
| List | **Sprint 3 Backlog** |
| Labels | **Should** + **User Story** |
| Member | **Aman Shah** |
| Start date | Sat 05 Dec 2026 |
| Due date | **Sat 05 Dec 2026, 6:00 PM** |
| Story Points (custom field) | **2** |

**Description** (paste):
```
As a patient, I want to get email reminders and notices about my appointment so that I do not forget it or come when the doctor is away.

Feature: F8 – Email Reminders & Notifications
Story points: 2 | Priority: Should | Sprint: Sprint 3
Requirements: FR-17, FR-18
```
**Checklist 1 – name it `Acceptance Criteria`** (paste all lines at once; Trello makes one item per line):
```
Given a booked appointment, when it is 24 hours away, then a reminder email is sent once
Given my appointment is cancelled or moved by the hospital, then I get an email straight away
Given each email sent, then it is logged with time and status so staff can check it
```
**Checklist 2 – name it `Tasks`**:
```
T-23 Nodemailer email templates and node-cron 24-hour reminder job (AS, due Sat 05 Dec)
T-24 Notification log screen for staff (AS, due Sat 05 Dec)
```

### (8 pts) US-09 Admin Panel & Reports
| Field | Value |
|---|---|
| List | **Sprint 4 Backlog** |
| Labels | **Could** + **User Story** |
| Member | **Rajan Kafle** |
| Start date | Sun 06 Dec 2026 |
| Due date | **Sun 06 Dec 2026, 6:00 PM** |
| Story Points (custom field) | **8** |

**Description** (paste):
```
As a hospital admin, I want to manage departments, doctors and user accounts and see reports so that the system stays accurate and management can track performance.

Feature: F9 – Admin Panel & Reports
Story points: 8 | Priority: Could | Sprint: Sprint 4
Requirements: FR-19, FR-20, FR-21
```
**Checklist 1 – name it `Acceptance Criteria`** (paste all lines at once; Trello makes one item per line):
```
Given the admin panel, when I add, edit or deactivate a department, doctor or user, then the change is saved and logged
Given a deactivated doctor, then they no longer appear in patient search
Given a date range, when I open Reports, then I see appointments per department, per doctor and the no-show rate as charts
Given the report, when I click Export, then a CSV file downloads
```
**Checklist 2 – name it `Tasks`**:
```
T-25 Admin CRUD for departments, doctors and users (RK, due Sun 06 Dec)
T-26 Reports API (aggregation), charts and CSV export (RK, due Sun 06 Dec)
```

### (3 pts) US-10 Receptionist Walk-in & Check-in
| Field | Value |
|---|---|
| List | **Sprint 4 Backlog** |
| Labels | **Could** + **User Story** |
| Member | **Santosh Shrestha** |
| Start date | Sun 06 Dec 2026 |
| Due date | **Sun 06 Dec 2026, 6:00 PM** |
| Story Points (custom field) | **3** |

**Description** (paste):
```
As a receptionist, I want to book for walk-in or phone patients and check patients in so that patients without internet access are also served.

Feature: F10 – Receptionist Walk-in & Check-in
Story points: 3 | Priority: Could | Sprint: Sprint 4
Requirements: FR-22, FR-23
```
**Checklist 1 – name it `Acceptance Criteria`** (paste all lines at once; Trello makes one item per line):
```
Given the front-desk page, when I search a patient by phone or name, then I can select them or create a basic patient record
Given a selected patient, when I book a free slot for them, then the booking is saved as booked by the receptionist
Given today's appointments, when a patient arrives, then I mark them Checked-in and the doctor sees it on the daily list
```
**Checklist 2 – name it `Tasks`**:
```
T-27 Front-desk page: patient search/create, book, check-in (SS, due Sun 06 Dec)
```


## 8. Sprint 0 task cards (today's planning work)
Add these in `Done` with the **Task** label, the member and the due date shown (all done on Tue 01 Dec):

| Card | Member | Due |
|---|---|---|
| T-01 Create Trello board, lists, labels and story cards | Aman Shah | Tue 01 Dec |
| T-02 Write and prioritise the product backlog (MoSCoW, story points) | Santosh Shrestha | Tue 01 Dec |
| T-03 Requirements specification and stakeholder analysis | Santosh Shrestha | Tue 01 Dec |
| T-04 System architecture, database design and UML diagrams (draw.io) | Rajan Kafle | Tue 01 Dec |
| T-05 Create GitHub repo, MERN project skeleton and branch rules | Rajan Kafle | Tue 01 Dec |
| T-06 Test plan, test cases and usability test plan | Aman Shah | Tue 01 Dec |

## 9. Sprint planning moves (do these today, in this order)
Sprint planning means pulling stories from the Product Backlog into the sprint lists. Doing it as real moves puts it in the activity log.
1. **Santosh** (Product Owner) orders the Product Backlog: Must stories at the top, then Should, then Could.
2. **Rajan** moves US-01, US-02, US-03 → `Sprint 1 Backlog`.
3. **Rajan** moves US-04, US-05, US-06 → `Sprint 2 Backlog`.
4. **Santosh** moves US-07, US-08 → `Sprint 3 Backlog`.
5. **Aman** moves US-09, US-10 → `Sprint 4 Backlog`.
6. Each member adds a comment on one of their own cards, e.g. Rajan on US-01: "Estimated 8 points in Planning Poker – JWT + lockout + role guard."

## 10. During development (from Tue 02 Dec)
- When you start a story, drag it to **In Progress**. When the code is in a pull request, drag it to **Review / Testing**.
- Tick acceptance criteria as they pass. Santosh (Product Owner) moves a story to **Done** at the sprint review.
- Mark the due date complete when the card reaches Done.
- Link each card to its GitHub pull request: paste the PR link into a comment, or add the free **GitHub** Power-Up.

## 11. Screenshots to take (save as PNG in this folder)
| File name | What to capture | When |
|---|---|---|
| `trello-board-sprint-planning.png` | Whole board after step 9 | Today |
| `trello-story-card.png` | US-04 card open: labels, member, dates, story points, both checklists | Today |
| `trello-labels-moscow.png` | Labels panel with MoSCoW labels | Today |
| `trello-activity.png` | Menu (…) → **Activity** | Today and at the end |
| `trello-board-sprint-N.png` | Board at the end of each sprint | 3, 4, 5, 6 Dec |
| `trello-board-final.png` | All stories in Done | 7 Dec |

Export at the end: Menu (…) → **Print, export and share → Export as JSON** → save as `trello-export.json` here.

# SemNotes

A full-stack MERN application for organizing university notes through a structured semester and folder hierarchy.

Built as a Web Engineering (Lab) project at MUET Jamshoro, SemNotes demonstrates the complete software development lifecycle - system design, REST API development, React frontend, manual testing, API testing with Postman, documentation.

---

## Project Phases

### Phase 1 - System Design
- Software architecture workflow diagram
- Three system flowcharts covering auth, note management, and search/settings flows
- Entity Relationship Diagram for all four MongoDB collections

### Phase 2 - Development and Testing
- Full MERN stack implementation
- 44 manual test cases across all modules
- Postman collection with 15 requests and automated test scripts
- 7 bugs identified, documented with root cause, and resolved

### Phase 3 - Documentation and Reporting
- Comprehensive project report
- Testing screenshots and Postman evidence
- Demonstration video


---

## Features

### Authentication
- Register and login with email and password
- JWT tokens with 7-day expiry
- Per-user data isolation on every database query
- Protected routes on all API endpoints
- Update display name and change password from Settings

### Notes Management
- Create, edit, delete notes with title, rich text content, type, tags, semester and folder
- Pin notes to sort them to the top
- Archive notes to hide from main view without deleting
- Duplicate any note with one click
- Download any note as a formatted PDF
- Share notes via a public tokenized link that requires no login

### Semester and Folder Hierarchy
- Create semesters numbered 1 through 8
- Add subject folders under each semester with types: Theory, Lab, Project, General
- Each folder has a distinct color for visual identification
- Deleting a folder does not delete the notes inside it

### Dashboard and Search
- Stats cards: Total Notes, Words Written, This Week, Top Note Type
- Stats powered by MongoDB aggregation pipelines
- Date filter: Today, This Week, This Month
- Recent notes horizontal scroll and recent folders grid
- Global search across note titles, content and tags simultaneously
- Filter notes by type and by tag on the Notes page

### User Experience
- Dark and light mode with localStorage persistence
- Fully responsive layout with mobile sidebar drawer
- Grid and list view toggle on Notes page
- Relative timestamps on note cards (2h ago, 3d ago)
- Rich text editor with bold, italic and bullet list toolbar

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5, JavaScript |
| Styling | Tailwind CSS v4 |
| Icons | Lucide React |
| Backend | Node.js 18, Express.js 4.18 |
| Authentication | jsonwebtoken, bcryptjs |
| Validation | express-validator |
| Database | MongoDB Atlas, Mongoose 8 |
| Testing | Postman, Manual Test Cases (Excel) |
| Version Control | Git, GitHub |

---

## Repository Structure

```
SEMNOTES_WEB_ENGR_LAB_PROJECT
│
├── 01_Architectural_Diagrams
│   ├── 01_Architectural_Workflow_Diagram
│   ├── 02_Flow_Charts
│   └── 03_ERD
│
├── 02_notesapp
│   ├── client
│   │   ├── src
│   │   │   ├── components
│   │   │   ├── context
│   │   │   ├── hooks
│   │   │   ├── pages
│   │   │   └── services
│   │   └── index.html
│   └── server
│       ├── api
│       ├── middleware
│       ├── models
│       └── routes
│
├── 03_testing
│   ├── 01_TestCases
│   │   └── SemNotes_TestCases.xlsx
│   ├── 02_Postman_Collection
│   │   └── SemNotes_Postman_Collection.json
│   ├── 03_Screenshots
│   │   ├── 01_Manual_Testing
│   │   └── 02_Postman
├── 04_Project_Report
│   ├──SemNotes_Project_Report.pdf
├── 05_SemNotes_Demo_Video
│       └── SemNotes_Demo_Video.mp4
│
└── README.md
```

---

## Getting Started

### Clone Repository

```bash
git clone https://github.com/Farooquekk/semnotes.git
cd semnotes
```

### Backend Setup

```bash
cd 02_notesapp/server
npm install
cp .env.example .env
```

Edit `.env` and add your values:

```
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/semesternotes
JWT_SECRET=your_64_char_random_hex_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

```bash
npm run dev
```

Server runs at `http://localhost:5000`

### Frontend Setup

```bash
cd 02_notesapp/client
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## REST API

All endpoints except `/api/auth/register`, `/api/auth/login` and `/api/shared/:token` require:
```
Authorization: Bearer <token>
```

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new account |
| POST | /api/auth/login | Login, returns JWT |
| GET | /api/auth/me | Get current user profile |
| PUT | /api/auth/me | Update name or password |

### Notes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/notes | List notes (filterable by search, type, folder, semester, tag, archived) |
| GET | /api/notes/stats | Aggregated stats using MongoDB pipelines |
| POST | /api/notes | Create note |
| PUT | /api/notes/:id | Update note |
| PATCH | /api/notes/:id/pin | Toggle pin |
| PATCH | /api/notes/:id/archive | Toggle archive |
| POST | /api/notes/:id/share | Generate public share token |
| POST | /api/notes/:id/duplicate | Duplicate note |
| DELETE | /api/notes/:id | Delete single note |

### Semesters

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/semesters | List all semesters |
| POST | /api/semesters | Create semester |
| PUT | /api/semesters/:id | Update semester |
| DELETE | /api/semesters/:id | Delete semester |

### Folders

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/folders | List folders, optional ?semester= filter |
| POST | /api/folders | Create folder |
| PUT | /api/folders/:id | Update folder |
| DELETE | /api/folders/:id | Delete folder |

### Public

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/shared/:token | View shared note, no auth required |
| GET | /health | Server health check |

---

## Architecture

![Architecture Diagram](01_Architectural%20Diagrams/01_Architectural_Workflow_Diagram/SemNotes_Architectural_Workflow_Diagarm.png)
---

## System Flowcharts

**Auth Flow**

![Flow Chart 1](01_Architectural%20Diagrams/02_Flow_Charts/Sem_Notes_Flow_Chart_01.png)

**Note Management Flow**

![Flow Chart 2](01_Architectural%20Diagrams/02_Flow_Charts/Sem_Notes_Flow_Chart_02.png)

**Search, Archives and Settings Flow**

![Flow Chart 3](01_Architectural%20Diagrams/02_Flow_Charts/Sem_Notes_Flow_Chart_03.png)

---

## Database Design

![ER Diagram](01_Architectural%20Diagrams/03_ERD/SemNotes_ERD.png)

---

## Testing

### Manual Testing

44 test cases across 10 modules: Auth, Semester, Folder, Notes, Note Sharing, Search, Tags, Stats, Theme, Security, Frontend.

07 bugs identified and resolved. Key bugs found:

- MongoDB aggregation pipeline receiving string userId instead of ObjectId - stats showed 0
- Avatar click instantly logging out user - missing dropdown
- CSS @import error blocking fonts due to appended styles block
- Hamburger button visible on desktop due to CSS breakpoint conflict

Full test cases: `03_testing/01_TestCases/SemNotes_TestCases.xlsx`

### Manual Testing Screenshots

| | |
|--|--|
| ![](03_testing/03_Screenshots/01_Manual%20Testing/ss_03.png) | ![](03_testing/03_Screenshots/01_Manual%20Testing/ss_05.png) |
| ![](03_testing/03_Screenshots/01_Manual%20Testing/ss_12.png) | ![](03_testing/03_Screenshots/01_Manual%20Testing/ss_13.png) |

More screenshots: `03_testing/03_Screenshots/01_Manual_Testing/`

---

### API Testing with Postman

15 requests across 5 folders with automated test scripts and collection variables for token and ID chaining.

- Folder 01 Auth: Register, Login, Login wrong password, Get profile
- Folder 02 Semesters: Create, Get all
- Folder 03 Notes: Create, Create empty title (negative), Get all, Get stats, Search, Pin, Archive
- Folder 04 Security: No token (negative), Invalid token (negative)
- Folder 05 Health: Health check

Postman collection: `03_testing/02_Postman_Collection/SemNotes API Collection.json`

### API Testing Screenshots

| | |
|--|--|
| ![](03_testing/03_Screenshots/02_Postman/ss_01.png) | ![](03_testing/03_Screenshots/02_Postman/ss_02.png) |
| ![](03_testing/03_Screenshots/02_Postman/ss_07.png) | ![](03_testing/03_Screenshots/02_Postman/ss_09.png) |

More screenshots: `03_testing/03_Screenshots/02_Postman/`

---

## Project Report

Full software engineering documentation covering requirements, architecture, database design, implementation, testing.

`04_Project_Report/SemNotes_Project_Report.pdf`

---

## Demo Video

Complete application walkthrough.

`05_SemNotes_Demo_Video/SemNotes_Demo_Video.mp4`

---

## Author

**Farooque Sajjad**
Software Engineering Student - MUET Jamshoro

Roll No: 22SW040

GitHub: https://github.com/Farooquekk

LinkedIn: https://www.linkedin.com/in/farooque-sajjad-233b41282/
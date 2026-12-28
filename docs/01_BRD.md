# Business Requirements Document (BRD)

**Project Title:** CareerTrack — Job Application & Resume Tracking System  
**Course:** Software Quality Assurance (SQA) — 9th Semester, Fall 2026  
**Institution:** Iqra University (IU)  
**Document Version:** 1.0  
**Date:** December 27, 2026  
**Target Evaluation Date:** January 3, 2027  
**Project Management Methodology:** Jira Scrum (2 Sprints)  

---

## 1. Executive Summary

Job seekers frequently manage dozens of job applications, multiple versions of resumes, interview schedules, and recruiter responses across scattered spreadsheets, folders, and emails. This leads to missed deadlines, applying with outdated resumes, and poor visibility into job search progress.

**CareerTrack** is a lightweight, web-based Job Application & Resume Tracking System designed to solve this problem in one centralized platform while serving as a complete, testable **end-to-end Software Quality Assurance (SQA)** environment featuring automated Unit, API, and End-to-End (E2E) UI testing.

---

## 2. Project Team & Stakeholders

| # | Name | Role | Key Responsibilities |
|---|---|---|---|
| 1 | **Muhammad Ahmed** | Team Lead / Scrum Master & Integration | Jira Scrum/Sprint management, system integration, demo coordination |
| 2 | **Syed Muhammad Labeed Ali** | Backend & Database Developer | REST APIs (Express.js), SQLite database, authentication, file upload |
| 3 | **Syed Abdul Ahad** | Frontend & UI Developer | React UI, dashboard, job search, Kanban application tracker |
| 4 | **Abdul Ahad** | Automation & API QA Lead | Playwright E2E, Vitest/Supertest automation, Postman suite, defect logging |
| 5 | **Farah Shahbaz** | Business Analyst & Manual QA Lead | BRD, FSD, Test Plan, RTM, manual test verification, presentation slides |

**External Stakeholders:**
- **Course Instructor / Evaluator:** Evaluates functionality, BRD/FSD documentation, Jira Kanban implementation, automated SQA testing, and team presentation.
- **End Users (Job Seekers):** Manage resumes, search/filter jobs, apply, and track application statuses.
- **End Users (Recruiters / Admins):** Post/manage job listings and review candidate applications.

---

## 3. Business Objectives

| ID | Business Objective | Success Metric (KPI) |
|---|---|---|
| **BO-01** | Centralize resume management and versioning | Users can upload, tag, set default, download, and delete PDF/DOCX resumes in < 30 seconds |
| **BO-02** | Streamline job discovery and applications | Users can search/filter jobs by keyword, category, type, and location, and apply in 2 clicks |
| **BO-03** | Improve application visibility | Visual Kanban board tracks every application across 5 stages (`Saved` → `Applied` → `Interview` → `Offer` / `Rejected`) |
| **BO-04** | Deliver recruiter/admin job posting workflow | Admins/Recruiters can create, edit, close, and review applicants for posted jobs |
| **BO-05** | Demonstrate professional automated SQA practices | ≥ 85% automated API/unit test pass rate (target 100%), automated E2E suite covering all core flows, zero unresolved Critical/High defects |
| **BO-06** | Enable transparent project execution | 100% of requirements tracked as Jira Scrum work items across 2 Sprints and 5 team members |

---

## 4. Project Scope

### 4.1 In Scope
- User registration, login, logout, and role-based access control (`Job Seeker` and `Recruiter/Admin`).
- Personal **Resume Manager** (upload PDF/DOCX/TXT, title, tags, version label, set default, download, delete).
- **Job Board** with search, multi-criteria filtering (location, job type, category), save/bookmark job, and one-click Apply with selected resume and cover note.
- **Application Tracker** featuring both a **Kanban board** (drag/button status transitions) and tabular list view, plus notes and interview date tracking.
- **Recruiter / Admin Panel** to create, edit, toggle status (Open/Closed), delete job postings, and update applicant statuses.
- **Analytics Dashboard** showing KPI cards (Total Applications, Active Interviews, Offers, Saved Jobs, Resumes) and status distribution chart.
- **End-to-End SQA Environment:** Automated Unit/API tests (Vitest + Supertest), Automated E2E Browser tests (Playwright with HTML report & screenshots), Automated Postman Collection assertions, CI workflow config, Manual Test Cases, RTM, and Defect Report.

### 4.2 Out of Scope (Phase 1)
- Real-time email/SMS notifications or SMTP integration.
- Third-party job board scraping (LinkedIn/Indeed live APIs).
- AI-based resume parsing or LLM scoring.
- Online payment/subscription gateways.
- Native iOS/Android mobile apps (responsive web design is included instead).

---

## 5. High-Level Business Requirements

| ID | Requirement | Priority | Linked Stakeholder |
|---|---|---|---|
| **BR-01** | The system must securely authenticate users and separate Job Seeker vs Recruiter/Admin capabilities. | Critical | Job Seeker, Admin |
| **BR-02** | Job Seekers must be able to store and manage multiple resume versions and mark one as default. | High | Job Seeker |
| **BR-03** | Job Seekers must be able to search, filter, and browse available job listings. | High | Job Seeker |
| **BR-04** | Job Seekers must be able to submit job applications linked to a specific resume and prevent duplicate applications. | Critical | Job Seeker |
| **BR-05** | Job Seekers must be able to track and update application progress across clear lifecycle stages with notes and interview dates. | High | Job Seeker |
| **BR-06** | Recruiters/Admins must be able to post, update, close, and remove job listings and update candidate application stages. | High | Recruiter/Admin |
| **BR-07** | Users must have a dashboard summarizing real-time metrics of their job search or hiring pipeline. | Medium | Job Seeker, Admin |
| **BR-08** | All core modules must be covered by repeatable automated tests executable with simple single-line commands. | Critical | SQA Team, Evaluator |

---

## 6. Assumptions & Constraints

### Assumptions
- Demonstration runs locally on Windows laptops using Node.js (v22.13+ / v24+) with zero external database installation required.
- Seeded demo accounts and sample jobs/applications are pre-loaded on first startup for smooth evaluation.
- File uploads are stored locally in a dedicated `uploads/` folder with type and size validation (max 5 MB).

### Constraints
- **Fixed Schedule:** Final evaluation is on **January 3, 2027**; final presentation submission to CR is **January 2, 2027 (12:00 AM)** (internal deadline: **January 1, 2027 evening**).
- **Team Size:** 5 members working under Jira Scrum methodology (Free plan, 2 focused Sprints).
- **Cost:** Zero budget — only free/open-source technologies are used.

---

## 7. Risks & Mitigation

| Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|
| Tight 6-day deadline before Jan 3 evaluation | High | High | Use simple, well-structured stack (React + Express + built-in SQLite) and 2 focused Scrum Sprints |
| Database setup failure on demo laptop | High | Medium | Use Node.js built-in `node:sqlite` single-file DB with automatic seed on first run |
| Member absence or late arrival on Jan 3 (0 marks policy) | Critical | Low | Mandatory arrival 20 minutes early; group check-in call morning of Jan 3 |
| Presentation submission delay | High | Low | Freeze slides and submit to CR on **Jan 1 evening**, carry backup USB |
| Test flakiness during live demo | Medium | Medium | Reset/isolate test database before automated test runs; save HTML test reports |

---

## 8. Approval & Sign-Off

| Role | Name | Signature / Status |
|---|---|---|
| Team Lead | Muhammad Ahmed | Approved |
| Backend Lead | Syed Muhammad Labeed Ali | Approved |
| Frontend Lead | Syed Abdul Ahad | Approved |
| Automation QA Lead | Abdul Ahad | Approved |
| BA / Manual QA Lead | Farah Shahbaz | Approved |

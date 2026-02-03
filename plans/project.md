# Project Plan: PhD Lifecycle Management ERP (Supervisor Edition)

## 1. Project Overview
This web application is a specialized **Supervisor-Centric ERP** designed to manage the flow of PhD scholars from enrollment to final defense. Unlike traditional student portals, this system acts as a **"Command Center" for Supervisors**, allowing them to manage documentation, track progress milestones, and ensure regulatory compliance for each scholar.

**Key Philosophy:** "One Student, One Timeline."
The system enforces a strict, linear workflow where a scholar cannot proceed to the next stage until the current stage's requirements (documents/approvals) are uploaded and verified by the Supervisor.

---

## 2. Project Purpose & Objectives
* **Centralized Truth:** To ensure that the Supervisor and all Panel Members (RAC/Experts) view the exact same data and document versions at all times.
* **Enforced Workflow:** To prevent process violations (e.g., preventing a "Presynopsis" scheduling before "Course Work" is officially cleared).
* **Simplified Review Process:** To eliminate physical file handling during reviews. Panel members simply log in to view the live status and documents during meetings.

---

## 3. User Roles & Permissions

### A. The Supervisor (Admin/Editor)
* **Role:** The primary user and data owner.
* **Capabilities:**
    * Create new scholar profiles.
    * Upload documents (Marksheets, Reports, Synopses).
    * Toggle status checks (e.g., "Exam Cleared," "Seminar Satisfactory").
    * Only the Supervisor can unlock the next stage of the timeline.

### B. The Panel Member (Viewer)
* **Role:** Passive observer (RAC members, external experts).
* **Capabilities:**
    * View list of assigned scholars.
    * View scholar timeline and current status.
    * **Download/View documents** uploaded by the Supervisor.
    * *Restriction:* Cannot upload files or change status.

---

## 4. Navigation & Site Map
The application is designed for minimalism and clarity. It requires only two primary views.

### Page 1: The Supervisor Dashboard
**Purpose:** A high-level overview of the Supervisor’s cohort.
* **Table Columns:**
    * Student Name & ID.
    * Current Stage (e.g., "Course Work", "Progress Seminar #3").
    * Status Indicator (Green = Completed, Yellow = Pending Action).
    * Last Updated Date.
* **Action:** Clicking a row navigates to the **Scholar Detail Page**.

### Page 2: The Scholar Detail Page (The "State Machine")
**Purpose:** The operational hub. This page displays a **Vertical Linear Stepper** (Timeline) representing the lifecycle.
* **Visual Logic:**
    * **Active Stage:** Expanded, bright, upload buttons enabled.
    * **Completed Stage:** Collapsed, green checkmark, files available for download.
    * **Locked Stage:** Grayed out, unclickable (until previous stage is complete).

---

## 5. The Functional Workflow (The Logic)
The application enforces the specific flow derived from the university guidelines.

### Phase 1: Onboarding & Mapping
* **Trigger:** Supervisor "Adds" a student.
* **Data:** PET Score, Interview Results.
* **Outcome:** Student profile is created; timeline starts at Phase 2.

### Phase 2: Course Work (The First Gate)
* **Input:** Supervisor uploads "Course Work Marksheet."
* **Action:** Supervisor toggles **"Course Work Exam Cleared"** switch.
* **Gate:** If `Cleared = True`, Phase 3 unlocks.

### Phase 3: Research Formulation
* **Step A: RAC Formation:** Supervisor inputs names of the Research Advisory Committee.
* **Step B: Title Finalization:**
    * Supervisor enters the official Thesis Title.
    * Supervisor uploads "Title Approval Document."
* **Step C: Registration:**
    * **Constraint:** Cannot upload Registration Letter until Title is final.
    * **Action:** Upload "Registration Letter."
    * **Outcome:** This is the "Birth" of the research period. The "Progress Seminar" loop initializes.

### Phase 4: The Progress Loop (Dynamic)
* **Logic:** This section repeats every 6 months.
* **Display:** A list of seminar cards (Seminar 1, Seminar 2...).
* **Action:**
    * Supervisor uploads "Progress Report PDF."
    * Supervisor records RAC decision (Satisfactory / Needs Improvement).
    * *System Rule:* "Seminar N+1" is only created if "Seminar N" is marked Satisfactory.

### Phase 5: Submission & Defense
* **Gate:** Requires minimum seminar count met + Publications (optional check).
* **Step A: Presynopsis:** Upload Presentation/Report.
* **Step B: Synopsis:** Upload Final Synopsis.
* **Step C: Thesis Submission:** Upload Final Thesis Draft.
* **Step D: Final Defense:** Record final outcome (Awarded).

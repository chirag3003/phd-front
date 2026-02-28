# Page 1: Supervisor Dashboard (Home)

## 1. Page Purpose
This is the landing page for the Supervisor. Its primary goal is **Status Visibility**. It allows the supervisor to answer the question *"Where is each of my students in the lifecycle?"* within 5 seconds of logging in.

It serves as the directory from which the Supervisor selects a specific student to manage (navigating to Page 2).

---

## 2. Layout & UI Structure

The page is divided into three vertical sections:
1.  **Header & Action Bar:** Global controls.
2.  **Quick Stats (Optional but Recommended):** High-level summary.
3.  **The Master Scholar List:** The main data table.

### A. Header & Action Bar
* **Greeting:** "Welcome, Dr. [Supervisor Name]"
* **Primary Call-to-Action (CTA):** `[+ New Scholar Registration]` button.
    * *Function:* Opens a modal to input a student's Name, Email, and PET/Interview Score to initialize them into the system.

### B. The Master Scholar List (Main Table)
This is the core component. It replaces Excel sheets.

**Table Columns:**
1.  **Scholar Details:**
    * Photo (Thumbnail)
    * Full Name
    * Registration/PRN Number
2.  **Current Phase:**
    * A pill/badge showing the *active* high-level phase.
    * *Examples:* `Course Work`, `Research (RAC)`, `Progress Phase`, `Thesis Submission`.
3.  **Specific Status (The "Next Step"):**
    * Text explaining exactly what is pending.
    * *Examples:* "Waiting for Course Work Upload", "Ready for Seminar 3", "Pending Title Approval."
4.  **Last Activity:**
    * Date of last file upload or status change.
5.  **Actions:**
    * `[Manage >]` Button (Primary).
    * `[View History]` Icon (Secondary).

---

## 3. Interaction & Logic

### 1. The "Status" Logic (Color Coding)
To make the dashboard "scannable," the rows should be color-coded based on urgency or state:
* **🔴 Red Indicator (Action Required):** The workflow is halted waiting for the Supervisor to upload something or approve a step (e.g., "Review Pending").
* **🟢 Green Indicator (On Track):** The student is in a waiting period (e.g., "Seminar completed, next due in 5 months").
* **⚪ Gray Indicator (New/Idle):** Student just registered, no data yet.

### 2. Navigation Flow
* **Clicking a Row / "Manage" Button:**
    * Redirects the user to **Page 2 (Scholar Detail Page)**.
    * Passes the `Student_ID` to load that specific student's timeline.

### 3. Filters (Top of Table)
Since a supervisor might have many students, include dropdown filters:
* *Filter by Stage:* "Show only students in **Thesis Submission**."
* *Filter by Year:* "Batch of 2024."

---

## 4. Mock Data Example

| Name | Current Phase | Detailed Status | Action |
| :--- | :--- | :--- | :--- |
| **Arjun Mehta** | 📘 Course Work | 🔴 **Pending:** Upload Marksheet | `[Manage >]` |
| **Sneha Patil** | 📙 Research | 🟢 RAC Formed, Title Approved | `[Manage >]` |
| **Rohan Das** | 🔄 Progress Loop | 🔴 **Due:** Progress Seminar 2 | `[Manage >]` |
| **Priya Singh** | 🎓 Defense | 🟡 **Review:** Presynopsis Submitted | `[Manage >]` |

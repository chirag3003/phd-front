# Page 2: Scholar Detail Page (The Lifecycle Timeline)

## 1. Page Purpose
This is the **operational core** of the application. It functions as a **State Machine**, guiding the Supervisor through the linear PhD process. It ensures that no step is skipped and that all documents are stored in context.

**For the Supervisor:** It is an Input & Control interface (Uploads/Approvals).
**For Panel Members:** It is a Read-Only Digital File (Downloads/Review).

---

## 2. Layout Structure

The page consists of a fixed **Student Header** and a dynamic **Vertical Accordion Timeline**.

### A. The Static Header (Top 10% of screen)
Always visible to provide context.
* **Student Name:** [Name]
* **Registration/PRN:** [ID Number]
* **Department:** [Dept Name]
* **Current Status:** [e.g., "Active - Seminar Phase"]
* **Registration Date:** [Date]

### B. The Vertical Accordion Timeline (Main Content)
This is a list of collapsible "Cards" representing the lifecycle stages.
* **Visual Logic:**
    * 🟢 **Completed Card:** Collapsed by default. Shows a green checkmark.
    * 🔵 **Active Card:** Expanded by default. Brightly lit. Inputs are enabled.
    * 🔒 **Locked Card:** Grayed out. Cannot be expanded. (Text: *"Complete previous step to unlock"*).

---

## 3. Detailed Workflow & Inputs

### Phase 1: Course Work (The Foundation)
* **Supervisor Inputs:**
    1.  **File Upload:** `[Upload Marksheet PDF]`
    2.  **Toggle Switch:** `Is Course Work Exam Cleared? (Yes/No)`
    3.  **Action Button:** `[Save & Proceed]`
* **System Logic:**
    * If `Cleared == Yes`, the card turns Green 🟢 and **Phase 2 Unlocks**.

### Phase 2: RAC & Registration (Administrative Setup)
* **Section A: RAC Formation**
    * **Input:** Dynamic text fields to add Committee Member Names/Emails.
    * **Action:** `[Save Committee]`
* **Section B: Title Finalization**
    * **Text Input:** "Final Approved Research Title"
    * **File Upload:** `[Upload Title Approval Letter]`
    * **Action:** `[Lock Title]` (This enables Section C).
* **Section C: Registration**
    * *State:* Disabled until Title is locked.
    * **File Upload:** `[Upload University Registration Letter]`
    * **Action:** `[Confirm Registration]`
* **System Logic:**
    * Uploading the Registration Letter triggers the **Start of the 6-Month Timer** for Phase 3.

### Phase 3: The Progress Loop (Repeating Blocks)
This section is dynamic. It starts with "Progress Seminar 1."
* **Card Title:** `Progress Seminar [N]` (e.g., Seminar 1)
* **Supervisor Inputs:**
    1.  **Date of Seminar:** [Date Picker]
    2.  **File Upload:** `[Upload Progress Report/Presentation]`
    3.  **Outcome Selector:** `[ Satisfactory | Needs Improvement ]`
    4.  **Action:** `[Submit Result]`
* **System Logic:**
    * If **Satisfactory**: Card closes (Green). A **new card** ("Progress Seminar N+1") is automatically generated and added below.
    * If **Needs Improvement**: Card stays Active (Orange). Supervisor must re-schedule or re-upload.

### Phase 4: Submission & Defense (The Final Gate)
* *State:* Locked until minimum seminar count (e.g., 3) is met.
* **Step A: Presynopsis**
    * **File Upload:** `[Upload Presynopsis Report]`
    * **Status:** `[Approved for Synopsis]`
* **Step B: Synopsis**
    * **File Upload:** `[Upload Final Synopsis]`
* **Step C: Thesis & Defense**
    * **File Upload:** `[Upload Thesis Draft]`
    * **Input:** Defense Date.
    * **Final Button:** `[Mark Degree Awarded]`

---



## 4. Technical Data States (For Developers)

To make this page work, the database `Student` record needs these flags:

1.  `course_work_status`: (Pending / Uploaded / Cleared)
2.  `rac_members`: (JSON Array of names)
3.  `research_title`: (String)
4.  `is_title_locked`: (Boolean)
5.  `registration_letter_url`: (String/Path)
6.  `seminar_count`: (Integer, e.g., 3)
7.  `current_stage_id`: (Integer, mapping to the specific step 1-7)



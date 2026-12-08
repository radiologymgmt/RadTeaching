# Google AI Studio Build Prompt — Add Site Assignments, Geolocation Check-In/Out, Attendance Flags & PDF Reports to RadTeaching

**Instructions:** Paste the prompt below directly into the chat/prompt bar of your existing **RadTeaching** project in Google AI Studio.

---

### Copy & Paste Prompt into Google AI Studio:

> Update my existing **RadTeaching** application (preserving all current RADMANAGEMENT LLC branding, deep navy `#041434` & electric cyan `#38BDF8` styling, separate Radiology Exam vs. BLS/ACLS flows, exam search/region filter, Proctor approve/reject workflow, and Admin audit trail tab) to add the following four integrated modules:
>
> ### 1. Clinical Site & Proctor Rotation Assignments (Admin Portal)
> * Add a **"Site Assignments & Attendance"** tab to the **Admin Portal**.
> * Allow Admins to assign a **Student**, a **Lead Proctor**, a **Clinical Site**, **Assigned Days of the Week** (`Mon`–`Sun` multi-select toggles), and **Scheduled Shift Hours** (e.g., `07:30` to `16:00`).
> * Store each clinical site's GPS coordinates (`lat`, `lng`) and geofence radius (`200m–250m`).
>
> ### 2. Geolocation Check-In & Check-Out (Student Portal)
> * Add a **Clinical Site Shift & Geolocation Check-In** card at the top of the **Student Dashboard** displaying their assigned clinical site, scheduled days, and shift times.
> * Provide a one-tap **Geofence Check In** and **Check Out Shift** button.
> * Use browser `navigator.geolocation` + the Haversine distance formula to verify whether the student is physically within the site's geofence radius (`Verified Onsite` vs. `Out of Bounds (Xm away)`). Include a demo GPS selector dropdown (`Simulate Onsite 42m`, `Simulate Offsite 1.8km`, or `Live Browser Location`) so evaluators can test both onsite and out-of-bounds states during demos.
>
> ### 3. Automated Attendance Punctuality Flags & Proctor Sign-Off
> * Automatically evaluate every shift against the student's scheduled days and hours to generate compliance flags:
>   * **`Missed Assigned Day`** (no check-in recorded on a scheduled rotation day)
>   * **`Late Arrival (+Xm)`** (checked in >5 minutes after scheduled start)
>   * **`Left Early (-Xm)`** (checked out >5 minutes before scheduled end)
>   * **`Offsite GPS Check-In`** (checked in outside the hospital geofence)
> * In the **Admin Attendance Table**, display summary KPI cards (Active Assignments, Missed Days, Late Arrivals, Early Departures) and a filterable table (`All`, `Flagged Only`, `On-Time`).
> * In the **Proctor Portal**, add a **"Shift Attendance Sign-Off"** tab where Proctors can review their assigned students' check-in/out times, GPS distance badges, and punctuality flags, and click **Verify & Sign Shift**.
> * Log all assignments, geofence check-ins/outs, flags, and proctor shift verifications to the **System Audit Trail**.
>
> ### 4. Custom Printable PDF Report Generator (Admin Portal)
> * Add a **"PDF Reports"** tab to the **Admin Portal** with four selectable report scopes:
>   1. **Individual Student Report** (dropdown to select one student)
>   2. **Group / Cohort of Students** (dropdown to select a student cohort)
>   3. **Clinical Proctor Report** (dropdown to select a lead proctor)
>   4. **Proctors & Students Master Roster** (program-wide combined report)
> * Clicking **Generate & Print PDF Report** opens a clean, print-ready **RadTeaching / RADMANAGEMENT LLC** formatted report window (`window.print()`) containing three structured tables: (1) Clinical Site & Proctor Assignments, (2) Geolocation Attendance & Punctuality Flags, and (3) Verified Clinical Competencies & Attestations.
# Multi-Organization Standalone Deployment Guide

RadTeaching supports deploying isolated instances for separate clinical programs or health systems, each backed by its **own standalone Firebase project, Firestore database, Cloud Storage bucket, and Play Store / Managed Google Play package**.

## Strict Login-Driven Roles (No Role Switching)
- Every user's role (`Admin`, `Proctor`, or `Student`) is determined strictly at Google Sign-In from:
  1. The organization's bootstrapped admin email list (`VITE_BOOTSTRAPPED_ADMIN_EMAILS`, plus matching `firestore.rules` / `storage.rules`), and
  2. The user's Firestore `/users/{uid}` profile (`role` field — admin-managed and immutable to non-admins under `firestore.rules`) and organization roster email match.
- Switching between Student, Proctor, and Admin portals is completely disabled in both the mobile and web apps.

## Deploying a New Organization with a Standalone Database

1. **Create a Dedicated Firebase Project** for the organization:
   - Create a Firestore database (default or named database ID) and Cloud Storage bucket.
   - Enable **Google Sign-In** in Firebase Authentication and add the org's web domain to Authorized Domains.
   - Register the org's Android app package ID (e.g. `org.acmehealth.radteaching`) and download `android/app/google-services.json`.
   - Deploy `firestore.rules` (updating `isAdmin()` emails for that org) and `storage.rules`.

2. **Configure Organization Environment Variables**:
   - Copy `.env.org.example` to `.env.local` (or inject via CI/CD) and set:
     - `VITE_ORG_NAME`, `VITE_ORG_BASE_URL`
     - `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_DATABASE_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_OAUTH_CLIENT_ID`
     - `VITE_BOOTSTRAPPED_ADMIN_EMAILS`
     - `CAP_APP_ID`, `CAP_APP_NAME`, `CAP_SERVER_HOSTNAME`

3. **Build & Sync the Organization's Standalone Android App Bundle (`.aab`)**:
   ```powershell
   npm run build:mobile
   npx cap sync android
   cd android
   .\gradlew.bat bundleRelease -PorgApplicationId=org.acmehealth.radteaching -PorgVersionCode=1 -PorgVersionName=1.0.0
   ```
   Output: `android/app/build/outputs/bundle/release/app-release.aab` (signed using `android/keystore.properties`).

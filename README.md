# Xalq Murojaat Platformasi

Frontend-only complaint management system built with React + Vite + TailwindCSS.

## Tech Stack
- React 18 + Vite
- TailwindCSS 3
- React Router DOM v6
- LocalStorage (no backend)
- Capacitor (Android build)

## Getting Started

```bash
npm install
npm run dev
```

## Admin Login
- **Phone:** `9999`
- **Password:** `admin123`

## Separated Programs (Single Codebase)
- User program: `/user/login`, `/user/register`, `/user/dashboard`
- Admin program: `/admin/login`, `/admin/panel`
- Role-based protection: admin and user sections are isolated by routing and guards

## User Flow
1. Register with full name, phone, password
2. Login → redirected to dashboard
3. Submit complaints with category + description
4. View status (yellow = new, green = done)
5. See admin reply when resolved

## Features
- Register / Login / Logout
- Create complaints (6 categories)
- View own complaints with filter (all / new / done)
- Admin sees all complaints, replies, marks as done
- Persistent via localStorage
- Mobile-first responsive UI
- Government-style UI (header stripe, emblem, formal panel structure)

## Android APK Build
1. Build web assets:

```bash
npm run build
```

2. Initialize and sync Capacitor Android project:

```bash
npx cap sync android
```

3. Build debug APK:

```bash
cd android
gradlew.bat assembleDebug
```

APK output path:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Important:
- Android SDK must be installed and configured.
- Set `ANDROID_HOME` or define `sdk.dir` in `android/local.properties`.

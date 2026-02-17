# Frontend (React + Vite)

## Setup
1. Open `frontend/`.
2. Create env file:
```bash
copy .env.example .env
```
3. Install dependencies:
```bash
npm install
```
4. Start dev server:
```bash
npm run dev
```

Default URL: `http://localhost:3000`

## Backend Requirements
Backend should run at `http://localhost:5000` unless `VITE_API_BASE_URL` is changed.

## Features Implemented
- Register/Login
- Protected session with token stored in `localStorage`
- Profile fetch (`GET /api/profile/me`)
- Document upload (`POST /api/documents/upload-document`)
- Form upload and auto-fill (`POST /api/forms/upload-form`)
- Download filled form from `/downloads/:file`

# Secure OCR Personal Data Vault

Secure backend for identity document OCR, encrypted personal data vault storage, and intelligent form auto-filling.

## Stack
- Node.js + Express
- PostgreSQL (`pg`)
- OCR: `tesseract.js`
- Image processing: `sharp` with optional `opencv4nodejs`
- PDF filling: `pdf-lib`
- Auth: JWT
- Password hashing: bcrypt
- Encryption: AES-256-GCM

## Security Controls Implemented
- JWT route protection with user identity extraction
- RBAC (`user`, `admin`, `institution`)
- bcrypt password hashing (`12` salt rounds)
- AES-256-GCM encryption of sensitive profile fields before DB storage
- Strict file type and file size validation for uploads
- Parameterized SQL queries to prevent SQL injection
- Request rate limiting
- Helmet headers
- Strict CORS allowlist from env
- Audit logging (DB + file logs)
- Centralized error handling
- Optional HTTPS mode

## Folder Structure
- `src/routes`
- `src/controllers`
- `src/services`
- `src/middleware`
- `src/utils`
- `src/config`
- `src/db`
- `docs`

## Setup
1. Install dependencies.
```bash
npm install
```
2. Create env file.
```bash
copy .env.example .env
```
3. Set required env values in `.env`.
- `DATABASE_URL`
- `JWT_SECRET`
- `ENCRYPTION_KEY` (64 hex chars)
- `ALLOWED_ORIGINS`

4. Run migrations.
```bash
npm run migrate
```

5. Start server.
```bash
npm run dev
```

## AES Key Generation
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Main Endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/documents/upload-document`
- `POST /api/forms/upload-form`
- `GET /api/profile/me`
- `GET /api/admin/audit-logs`

## Notes
- OpenCV deskew runs when `opencv4nodejs` is installed; otherwise Sharp fallback preprocessing is used.
- PDF field auto-fill is strongest for AcroForm PDFs; static PDFs get fallback text placement.
- Uploaded files are stored under `uploads/` (`temp`, `documents`, `filled`).

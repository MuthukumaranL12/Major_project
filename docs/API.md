# API Documentation

Base path: `/api`

## Authentication

### `POST /auth/register`
Creates a new user.

Request JSON:
```json
{
  "email": "user@example.com",
  "password": "StrongPassword123!",
  "role": "user"
}
```

Response `201`:
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "a2f0...",
    "email": "user@example.com",
    "role": "user"
  }
}
```

### `POST /auth/login`
Authenticates a user and returns JWT.

Request JSON:
```json
{
  "email": "user@example.com",
  "password": "StrongPassword123!"
}
```

Response `200`:
```json
{
  "token": "<jwt>",
  "user": {
    "id": "a2f0...",
    "email": "user@example.com",
    "role": "user"
  }
}
```

## Profile

### `GET /profile/me`
Returns decrypted current user profile data.

Headers:
- `Authorization: Bearer <jwt>`

Response `200`:
```json
{
  "profile": {
    "full_name": "John Doe",
    "dob": "01/01/1990",
    "address": "123 Main Street",
    "id_number": "ABC12345",
    "phone": "+15551234567"
  }
}
```

## Document Upload + OCR

### `POST /documents/upload-document`
Uploads ID document and extracts structured fields.

Headers:
- `Authorization: Bearer <jwt>`

Content type: `multipart/form-data`
Form key:
- `document` (jpg/png/pdf)

Response `200`:
```json
{
  "message": "Document processed successfully",
  "extracted": {
    "full_name": "John Doe",
    "dob": "01/01/1990",
    "address": "123 Main Street",
    "id_number": "ABC12345",
    "phone": "+15551234567"
  },
  "fullText": "raw OCR text"
}
```

## Form Upload + Auto Fill

### `POST /forms/upload-form`
Uploads blank form and fills it from user vault data.

Headers:
- `Authorization: Bearer <jwt>`

Content type: `multipart/form-data`
Form key:
- `form` (jpg/png/pdf)

Response `200`:
```json
{
  "message": "Form processed and filled successfully",
  "formId": "3b2c...",
  "mappedFields": {
    "Full Name": "full_name",
    "DOB": "dob"
  },
  "usedData": {
    "full_name": "John Doe",
    "dob": "01/01/1990",
    "address": "123 Main Street",
    "id_number": "ABC12345",
    "phone": "+15551234567"
  },
  "downloadFile": "filled-file.pdf",
  "printReadyFile": "filled-file.pdf",
  "printReadyFormat": "pdf"
}
```

Print-ready download URL:
- `GET /downloads/<printReadyFile>`

## Admin

### `GET /admin/audit-logs`
Returns last 200 audit log entries.

Headers:
- `Authorization: Bearer <admin-jwt>`

Response `200`:
```json
{
  "logs": [
    {
      "id": "...",
      "user_id": "...",
      "action": "UPLOAD_DOCUMENT",
      "route": "POST /api/documents/upload-document",
      "ip_address": "::1",
      "metadata": { "role": "user" },
      "created_at": "2026-02-15T..."
    }
  ]
}
```

## Error Responses
- `400` invalid input or unsupported file
- `401` unauthorized or invalid token
- `403` role not allowed
- `404` no stored user profile data
- `422` OCR extraction failure
- `500` internal error

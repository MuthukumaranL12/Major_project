# Frontend Snippets

## Login
```html
<script>
async function login(email, password) {
  const res = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  localStorage.setItem('token', data.token);
  return data;
}
</script>
```

## Upload ID Document
```html
<input type="file" id="docFile" accept=".jpg,.jpeg,.png,.pdf" />
<button onclick="uploadDocument()">Upload Document</button>

<script>
async function uploadDocument() {
  const token = localStorage.getItem('token');
  const file = document.getElementById('docFile').files[0];
  const fd = new FormData();
  fd.append('document', file);

  const res = await fetch('http://localhost:5000/api/documents/upload-document', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: fd
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Upload failed');
  console.log('OCR result', data);
}
</script>
```

## Upload Form and Download Filled File
```html
<input type="file" id="formFile" accept=".jpg,.jpeg,.png,.pdf" />
<button onclick="uploadForm()">Upload Form</button>

<script>
async function uploadForm() {
  const token = localStorage.getItem('token');
  const file = document.getElementById('formFile').files[0];
  const fd = new FormData();
  fd.append('form', file);

  const res = await fetch('http://localhost:5000/api/forms/upload-form', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: fd
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Form processing failed');

  const downloadUrl = `http://localhost:5000/downloads/${data.downloadFile}`;
  window.open(downloadUrl, '_blank');
}
</script>
```

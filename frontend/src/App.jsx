import { useEffect, useMemo, useState } from 'react';
import { api } from './api';

const ROLES = ['user', 'institution'];

const initialAuth = {
  email: '',
  password: '',
  role: 'user'
};

function App() {
  const [authForm, setAuthForm] = useState(initialAuth);
  const [token, setToken] = useState(localStorage.getItem('vault_token') || '');
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('vault_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [profile, setProfile] = useState(null);
  const [docFile, setDocFile] = useState(null);
  const [formFile, setFormFile] = useState(null);
  const [ocrResult, setOcrResult] = useState(null);
  const [fillResult, setFillResult] = useState(null);
  const [error, setError] = useState('');
  const [busyAction, setBusyAction] = useState('');

  const isAuthed = useMemo(() => Boolean(token), [token]);

  useEffect(() => {
    if (!isAuthed) {
      setProfile(null);
      return;
    }

    api.getProfile()
      .then((data) => setProfile(data.profile || null))
      .catch((err) => setError(err.message));
  }, [isAuthed]);

  const onAuthInput = (key, value) => {
    setAuthForm((prev) => ({ ...prev, [key]: value }));
  };

  const saveSession = (payload) => {
    localStorage.setItem('vault_token', payload.token);
    localStorage.setItem('vault_user', JSON.stringify(payload.user));
    setToken(payload.token);
    setUser(payload.user);
  };

  const doRegister = async () => {
    setBusyAction('register');
    setError('');
    try {
      await api.register(authForm);
      const loginData = await api.login({ email: authForm.email, password: authForm.password });
      saveSession(loginData);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction('');
    }
  };

  const doLogin = async () => {
    setBusyAction('login');
    setError('');
    try {
      const loginData = await api.login({ email: authForm.email, password: authForm.password });
      saveSession(loginData);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction('');
    }
  };

  const doLogout = () => {
    localStorage.removeItem('vault_token');
    localStorage.removeItem('vault_user');
    setToken('');
    setUser(null);
    setProfile(null);
    setOcrResult(null);
    setFillResult(null);
  };

  const doUploadDocument = async () => {
    if (!docFile) return;
    setBusyAction('document');
    setError('');
    try {
      const result = await api.uploadDocument(docFile);
      setOcrResult(result);
      const p = await api.getProfile();
      setProfile(p.profile || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction('');
    }
  };

  const doUploadForm = async () => {
    if (!formFile) return;
    setBusyAction('form');
    setError('');
    try {
      const result = await api.uploadForm(formFile);
      setFillResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction('');
    }
  };

  const downloadUrl = fillResult?.downloadFile ? api.getDownloadUrl(fillResult.downloadFile) : '';

  return (
    <div className="app-shell">
      <header className="hero">
        <p className="kicker">Secure OCR Vault</p>
        <h1>Personal Data Vault and Intelligent Form Filling</h1>
        <p className="subtitle">Upload identity documents, extract encrypted profile data, and auto-fill forms with one flow.</p>
      </header>

      {error ? <div className="status error">{error}</div> : null}

      {!isAuthed ? (
        <section className="card auth-card">
          <h2>Authentication</h2>
          <div className="grid two">
            <label>
              Email
              <input
                type="email"
                value={authForm.email}
                onChange={(e) => onAuthInput('email', e.target.value)}
                placeholder="user@example.com"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={authForm.password}
                onChange={(e) => onAuthInput('password', e.target.value)}
                placeholder="StrongPassword123!"
              />
            </label>
          </div>
          <label>
            Role
            <select value={authForm.role} onChange={(e) => onAuthInput('role', e.target.value)}>
              {ROLES.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </label>
          <div className="actions">
            <button onClick={doRegister} disabled={busyAction !== ''}>{busyAction === 'register' ? 'Registering...' : 'Register'}</button>
            <button className="secondary" onClick={doLogin} disabled={busyAction !== ''}>{busyAction === 'login' ? 'Logging in...' : 'Login'}</button>
          </div>
        </section>
      ) : (
        <>
          <section className="card">
            <div className="row between">
              <h2>Session</h2>
              <button className="secondary" onClick={doLogout}>Logout</button>
            </div>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Role:</strong> {user?.role}</p>
          </section>

          <section className="card">
            <h2>Stored Profile (Decrypted)</h2>
            {profile ? (
              <div className="json-block">
                <pre>{JSON.stringify(profile, null, 2)}</pre>
              </div>
            ) : (
              <p>No profile data yet. Upload an ID document first.</p>
            )}
          </section>

          <section className="card">
            <h2>1. Upload Identity Document</h2>
            <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => setDocFile(e.target.files?.[0] || null)} />
            <div className="actions">
              <button onClick={doUploadDocument} disabled={!docFile || busyAction !== ''}>
                {busyAction === 'document' ? 'Processing OCR...' : 'Upload and Extract'}
              </button>
            </div>
            {ocrResult ? (
              <div className="json-block">
                <pre>{JSON.stringify(ocrResult.extracted, null, 2)}</pre>
              </div>
            ) : null}
          </section>

          <section className="card">
            <h2>2. Upload Blank Form for Auto Fill</h2>
            <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => setFormFile(e.target.files?.[0] || null)} />
            <div className="actions">
              <button onClick={doUploadForm} disabled={!formFile || busyAction !== ''}>
                {busyAction === 'form' ? 'Filling Form...' : 'Upload and Fill'}
              </button>
            </div>
            {fillResult ? (
              <>
                <div className="json-block">
                  <pre>{JSON.stringify(fillResult.mappedFields, null, 2)}</pre>
                </div>
                {downloadUrl ? <a className="download-link" href={downloadUrl} target="_blank" rel="noreferrer">Download Filled Form</a> : null}
              </>
            ) : null}
          </section>
        </>
      )}
    </div>
  );
}

export default App;

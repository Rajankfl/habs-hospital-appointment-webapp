import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AuthPanel from '../components/AuthPanel';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email || !password) return setError('Please enter your email and password');

    setSaving(true);
    try {
      await login(email, password);
      // go back to the page the user wanted, otherwise to their dashboard
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not log in, please try again');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-wrap items-center gap-12 px-4 py-12 sm:px-6 sm:py-14">
      <div className="min-w-0 flex-[1_1_360px]">
        <h1 className="page-title">Welcome back</h1>
        <p className="mt-2 text-[17px] text-ink-soft">Log in to book, see your tokens or change a visit.</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-[18px]" noValidate>
          <label className="label">
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="input" />
          </label>
          <label className="label">
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className="input" />
          </label>

          {error && <p role="alert" className="alert-error">{error}</p>}

          <button type="submit" disabled={saving} className="btn btn-primary w-full py-4 text-[17px]">
            {saving ? 'Logging in...' : 'Log in'}
          </button>
        </form>
        <p className="mt-5 text-ink-soft">
          New here? <Link to="/register" className="font-semibold text-rhodo hover:text-rhodo-dark">Create an account</Link>
        </p>
      </div>

      <div className="min-w-0 flex-[1_1_320px]">
        <AuthPanel />
      </div>
    </main>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { checkPassword } from '../utils/passwordRule';
import AuthPanel from '../components/AuthPanel';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.name || !form.phone || !form.email || !form.password) {
      return setError('Please fill in all fields');
    }
    const passwordError = checkPassword(form.password);
    if (passwordError) return setError(passwordError);

    setSaving(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not register, please try again');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-wrap items-center gap-12 px-4 py-12 sm:px-6 sm:py-14">
      <div className="min-w-0 flex-[1_1_360px]">
        <h1 className="page-title">Create an account</h1>
        <p className="mt-2 text-[17px] text-ink-soft">It takes a minute. You'll use it for every visit.</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-[18px]" noValidate>
          <Field label="Full name" name="name" value={form.name} onChange={handleChange} autoComplete="name" />
          <div className="grid gap-[18px] sm:grid-cols-2">
            <Field label="Phone" name="phone" type="tel" value={form.phone} onChange={handleChange} autoComplete="tel" />
            <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" />
          </div>
          <div>
            <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} autoComplete="new-password" />
            <p className="mt-1.5 text-sm text-ink-soft">At least 8 characters, with a letter and a number.</p>
          </div>

          {error && <p role="alert" className="alert-error">{error}</p>}

          <button type="submit" disabled={saving} className="btn btn-primary w-full py-4 text-[17px]">
            {saving ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p className="mt-5 text-ink-soft">
          Already have an account? <Link to="/login" className="font-semibold text-rhodo hover:text-rhodo-dark">Log in</Link>
        </p>
      </div>

      <div className="min-w-0 flex-[1_1_320px]">
        <AuthPanel />
      </div>
    </main>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="label">
      {label}
      <input {...props} className="input" />
    </label>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { checkPassword } from '../utils/passwordRule';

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
    <main className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold text-sky-800">Create an account</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <Field label="Full name" name="name" value={form.name} onChange={handleChange} autoComplete="name" />
        <Field label="Phone" name="phone" type="tel" value={form.phone} onChange={handleChange} autoComplete="tel" />
        <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" />
        <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} autoComplete="new-password" />
        <p className="text-xs text-slate-500">At least 8 characters, with a letter and a number.</p>

        {error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <button type="submit" disabled={saving}
          className="w-full rounded bg-sky-700 py-2 text-white hover:bg-sky-800 disabled:opacity-60">
          {saving ? 'Creating account...' : 'Register'}
        </button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        Already have an account? <Link to="/login" className="text-sky-700 underline">Log in</Link>
      </p>
    </main>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input {...props} className="mt-1 w-full rounded border border-slate-300 px-3 py-2 focus:border-sky-600 focus:outline-none" />
    </label>
  );
}

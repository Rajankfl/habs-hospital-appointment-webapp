import { useEffect, useState } from 'react';
import api from '../../api/client';
import ActiveBadge from '../../components/admin/ActiveBadge';
import Dialog from '../../components/admin/Dialog';
import Toast from '../../components/admin/Toast';
import { useNotice } from '../../hooks/useNotice';
import { useAuth } from '../../hooks/useAuth';
import { stagger } from '../../utils/motion';

const ROLE_FILTERS = [['', 'Everyone'], ['patient', 'Patients'], ['doctor', 'Doctors'], ['receptionist', 'Receptionists'], ['admin', 'Admins']];
const ROLE_STYLE = {
  patient: 'bg-stone text-ink-soft',
  doctor: 'bg-juniper-tint text-juniper',
  receptionist: 'bg-marigold-tint text-marigold-ink',
  admin: 'bg-indigo-tint text-indigo-ink',
};
const EMPTY = { name: '', email: '', phone: '', password: '', role: 'receptionist' };

// Admin: add, edit and deactivate user accounts (US-09). A deactivated user cannot log in.
export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState(null);
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState(''); // the text sent to the API
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useNotice();
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let ignore = false;
    api.get('/admin/users', { params: { role: role || undefined, q: search || undefined } })
      .then((res) => { if (!ignore) { setUsers(res.data); setError(''); } })
      .catch(() => { if (!ignore) setError('Could not load users'); });
    return () => { ignore = true; };
  }, [role, search, reload]);

  // search a moment after typing stops, not on every key
  useEffect(() => {
    const timer = setTimeout(() => setSearch(q.trim()), 300);
    return () => clearTimeout(timer);
  }, [q]);

  function open(user) {
    setEditing(user);
    setFormError('');
    setForm(user._id ? { ...EMPTY, name: user.name, email: user.email || '', phone: user.phone, role: user.role } : EMPTY);
  }

  function change(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing._id) {
        const changes = { name: form.name, phone: form.phone };
        if (editing.role !== 'doctor') changes.role = form.role;
        await api.put(`/admin/users/${editing._id}`, changes);
      } else {
        await api.post('/admin/users', form);
      }
      setEditing(null);
      setNotice('Saved');
      setReload((n) => n + 1);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save, please try again');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(user) {
    const turningOff = user.isActive;
    if (turningOff && !window.confirm(`Deactivate ${user.name}? They will not be able to log in.`)) return;
    try {
      await api.put(`/admin/users/${user._id}`, { isActive: !user.isActive });
      setNotice(turningOff ? `${user.name} deactivated` : `${user.name} is active again`);
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save, please try again');
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="mt-2 text-[17px] text-ink-soft">Deactivated accounts can no longer log in. Doctors are added on the Doctors tab.</p>
        </div>
        <button type="button" onClick={() => open({})} className="btn btn-primary">+ Add user</button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or phone"
          aria-label="Search users" className="input mt-0 max-w-xs flex-1" />
        <div role="group" aria-label="Role" className="flex flex-wrap gap-2">
          {ROLE_FILTERS.map(([value, label]) => (
            <button key={label} type="button" onClick={() => setRole(value)} aria-pressed={role === value}
              className={`rounded-full border-[1.5px] px-3.5 py-2 text-sm font-semibold transition-colors duration-200 ${
                role === value ? 'border-ink bg-ink text-white' : 'border-line-strong bg-white text-ink-soft hover:border-ink hover:text-ink'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="alert-error mt-5">{error}</p>}

      {!users && !error && (
        <div aria-busy="true" aria-label="Loading users" className="mt-5 space-y-2">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-14 rounded-xl" />)}
        </div>
      )}

      {users && users.length === 0 && (
        <p className="mt-5 animate-fade rounded-2xl border-2 border-dashed border-line-strong px-6 py-10 text-center text-ink-soft">No users match.</p>
      )}

      {users && users.length > 0 && (
        <div key={`${role}-${search}`} className="card mt-5 animate-fade overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line bg-stone/60">
              <tr>
                {['Name', 'Email', 'Phone', 'Role', 'Status', ''].map((h) => (
                  <th key={h} scope="col" className="eyebrow px-4 py-3 font-semibold first:pl-5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((u, i) => {
                const isMe = u._id === me.id;
                return (
                  <tr key={u._id} style={stagger(i, 25)} className={`animate-fade transition-colors hover:bg-stone/50 ${u.isActive ? '' : 'text-ink-soft'}`}>
                    <td className="whitespace-nowrap px-4 py-3 pl-5 font-semibold">{u.name}{isMe && <span className="ml-2 text-xs font-normal text-muted">(you)</span>}</td>
                    <td className="px-4 py-3 font-mono text-[13px]">{u.email || <span className="font-sans text-muted">walk-in, no email</span>}</td>
                    <td className="px-4 py-3 font-mono text-[13px]">{u.phone}</td>
                    <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${ROLE_STYLE[u.role]}`}>{u.role}</span></td>
                    <td className="px-4 py-3"><ActiveBadge active={u.isActive} /></td>
                    <td className="px-4 py-3 pr-5">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => open(u)} className="rounded-lg px-3 py-1.5 font-semibold text-ink transition-colors hover:bg-stone">Edit</button>
                        {!isMe && (
                          <button type="button" onClick={() => toggleActive(u)}
                            className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${u.isActive ? 'text-rhodo-dark hover:bg-rhodo-tint' : 'text-juniper hover:bg-juniper-tint'}`}>
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={editing !== null} title={editing?._id ? `Edit ${editing.name}` : 'Add user'} onClose={() => setEditing(null)}>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2" noValidate>
          <label className="label sm:col-span-2">
            Full name
            <input value={form.name} onChange={change('name')} className="input" autoFocus />
          </label>
          <label className="label">
            Email
            <input type="email" value={form.email} onChange={change('email')} disabled={!!editing?._id} className="input disabled:bg-stone disabled:text-ink-soft" />
          </label>
          <label className="label">
            Phone
            <input type="tel" value={form.phone} onChange={change('phone')} className="input" />
          </label>
          <label className="label">
            Role
            {editing?.role === 'doctor' ? (
              <span className="mt-1.5 block rounded-[10px] bg-stone px-3.5 py-3 font-normal text-ink-soft">Doctor (change on the Doctors tab)</span>
            ) : (
              <select value={form.role} onChange={change('role')} disabled={editing?._id === me.id} className="input disabled:bg-stone">
                <option value="patient">Patient</option>
                <option value="receptionist">Receptionist</option>
                <option value="admin">Admin</option>
              </select>
            )}
          </label>
          {!editing?._id && (
            <label className="label">
              First password
              <input type="password" value={form.password} onChange={change('password')} autoComplete="new-password" className="input" />
              <span className="mt-1 block text-xs font-normal text-muted">8+ characters, a letter and a number</span>
            </label>
          )}
          {formError && <p role="alert" className="alert-error sm:col-span-2">{formError}</p>}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setEditing(null)} className="btn btn-outline">Cancel</button>
            <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : editing?._id ? 'Save changes' : 'Add user'}</button>
          </div>
        </form>
      </Dialog>

      <Toast message={notice} />
    </>
  );
}

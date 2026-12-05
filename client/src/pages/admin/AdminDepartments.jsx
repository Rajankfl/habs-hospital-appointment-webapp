import { useEffect, useState } from 'react';
import api from '../../api/client';
import ActiveBadge from '../../components/admin/ActiveBadge';
import Dialog from '../../components/admin/Dialog';
import Toast from '../../components/admin/Toast';
import { useNotice } from '../../hooks/useNotice';
import { departmentTint } from '../../utils/departmentTint';
import { stagger } from '../../utils/motion';

const EMPTY = { name: '', description: '' };

// Admin: add, edit and deactivate departments (US-09)
export default function AdminDepartments() {
  const [departments, setDepartments] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, or the department
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useNotice();

  function load() {
    return api.get('/admin/departments')
      .then((res) => setDepartments(res.data))
      .catch(() => setError('Could not load departments'));
  }

  useEffect(() => {
    load();
  }, []);

  function open(department) {
    setEditing(department);
    setForm(department._id ? { name: department.name, description: department.description } : EMPTY);
    setFormError('');
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing._id) await api.put(`/admin/departments/${editing._id}`, form);
      else await api.post('/admin/departments', form);
      setEditing(null);
      setNotice('Saved');
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save, please try again');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(department) {
    const turningOff = department.isActive;
    if (turningOff && !window.confirm(`Deactivate ${department.name}? Its doctors will be hidden from patient search.`)) return;
    try {
      await api.put(`/admin/departments/${department._id}`, { isActive: !department.isActive });
      setNotice(turningOff ? `${department.name} deactivated` : `${department.name} is active again`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save, please try again');
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Departments</h1>
          <p className="mt-2 text-[17px] text-ink-soft">Inactive departments and their doctors are hidden from patients.</p>
        </div>
        <button type="button" onClick={() => open({})} className="btn btn-primary">+ Add department</button>
      </div>

      {error && <p role="alert" className="alert-error mt-5">{error}</p>}

      {!departments && !error && (
        <div aria-busy="true" aria-label="Loading departments" className="mt-6 grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(260px,1fr))]">
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-[188px] rounded-2xl" />)}
        </div>
      )}

      {departments && (
        <ul className="mt-6 grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(260px,1fr))]">
          {departments.map((d, i) => (
            <li key={d._id} style={stagger(i)} className={`card card-lift flex animate-rise flex-col p-5 ${d.isActive ? '' : 'bg-stone/60'}`}>
              <div className="flex items-start justify-between gap-3">
                <span aria-hidden="true" className={`flex h-11 w-11 items-center justify-center rounded-xl font-mono text-sm font-semibold ${d.isActive ? departmentTint(d.name) : 'bg-off text-ink-soft'}`}>
                  {d.name.slice(0, 3).toUpperCase()}
                </span>
                <ActiveBadge active={d.isActive} />
              </div>
              <h2 className={`mt-3 text-xl font-bold ${d.isActive ? '' : 'text-ink-soft'}`}>{d.name}</h2>
              <p className="mt-1 flex-1 text-[15px] text-ink-soft">{d.description || 'No description'}</p>
              <p className="mt-3 text-sm text-muted"><b className="font-mono text-ink">{d.doctorCount}</b> {d.doctorCount === 1 ? 'doctor' : 'doctors'}</p>
              <div className="mt-4 flex gap-2 border-t border-dashed border-line pt-4">
                <button type="button" onClick={() => open(d)} className="btn btn-outline min-h-10 flex-1 py-2 text-sm">Edit</button>
                <button type="button" onClick={() => toggleActive(d)}
                  className={`btn min-h-10 flex-1 py-2 text-sm ${d.isActive ? 'btn-danger' : 'btn-dark'}`}>
                  {d.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={editing !== null} title={editing?._id ? `Edit ${editing.name}` : 'Add department'} onClose={() => setEditing(null)}>
        <form onSubmit={save} className="space-y-4" noValidate>
          <label className="label">
            Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" maxLength={60} autoFocus />
          </label>
          <label className="label">
            Description
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} maxLength={300} className="input resize-y" />
          </label>
          {formError && <p role="alert" className="alert-error">{formError}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setEditing(null)} className="btn btn-outline">Cancel</button>
            <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </Dialog>

      <Toast message={notice} />
    </>
  );
}

import { useEffect, useState } from 'react';
import api from '../../api/client';
import ActiveBadge from '../../components/admin/ActiveBadge';
import Dialog from '../../components/admin/Dialog';
import Toast from '../../components/admin/Toast';
import { useNotice } from '../../hooks/useNotice';
import DoctorPhoto from '../../components/DoctorPhoto';
import { formatFee } from '../../utils/format';
import { stagger } from '../../utils/motion';

const EMPTY = {
  name: '', email: '', phone: '', password: '',
  department: '', specialty: '', qualification: '', experienceYears: 0, fee: '', bio: '', photoUrl: '',
};

// Admin: add, edit and deactivate doctors (US-09). A deactivated doctor is hidden from patient search.
export default function AdminDoctors() {
  const [doctors, setDoctors] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [showInactive, setShowInactive] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, or the doctor
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useNotice();

  function load() {
    return api.get('/admin/doctors')
      .then((res) => setDoctors(res.data))
      .catch(() => setError('Could not load doctors'));
  }

  useEffect(() => {
    load();
    api.get('/admin/departments').then((res) => setDepartments(res.data)).catch(() => {});
  }, []);

  function open(doctor) {
    setEditing(doctor);
    setFormError('');
    if (!doctor._id) return setForm(EMPTY);
    setForm({
      ...EMPTY,
      name: doctor.user.name, email: doctor.user.email, phone: doctor.user.phone,
      department: doctor.department._id, specialty: doctor.specialty, qualification: doctor.qualification,
      experienceYears: doctor.experienceYears, fee: doctor.fee, bio: doctor.bio, photoUrl: doctor.photoUrl,
    });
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
        // email and password are not changed here
        const changes = { ...form };
        delete changes.email;
        delete changes.password;
        await api.put(`/admin/doctors/${editing._id}`, changes);
      } else {
        await api.post('/admin/doctors', form);
      }
      setEditing(null);
      setNotice('Saved');
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save, please try again');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(doctor) {
    const name = doctor.user.name;
    const turningOff = doctor.isActive;
    if (turningOff && !window.confirm(`Deactivate ${name}? Patients will no longer find or book this doctor.`)) return;
    try {
      await api.put(`/admin/doctors/${doctor._id}`, { isActive: !doctor.isActive });
      setNotice(turningOff ? `${name} deactivated and hidden from search` : `${name} is active again`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save, please try again');
    }
  }

  const text = search.trim().toLowerCase();
  const shown = (doctors || []).filter((d) =>
    (showInactive || d.isActive)
    && (!text || `${d.user.name} ${d.specialty} ${d.department.name}`.toLowerCase().includes(text)));
  const inactiveCount = (doctors || []).filter((d) => !d.isActive).length;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Doctors</h1>
          <p className="mt-2 text-[17px] text-ink-soft">
            {doctors ? `${doctors.length} doctors, ${inactiveCount} inactive.` : 'Loading...'} New doctors set their own hours on My schedule.
          </p>
        </div>
        <button type="button" onClick={() => open({})} className="btn btn-primary">+ Add doctor</button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, specialty or department"
          aria-label="Search doctors" className="input mt-0 max-w-sm flex-1" />
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
          <input type="checkbox" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} className="h-4 w-4 accent-ink" />
          Show inactive
        </label>
      </div>

      {error && <p role="alert" className="alert-error mt-5">{error}</p>}

      {!doctors && !error && (
        <div aria-busy="true" aria-label="Loading doctors" className="mt-5 space-y-3">
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-[76px] rounded-2xl" />)}
        </div>
      )}

      {doctors && shown.length === 0 && (
        <p className="mt-5 animate-fade rounded-2xl border-2 border-dashed border-line-strong px-6 py-10 text-center text-ink-soft">No doctors match.</p>
      )}

      {shown.length > 0 && (
        <ul className="mt-5 space-y-3">
          {shown.map((d, i) => (
            <li key={d._id} style={stagger(i, 35)}
              className={`card flex animate-rise flex-col gap-4 p-4 transition-colors sm:flex-row sm:items-center sm:p-5 ${d.isActive ? '' : 'bg-stone/60'}`}>
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <div className={d.isActive ? '' : 'opacity-50 grayscale'}>
                  <DoctorPhoto name={d.user.name} photoUrl={d.photoUrl} department={d.department.name} size="h-12 w-12 rounded-xl text-base" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={`font-display text-lg font-bold ${d.isActive ? '' : 'text-ink-soft'}`}>{d.user.name}</p>
                    <ActiveBadge active={d.isActive} />
                  </div>
                  <p className="text-sm text-ink-soft">{d.specialty} · {d.department.name} · <span className="font-mono">{formatFee(d.fee)}</span></p>
                  <p className="truncate font-mono text-xs text-muted">{d.user.email}</p>
                </div>
              </div>
              <div className="flex flex-none gap-2">
                <button type="button" onClick={() => open(d)} className="btn btn-outline min-h-10 py-2 text-sm">Edit</button>
                <button type="button" onClick={() => toggleActive(d)}
                  className={`btn min-h-10 py-2 text-sm ${d.isActive ? 'btn-danger' : 'btn-dark'}`}>
                  {d.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={editing !== null} title={editing?._id ? `Edit ${editing.user.name}` : 'Add doctor'} onClose={() => setEditing(null)}>
        <form onSubmit={save} className="space-y-5" noValidate>
          <fieldset>
            <legend className="eyebrow mb-3 font-semibold">Login account</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="label sm:col-span-2">
                Full name
                <input value={form.name} onChange={change('name')} placeholder="Dr. Firstname Lastname" className="input" autoFocus />
              </label>
              <label className="label">
                Email
                <input type="email" value={form.email} onChange={change('email')} disabled={!!editing?._id} className="input disabled:bg-stone disabled:text-ink-soft" />
              </label>
              <label className="label">
                Phone
                <input type="tel" value={form.phone} onChange={change('phone')} className="input" />
              </label>
              {!editing?._id && (
                <label className="label sm:col-span-2">
                  First password
                  <input type="password" value={form.password} onChange={change('password')} autoComplete="new-password" className="input" />
                  <span className="mt-1 block text-xs font-normal text-muted">8+ characters with a letter and a number. Share it with the doctor.</span>
                </label>
              )}
            </div>
          </fieldset>

          <fieldset className="border-t border-dashed border-line pt-5">
            <legend className="eyebrow float-left mb-3 w-full font-semibold">Profile</legend>
            <div className="grid w-full gap-4 sm:grid-cols-2">
              <label className="label">
                Department
                <select value={form.department} onChange={change('department')} className="input">
                  <option value="">Choose...</option>
                  {departments.filter((d) => d.isActive || d._id === form.department).map((d) => (
                    <option key={d._id} value={d._id}>{d.name}{d.isActive ? '' : ' (inactive)'}</option>
                  ))}
                </select>
              </label>
              <label className="label">
                Specialty
                <input value={form.specialty} onChange={change('specialty')} placeholder="e.g. Cardiologist" className="input" />
              </label>
              <label className="label sm:col-span-2">
                Qualification
                <input value={form.qualification} onChange={change('qualification')} placeholder="e.g. MBBS, MD (Cardiology)" className="input" />
              </label>
              <label className="label">
                Experience (years)
                <input type="number" min="0" max="60" value={form.experienceYears} onChange={change('experienceYears')} className="input font-mono" />
              </label>
              <label className="label">
                Fee (Rs.)
                <input type="number" min="0" value={form.fee} onChange={change('fee')} className="input font-mono" />
              </label>
              <label className="label sm:col-span-2">
                Short bio
                <textarea value={form.bio} onChange={change('bio')} rows={2} maxLength={600} className="input resize-y" />
              </label>
              <label className="label sm:col-span-2">
                Photo web address <span className="font-normal text-muted">(optional)</span>
                <input type="url" value={form.photoUrl} onChange={change('photoUrl')} placeholder="https://..." className="input" />
              </label>
            </div>
          </fieldset>

          {formError && <p role="alert" className="alert-error">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn btn-outline">Cancel</button>
            <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : editing?._id ? 'Save changes' : 'Add doctor'}</button>
          </div>
        </form>
      </Dialog>

      <Toast message={notice} />
    </>
  );
}

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client';
import DoctorCard from '../components/DoctorCard';
import { stagger } from '../utils/motion';

export default function Doctors() {
  // Filters are kept in the URL (?department=&specialty=&q=) so a search can be shared or reloaded
  const [searchParams, setSearchParams] = useSearchParams();
  const department = searchParams.get('department') || '';
  const [specialty, setSpecialty] = useState(searchParams.get('specialty') || '');
  const [name, setName] = useState(searchParams.get('q') || '');

  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState(null); // null = still loading
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/departments').then((res) => setDepartments(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    api.get('/doctors', { params: Object.fromEntries(searchParams) })
      .then((res) => {
        setDoctors(res.data);
        setError('');
      })
      .catch(() => setError('Could not load doctors, please try again'));
  }, [searchParams]);

  function applyFilters(next) {
    const params = { department, specialty: specialty.trim(), q: name.trim(), ...next };
    // leave empty filters out of the URL
    setSearchParams(Object.fromEntries(Object.entries(params).filter(([, value]) => value)));
  }

  function handleSubmit(e) {
    e.preventDefault();
    applyFilters({});
  }

  function clearFilters() {
    setSpecialty('');
    setName('');
    setSearchParams({});
  }

  const hasFilters = searchParams.toString() !== '';

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-12">
      <h1 className="page-title">Find a doctor</h1>
      <p className="mt-2 text-[17px] text-ink-soft">Search by name, or narrow down by department and specialty.</p>

      <form role="search" onSubmit={handleSubmit}
        className="card mt-7 grid items-end gap-4 p-5 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        <label className="label">
          Department
          <select value={department} onChange={(e) => applyFilters({ department: e.target.value })} className="input">
            <option value="">All departments</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
        </label>
        <label className="label">
          Specialty
          <input value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder="e.g. Pediatrician" className="input" />
        </label>
        <label className="label">
          Doctor's name
          <input type="search" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sharma" className="input" />
        </label>
        <div className="flex gap-2">
          <button type="submit" className="btn btn-dark h-[50px] flex-1 rounded-[10px]">Search</button>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="btn h-[50px] rounded-[10px] bg-stone px-4 text-ink hover:bg-stone-dark">
              Clear
            </button>
          )}
        </div>
      </form>

      {error && <p role="alert" className="alert-error mt-6">{error}</p>}

      {!error && doctors === null && (
        <div aria-busy="true" aria-label="Loading doctors" className="mt-[68px] grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card space-y-3 p-[22px]">
              <div className="flex gap-4">
                <div className="skeleton h-16 w-16 rounded-2xl" />
                <div className="flex-1 space-y-2.5 pt-1"><div className="skeleton h-5 w-3/4" /><div className="skeleton h-4 w-1/2" /></div>
              </div>
              <div className="skeleton h-11 w-full" />
            </div>
          ))}
        </div>
      )}

      {!error && doctors?.length === 0 && (
        <div className="mt-10 animate-rise rounded-2xl border-2 border-dashed border-line-strong px-6 py-10 text-center">
          <p className="font-display text-2xl font-bold">No doctors found</p>
          <p className="mt-1 text-ink-soft">Try a shorter name or another department.</p>
          <button type="button" onClick={clearFilters} className="btn btn-primary mt-5">Clear filters</button>
        </div>
      )}

      {!error && doctors?.length > 0 && (
        <>
          <p className="mb-4 mt-7 text-[15px] text-ink-soft">
            <b className="text-ink">{doctors.length} {doctors.length === 1 ? 'doctor' : 'doctors'}</b> · sorted by name
          </p>
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
            {doctors.map((doctor, i) => <DoctorCard key={doctor._id} doctor={doctor} style={stagger(i)} />)}
          </div>
        </>
      )}
    </main>
  );
}

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client';
import DoctorCard from '../components/DoctorCard';

const inputClass = 'mt-1 w-full rounded border border-slate-300 px-3 py-2 focus:border-sky-600 focus:outline-none';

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
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-sky-800">Find a doctor</h1>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-4 sm:items-end">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Department</span>
          <select value={department} onChange={(e) => applyFilters({ department: e.target.value })} className={inputClass}>
            <option value="">All departments</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Specialty</span>
          <input value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder="e.g. Pediatrician" className={inputClass} />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Doctor name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sharma" className={inputClass} />
        </label>
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded bg-sky-700 px-4 py-2 text-white hover:bg-sky-800">Search</button>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="rounded border border-slate-300 px-3 py-2 text-slate-700 hover:bg-white">
              Clear
            </button>
          )}
        </div>
      </form>

      {error && <p className="mt-6 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {!error && doctors === null && <p className="mt-6 text-slate-500">Loading doctors...</p>}

      {!error && doctors?.length === 0 && (
        <div className="mt-10 text-center">
          <p className="text-lg font-medium text-slate-700">No doctors found</p>
          <button onClick={clearFilters} className="mt-3 rounded border border-sky-700 px-4 py-2 text-sky-700 hover:bg-sky-50">
            Clear filters
          </button>
        </div>
      )}

      {!error && doctors?.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor) => <DoctorCard key={doctor._id} doctor={doctor} />)}
        </div>
      )}
    </main>
  );
}

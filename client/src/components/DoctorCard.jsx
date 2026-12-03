import { Link } from 'react-router-dom';
import DoctorPhoto from './DoctorPhoto';
import { formatFee } from '../utils/format';

export default function DoctorCard({ doctor }) {
  return (
    <Link to={`/doctors/${doctor._id}`}
      className="flex gap-4 rounded-lg border border-slate-200 bg-white p-4 hover:border-sky-400 hover:shadow-sm">
      <DoctorPhoto name={doctor.user.name} photoUrl={doctor.photoUrl} />
      <div className="min-w-0">
        <h2 className="font-semibold text-slate-900">{doctor.user.name}</h2>
        <p className="text-sm text-slate-600">{doctor.specialty}</p>
        <p className="text-sm text-slate-500">{doctor.department.name}</p>
        <p className="mt-1 text-sm font-medium text-sky-800">Fee: {formatFee(doctor.fee)}</p>
      </div>
    </Link>
  );
}

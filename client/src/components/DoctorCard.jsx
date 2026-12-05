import { Link } from 'react-router-dom';
import DoctorPhoto from './DoctorPhoto';
import { formatFee } from '../utils/format';

export default function DoctorCard({ doctor, style }) {
  const profile = `/doctors/${doctor._id}`;

  return (
    <article style={style} className="card card-lift flex animate-rise flex-col overflow-hidden hover:border-ink">
      <div className="flex items-start gap-4 p-[22px] pb-[18px]">
        <DoctorPhoto name={doctor.user.name} photoUrl={doctor.photoUrl} department={doctor.department.name} />
        <div className="min-w-0">
          <h2 className="text-[21px] font-bold leading-tight tracking-tight">{doctor.user.name}</h2>
          <p className="mt-1 text-[15px] text-ink-soft">{doctor.specialty}</p>
          <span className="mt-2.5 inline-block rounded-full bg-stone px-2.5 py-1 text-[13px] font-semibold">{doctor.department.name}</span>
        </div>
      </div>

      <dl className="flex gap-7 border-t border-dashed border-line px-[22px] py-3.5">
        <div>
          <dt className="eyebrow">Experience</dt>
          <dd className="mt-0.5 font-semibold">{doctor.experienceYears} years</dd>
        </div>
        <div>
          <dt className="eyebrow">Fee</dt>
          <dd className="mt-0.5 font-mono font-semibold">{formatFee(doctor.fee)}</dd>
        </div>
      </dl>

      <div className="mt-auto flex gap-2.5 px-[22px] pb-[22px]">
        <Link to={`${profile}#slots`} className="btn btn-dark flex-1 rounded-[10px] py-3">See free times</Link>
        <Link to={profile} className="btn btn-outline rounded-[10px] px-4 py-3" aria-label={`Profile of ${doctor.user.name}`}>Profile</Link>
      </div>
    </article>
  );
}

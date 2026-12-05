import { departmentTint } from '../utils/departmentTint';

// Shows the doctor's photo, or their initials on their department's colour when there is no photo
export default function DoctorPhoto({ name, photoUrl, department, size = 'h-16 w-16 text-[22px] rounded-2xl' }) {
  if (photoUrl) {
    return <img src={photoUrl} alt={name} className={`${size} shrink-0 object-cover`} />;
  }
  const initials = name.replace(/^Dr\.?\s*/, '').split(' ').map((part) => part[0]).slice(0, 2).join('');
  return (
    <div aria-hidden="true" className={`${size} ${departmentTint(department)} flex shrink-0 items-center justify-center font-display font-bold text-ink`}>
      {initials}
    </div>
  );
}

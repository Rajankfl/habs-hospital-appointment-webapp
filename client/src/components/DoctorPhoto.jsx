// Shows the doctor's photo, or their initials when there is no photo
export default function DoctorPhoto({ name, photoUrl, size = 'h-16 w-16 text-lg' }) {
  if (photoUrl) {
    return <img src={photoUrl} alt={name} className={`${size} shrink-0 rounded-full object-cover`} />;
  }
  const initials = name.replace(/^Dr\.?\s*/, '').split(' ').map((part) => part[0]).slice(0, 2).join('');
  return (
    <div className={`${size} flex shrink-0 items-center justify-center rounded-full bg-sky-100 font-semibold text-sky-800`}>
      {initials}
    </div>
  );
}

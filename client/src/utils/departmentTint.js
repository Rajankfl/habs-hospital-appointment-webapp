// Each department gets its own soft colour, used behind doctor initials and on department tiles
const TINTS = {
  Cardiology: 'bg-rhodo-tint',
  Pediatrics: 'bg-marigold-tint',
  Orthopedics: 'bg-indigo-tint',
  'General Medicine': 'bg-juniper-tint',
};
const OTHERS = ['bg-rhodo-tint', 'bg-marigold-tint', 'bg-indigo-tint', 'bg-juniper-tint'];

export function departmentTint(name = '') {
  if (TINTS[name]) return TINTS[name];
  // a new department still gets a steady colour from its name
  const sum = [...name].reduce((total, ch) => total + ch.charCodeAt(0), 0);
  return OTHERS[sum % OTHERS.length];
}

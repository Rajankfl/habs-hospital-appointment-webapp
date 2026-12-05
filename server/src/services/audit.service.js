import AuditLog from '../models/AuditLog.js';

// "Deactivated" / "Activated" when only the active flag flipped, otherwise "Updated"
export function updateAction(wasActive, isActive) {
  if (wasActive && isActive === false) return 'Deactivated';
  if (!wasActive && isActive === true) return 'Activated';
  return 'Updated';
}

// Saves one audit row. Called after every admin change.
export function logAction(user, action, entity, entityId, details = '') {
  return AuditLog.create({ user: user._id, action, entity, entityId, details });
}

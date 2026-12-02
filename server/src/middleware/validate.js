import { validationResult } from 'express-validator';

// Runs after express-validator rules and sends the first error back as 400
export function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
  }
  next();
}

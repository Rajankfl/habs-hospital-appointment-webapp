import { body } from 'express-validator';

// Validation rules used in more than one route file (register and admin)
export const phoneRule = (field = 'phone') =>
  body(field)
    .trim()
    .matches(/^\+?[0-9\s-]{7,15}$/)
    .withMessage('Enter a valid phone number');

export const emailRule = (field = 'email') =>
  body(field).trim().isEmail().withMessage('Enter a valid email').normalizeEmail({ gmail_remove_dots: false });

export const passwordRule = (field = 'password') =>
  body(field)
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/[A-Za-z]/)
    .withMessage('Password must contain a letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain a number');

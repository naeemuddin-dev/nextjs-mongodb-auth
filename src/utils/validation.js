// @ts-check

/**
 * Basic email validation using a conservative regex.
 * @param {string} email
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Enforces a minimum password policy.
 * @param {string} password
 */
export function isStrongPassword(password) {
  // At least 8 chars, one letter, one number
  return /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*()_+\-={}\[\]|;:'",.<>/?]{8,}$/.test(
    password
  );
}

/**
 * Sanitizes and normalizes emails for consistent lookups.
 * @param {string} email
 */
export function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

/**
 * Validates password confirmation.
 * @param {string} password
 * @param {string} confirm
 */
export function passwordsMatch(password, confirm) {
  return password === confirm;
}

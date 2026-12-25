// Password rules shared by registration and the reset-password screen. Keep
// these in sync with Better Auth's `minPasswordLength`/`maxPasswordLength` in
// src/lib/auth.js so the client never rejects a password the API would accept.

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

export function validatePassword(password) {
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    return "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।";
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return "পাসওয়ার্ড সর্বোচ্চ ১২৮ অক্ষরের হতে পারে।";
  }
  if (!/[A-Z]/.test(password)) {
    return "পাসওয়ার্ডে কমপক্ষে একটি বড় হাতের অক্ষর (A-Z) থাকতে হবে।";
  }
  if (!/\d/.test(password)) {
    return "পাসওয়ার্ডে কমপক্ষে একটি সংখ্যা (0-9) থাকতে হবে।";
  }
  return "";
}

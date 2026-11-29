const BENGALI_DIGITS = "০১২৩৪৫৬৭৮৯";

// Render any number (or numeric string) with Bengali (Bangla) digits, for use
// alongside Bengali copy.
export const bn = (n) =>
  String(n ?? 0).replace(/\d/g, (d) => BENGALI_DIGITS[+d]);

// Normalize Bengali digits back to ASCII digits, so a value that arrives with
// Bengali digits can sit inside English copy without a script mismatch.
export const en = (value) =>
  String(value ?? "").replace(/[০-৯]/g, (d) =>
    String(BENGALI_DIGITS.indexOf(d))
  );

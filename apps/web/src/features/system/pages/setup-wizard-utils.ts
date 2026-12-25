export interface PasswordChecks {
  minLen: boolean;
  hasLetter: boolean;
  hasNumber: boolean;
  matches: boolean;
  valid: boolean;
  score: number;
}

export function evaluatePassword(password: string, confirm: string): PasswordChecks {
  const minLen = password.length >= 8;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const matches = confirm.length > 0 && password === confirm;
  const hasUpperAndLower = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  let score = 0;
  if (minLen) score += 1;
  if (hasLetter && hasNumber) score += 1;
  if (password.length >= 12 || hasUpperAndLower || hasSymbol) score += 1;

  return {
    minLen,
    hasLetter,
    hasNumber,
    matches,
    valid: minLen && hasLetter && hasNumber && matches,
    score: password.length === 0 ? 0 : score,
  };
}

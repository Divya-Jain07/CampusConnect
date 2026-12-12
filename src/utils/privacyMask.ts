/**
 * UI-level privacy masking helpers for Anonymous Mode.
 * Note: Frontend masking is purely a display layer; sensitive records must
 * also be enforced via backend authorization.
 */

export function maskStudentName(name: string, anonymousMode: boolean): string {
  if (!anonymousMode) return name;
  return 'Anonymous Student';
}

export function maskFirstName(name: string, anonymousMode: boolean): string {
  if (!anonymousMode) return name;
  return 'Student';
}

export function maskInitials(initials: string, anonymousMode: boolean): string {
  if (!anonymousMode) return initials;
  return 'AN';
}

export function maskStudentId(id: string, anonymousMode: boolean): string {
  if (!anonymousMode) return id;
  return '••••••';
}

export function maskEmail(email: string, anonymousMode: boolean): string {
  if (!anonymousMode) return email;
  return 'Hidden';
}

export function maskProfileSubtitle(
  subtitle: string,
  anonymousMode: boolean
): string {
  if (!anonymousMode) return subtitle;
  return 'Student Account';
}

export function maskPiiInText(text: string, anonymousMode: boolean): string {
  if (!anonymousMode) return text;
  return text
    .replace(/\bPranay\s+Burgalkar\b/gi, 'Anonymous Student')
    .replace(/\bPranay\b/gi, 'Student')
    .replace(/\b[A-Z]{2}\d{2}[A-Z]\d{3,4}\b/g, '••••••')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, 'Hidden');
}

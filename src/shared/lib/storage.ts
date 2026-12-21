/**
 * localStorage that never throws: private browsing and blocked storage
 * just behave as if nothing is saved.
 */
export function readSetting(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeSetting(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Not saved; the setting still applies for this visit.
  }
}

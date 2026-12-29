export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Lightweight local-only deterministic hash for the optional 4-digit PIN lock.
 * Keeps plaintext PIN out of state JSON while staying synchronous & offline-ready.
 */
export function hashPin(pin: string): string {
  let h = 2166136261;
  const input = `vfit2027:${pin}`;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `p1_${(h >>> 0).toString(16).padStart(8, '0')}`;
}

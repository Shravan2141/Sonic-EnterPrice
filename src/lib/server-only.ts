import 'server-only';

/**
 * Utility to verify server-only execution scope.
 * Prevents accidental client bundle inclusion of secret credentials.
 */
export function assertServerOnly() {
  if (typeof window !== 'undefined') {
    throw new Error('SECURITY VIOLATION: Secret module imported on client browser!');
  }
}

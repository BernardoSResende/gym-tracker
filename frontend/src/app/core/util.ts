export const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
export const kg = (n: number | null | undefined) => (n == null ? '-' : `${+n.toFixed(2)} kg`);
export const pct = (n: number) => `${n > 0 ? '+' : ''}${n.toFixed(1)}%`;
export const fmtDate = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const errorText = (e: unknown) => {
  const any = e as { status?: number; error?: { detail?: string; message?: string } };
  if (any?.status === 0) return 'Could not reach the server. It may be waking up (up to a minute on the free plan), try again.';
  return any?.error?.detail || any?.error?.message || 'Something went wrong.';
};
export const DRAFT_KEY = 'gym.workoutDraft';

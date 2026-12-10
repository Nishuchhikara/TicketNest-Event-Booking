export const money = (n: number) => `₹${n.toLocaleString('en-IN')}`;
export const when = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
export const hasStarted = (iso: string) => new Date(iso).getTime() <= Date.now();
export const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};
export const categoryStyle: Record<string, string> = {
  concert: 'bg-pink-100 text-pink-700', conference: 'bg-sky-100 text-sky-700',
  sports: 'bg-emerald-100 text-emerald-700', theatre: 'bg-amber-100 text-amber-700',
};

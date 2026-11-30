export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay = 1.0,
): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const dueUtc = Date.UTC(
    dueDate.getUTCFullYear(),
    dueDate.getUTCMonth(),
    dueDate.getUTCDate(),
  );
  const returnUtc = Date.UTC(
    returnDate.getUTCFullYear(),
    returnDate.getUTCMonth(),
    returnDate.getUTCDate(),
  );
  const lateDays = Math.floor((returnUtc - dueUtc) / msPerDay);
  if (lateDays <= 0) {
    return 0;
  }
  return Number((lateDays * ratePerDay).toFixed(2));
}
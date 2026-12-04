const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (returnDate.getTime() <= dueDate.getTime()) {
    return 0;
  }

  const diffMs = returnDate.getTime() - dueDate.getTime();
  const daysLate = Math.ceil(diffMs / MS_PER_DAY);
  return daysLate * ratePerDay;
}

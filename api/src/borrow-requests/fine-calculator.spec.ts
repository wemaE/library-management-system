import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when returned on or before the due date', () => {
    const dueDate = new Date('2026-12-10T00:00:00Z');
    const returnDate = new Date('2026-12-10T00:00:00Z');
    expect(calculateFine(dueDate, returnDate, 2)).toBe(0);

    const earlyReturn = new Date('2026-12-08T00:00:00Z');
    expect(calculateFine(dueDate, earlyReturn, 2)).toBe(0);
  });

  it('calculates days late multiplied by ratePerDay for a late return', () => {
    const dueDate = new Date('2026-12-10T00:00:00Z');
    const returnDate = new Date('2026-12-13T00:00:00Z');
    expect(calculateFine(dueDate, returnDate, 2.5)).toBe(7.5);
  });
});

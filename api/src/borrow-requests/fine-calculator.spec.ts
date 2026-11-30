import { calculateFine } from './fine-calculator';
describe('calculateFine', () => {
  it('returns 0 when returned on or before the due date', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const sameDayReturn = new Date('2026-12-10T18:30:00.000Z');
    const earlyReturn = new Date('2026-12-08T12:00:00.000Z');
    expect(calculateFine(dueDate, sameDayReturn, 1.5)).toBe(0);
    expect(calculateFine(dueDate, earlyReturn, 1.5)).toBe(0);
  });
  it('calculates the correct fine when returned late', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const lateReturn = new Date('2026-12-14T09:00:00.000Z');
    expect(calculateFine(dueDate, lateReturn, 1.5)).toBe(6);
    expect(calculateFine(dueDate, lateReturn)).toBe(4);
  });
});
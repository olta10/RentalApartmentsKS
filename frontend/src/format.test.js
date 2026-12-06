import { describe, expect, test } from 'vitest';
import { money, money2, num, monthLabel, bedroomsLabel, dateFmt, TYPE_LABEL, STATUS_LABEL } from './format';

describe('format helpers', () => {
  test('money formats EUR and handles null', () => {
    expect(money(450)).toMatch(/450/);
    expect(money(450)).toMatch(/€/);
    expect(money(null)).toBe('—');
    expect(money2(12.5)).toMatch(/12[.,]50/);
  });
  test('num and monthLabel', () => {
    expect(num(null)).toBe('—');
    expect(monthLabel('2026-03')).toBe('Mar 26');
    expect(monthLabel('2026-12')).toBe('Dhj 26');
  });
  test('labels are Albanian and complete', () => {
    expect(bedroomsLabel(0)).toBe('Studio');
    expect(bedroomsLabel(3)).toBe('3 dhoma');
    for (const t of ['apartment', 'studio', 'penthouse', 'duplex', 'house']) expect(TYPE_LABEL[t]).toBeTruthy();
    for (const s of ['pending', 'approved', 'rejected', 'accepted', 'cancelled']) expect(STATUS_LABEL[s]).toBeTruthy();
  });
  test('dateFmt handles MySQL datetime strings and empty values', () => {
    expect(dateFmt('2026-03-05 10:00:00')).toMatch(/2026/);
    expect(dateFmt(null)).toBe('—');
  });
});

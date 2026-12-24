import { countLabel, dayDate, dayName, overdueLabel } from '../presentation/labels';

const TODAY = '2026-12-31';

describe('day names', () => {
  it.each([
    ['2026-12-31', 'Today', 'Thu 31 Dec'],
    ['2027-01-01', 'Tomorrow', '1 Jan 2027'],
    ['2026-12-30', 'Yesterday', 'Wed 30 Dec'],
    ['2026-12-28', 'Mon 28 Dec', null],
    ['2027-01-04', '4 Jan 2027', null],
  ])('calls %s "%s"', (day, name, date) => {
    expect(dayName(day, TODAY)).toBe(name);
    expect(dayDate(day, TODAY)).toBe(date);
  });

  it('says how late a task is', () => {
    expect(overdueLabel('2026-12-30', TODAY)).toBe('Due yesterday');
    expect(overdueLabel('2026-12-28', TODAY)).toBe('Due Mon 28 Dec');
  });
});

describe('counts', () => {
  it('matches the chosen status', () => {
    expect(countLabel(4, 'todo')).toBe('4 to do');
    expect(countLabel(2, 'done')).toBe('2 done');
    expect(countLabel(1, 'all')).toBe('1 task');
  });
});

import { toTask } from '../data/task-document';

const stored = {
  title: 'Refuel scooter',
  description: '',
  dueDate: '2026-12-24',
  priority: 'low',
  completed: false,
  createdAt: { toMillis: () => 1000 },
  updatedAt: { toMillis: () => 2000 },
};

describe('reading a stored task', () => {
  it('maps the fields the app uses', () => {
    expect(toTask('a', stored, true)).toEqual({
      id: 'a',
      title: 'Refuel scooter',
      description: '',
      dueDate: '2026-12-24',
      priority: 'low',
      completed: false,
      createdAt: 1000,
      isPendingSync: true,
    });
  });

  it('accepts a new task the server has not timestamped yet', () => {
    expect(toTask('a', { ...stored, createdAt: null }, true)?.createdAt).toBeGreaterThan(0);
  });

  it.each([
    ['an unknown priority', { ...stored, priority: 'urgent' }],
    ['an impossible date', { ...stored, dueDate: '2026-13-01' }],
    ['no data', undefined],
  ])('skips a document with %s', (_case, data) => {
    expect(toTask('a', data, false)).toBeNull();
  });
});

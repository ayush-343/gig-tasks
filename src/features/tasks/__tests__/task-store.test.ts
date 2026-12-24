import type { Task, TaskDraft } from '../domain/task';
import { createTaskUseCases } from '../domain/use-cases';
import { createTaskStore } from '../presentation/task-store';
import { createInMemoryTaskRepository, makeTask } from './fixtures';

const draft: TaskDraft = {
  title: '  AC service  ',
  description: '',
  dueDate: '2026-12-25',
  priority: 'high',
};

const settled = () => new Promise((resolve) => setImmediate(resolve));

function setUp(initial: Task[] = [], options?: { isOnline: boolean }) {
  const backend = createInMemoryTaskRepository(initial, options);
  const store = createTaskStore(createTaskUseCases(backend.repository));
  store.getState().start('asha');
  return { ...backend, store };
}

describe('task store', () => {
  it('creates a task with a tidy title', async () => {
    const { store } = setUp();
    store.getState().create(draft);
    await settled();
    expect(store.getState().tasks).toEqual([
      expect.objectContaining({ title: 'AC service', priority: 'high', completed: false }),
    ]);
  });

  it('refuses a blank title and says so', async () => {
    const { store } = setUp();
    store.getState().create({ ...draft, title: '   ' });
    await settled();
    expect(store.getState().tasks).toEqual([]);
    expect(store.getState().notice?.message).toMatch(/couldn't be saved/);
  });

  it('completes a task and undoes it', async () => {
    const task = makeTask();
    const { store } = setUp([task]);
    store.getState().toggleCompleted(task);
    await settled();
    expect(store.getState().tasks[0].completed).toBe(true);

    store.getState().notice?.action?.run();
    await settled();
    expect(store.getState().tasks[0].completed).toBe(false);
  });

  it('restores a deleted task exactly as it was', async () => {
    const task = makeTask({ completed: true, priority: 'high' });
    const { store } = setUp([task]);
    store.getState().remove(task);
    await settled();
    expect(store.getState().tasks).toEqual([]);

    store.getState().notice?.action?.run();
    await settled();
    expect(store.getState().tasks).toEqual([task]);
  });

  it('reports a change the server refuses', async () => {
    const task = makeTask();
    const { store, refuseWrites } = setUp([task]);
    refuseWrites();
    store.getState().update(task, draft);
    await settled();
    expect(store.getState().notice?.message).toMatch(/couldn't be saved/);
  });

  it('confirms a new task that is on show', () => {
    const { store } = setUp();
    store.getState().create(draft);
    expect(store.getState().notice).toMatchObject({ message: 'Task added', action: undefined });
  });

  it.each([{ status: 'done' as const }, { priority: 'low' as const }])(
    'offers to show a new task that %p is hiding',
    async (filter) => {
      const { store } = setUp();
      store.getState().setFilter(filter);
      store.getState().create(draft);
      await settled();
      expect(store.getState().notice?.action?.label).toBe('Show');

      store.getState().notice?.action?.run();
      expect(store.getState().filter).toEqual({ status: 'todo', priority: 'any' });
    },
  );

  it('shows an edited task where it now belongs', () => {
    const task = makeTask({ completed: true, priority: 'low' });
    const { store } = setUp([task]);
    store.getState().setFilter({ status: 'done', priority: 'low' });
    store.getState().update(task, draft);
    store.getState().notice?.action?.run();
    expect(store.getState().filter).toEqual({ status: 'done', priority: 'any' });
  });

  it('never calls the list empty before the server has answered', () => {
    const { store, connect } = setUp([], { isOnline: false });
    expect(store.getState().status).toBe('unconfirmed');
    connect();
    expect(store.getState().status).toBe('ready');
  });

  it('shows tasks saved on the phone without waiting for the server', () => {
    const { store } = setUp([makeTask()], { isOnline: false });
    expect(store.getState().status).toBe('ready');
  });

  it('knows whether changes are still waiting to sync', async () => {
    await expect(setUp().store.getState().hasUnsyncedChanges()).resolves.toBe(false);
    await expect(
      setUp([], { isOnline: false }).store.getState().hasUnsyncedChanges(),
    ).resolves.toBe(true);
  });

  it('forgets everything when the person signs out', () => {
    const { store, listenerCount } = setUp([makeTask()]);
    store.getState().setFilter({ priority: 'high' });
    store.getState().stop();
    expect(listenerCount()).toBe(0);
    expect(store.getState()).toMatchObject({
      status: 'loading',
      tasks: [],
      filter: { status: 'todo', priority: 'any' },
    });
  });

  it('follows only the latest person', () => {
    const { store, listenerCount } = setUp();
    store.getState().start('ravi');
    expect(listenerCount()).toBe(1);
  });
});

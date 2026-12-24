import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { appTheme } from '@/core/theme/theme';

import type { Task } from '../domain/task';
import { TaskEditorScreen } from '../presentation/screens/task-editor-screen';
import { makeTask } from './fixtures';

const mockActions = { create: jest.fn(), update: jest.fn(), remove: jest.fn() };
const mockBack = jest.fn();

jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  useRouter: () => ({ back: mockBack }),
  useNavigation: () => ({ dispatch: jest.fn() }),
}));
jest.mock('expo-router/react-navigation', () => ({ usePreventRemove: jest.fn() }));
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(),
  NotificationFeedbackType: { Success: 'success' },
}));
jest.mock('@/di/hooks', () => ({
  useTasks: (selector: (state: unknown) => unknown) => selector(mockActions),
}));

const open = (task?: Task) =>
  render(
    <PaperProvider theme={appTheme.light}>
      <TaskEditorScreen task={task} />
    </PaperProvider>,
  );

beforeEach(() => jest.clearAllMocks());

describe('task editor', () => {
  it('will not save a task without a title', async () => {
    await open();
    await fireEvent.press(screen.getByRole('button', { name: 'Save task' }));

    expect(await screen.findByText('Enter a title.')).toBeTruthy();
    expect(mockActions.create).not.toHaveBeenCalled();
    expect(mockBack).not.toHaveBeenCalled();
  });

  it('creates a task and returns to the list', async () => {
    await open();
    await fireEvent.changeText(screen.getByLabelText('Title'), 'Refuel scooter');
    await fireEvent.press(screen.getByRole('radio', { name: 'High' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save task' }));

    expect(mockActions.create).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Refuel scooter', description: '', priority: 'high' }),
    );
    expect(mockBack).toHaveBeenCalledTimes(1);
  });

  it('opens an existing task with its values and saves the change', async () => {
    const task = makeTask({ title: 'AC service', priority: 'low' });
    await open(task);
    await fireEvent.changeText(screen.getByLabelText('Title'), 'AC service, Flat 402');
    await fireEvent.press(screen.getByRole('button', { name: 'Save changes' }));

    expect(mockActions.update).toHaveBeenCalledWith(
      task.id,
      expect.objectContaining({ title: 'AC service, Flat 402', priority: 'low' }),
    );
  });
});

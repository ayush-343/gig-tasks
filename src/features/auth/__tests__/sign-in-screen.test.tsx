import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { appTheme } from '@/core/theme/theme';
import { failure, success } from '@/core/result';

import type { AuthRepository } from '../domain/auth-repository';
import { AUTH_FAILURE_MESSAGES } from '../presentation/auth-form';
import { SignInScreen } from '../presentation/screens/sign-in-screen';

const mockPush = jest.fn();
const mockSignIn = jest.fn<ReturnType<AuthRepository['signIn']>, [unknown]>();

jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/di/hooks', () => ({
  useAuth: (selector: (state: unknown) => unknown) => selector({ signIn: mockSignIn }),
}));

async function submit(email: string, password: string) {
  await render(
    <PaperProvider theme={appTheme.light}>
      <SignInScreen />
    </PaperProvider>,
  );
  await fireEvent.changeText(screen.getByLabelText('Email'), email);
  await fireEvent.changeText(screen.getByLabelText('Password'), password);
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
}

beforeEach(() => mockSignIn.mockReset());

describe('sign-in screen', () => {
  it('shows a clear message for the wrong password and keeps what was typed', async () => {
    mockSignIn.mockResolvedValue(failure('invalid-credentials'));
    await submit('asha@example.com', 'wrong-one');

    expect(await screen.findByText('Email or password is incorrect.')).toBeTruthy();
    expect(screen.getByLabelText('Email').props.value).toBe('asha@example.com');
  });

  it('does not blame the password for a lost connection', async () => {
    mockSignIn.mockResolvedValue(failure('network'));
    await submit('asha@example.com', 'secret1');

    expect(await screen.findByText(/No connection/)).toBeTruthy();
    expect(AUTH_FAILURE_MESSAGES.network.field).toBe('root');
  });

  it('takes the typed email along to the password reset', async () => {
    mockSignIn.mockResolvedValue(failure('invalid-credentials'));
    await submit('asha@example.com', 'wrong-one');
    await fireEvent.press(screen.getByRole('button', { name: 'Forgot password?' }));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/forgot-password',
      params: { email: 'asha@example.com' },
    });
  });

  it('checks the fields before asking the server', async () => {
    await submit('not-an-email', '');

    expect(await screen.findByText('Enter a valid email address.')).toBeTruthy();
    expect(screen.getByText('Enter your password.')).toBeTruthy();
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('sends valid details once', async () => {
    mockSignIn.mockResolvedValue(success({ id: 'asha', email: 'asha@example.com' }));
    await submit('asha@example.com', 'secret1');

    expect(mockSignIn).toHaveBeenCalledTimes(1);
    expect(mockSignIn).toHaveBeenCalledWith({ email: 'asha@example.com', password: 'secret1' });
  });
});

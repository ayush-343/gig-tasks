import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { failure, success } from '@/core/result';
import { appTheme } from '@/core/theme/theme';

import type { AuthRepository } from '../domain/auth-repository';
import { ForgotPasswordScreen } from '../presentation/screens/forgot-password-screen';

const mockSend = jest.fn<ReturnType<AuthRepository['sendPasswordReset']>, [string]>();

jest.mock('expo-router', () => ({ useRouter: () => ({ back: jest.fn() }) }));
jest.mock('@/di/hooks', () => ({
  useAuth: (selector: (state: unknown) => unknown) => selector({ sendPasswordReset: mockSend }),
}));

async function submit(email: string) {
  await render(
    <PaperProvider theme={appTheme.light}>
      <ForgotPasswordScreen email={email} />
    </PaperProvider>,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Send reset link' }));
}

beforeEach(() => mockSend.mockReset());

describe('forgot password screen', () => {
  it('sends a link to the email brought from sign-in', async () => {
    mockSend.mockResolvedValue(success(undefined));
    await submit('asha@example.com');

    expect(mockSend).toHaveBeenCalledWith('asha@example.com');
    expect(await screen.findByText(/If asha@example.com has an account/)).toBeTruthy();
  });

  it('asks for an email first', async () => {
    await submit('');
    expect(await screen.findByText('Enter your email address.')).toBeTruthy();
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('stays on the form when the link could not be sent', async () => {
    mockSend.mockResolvedValue(failure('network'));
    await submit('asha@example.com');

    expect(await screen.findByText(/No connection/)).toBeTruthy();
    expect(screen.getByLabelText('Email').props.value).toBe('asha@example.com');
  });
});

import { useEffect } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { HelperText } from 'react-native-paper';

type Props = {
  message?: string;
  /** Holds the line's space while there is no error, so the form doesn't move when one appears. */
  reserveSpace?: boolean;
};

/** What went wrong, shown in the form and read out by screen readers. */
export function FieldError({ message, reserveSpace = true }: Props) {
  // Android reads out the live region below. iOS has no such thing and needs telling.
  useEffect(() => {
    if (message && Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibilityWithOptions(message, { queue: true });
    }
  }, [message]);

  if (!message && !reserveSpace) return null;
  return (
    <HelperText type="error" visible={Boolean(message)} accessibilityLiveRegion="polite">
      {message ?? ' '}
    </HelperText>
  );
}

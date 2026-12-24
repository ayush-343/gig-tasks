import { useState } from 'react';
import { Alert, StyleSheet } from 'react-native';
import { Divider, IconButton, Menu, Text } from 'react-native-paper';

import { spacing, TOUCH_TARGET, useAppTheme } from '@/core/theme/theme';
import { endSession, useAuth, useTasks } from '@/di/hooks';

export function AccountMenu() {
  const { app } = useAppTheme();
  const email = useAuth((state) => state.user?.email);
  const hasUnsyncedChanges = useTasks((state) => state.hasUnsyncedChanges);
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  const signOut = async () => {
    close();
    if (!(await hasUnsyncedChanges())) {
      void endSession();
      return;
    }
    Alert.alert(
      "Some changes haven't synced",
      "They're saved on this phone only, and will sync the next time you sign in here.",
      [
        { text: 'Stay signed in', style: 'cancel' },
        { text: 'Sign out', style: 'destructive', onPress: () => void endSession() },
      ],
    );
  };

  return (
    <Menu
      visible={isOpen}
      onDismiss={close}
      anchorPosition="bottom"
      anchor={
        <IconButton
          icon="account-outline"
          iconColor={app.onBoard}
          size={28}
          accessibilityLabel="Account"
          onPress={() => setIsOpen(true)}
          style={styles.button}
        />
      }>
      <Text variant="bodyMedium" numberOfLines={1} style={styles.email}>
        {email}
      </Text>
      <Divider />
      <Menu.Item
        title="Sign out"
        leadingIcon="logout"
        onPress={() => void signOut()}
      />
    </Menu>
  );
}

const styles = StyleSheet.create({
  button: { width: TOUCH_TARGET, height: TOUCH_TARGET, margin: 0, marginRight: -spacing.md },
  email: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm + 2, maxWidth: 280 },
});

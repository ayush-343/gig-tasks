import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Divider, IconButton, Menu, Text } from 'react-native-paper';

import { spacing, TOUCH_TARGET, useAppTheme } from '@/core/theme/theme';
import { endSession, useAuth } from '@/di/hooks';

export function AccountMenu() {
  const { app } = useAppTheme();
  const email = useAuth((state) => state.user?.email);
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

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
        onPress={() => {
          close();
          void endSession();
        }}
      />
    </Menu>
  );
}

const styles = StyleSheet.create({
  button: { width: TOUCH_TARGET, height: TOUCH_TARGET, margin: 0, marginRight: -spacing.md },
  email: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm + 2, maxWidth: 280 },
});

import { useState, type Ref } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { View, type TextInputInstance, type TextInputProps } from 'react-native';
import { HelperText, TextInput } from 'react-native-paper';

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  isPassword?: boolean;
  inputRef?: Ref<TextInputInstance>;
} & Pick<
  TextInputProps,
  'autoComplete' | 'keyboardType' | 'returnKeyType' | 'onSubmitEditing' | 'textContentType'
>;

export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  isPassword = false,
  inputRef,
  ...inputProps
}: Props<T>) {
  const { field, fieldState } = useController({ control, name });
  const [isHidden, setIsHidden] = useState(isPassword);
  const error = fieldState.error?.message;

  return (
    <View>
      <TextInput
        {...inputProps}
        ref={inputRef as Ref<never>}
        mode="outlined"
        label={label}
        accessibilityLabel={label}
        value={field.value}
        onChangeText={field.onChange}
        onBlur={field.onBlur}
        error={Boolean(error)}
        secureTextEntry={isHidden}
        autoCapitalize="none"
        autoCorrect={false}
        submitBehavior={inputProps.returnKeyType === 'next' ? 'submit' : 'blurAndSubmit'}
        right={
          isPassword ? (
            <TextInput.Icon
              icon={isHidden ? 'eye-outline' : 'eye-off-outline'}
              accessibilityLabel={isHidden ? 'Show password' : 'Hide password'}
              onPress={() => setIsHidden((hidden) => !hidden)}
              forceTextInputFocus={false}
            />
          ) : undefined
        }
      />
      <HelperText type="error" visible={Boolean(error)} accessibilityLiveRegion="polite">
        {error ?? ' '}
      </HelperText>
    </View>
  );
}

import {
  configureFonts,
  MD3DarkTheme,
  MD3LightTheme,
  useTheme,
  type MD3Theme,
} from 'react-native-paper';

const SIGN_YELLOW = '#FFC61A';
const INK = '#16181A';

/** Colours with a job Material has no name for. */
type AppColors = {
  /** The sign that names the day. The only large area of colour in the app. */
  board: string;
  onBoard: string;
  /** The main action on a screen. */
  action: string;
  onAction: string;
  /** Whatever is currently chosen: a filter, a priority, a date. */
  selected: string;
  onSelected: string;
  /** The track behind a segmented control, and loading placeholders. */
  track: string;
  success: string;
};

const appColors: Record<'light' | 'dark', AppColors> = {
  light: {
    board: SIGN_YELLOW,
    onBoard: INK,
    action: INK,
    onAction: SIGN_YELLOW,
    selected: INK,
    onSelected: '#FFFFFF',
    track: '#EDEFF0',
    success: '#0B7A45',
  },
  // At night the sign flips to yellow lettering on black: a yellow field would glare.
  dark: {
    board: '#24272A',
    onBoard: SIGN_YELLOW,
    action: SIGN_YELLOW,
    onAction: INK,
    selected: '#F1F3F4',
    onSelected: INK,
    track: '#24272A',
    success: '#5FD39A',
  },
};

const REGULAR = 'AnekLatin_400Regular';
const MEDIUM = 'AnekLatin_500Medium';
const SEMIBOLD = 'AnekLatin_600SemiBold';
const BOLD = 'AnekLatin_700Bold';

export const fontFamily = { regular: REGULAR, medium: MEDIUM, semiBold: SEMIBOLD, bold: BOLD };

const type = (family: string, fontSize: number, lineHeight: number, letterSpacing = 0) => ({
  fontFamily: family,
  // The weight is already in the family. Naming it again makes Android fake a bolder one.
  fontWeight: 'normal' as const,
  fontSize,
  lineHeight,
  letterSpacing,
});

const fonts = configureFonts({
  config: {
    displayMedium: type(BOLD, 54, 58, -1.2),
    displaySmall: type(BOLD, 42, 48, -0.8),
    headlineSmall: type(BOLD, 24, 30, -0.2),
    titleLarge: type(SEMIBOLD, 20, 26),
    titleMedium: type(SEMIBOLD, 18, 23),
    bodyLarge: type(REGULAR, 17, 24),
    bodyMedium: type(REGULAR, 15, 20),
    bodySmall: type(MEDIUM, 14, 18),
    labelLarge: type(SEMIBOLD, 17, 22),
    labelMedium: type(SEMIBOLD, 15, 20),
    labelSmall: type(SEMIBOLD, 14, 18),
  },
});

const light: MD3Theme = {
  ...MD3LightTheme,
  fonts,
  roundness: 3,
  colors: {
    ...MD3LightTheme.colors,
    primary: INK,
    onPrimary: '#FFFFFF',
    background: '#FFFFFF',
    onBackground: INK,
    surface: '#FFFFFF',
    onSurface: INK,
    surfaceVariant: '#EDEFF0',
    onSurfaceVariant: '#565E63',
    outline: '#7D868B',
    outlineVariant: '#E1E5E7',
    error: '#B3201A',
    onError: '#FFFFFF',
    inverseSurface: '#2A2E31',
    inverseOnSurface: '#FFFFFF',
    inversePrimary: SIGN_YELLOW,
    elevation: { ...MD3LightTheme.colors.elevation, level2: '#FFFFFF', level3: '#FFFFFF' },
  },
};

const dark: MD3Theme = {
  ...MD3DarkTheme,
  fonts,
  roundness: 3,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#F1F3F4',
    onPrimary: INK,
    background: '#121416',
    onBackground: '#F1F3F4',
    surface: '#121416',
    onSurface: '#F1F3F4',
    surfaceVariant: '#24272A',
    onSurfaceVariant: '#A9B2B7',
    outline: '#7D868B',
    outlineVariant: '#2C3033',
    error: '#FF9088',
    onError: INK,
    inverseSurface: '#F1F3F4',
    inverseOnSurface: INK,
    inversePrimary: '#6B4F00',
    elevation: { ...MD3DarkTheme.colors.elevation, level2: '#2A2E31', level3: '#2A2E31' },
  },
};

export const appTheme = {
  light: { ...light, app: appColors.light },
  dark: { ...dark, app: appColors.dark },
};

export type AppTheme = (typeof appTheme)['light'];

export const useAppTheme = () => useTheme<AppTheme>();

export const spacing = { xs: 4, sm: 8, md: 12, lg: 20, xl: 32 } as const;
export const radius = { sm: 8, md: 10 } as const;
/** The smallest comfortable touch target on either platform. */
export const TOUCH_TARGET = 48;

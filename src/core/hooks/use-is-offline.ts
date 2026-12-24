import { useNetInfo } from '@react-native-community/netinfo';

/** False until the phone is sure, so the offline notice never flashes at launch. */
export const useIsOffline = (): boolean => useNetInfo().isConnected === false;

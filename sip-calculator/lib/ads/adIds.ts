import { Platform } from 'react-native';
import { TestIds } from 'react-native-google-mobile-ads';

/**
 * Real AdMob ad unit IDs, from .env locally and the EAS production env on builds. EXPO_PUBLIC_* vars
 * are inlined at bundle time, so each must be referenced literally. Only used in release builds.
 */
const PROD_BANNER_ID = process.env.EXPO_PUBLIC_ADMOB_BANNER_ID;
const PROD_INTERSTITIAL_ID = process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID;

/**
 * Ad unit IDs for this build. Dev builds always use Google's test units, so real ads are never
 * requested (or accidentally clicked) while developing, which can get the AdMob account suspended.
 */
export const AD_UNIT_IDS = {
  banner: __DEV__ ? TestIds.ADAPTIVE_BANNER : (PROD_BANNER_ID ?? ''),
  interstitial: __DEV__ ? TestIds.INTERSTITIAL : (PROD_INTERSTITIAL_ID ?? ''),
} as const;

const idsConfigured = !!AD_UNIT_IDS.banner && !!AD_UNIT_IDS.interstitial;
if (!idsConfigured) {
  console.warn('[Ads] Ads disabled: EXPO_PUBLIC_ADMOB_BANNER_ID / EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID not set.');
}

/** The AdMob SDK only exists in native builds (not web), and needs real IDs in release builds. */
export const ADS_SUPPORTED = (Platform.OS === 'android' || Platform.OS === 'ios') && idsConfigured;

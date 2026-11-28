import mobileAds from 'react-native-google-mobile-ads';
import { ADS_SUPPORTED } from './adIds';

const TAG = '[Ads]';

// Kept on globalThis so a Fast Refresh re-evaluating this module can't initialize the SDK twice.
const adsGlobal = globalThis as { __adsInitialized?: boolean };

/** Initializes the Google Mobile Ads SDK once per app process. Safe to call more than once. */
export function initAds(): void {
  if (!ADS_SUPPORTED || adsGlobal.__adsInitialized) return;
  adsGlobal.__adsInitialized = true;
  mobileAds()
    .initialize()
    .then(() => {
      if (__DEV__) console.log(`${TAG} SDK initialized`);
    })
    .catch((e: unknown) => console.warn(`${TAG} SDK initialize failed`, e));
}

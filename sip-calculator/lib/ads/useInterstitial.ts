import { useCallback, useEffect } from 'react';
import { AdEventType, InterstitialAd } from 'react-native-google-mobile-ads';
import { AD_UNIT_IDS, ADS_SUPPORTED } from './adIds';
import { shouldShowAds } from './shouldShowAds';

const TAG = '[Ads]';

/** Show the interstitial on every Nth completed calculation (3rd, 6th, 9th…), never the 1st. */
const SHOW_EVERY = 3;

/**
 * One interstitial shared by every calculator screen, so there is only ever one ad loading or
 * loaded, and the calculation count carries across calculators within an app session.
 */
let interstitial: InterstitialAd | null = null;
let loaded = false;
let loading = false;
let calculationCount = 0;

function load(ad: InterstitialAd) {
  if (loaded || loading) return;
  loading = true;
  ad.load();
}

/** Creates the shared ad and starts preloading it (once). */
function ensureInterstitial(): InterstitialAd {
  if (interstitial) return interstitial;
  const ad = InterstitialAd.createForAdRequest(AD_UNIT_IDS.interstitial);
  ad.addAdEventListener(AdEventType.LOADED, () => {
    loading = false;
    loaded = true;
  });
  // After the user closes it, preload the next one so it's ready for the next 3rd calculation.
  ad.addAdEventListener(AdEventType.CLOSED, () => {
    loaded = false;
    loading = false;
    load(ad);
  });
  // Load or show failed (no fill, offline…). Don't retry in a loop: the next maybeShow() reloads.
  ad.addAdEventListener(AdEventType.ERROR, (error) => {
    loaded = false;
    loading = false;
    console.warn(`${TAG} interstitial error`, error);
  });
  interstitial = ad;
  load(ad);
  return ad;
}

/**
 * Preloads the interstitial and exposes maybeShow(). Call maybeShow() once each time the user
 * completes a calculation (the "see result" tap), never on screen open or mid-animation.
 */
export function useInterstitial() {
  useEffect(() => {
    if (ADS_SUPPORTED && shouldShowAds()) ensureInterstitial();
  }, []);

  const maybeShow = useCallback(() => {
    if (!ADS_SUPPORTED || !shouldShowAds()) return;
    calculationCount += 1;
    const ad = ensureInterstitial();
    if (calculationCount % SHOW_EVERY !== 0) return;
    if (!loaded) {
      // Not ready (still loading or the last load failed): skip this turn and try loading again.
      load(ad);
      return;
    }
    loaded = false;
    ad.show().catch((e: unknown) => {
      console.warn(`${TAG} interstitial show failed`, e);
      load(ad);
    });
  }, []);

  return { maybeShow };
}

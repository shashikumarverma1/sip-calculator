/**
 * The single switch for every ad in the app (banner and interstitial).
 *
 * Always true for now. To hide ads for paying users later, make this depend on the RevenueCat Pro
 * status (e.g. `!isPro` from useSubscription) and every ad placement follows automatically.
 */
export function shouldShowAds(): boolean {
  return true;
}

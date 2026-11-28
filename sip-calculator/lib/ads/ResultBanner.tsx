import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/components/ui/theme';
import { AD_UNIT_IDS, ADS_SUPPORTED } from './adIds';
import { shouldShowAds } from './shouldShowAds';

/**
 * Anchored adaptive banner for the bottom of a results screen. Render it *below* the scrolling
 * <Screen> (not inside it, not absolutely positioned), so it takes its own space and never covers
 * the jar or results. It owns the bottom safe-area inset, and collapses if no ad loads.
 */
export function ResultBanner() {
  const insets = useSafeAreaInsets();
  const [failed, setFailed] = useState(false);

  if (!ADS_SUPPORTED || !shouldShowAds() || failed) return null;

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <BannerAd
        unitId={AD_UNIT_IDS.banner}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        onAdFailedToLoad={(error) => {
          console.warn('[Ads] banner failed to load', error);
          setFailed(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
});

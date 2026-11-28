// Extends app.json with values that come from the environment (.env locally, EAS env on builds).
const fs = require('fs');
const path = require('path');

/** Reads KEY=value from .env directly. EAS CLI evaluates this config with .env loading turned off
 * (EXPO_NO_DOTENV=1), e.g. for `eas env:push`, so process.env alone isn't enough. */
function readDotEnv(key) {
  try {
    const match = fs.readFileSync(path.join(__dirname, '.env'), 'utf8').match(new RegExp(`^${key}=(.*)$`, 'm'));
    return match ? match[1].trim() : undefined;
  } catch {
    return undefined;
  }
}

const ADMOB_APP_ID = process.env.ADMOB_APP_ID || readDotEnv('ADMOB_APP_ID');

// A missing or malformed App ID makes the Google Mobile Ads SDK crash the app on launch, so fail the
// build/config instead of shipping that.
if (!ADMOB_APP_ID || !/^ca-app-pub-\d+~\d+$/.test(ADMOB_APP_ID)) {
  throw new Error(`ADMOB_APP_ID is ${ADMOB_APP_ID ? `invalid ("${ADMOB_APP_ID}")` : 'not set'}. Set it in .env.`);
}

module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...(config.plugins ?? []),
    // No iOS app yet: the Android App ID is used for both platforms.
    ['react-native-google-mobile-ads', { androidAppId: ADMOB_APP_ID, iosAppId: ADMOB_APP_ID }],
  ],
});

const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

// Android only. Google Mobile Ads pulls in WorkManager 2.7 / Room 2.2.5, whose bundled R8 rules keep
// the generated database classes but not their constructors. With R8 full mode (the AGP default)
// release builds then crash at launch: "Failed to create an instance of
// androidx.work.impl.WorkDatabase". Keep the constructors Room and WorkManager create by reflection.
const MARKER = '# @generated withWorkManagerProguard';
const RULES = `${MARKER}
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class * extends androidx.work.ListenableWorker { <init>(android.content.Context, androidx.work.WorkerParameters); }
-keep class * extends androidx.work.InputMerger { <init>(); }
`;

function withWorkManagerProguard(config) {
  return withDangerousMod(config, [
    'android',
    (cfg) => {
      const file = path.join(cfg.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
      const src = fs.readFileSync(file, 'utf8');
      if (!src.includes(MARKER)) fs.writeFileSync(file, `${src.trimEnd()}\n\n${RULES}`);
      return cfg;
    },
  ]);
}

module.exports = withWorkManagerProguard;

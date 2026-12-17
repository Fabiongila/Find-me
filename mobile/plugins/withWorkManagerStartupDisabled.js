const { AndroidConfig, withAndroidManifest } = require('@expo/config-plugins');

/**
 * The app does not schedule background work.  On some Android x86_64
 * emulators WorkManager's automatic database bootstrap crashes before React
 * Native is loaded.  Keep AndroidX Startup enabled for other Expo modules,
 * but remove only WorkManager's Startup metadata.
 */
module.exports = function withWorkManagerStartupDisabled(config) {
  return withAndroidManifest(config, (config) => {
    config.modResults.manifest.$ = {
      ...config.modResults.manifest.$,
      'xmlns:tools': 'http://schemas.android.com/tools',
    };

    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(
      config.modResults
    );

    const providerName = 'androidx.startup.InitializationProvider';
    let provider = (application.provider || []).find(
      (item) => item.$?.['android:name'] === providerName
    );

    if (!provider) {
      provider = {
        $: {
          'android:name': providerName,
          'android:authorities': '${applicationId}.androidx-startup',
          'android:exported': 'false',
          'tools:node': 'merge',
        },
      };
      application.provider = [...(application.provider || []), provider];
    } else {
      provider.$['tools:node'] = 'merge';
    }

    const disabledInitializers = [
      'androidx.work.WorkManagerInitializer',
      'androidx.work.impl.WorkManagerInitializer',
    ];
    const existing = provider['meta-data'] || [];

    for (const initializer of disabledInitializers) {
      if (!existing.some((item) => item.$?.['android:name'] === initializer)) {
        existing.push({
          $: {
            'android:name': initializer,
            'tools:node': 'remove',
          },
        });
      }
    }

    provider['meta-data'] = existing;
    return config;
  });
};

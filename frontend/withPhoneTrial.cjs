const {
  withAndroidManifest,
  withAppBuildGradle,
} = require("expo/config-plugins");

module.exports = (config) => {
  config = withAndroidManifest(config, (result) => {
    result.modResults.manifest.application[0].$["android:label"] =
      "${wdmLabel}";
    return result;
  });
  return withAppBuildGradle(config, (result) => {
    const marker = "// WDM private Android trial";
    if (!result.modResults.contents.includes(marker)) {
      result.modResults.contents += `
${marker}
android.defaultConfig.manifestPlaceholders["wdmLabel"] = "WDM Spend Manager"
if (project.findProperty("wdmTrial") == "true") {
    android {
        signingConfigs {
            phoneTrial {
                storeFile file(System.getenv("WDM_TRIAL_STORE"))
                storePassword System.getenv("WDM_TRIAL_PASS")
                keyAlias "wdmTrial"
                keyPassword System.getenv("WDM_TRIAL_PASS")
            }
        }
        buildTypes.release {
            applicationIdSuffix ".trial"
            signingConfig signingConfigs.phoneTrial
            manifestPlaceholders["wdmLabel"] = "WDM Trial"
        }
    }
}
`;
    }
    return result;
  });
};

/**
 * Build Android native code for arm64-v8a only.
 *
 * Every native lib (llama.rn, sherpa-onnx/onnxruntime, React Native) is otherwise
 * packed 4x (arm64, armv7, x86, x86_64). x86/x86_64 are emulator-only and armv7
 * phones can't run Gemma anyway, so this drops ~280 MB from the APK.
 */
const { withGradleProperties } = require('expo/config-plugins');

const KEY = 'reactNativeArchitectures';

module.exports = function withArm64Only(config) {
  return withGradleProperties(config, (cfg) => {
    cfg.modResults = cfg.modResults.filter(
      (item) => !(item.type === 'property' && item.key === KEY)
    );
    cfg.modResults.push({ type: 'property', key: KEY, value: 'arm64-v8a' });
    return cfg;
  });
};

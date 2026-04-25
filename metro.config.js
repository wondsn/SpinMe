const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);
const {
  resolver: {assetExts, sourceExts},
} = defaultConfig;

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
    resolver: {
      assetExts: [...assetExts, 'mp3'],
      sourceExts: [...sourceExts, 'json'],
    },
};

module.exports = mergeConfig(defaultConfig, config);

const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Cursor agent skills are not app code — watching them crashes Metro on Windows.
config.resolver.blockList = [/\/\.agents\/.*/];

module.exports = config;

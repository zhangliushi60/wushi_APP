const p = require('../temp-native/package.json');
console.log('CLI version:', p.dependencies['@react-native-community/cli'] || 'NOT FOUND');

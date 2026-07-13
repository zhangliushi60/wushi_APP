const deps = {
  'react-native-reanimated': null,
  'react-native-screens': null,
  'react-native-safe-area-context': null,
  'react-native-gesture-handler': null,
  'react-native-vector-icons': null,
};
for (const [name, v] of Object.entries(deps)) {
  try {
    const p = require('../app/node_modules/' + name + '/package.json');
    deps[name] = p.version;
  } catch (e) {
    deps[name] = 'NOT FOUND';
  }
}
console.log(JSON.stringify(deps, null, 2));

const rn = require('../app/node_modules/react-native/package.json');
for (const [k, v] of Object.entries(rn.dependencies || {})) {
  if (k.includes('cli')) {
    console.log(k + ': ' + v);
  }
  if (k.includes('community')) {
    console.log(k + ': ' + v);
  }
}

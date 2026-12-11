// Metro config for the Expo example inside the monorepo. It watches the repo
// root so the sibling `react-native-soft-ui` workspace package resolves (its
// `source`/`react-native` field points at src/, so Metro loads TS directly),
// and adds the two node_modules folders to module resolution. Hierarchical
// lookup stays on: npm nests some dependencies (react-native-skia keeps its
// own react-reconciler), and those must resolve from inside the package.
const { getDefaultConfig } = require('expo/metro-config')
const path = require('node:path')

const projectRoot = __dirname
const monorepoRoot = path.resolve(projectRoot, '..')

const config = getDefaultConfig(projectRoot)

config.watchFolders = [monorepoRoot]
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
]

module.exports = config

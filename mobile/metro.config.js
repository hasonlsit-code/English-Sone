const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "..");

const config = getDefaultConfig(projectRoot);

// Allow Metro to import shared Sonevo 2.0 curriculum, grammar, SRS, and vocab from parent repo.
config.watchFolders = [workspaceRoot];

// Always resolve React Native & runtime packages from mobile/node_modules (never root Vite node_modules).
config.resolver.nodeModulesPaths = [path.resolve(projectRoot, "node_modules")];
config.resolver.disableHierarchicalLookup = true;

module.exports = config;

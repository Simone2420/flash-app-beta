const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// Project root and workspace root directories
const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Watch all files in the monorepo
config.watchFolders = [workspaceRoot];

// Resolve node_modules from both local and monorepo roots
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

// Handle monorepo symlink lookup
config.resolver.disableHierarchicalLookup = true;

module.exports = config;

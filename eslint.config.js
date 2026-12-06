const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  {
    ignores: ["_site/**", ".jekyll-cache/**", "js/d3.v7.min.js"],
  },
  js.configs.recommended,
  {
    files: ["_tools/**/*.js", "eslint.config.js"],
    languageOptions: {
      sourceType: "commonjs",
      globals: globals.node,
    },
  },
  {
    files: ["js/**/*.js"],
    languageOptions: {
      sourceType: "script",
      globals: globals.browser,
    },
  },
];

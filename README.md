Music Routes visualization
==========================

Visualization for [Music Routes data](https://github.com/Trott/music-routes-data).

Demo: https://trott.github.io/music-routes-visualization

# Data tools

## Installation

- Install [Node.js](http://nodejs.org/)
- `npm install`

## Build

- `node _tools/createDataFiles.js`

Use `-q` if you don't want to see all the logging messages.

# Code checks

- `npm test` runs ESLint's recommended rules and checks Prettier's default formatting.
- `npm run lint` runs ESLint only.
- `npm run format` applies Prettier formatting.
- `npm run format:check` checks formatting without writing files.

Generated data, Jekyll output, and vendored D3 are excluded from formatting.

# Site tools

## Prerequisite

- Install [Jekyll](http://jekyllrb.com/)

## Build

- `jekyll build` to build the site in `_site`
- `jekyll serve` to build the site and serve the results at http://localhost:4000/

# License

MIT

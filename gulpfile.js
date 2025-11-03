const { src, dest, watch, task, series, parallel } = require('gulp');
const sass = require('gulp-sass')(require('sass'));
const browserSync = require('browser-sync').create();
const cssnano = require('cssnano');
const rename = require('gulp-rename');
const postcss = require('gulp-postcss');
const csscomb = require('gulp-csscomb');
const autoprefixer = require('autoprefixer');
const mqpacker = require('css-mqpacker');
//const sortCSSmq = require('sort-css-media-queries')

const PATHS = {
  scssFolder: './assets/scss',
  scssRootFile: './assets/scss/style.scss',
  scssAllFiles: './assets/scss/**/*.scss',
  cssFolder: './assets/css/',
  htmlAllFiles: './**/*.html',
  jsAllFiles: './assets/js/**/*.js',
};

const PLUGINS = [
  autoprefixer({ overrideBrowserslist: ['last 5 versions', '> 1%'], cascade: true }),
  mqpacker({ sort: true })
  //mqpacker({ sort: sortCSSmq })
]

function scssComb() {
  return src(PATHS.scssAllFiles)
    .pipe(csscomb('./.csscomb.json'))
    .pipe(dest(PATHS.scssFolder));
}

function scssBase() {
  return src(PATHS.scssRootFile)
    .pipe(sass().on('error', sass.logError))
    .pipe(postcss(PLUGINS))
    .pipe(dest(PATHS.cssFolder))
    .pipe(browserSync.stream());
}

function scssDev() {
  const postcssPluginsBaseDev = [...PLUGINS];
  postcssPluginsBaseDev.splice(0, 1);
  return src(PATHS.scssRootFile, { sourcemaps: true })
    .pipe(sass().on('error', sass.logError))
    .pipe(postcss(postcssPluginsBaseDev))
    .pipe(dest(PATHS.cssFolder), { sourcemaps: true })
    .pipe(browserSync.stream());
}


function scssMin() {
  const minifyPlugins = [cssnano()];
  const postcssPluginsBaseMin = [...PLUGINS, ...minifyPlugins];
  return src(PATHS.scssRootFile)
    .pipe(sass().on('error', sass.logError))
    .pipe(postcss(postcssPluginsBaseMin))
    .pipe(rename({ suffix: '.min' }))
    .pipe(dest(PATHS.cssFolder))
    .pipe(browserSync.stream());
}

function syncInit() {
  browserSync.init({
    server: {
      baseDir: './'
    }
  });
}

function watchFiles() {
  syncInit();
  watch(PATHS.scssAllFiles, series(scssBase, scssMin));
  watch(PATHS.htmlAllFiles).on('change', browserSync.reload);
  watch(PATHS.jsAllFiles).on('change', browserSync.reload);
}

task('scss', series(scssBase, scssMin));
task('watch', watchFiles);
task('scssMin', scssMin);
task('comb', scssComb);
task('dev', scssDev);
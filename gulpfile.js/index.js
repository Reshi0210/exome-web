const { series, dest, src } = require('gulp');
const zip = require('gulp-zip');
const buildWebXml = require('./build-web-xml');
const buildMetaInf = require('./build-meta-inf');
const buildEnvironment = require('./build-environment')
const fs = require('fs');
const colors = require('ansi-colors');

const paths = {
  src: 'src',
  dist: 'dist',
  deploy: 'deploy',
  e2e: 'e2e'
};
// for tomcat deploynment base-href must be '/' + deploy_folder + '/'
// contextRoot does not matter, is for weblogic
const webXMLParams = {
  displayName: "exome-web",
  welcomeFile: "index.html",
  version: "1.0.0",
  notFound: "index.html",
  contextRoot:  "/"
}

const buildEnvironmentParams = {
  productionMode: true,
  targetPath: 'src/environments/environment.prod.ts',
  // clinicBase: 'http://185.49.184.80:8080/exome-Service'
  // clinicBase: 'http://localhost:8080/exome-Service',
 // clinicBase: 'http://exome.es/exome-Service'
 clinicBase: 'http://185.49.184.146:8080/exome-Service'

}

function cleanTask(cb) {
  // body omitted
  cb();
}

function buildEnvironmentTask(cb) {
  const envConfigData = buildEnvironment(buildEnvironmentParams);
  fs.writeFile(buildEnvironmentParams.targetPath, envConfigData, function (err) {
    if (err) {
      throw console.error(err);
    } else {
      console.log(colors.magenta(`Angular environment file generated correctly at ${buildEnvironmentParams.targetPath} \n`));
    }
  });
  cb();
}

function buildWarTask() {
  return src([paths.dist + '/exome-web' + '/**/*'])
    .pipe(buildWebXml(webXMLParams))
    .pipe(buildMetaInf())
    .pipe(zip('exome-web.war'))
    .pipe(dest(paths.deploy))
}

exports.buildWar = series(cleanTask, buildWarTask);
exports.buildEnv = series(buildEnvironmentTask)


const colors = require('ansi-colors');

function buildEnvironment(params) {
    // `environment.prod.ts` file structure
    const envConfigData = `const url = '${params.clinicBase}';
    export const environment = {
        production: true,
        urls: {
          /* Login */
          login: url + '/main/' + 'login',
      
          /* User */
          getUserByUserName: url + '/admin/' + 'getUserByUserName',
          getFilterUsers: url + '/admin/' + 'getFilterUsers',
          getUser: url + '/main/' + 'getUser/',
          updateUser: url + '/admin/' + 'updateUser',
          deleteUserList: url + '/admin/' + 'deleteUserList',
      
           /*Roles*/
           getRoles: url + '/admin/' + 'getRoles',
           getRol: url + '/admin/' + 'getRol/',
      
            /* BlackList */
          getFilterBlackLists: url + '/api/black_list',
          getBlackList: url + '/api/black_list' + '/',
          updateBlackList: url + '/api/black_list',
          deleteBlackList: url + '/api/black_list' + '/',
      
            /* WhiteList */
          getFilterWhiteLists: url + '/api/white_list',
          getWhiteList: url + '/api/white_list' + '/',
          updateWhiteList: url + '/api/white_list',
          deleteWhiteList: url + '/api/white_list' + '/',
      
           /* Keyword */
          getFilterKeyword: url + '/api/keywords',
          getKeyword: url + '/api/keywords' + '/',
          updateKeyword: url + '/api/keywords',
          deleteKeyword: url + '/api/keywords' + '/',
      
           /* Exome */
           getFilterExomeList: url + '/api/upload_exome',
           preUpdateExome: url + '/api/upload_exome' + '/preupdate/',
           saveUploadExome: url + '/api/upload_exome' + '/saveupload',
           downloadExome: url + '/api/upload_exome' + '/download/',
      
            /* Filter Exome */
            getFilterExomePerformedList: url + '/api/filter_exome',
            saveFilterExome: url + '/api/filter_exome',
            downloadFilterExome: url + '/api/filter_exome' + '/download/',
      
            /* Patient*/
            getFilterPatientList: url + '/api/patient',

             /* ConFrontGenes*/
        getConfrontGenesList: url + '/api/confront_genes',

          /* Register*/
     getRegisterUserUrl: url + '/register/create',
     getActivaterUserUrl: url + '/register/activate',

   /* pass-change*/
    getPassChangeRequestUrl: url + '/register/reset-request',
    getPassChangeUrl: url + '/register/reset',
            
        },
        originName: 'Exome_APP'
      };
`;
    console.log(colors.magenta(`The file ${params.productionMode ? 'environment.prod.ts' : 'environment.ts'} will be written with the following content:`));
    console.log(colors.grey('Exome API base: ' + params.clinicBase));

    return envConfigData
}

module.exports = buildEnvironment

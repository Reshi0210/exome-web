//  Production url
 //const url = 'http://exome.es/exome-Service';

//  Local url (Tomcat antiguo)
// const url = 'http://localhost:8080/exome-Service';

//  Local dev (back Spring Boot 3.5)
const url = 'http://localhost:9090';

export const environment = {
  production: false,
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

  }
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.

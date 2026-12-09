import { environment } from 'src/environments/environment';

const base = environment.apiUrl;

/** Segmento de ruta con un id (numérico o texto), codificado. */
const seg = (id: string | number) => encodeURIComponent(String(id));

/**
 * Rutas de la API del back (contrato: FRONTEND_INTEGRACION.md §6).
 * Ninguna termina en '/': desde Spring 6 '/api/keywords/' no equivale a '/api/keywords' (da 500).
 * Las que llevan un id son funciones.
 */
export const API = {
  /* Login */
  login: `${base}/main/login`,

  /* Usuarios */
  user: (id: string | number) => `${base}/main/getUser/${seg(id)}`,
  userByUserName: `${base}/admin/getUserByUserName`,
  filterUsers: `${base}/admin/getFilterUsers`,
  updateUser: `${base}/admin/updateUser`,
  deleteUserList: `${base}/admin/deleteUserList`,
  roles: `${base}/admin/getRoles`,

  /* Black list */
  blackLists: `${base}/api/black_list`,
  blackList: (id: string | number) => `${base}/api/black_list/${seg(id)}`,

  /* White list */
  whiteLists: `${base}/api/white_list`,
  whiteList: (id: string | number) => `${base}/api/white_list/${seg(id)}`,

  /* Keywords */
  keywords: `${base}/api/keywords`,
  keyword: (id: string | number) => `${base}/api/keywords/${seg(id)}`,

  /* Subida de exomas */
  uploadExomes: `${base}/api/upload_exome`,
  preUpdateExome: (genome: string | number) => `${base}/api/upload_exome/preupdate/${seg(genome)}`,
  saveUploadExome: `${base}/api/upload_exome/saveupload`,
  downloadExome: (id: string | number) => `${base}/api/upload_exome/download/${seg(id)}`,

  /* Filtrado de exomas */
  filterExomes: `${base}/api/filter_exome`,
  downloadFilterExome: (id: string | number) => `${base}/api/filter_exome/download/${seg(id)}`,

  /* Pacientes */
  patients: `${base}/api/patient`,

  /* Registro, activación y contraseña */
  register: `${base}/register/create`,
  activate: `${base}/register/activate`,
  passwordResetRequest: `${base}/register/reset-request`,
  passwordReset: `${base}/register/reset`,
};

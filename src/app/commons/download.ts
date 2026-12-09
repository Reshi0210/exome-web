/** Tipo MIME de Excel (.xlsx). */
export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** Nombre del fichero con extensión .xlsx (el back no la pone: FRONTEND_INTEGRACION.md §8). */
export function xlsxFileName(name: string | null | undefined): string {
  const base = (name ?? '').trim() || 'descarga';
  return /\.xlsx$/i.test(base) ? base : `${base}.xlsx`;
}

/**
 * Guarda en el equipo un Excel recibido como Blob (descargas con token: no vale un <a href> directo).
 * Sustituye a file-saver.
 */
export function saveXlsx(data: BlobPart, name: string | null | undefined): void {
  const blob = new Blob([data], { type: XLSX_MIME });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = xlsxFileName(name);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Liberar la URL cuando el navegador ya ha empezado la descarga
  setTimeout(() => URL.revokeObjectURL(url));
}

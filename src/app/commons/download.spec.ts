import { saveXlsx, XLSX_MIME, xlsxFileName } from './download';

describe('download', () => {

  describe('xlsxFileName', () => {
    it('añade .xlsx si falta (el back no lo pone)', () => {
      expect(xlsxFileName('Admin Pruebaprueba-migracion')).toBe('Admin Pruebaprueba-migracion.xlsx');
    });
    it('no lo duplica si ya lo tiene', () => {
      expect(xlsxFileName('exoma.xlsx')).toBe('exoma.xlsx');
      expect(xlsxFileName('EXOMA.XLSX')).toBe('EXOMA.XLSX');
    });
    it('sin nombre usa uno por defecto', () => {
      expect(xlsxFileName('')).toBe('descarga.xlsx');
      expect(xlsxFileName(null)).toBe('descarga.xlsx');
    });
  });

  it('saveXlsx descarga con el tipo de Excel y el nombre .xlsx', () => {
    let blob: Blob | undefined;
    spyOn(URL, 'createObjectURL').and.callFake((b: Blob | MediaSource) => { blob = b as Blob; return 'blob:x'; });
    let clicked: HTMLAnchorElement | undefined;
    spyOn(HTMLAnchorElement.prototype, 'click').and.callFake(function (this: HTMLAnchorElement) { clicked = this; });

    saveXlsx(new Uint8Array([1, 2, 3]), 'resultado');

    expect(blob?.type).toBe(XLSX_MIME);
    expect(blob?.size).toBe(3);
    expect(clicked?.download).toBe('resultado.xlsx');
    expect(clicked?.href).toBe('blob:x');
    expect(document.body.contains(clicked!)).toBeFalse();
  });
});

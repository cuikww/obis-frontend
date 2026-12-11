// Notifikasi ringan (toast) tanpa hook: bisa dipanggil dari mana saja, termasuk callback dan service.
// Menggantikan window.alert() agar tidak memblokir halaman dan tampilannya konsisten.

export type NotifyType = 'success' | 'error' | 'info';

export interface NotifyDetail {
  id: number;
  message: string;
  type: NotifyType;
}

export const NOTIFY_EVENT = 'lalobus:notify';
let counter = 0;

const SUCCESS_HINT = /(berhasil|sukses|tersalin|tersimpan|terkirim|dibuat|diperbarui|dihapus)/i;
const ERROR_HINT = /(gagal|error|salah|tidak (bisa|dapat|boleh|valid|ditemukan|sama)|wajib|harus|lengkapi|invalid|kedaluwarsa|habis)/i;

export function notify(message: unknown, type?: NotifyType) {
  if (typeof window === 'undefined') return;
  const text = typeof message === 'string' ? message : String(message ?? '');
  const resolved: NotifyType = type ?? (ERROR_HINT.test(text) ? 'error' : SUCCESS_HINT.test(text) ? 'success' : 'info');
  window.dispatchEvent(
    new CustomEvent<NotifyDetail>(NOTIFY_EVENT, { detail: { id: ++counter, message: text, type: resolved } }),
  );
}

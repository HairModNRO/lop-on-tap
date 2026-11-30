// Mở và tải PDF đã giải mã — trong trình duyệt lẫn trong vỏ Android.
//
// Tách khỏi màn tài liệu khi mục Ôn tập cũng cần phát PDF: hai màn mỗi màn một
// bản cầu nối thì bản thứ hai sẽ lệch, và cái lệch chỉ lộ ra trên một chiếc
// điện thoại Android thật — thứ máy phát triển không có.

import { h, nhan } from './ui.js';

/**
 * Trong vỏ Android: WebView không vẽ được PDF và cũng bỏ qua `<a download>`.
 *
 * Đây là điểm nối duy nhất giữa trang và vỏ. Vỏ chỉ tiêm `__hsaThe` vào khung
 * chính, nên iframe của YouTube chạy cùng WebView không gọi được sang.
 */
export const trongVo = () => typeof HsaApp !== 'undefined' && HsaApp && typeof __hsaThe === 'string';

/** Byte đi theo khúc: có tài liệu 38 MB, và `String.fromCharCode(...u8)` trên
 *  cả mảng là vượt giới hạn tham số của hàm. */
async function guiSangVo(blob, ten) {
  const u8 = new Uint8Array(await blob.arrayBuffer());
  HsaApp.batDau(__hsaThe, tenFile(ten));
  const KHUC = 3 << 20;
  for (let i = 0; i < u8.length; i += KHUC) {
    const p = u8.subarray(i, i + KHUC);
    let s = '';
    for (let j = 0; j < p.length; j += 8192) s += String.fromCharCode.apply(null, p.subarray(j, j + 8192));
    HsaApp.them(__hsaThe, btoa(s));
  }
  HsaApp.xong(__hsaThe);
}

export function moRieng(blob, duong, ten) {
  if (trongVo()) {
    guiSangVo(blob, ten).catch((e) => nhan('Không mở được tài liệu: ' + e.message));
    return;
  }
  const w = open(duong, '_blank');
  if (!w) nhan('Trình duyệt chặn cửa sổ mới. Dùng nút Tải về.');
}

export function taiVe(blob, duong, ten) {
  if (trongVo()) {
    guiSangVo(blob, ten).catch((e) => nhan('Không lưu được tài liệu: ' + e.message));
    return;
  }
  const a = h('a', { href: duong, download: tenFile(ten), style: { display: 'none' } });
  document.body.append(a);
  a.click();
  a.remove();
}

/** Dấu gạch chéo là dấu tách thư mục trên cả ba hệ, và Windows còn cấm thêm
 *  một nắm ký tự nữa. Dấu tiếng Việt thì giữ — chúng hợp lệ. */
export function tenFile(ten) {
  const sach = ten
    .replace(/[\\/:*?"<>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\.+$/, '')
    .trim();
  if (!sach) return 'tai-lieu.pdf';
  return /\.pdf$/i.test(sach) ? sach : sach + '.pdf';
}

// Mục Ôn tập: sáu môn, mỗi môn một hay vài phần.
//
// Chỉ nạp mục lục — vài KB — chứ không nạp nội dung: cả bộ là vài MB chữ, và
// học viên vào đây thường chỉ để mở một chương của một môn.

import { h, bt, trong, nhan } from '../ui.js';
import { trangNap } from '../trang.js';
import { layMucLucOnTap, giaiMaFile } from '../nguon.js';
import { di } from '../router.js';
import { taiVe } from '../pdf.js';

export default function manHinhOnTap() {
  // Chưa có mục lục (bộ ôn tập chưa được duyệt lên site) thì nói ra, không báo
  // lỗi: mã màn hình lên site cùng mọi lần đăng bài, có thể trước dữ liệu.
  const nap = () => layMucLucOnTap().catch(() => null);
  return trangNap({ tieuDe: 'Ôn tập', quayVe: '/', tran: true }, nap, (ml) => {
    if (!ml?.mon?.length) return trong('Bộ ôn tập đang được soạn, sẽ có sớm.');

    return h(
      'div',
      null,
      ...ml.mon.map((m) => [
        h('h2', { class: 'muc-de' }, m.ten),
        h(
          'ul',
          { class: 'ds' },
          ...m.phan.map((p) =>
            h(
              'li',
              null,
              h(
                'button',
                { class: 'muc', onclick: () => di('/on-tap/' + p.id) },
                bt('menu_book'),
                h(
                  'span',
                  { class: 'noi' },
                  h('span', { class: 'ten' }, p.ten),
                  h('span', { class: 'phu' }, `${p.soChuong} chương · ${p.soBaiTap} bài tập có đáp án`),
                ),
                bt('chevron_right', 'mui'),
              ),
            ),
          ),
          ...(m.pdf ?? []).map((f) =>
            h(
              'li',
              null,
              h(
                'button',
                { class: 'muc gon', onclick: () => moPdf(f) },
                bt('picture_as_pdf'),
                h(
                  'span',
                  { class: 'noi' },
                  h('span', { class: 'ten' }, f.ten),
                  h('span', { class: 'phu' }, `PDF · ${(f.byte / 1048576).toFixed(1)} MB`),
                ),
                bt('download', 'mui'),
              ),
            ),
          ),
        ),
      ]),
      h(
        'p',
        { class: 'mo nho le-ngang', style: { margin: '20px 16px' } },
        'Tổng hợp từ toàn bộ tài liệu của khoá — lý thuyết, bản viết tay và đáp án — ' +
          'cùng đề khảo sát chất lượng. Bài tập nào có ghi "tự giải" là lời giải được ' +
          'viết thêm, không có sẵn trong tài liệu.',
      ),
    );
  });
}

/**
 * PDF tổng ôn nằm trong `du-lieu/on-tap/pdf/`, mã hoá như mọi dữ liệu khác.
 * Giải mã xong thì giao cho `pdf.js` — đường đó biết đi qua cầu nối khi ở trong
 * vỏ Android, nơi WebView không mở được PDF và bỏ qua `<a download>`.
 */
async function moPdf(f) {
  const nut = document.activeElement;
  if (nut) nut.disabled = true;
  try {
    const buf = await giaiMaFile(`du-lieu/on-tap/pdf/${f.ma}.bin`);
    const blob = new Blob([buf], { type: 'application/pdf' });
    const duong = URL.createObjectURL(blob);
    taiVe(blob, duong, f.ten);
    // Thu hồi chậm: trình duyệt cần đường blob còn sống lúc bắt đầu tải.
    setTimeout(() => URL.revokeObjectURL(duong), 60_000);
  } catch (e) {
    console.error(e);
    nhan('Không tải được file PDF. Kiểm tra mạng rồi thử lại.');
  } finally {
    if (nut) nut.disabled = false;
  }
}

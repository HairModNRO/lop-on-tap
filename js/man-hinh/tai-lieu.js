import { h, bt, dangTai, baoLoi } from '../ui.js';
import { trang, datThan } from '../trang.js';
import { layTaiLieu, layDanhMuc } from '../nguon.js';
import { moRieng, taiVe } from '../pdf.js';

/**
 * Đọc một tài liệu PDF.
 *
 * Tài liệu nằm ở các kho Pages riêng, đã mã hoá: 1,8 GB không vừa giới hạn
 * 1 GB mỗi site. Trình duyệt tải về rồi giải mã tại chỗ.
 *
 * Phần hiển thị giao lại cho trình duyệt — nó đã có sẵn một trình đọc PDF tốt
 * hơn bất cứ thứ gì đáng mang theo.
 */
export default function manHinhTaiLieu({ ma }) {
  const el = trang({ tieuDe: 'Tài liệu', quayVe: false, dai: true }, dangTai());
  let duongBlob = null;

  const chay = async () => {
    datThan(el, dangTai('Đang tải và giải mã tài liệu…'));
    try {
      const [blob, ten] = await Promise.all([layTaiLieu(ma), timTen(ma)]);

      el.querySelector('h1').textContent = ten;
      if (duongBlob) URL.revokeObjectURL(duongBlob);
      duongBlob = URL.createObjectURL(blob);

      datThan(
        el,
        h(
          'div',
          { class: 'cuoc deu tren' },
          h('button', { class: 'vien', onclick: () => moRieng(blob, duongBlob, ten) }, bt('open_in_new', 'vua'), 'Mở riêng'),
          h('button', { class: 'vien', onclick: () => taiVe(blob, duongBlob, ten) }, bt('download', 'vua'), 'Tải về'),
        ),
        // <object> chứ không <iframe>: nội dung thay thế bên trong chỉ hiện khi
        // trình duyệt KHÔNG dựng được PDF, nên iPhone — nơi Safari từ chối vẽ
        // blob PDF nhúng — nhận được một câu hướng dẫn thay vì một ô trắng.
        h(
          'object',
          { class: 'khung-pdf', data: duongBlob, type: 'application/pdf' },
          h(
            'div',
            { class: 'giua' },
            h('p', { class: 'mo' }, 'Trình duyệt này không mở PDF ngay trong trang.'),
            h('button', { class: 'chinh', onclick: () => moRieng(blob, duongBlob, ten) }, 'Mở tài liệu'),
          ),
        ),
      );
    } catch (loi) {
      console.error(loi);
      datThan(el, baoLoi(loi, chay));
    }
  };

  chay();

  el.__manHinh = {
    dong() {
      // Trả lại bộ nhớ. Một tài liệu vài trăm KB nhân với mỗi lần ra vào sẽ ở
      // lại cho tới khi tải lại trang; có file tới 38 MB.
      if (duongBlob) URL.revokeObjectURL(duongBlob);
    },
  };
  return el;
}

async function timTen(ma) {
  try {
    const dm = await layDanhMuc();
    for (const p of dm.phan) {
      for (const n of p.nhom) {
        for (const b of n.bai) {
          for (const t of b.taiLieu) if (t.ma === ma) return t.ten;
        }
      }
    }
  } catch (e) {
    /* không tra được tên thì vẫn mở được tài liệu */
  }
  return 'Tài liệu';
}

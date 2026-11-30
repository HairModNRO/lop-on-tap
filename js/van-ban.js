// Dựng văn bản của bộ ôn tập: đoạn, gạch đầu dòng hai cấp, **đậm**, bảng kiểu
// markdown, $...$ và $$...$$. Khuôn chữ ở on-tap/KHUON.md.
//
// Không phải markdown đầy đủ, và cố ý: khuôn chỉ cho đúng những thứ này, nên bộ
// dựng chỉ cần biết đúng những thứ này. Thêm một cú pháp ở đây mà không thêm
// vào KHUON.md (và bộ dựng PDF) thì site và bản in lệch nhau.
//
// Công thức đi qua `congThuc` của toan.js chứ không gọi KaTeX trực tiếp: chỗ
// đó đã lo nạp KaTeX muộn, hiện nguyên văn trong lúc chờ, và giữ nguyên văn
// nếu KaTeX hỏng — học viên vẫn đọc được, hơn là một ô trống.

import { veDoan, congThuc } from './toan.js';

const laBang = (d) => /^\s*\|/.test(d);
const laGach = (d) => /^\s*- /.test(d);
const laNganCach = (d) => /^\s*\|?\s*:?-{2,}/.test(d) && !/[^\s|:-]/.test(d);

/** `**đậm**` thành thẻ <b> mà veDoan đã hiểu. */
const dam = (chu) => String(chu).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

/** Một dòng chữ có thể kẹp $$…$$ ở giữa: tách thành chữ và công thức khối. */
function veDong(noi, chu) {
  const manh = String(chu).split(/\$\$([\s\S]+?)\$\$/);
  manh.forEach((m, i) => {
    if (i % 2) {
      noi.append(congThuc(m.trim(), { khoi: true }));
    } else if (m.trim()) {
      const p = document.createElement('p');
      veDoan(p, dam(m.trim()));
      noi.append(p);
    }
  });
}

function veBangMd(dong) {
  const hang = dong
    .filter((d) => !laNganCach(d))
    .map((d) => d.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((o) => o.trim()));
  const soCot = hang.reduce((m, h) => Math.max(m, h.length), 0);

  const bang = document.createElement('table');
  bang.className = 'bang-so';
  hang.forEach((h, i) => {
    const tr = document.createElement('tr');
    for (let c = 0; c < soCot; c++) {
      const o = document.createElement(i === 0 ? 'th' : 'td');
      veDoan(o, dam(h[c] ?? ''));
      tr.append(o);
    }
    bang.append(tr);
  });

  // Cuộn ngang thay vì bóp: bảng mốc lịch sử bốn cột bóp vừa điện thoại thì
  // mỗi ô thành một cột chữ dựng đứng.
  const boc = document.createElement('div');
  boc.className = 'cuon-ngang';
  boc.append(bang);
  return boc;
}

function veDanhSach(dong) {
  const goc = document.createElement('ul');
  let con = null;
  for (const d of dong) {
    const thut = d.match(/^(\s*)/)[1].length;
    const li = document.createElement('li');
    veDoan(li, dam(d.replace(/^\s*- /, '')));
    if (thut >= 2 && goc.lastElementChild) {
      if (!con || con.parentElement !== goc.lastElementChild) {
        con = document.createElement('ul');
        goc.lastElementChild.append(con);
      }
      con.append(li);
    } else {
      goc.append(li);
      con = null;
    }
  }
  return goc;
}

/**
 * @param {string} md  văn bản theo on-tap/KHUON.md
 * @returns {HTMLElement}
 */
export function veVanBan(md) {
  const goc = document.createElement('div');
  goc.className = 'van-ban toan';

  const dong = String(md ?? '').replace(/\r/g, '').split('\n');
  let i = 0;
  while (i < dong.length) {
    const d = dong[i];

    if (!d.trim()) {
      i++;
      continue;
    }

    // $$ mở trên một dòng riêng thì gom tới dòng có $$ đóng.
    if (d.trim().startsWith('$$') && !/\$\$[\s\S]+\$\$/.test(d.trim())) {
      const gom = [d.trim().slice(2)];
      i++;
      while (i < dong.length && !dong[i].includes('$$')) gom.push(dong[i++]);
      if (i < dong.length) gom.push(dong[i++].replace(/\$\$.*$/, ''));
      goc.append(congThuc(gom.join('\n').trim(), { khoi: true }));
      continue;
    }

    if (laBang(d)) {
      const gom = [];
      while (i < dong.length && laBang(dong[i])) gom.push(dong[i++]);
      goc.append(veBangMd(gom));
      continue;
    }

    if (laGach(d)) {
      const gom = [];
      while (i < dong.length && (laGach(dong[i]) || (/^\s{2,}\S/.test(dong[i]) && gom.length))) {
        gom.push(dong[i++]);
      }
      goc.append(veDanhSach(gom));
      continue;
    }

    // Đoạn văn: gom các dòng liền nhau tới dòng trống, bảng, gạch đầu dòng.
    const gom = [];
    while (i < dong.length && dong[i].trim() && !laBang(dong[i]) && !laGach(dong[i])) gom.push(dong[i++]);
    veDong(goc, gom.join(' '));
  }

  return goc;
}

/** Một dòng ngắn (nhãn sơ đồ, tên dạng bài): chỉ chữ + công thức, không khối. */
export function veDongNgan(chu) {
  const s = document.createElement('span');
  veDoan(s, dam(chu ?? ''));
  return s;
}

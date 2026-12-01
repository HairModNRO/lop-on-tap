// Sơ đồ tư duy trên site: một cây gập/mở được, mỗi nhánh cấp một một màu.
//
// Không vẽ kiểu toả tròn như bản in. Sơ đồ toả tròn cần chỗ theo cả hai chiều,
// và trên màn hình điện thoại rộng 360 px thì hoặc chữ nhỏ tới mức không đọc
// được, hoặc phải kéo ngang dọc để tìm một nhánh. Cây thụt lề đọc từ trên xuống
// như một dàn ý, vẫn giữ được cái quan trọng của sơ đồ tư duy: thấy được nhánh
// nào thuộc nhánh nào. Bản PDF thì có giấy rộng, nên ở đó mới vẽ toả ra.
//
// Mỗi nhánh chính có ví dụ kèm lời giải (`viDu`, xem on-tap/KHUON.md). Ví dụ
// nằm ngay dưới các lá của nhánh đó — đọc xong ý nào thì thấy ngay nó được hỏi
// thế nào — và lời giải giấu sau một nút, cùng lý do với thẻ Bài tập.
//
// Mặc định mở hai tầng đầu: đủ để thấy khung, chưa đủ để ngợp.

import { veDongNgan, veVanBan } from './van-ban.js';

const MAU = 8; // số màu nhánh trong app.css (.nhanh-0 … .nhanh-7)

function veViDu(ds) {
  const khung = document.createElement('div');
  khung.className = 'vi-du-nhanh';
  ds.forEach((b, i) => {
    const o = document.createElement('div');
    o.className = 'vi-du';

    const nhan = document.createElement('div');
    nhan.className = 'vi-du-nhan';
    nhan.textContent = ds.length > 1 ? `Ví dụ ${i + 1}` : 'Ví dụ';
    o.append(nhan, veVanBan(b.deBai));

    if (Array.isArray(b.luaChon) && b.luaChon.length) {
      const ul = document.createElement('ul');
      ul.className = 'lua-chon';
      for (const x of b.luaChon) {
        const li = document.createElement('li');
        li.append(veDongNgan(x));
        ul.append(li);
      }
      o.append(ul);
    }

    const giai = document.createElement('div');
    giai.className = 'dap-an';
    giai.hidden = true;
    const kq = document.createElement('p');
    const dam = document.createElement('b');
    dam.textContent = 'Đáp án: ';
    kq.append(dam, veDongNgan(String(b.dapAn ?? '')));
    giai.append(kq);
    if (b.loiGiai) giai.append(veVanBan(b.loiGiai));
    const nguon = document.createElement('p');
    nguon.className = 'mo nho';
    nguon.textContent = (b.tuGiai ? 'Lời giải viết thêm — không có sẵn trong tài liệu. ' : '') + (b.nguon ? 'Nguồn: ' + b.nguon : '');
    giai.append(nguon);

    const nut = document.createElement('button');
    nut.className = 'vien nho';
    nut.textContent = 'Xem lời giải';
    nut.onclick = () => {
      giai.hidden = !giai.hidden;
      nut.textContent = giai.hidden ? 'Xem lời giải' : 'Ẩn lời giải';
    };
    o.append(nut, giai);
    khung.append(o);
  });
  return khung;
}

function nut(n, tang, mau) {
  const con = n.con ?? [];
  const viDu = Array.isArray(n.viDu) ? n.viDu : [];
  const nhan = document.createElement('span');
  nhan.className = 'so-do-nhan';
  nhan.append(veDongNgan(n.ten));

  // Nhánh không có lá nhưng có ví dụ vẫn phải mở được, không thì ví dụ mất chỗ.
  if (!con.length && !viDu.length) {
    const li = document.createElement('li');
    li.className = 'so-do-la';
    li.append(nhan);
    return li;
  }

  const d = document.createElement('details');
  if (tang < 2) d.open = true;
  const s = document.createElement('summary');
  s.append(nhan);
  if (viDu.length) {
    const huy = document.createElement('span');
    huy.className = 'so-do-huy';
    huy.textContent = viDu.length > 1 ? `${viDu.length} ví dụ` : 'ví dụ';
    s.append(huy);
  }
  d.append(s);

  if (con.length) {
    const ul = document.createElement('ul');
    con.forEach((c, i) => {
      // Màu theo nhánh cấp một, rồi con cháu thừa hưởng — mắt bám theo màu để
      // biết một ý nhỏ ở tầng ba thuộc nhánh lớn nào.
      const m = tang === 0 ? i % MAU : mau;
      const el = nut(c, tang + 1, m);
      el.classList?.add('nhanh-' + m);
      if (el.tagName === 'DETAILS') {
        const li = document.createElement('li');
        li.className = 'nhanh-' + m;
        li.append(el);
        ul.append(li);
      } else {
        ul.append(el);
      }
    });
    d.append(ul);
  }
  if (viDu.length) d.append(veViDu(viDu));
  return d;
}

/**
 * @param {{ten: string, con?: any[]}} goc
 * @returns {HTMLElement}
 */
export function veSoDo(goc) {
  const khung = document.createElement('div');
  khung.className = 'so-do';
  if (!goc?.ten) return khung;

  const thanh = document.createElement('div');
  thanh.className = 'so-do-thanh';
  const moHet = document.createElement('button');
  moHet.className = 'vien nho';
  moHet.textContent = 'Mở hết';
  const gapHet = document.createElement('button');
  gapHet.className = 'vien nho';
  gapHet.textContent = 'Gập lại';
  moHet.onclick = () => khung.querySelectorAll('details').forEach((d) => (d.open = true));
  gapHet.onclick = () => khung.querySelectorAll('details').forEach((d, i) => (d.open = i === 0));
  thanh.append(moHet, gapHet);

  const cay = document.createElement('div');
  cay.className = 'so-do-cay';
  cay.append(nut(goc, 0, 0));

  khung.append(thanh, cay);
  return khung;
}

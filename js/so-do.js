// Sơ đồ tư duy trên site: một cây gập/mở được, mỗi nhánh cấp một một màu.
//
// Không vẽ kiểu toả tròn như bản in. Sơ đồ toả tròn cần chỗ theo cả hai chiều,
// và trên màn hình điện thoại rộng 360 px thì hoặc chữ nhỏ tới mức không đọc
// được, hoặc phải kéo ngang dọc để tìm một nhánh. Cây thụt lề đọc từ trên xuống
// như một dàn ý, vẫn giữ được cái quan trọng của sơ đồ tư duy: thấy được nhánh
// nào thuộc nhánh nào. Bản PDF thì có giấy rộng, nên ở đó mới vẽ toả ra.
//
// Mặc định mở hai tầng đầu: đủ để thấy khung, chưa đủ để ngợp.

import { veDongNgan } from './van-ban.js';

const MAU = 8; // số màu nhánh trong app.css (.nhanh-0 … .nhanh-7)

function nut(n, tang, mau) {
  const con = n.con ?? [];
  const nhan = document.createElement('span');
  nhan.className = 'so-do-nhan';
  nhan.append(veDongNgan(n.ten));

  if (!con.length) {
    const li = document.createElement('li');
    li.className = 'so-do-la';
    li.append(nhan);
    return li;
  }

  const d = document.createElement('details');
  if (tang < 2) d.open = true;
  const s = document.createElement('summary');
  s.append(nhan);
  d.append(s);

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

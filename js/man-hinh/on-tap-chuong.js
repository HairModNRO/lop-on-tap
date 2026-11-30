// Một chương ôn tập, chia năm thẻ: Lý thuyết, Công thức, Dạng bài, Bài tập, Sơ đồ.
//
// Thẻ thay vì một trang cuộn dài: một chương Toán có thể dài hai chục màn hình,
// và học viên ôn thường muốn đúng một thứ — "công thức của chương này", "cho
// tôi làm vài bài" — chứ không đọc lại từ đầu. Thẻ nào rỗng thì không hiện.
//
// Đáp án giấu sau một nút: bài tập mà đáp án nằm ngay dưới đề thì không ai tự
// làm, và đó là mất nửa giá trị của phần bài tập.

import { h, bt } from '../ui.js';
import { trangNap } from '../trang.js';
import { layPhanOnTap } from '../nguon.js';
import { di } from '../router.js';
import { veSoDo } from '../so-do.js';
import { veVanBan, veDongNgan } from '../van-ban.js';

const THE = [
  { ma: 'ly-thuyet', ten: 'Lý thuyết', co: (c) => c.lyThuyet?.length || c.trongTam?.length },
  { ma: 'cong-thuc', ten: 'Công thức', co: (c) => c.congThuc?.length },
  { ma: 'dang-bai', ten: 'Dạng bài', co: (c) => c.dangBai?.length },
  { ma: 'bai-tap', ten: 'Bài tập', co: (c) => c.baiTap?.length },
  { ma: 'so-do', ten: 'Sơ đồ', co: (c) => c.soDo?.ten },
];

// Thẻ đang mở được nhớ trong phiên: ôn từ chương này sang chương kia thường
// là xem cùng một thứ — đọc hết công thức của cả phần, chẳng hạn.
const KHOA_THE = 'hsa.on-tap.the';
const docThe = () => {
  try {
    return sessionStorage.getItem(KHOA_THE);
  } catch {
    return null;
  }
};
const ghiThe = (m) => {
  try {
    sessionStorage.setItem(KHOA_THE, m);
  } catch {
    /* tab riêng tư: không nhớ cũng được */
  }
};

export default function manHinhOnTapChuong({ id, c }) {
  const so = Number(c);

  return trangNap({ tieuDe: 'Ôn tập', quayVe: '/on-tap/' + id, dai: true }, () => layPhanOnTap(id), (p, el) => {
    const ch = p.chuong[so];
    if (!ch) return h('p', { class: 'mo' }, 'Không có chương này.');
    el.querySelector('h1').textContent = `${so + 1}. ${ch.ten}`;

    const coThe = THE.filter((t) => t.co(ch));
    let dang = coThe.find((t) => t.ma === docThe()) ?? coThe[0];

    const than = h('div', { class: 'on-tap-than' });
    const thanh = h(
      'div',
      { class: 'the-tab', role: 'tablist' },
      ...coThe.map((t) =>
        h(
          'button',
          {
            role: 'tab',
            'data-ma': t.ma,
            onclick: () => {
              dang = t;
              ghiThe(t.ma);
              ve();
            },
          },
          t.ten,
        ),
      ),
    );

    const ve = () => {
      thanh.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.ma === dang?.ma)));
      than.replaceChildren(veThe(dang?.ma, ch));
      than.scrollIntoView?.({ block: 'nearest' });
    };
    ve();

    return h(
      'div',
      null,
      ch.gioiThieu ? h('div', { class: 'mo gioi-thieu' }, veVanBan(ch.gioiThieu)) : null,
      thanh,
      than,
      h(
        'div',
        { class: 'cuoc deu tren' },
        so > 0
          ? h('button', { class: 'vien', onclick: () => di(`/on-tap/${id}/${so - 1}`) }, bt('arrow_back', 'vua'), 'Chương trước')
          : null,
        so < p.chuong.length - 1
          ? h('button', { class: 'chinh', onclick: () => di(`/on-tap/${id}/${so + 1}`) }, 'Chương sau', bt('chevron_right', 'vua'))
          : null,
      ),
    );
  });
}

function veThe(ma, ch) {
  switch (ma) {
    case 'ly-thuyet':
      return h(
        'div',
        null,
        ch.trongTam?.length
          ? h(
              'div',
              { class: 'trong-tam' },
              h('h3', null, 'Trọng tâm'),
              h('ul', null, ...ch.trongTam.map((t) => h('li', null, veDongNgan(t)))),
            )
          : null,
        ...(ch.lyThuyet ?? []).map((l) => h('section', { class: 'muc-on' }, h('h3', null, veDongNgan(l.tieuDe)), veVanBan(l.noiDung))),
      );

    case 'cong-thuc':
      return h(
        'div',
        { class: 'ds-cong-thuc' },
        ...(ch.congThuc ?? []).map((f) =>
          h(
            'div',
            { class: 'the cong-thuc' },
            h('h3', null, veDongNgan(f.ten)),
            veVanBan(f.bieuThuc),
            f.ghiChu ? h('div', { class: 'mo nho' }, veVanBan(f.ghiChu)) : null,
          ),
        ),
      );

    case 'dang-bai':
      return h(
        'div',
        null,
        ...(ch.dangBai ?? []).map((d, i) =>
          h(
            'section',
            { class: 'the dang-bai' },
            h('h3', null, `Dạng ${i + 1}. `, veDongNgan(d.ten)),
            d.cachLam ? [h('h4', null, 'Cách làm'), veVanBan(d.cachLam)] : null,
            d.meo ? [h('h4', null, 'Mẹo'), veVanBan(d.meo)] : null,
            d.loiThuong ? [h('h4', { class: 'canh-bao' }, 'Lỗi hay gặp'), veVanBan(d.loiThuong)] : null,
          ),
        ),
      );

    case 'bai-tap':
      return h('ol', { class: 'ds-bai-tap' }, ...(ch.baiTap ?? []).map(veBai));

    case 'so-do':
      return veSoDo(ch.soDo);

    default:
      return h('p', { class: 'mo' }, 'Chương này chưa có nội dung.');
  }
}

function veBai(b) {
  const dapAn = h(
    'div',
    { class: 'dap-an', hidden: true },
    h('p', null, h('b', null, 'Đáp án: '), veDongNgan(String(b.dapAn ?? ''))),
    b.loiGiai ? veVanBan(b.loiGiai) : null,
    h(
      'p',
      { class: 'mo nho' },
      b.tuGiai ? 'Lời giải viết thêm — không có sẵn trong tài liệu. ' : '',
      b.nguon ? 'Nguồn: ' + b.nguon : '',
    ),
  );
  const nut = h(
    'button',
    {
      class: 'vien nho',
      onclick: () => {
        dapAn.hidden = !dapAn.hidden;
        nut.textContent = dapAn.hidden ? 'Xem đáp án' : 'Ẩn đáp án';
      },
    },
    'Xem đáp án',
  );

  return h(
    'li',
    { class: 'the bai-tap' },
    veVanBan(b.deBai),
    Array.isArray(b.luaChon) && b.luaChon.length
      ? h('ul', { class: 'lua-chon' }, ...b.luaChon.map((x) => h('li', null, veDongNgan(x))))
      : null,
    h('div', { class: 'cuoc' }, nut),
    dapAn,
  );
}

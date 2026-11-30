// Một phần ôn tập: các chương theo thứ tự học, và sơ đồ của cả phần.

import { h, bt } from '../ui.js';
import { trangNap } from '../trang.js';
import { layPhanOnTap } from '../nguon.js';
import { di } from '../router.js';
import { veSoDo } from '../so-do.js';
import { veDongNgan } from '../van-ban.js';

export default function manHinhOnTapPhan({ id }) {
  return trangNap({ tieuDe: 'Ôn tập', quayVe: '/on-tap', tran: true, dai: true }, () => layPhanOnTap(id), (p, el) => {
    el.querySelector('h1').textContent = p.ten;

    return h(
      'div',
      null,
      // Sơ đồ cả phần đứng TRƯỚC danh sách chương: nó là bản đồ, và người ta
      // nhìn bản đồ trước khi chọn đường. Gập sẵn để danh sách vẫn ở trong tầm
      // mắt ngay khi mở màn hình.
      p.soDoPhan?.ten
        ? h(
            'details',
            { class: 'nhom' },
            h(
              'summary',
              null,
              h(
                'span',
                { class: 'noi' },
                h('span', { class: 'ten' }, 'Sơ đồ tư duy cả phần'),
                h('span', { class: 'phu' }, `${p.chuong.length} nhánh lớn`),
              ),
              bt('chevron_right', 'mui'),
            ),
            h('div', { class: 'le' }, veSoDo(p.soDoPhan)),
          )
        : null,
      h(
        'ul',
        { class: 'ds' },
        ...p.chuong.map((c, i) =>
          h(
            'li',
            null,
            h(
              'button',
              { class: 'muc', onclick: () => di(`/on-tap/${id}/${i}`) },
              h('span', { class: 'so-thu-tu' }, String(i + 1)),
              h(
                'span',
                { class: 'noi' },
                h('span', { class: 'ten' }, veDongNgan(c.ten)),
                h(
                  'span',
                  { class: 'phu' },
                  [
                    c.lyThuyet?.length ? `${c.lyThuyet.length} mục lý thuyết` : null,
                    c.dangBai?.length ? `${c.dangBai.length} dạng` : null,
                    c.baiTap?.length ? `${c.baiTap.length} bài tập` : null,
                  ]
                    .filter(Boolean)
                    .join(' · '),
                ),
              ),
              bt('chevron_right', 'mui'),
            ),
          ),
        ),
      ),
    );
  });
}

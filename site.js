'use strict';
// The published example data is immutable. Only the view and review change.
const $ = (id) => document.getElementById(id);
const all = (sel) => [...document.querySelectorAll(sel)];
const rank = candidates.map((_, i) => i).sort((a, b) => candidates[b].score - candidates[a].score);
const high = Math.max(...candidates.flatMap((c) => c.risk.flat()));
const letter = (i) => String.fromCharCode(65 + i);
const label = (i) => '候选 ' + letter(i);
const score = (i) => (candidates[i].score * 100).toFixed(2);
const gap = (i, j) => (Math.abs(candidates[i].score - candidates[j].score) * 100).toFixed(2);
const shown = () => rank.filter((i) => $('pair').value === 'all' || $('pair').value.includes(i));
const palette = [
  [26, 45, 120],
  [21, 178, 216],
  [94, 232, 170],
  [255, 223, 64],
  [255, 50, 15],
];
let view = 'original',
  side = 'left',
  picked = null;
function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}
function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg'),
    use = document.createElementNS(ns, 'use');
  use.setAttribute('href', '#i-' + name);
  svg.append(use);
  svg.setAttribute('aria-hidden', 'true');
  return svg;
}
function image(i) {
  const pic = new Image();
  pic.src = candidates[i].image;
  pic.alt = label(i) + '，AI 生成的精华液商品图';
  pic.draggable = false;
  return pic;
}
function heatmap(i) {
  const cv = el('canvas');
  cv.width = cv.height = 7;
  cv.setAttribute('aria-label', '局部风险响应');
  const ctx = cv.getContext('2d'),
    pixels = ctx.createImageData(7, 7);
  candidates[i].risk.flat().forEach((v, n) => {
    const x = (v / high) * 4,
      j = Math.min(3, Math.floor(x)),
      t = x - j;
    const rgb = palette[j].map((a, k) => a * (1 - t) + palette[j + 1][k] * t);
    pixels.data.set([...rgb, 255], n * 4);
  });
  ctx.putImageData(pixels, 0, 0);
  return cv;
}
function frame(i, mode) {
  const box = el('span', 'frame');
  box.append(image(i));
  if (mode === 'heat') box.append(heatmap(i));
  if (mode === 'layout') {
    const overlay = el('span', 'typeset ' + side, '高山植萃');
    overlay.append(el('small', '', '精华液系列'));
    box.append(overlay);
  }
  return box;
}
const notes = new Map();
function choose(i) {
  notes.set(picked, $('reason').value);
  picked = picked === i ? null : i;
  $('reason').value = notes.get(picked) || '';
  update();
}
function update() {
  all('[data-pick]').forEach((b) => {
    const selected = +b.dataset.pick === picked;
    b.setAttribute('aria-pressed', selected);
    if (b.classList.contains('pick')) {
      b.replaceChildren(icon('tick'), selected ? '已选主图' : '选作主图');
      b.closest('article').classList.toggle('chosen', selected);
    }
  });
  $('status').textContent =
    picked === null
      ? ''
      : '已选 ' +
        label(picked) +
        ' 为主图。' +
        (picked === rank[0] ? '与模型首选一致。' : '比模型首选低 ' + gap(rank[0], picked) + ' 分。');
  $('handoff').hidden = picked === null;
  $('record').classList.toggle('hasPick', picked !== null);
  $('recommend').textContent =
    picked === null ? '请选择一张主图，或填写整组退回的理由。' : $('status').textContent;
  $('print').disabled = picked === null && !$('reason').value.trim();
  $('print').textContent =
    picked === null && $('reason').value.trim() ? '保存退回记录' : '打印 / 保存 PDF';
}
// Mobile visitors can swipe or jump to a photo without changing their decision.
const mobile = matchMedia('(max-width:680px)');
const grid = $('grid');
const thumbs = rank.map((i, n) => {
  const thumb = el('button', '', letter(i));
  thumb.prepend(image(i));
  thumb.setAttribute('aria-label', '查看' + label(i));
  thumb.onclick = () =>
    grid.scrollTo({
      left: grid.children[n].offsetLeft - grid.firstChild.offsetLeft,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  return thumb;
});
$('thumbs').replaceChildren(...thumbs);
function activeIndex() {
  const step = grid.children[1].offsetLeft - grid.firstChild.offsetLeft;
  return step ? Math.max(0, Math.min(rank.length - 1, Math.round(grid.scrollLeft / step))) : 0;
}
function markThumb() {
  const index = activeIndex();
  thumbs.forEach((t, n) => t.setAttribute('aria-pressed', n === index));
}
grid.addEventListener('scroll', markThumb, { passive: true });
function display() {
  const index =
    grid.childElementCount === 3 && mobile.matches ? activeIndex() : Math.max(0, rank.indexOf(picked));
  const scope = shown(),
    two = scope.length === 2;
  all('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
  all('[data-side]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.side === side));
  $('heatTools').hidden = view !== 'heat';
  $('layoutTools').hidden = view !== 'layout';
  $('grid').classList.toggle('two', two);
  $('reset').hidden = !two;
  $('grid').replaceChildren(
    ...scope.map((i) => {
      const card = el('article'),
        photo = el('button', 'photo'),
        row = el('div', 'caption');
      photo.setAttribute('aria-label', '放大' + label(i));
      photo.append(frame(i, view), el('span', 'id', letter(i)), icon('glass'));
      photo.onclick = () => enlarge([i]);
      const num = el('div', 'score', score(i));
      num.append(el('span', i === rank[0] ? 'first' : '', i === rank[0] ? '模型首选' : '美学分'));
      const pick = el('button', 'pick');
      pick.dataset.pick = i;
      pick.setAttribute('aria-label', label(i) + '选作主图');
      pick.onclick = () => choose(i);
      row.append(num, pick);
      card.append(photo, row);
      return card;
    }),
  );
  if (mobile.matches && !two)
    grid.scrollLeft = grid.children[index].offsetLeft - grid.firstChild.offsetLeft;
  markThumb();
  const [a, b] = scope;
  $('gap').textContent =
    letter(a) +
    ' 与 ' +
    letter(b) +
    ' 相差 ' +
    gap(a, b) +
    ' 分。' +
    (view === 'layout'
      ? '当前为' + (side === 'left' ? '左' : '右') + '侧标题示意。'
      : view === 'heat'
        ? '响应强度不代表缺陷概率。'
        : '美学分为原始分数 × 100。');
  update();
}
all('[data-view]').forEach(
  (b) =>
    (b.onclick = () => {
      view = b.dataset.view;
      display();
    }),
);
all('[data-side]').forEach(
  (b) =>
    (b.onclick = () => {
      side = b.dataset.side;
      display();
    }),
);
$('pair').onchange = display;
$('reset').onclick = () => {
  $('pair').value = 'all';
  display();
  $('pair').focus();
};
$('alpha').oninput = () => {
  document.documentElement.style.setProperty('--strength', $('alpha').value / 100);
  $('percent').value = $('alpha').value + '%';
};

// Use one normalized crop for all panels, including touch and keyboard input.
let region,
  detailMode,
  x = 0.5,
  y = 0.5;
function position() {
  const z = +$('magnify').value;
  $('times').value = z + '×';
  x = Math.min(1, Math.max(0, x));
  y = Math.min(1, Math.max(0, y));
  all('#enlarged .frame').forEach(
    (f) =>
      (f.style.transform =
        'translate(' + -x * (z - 1) * 100 + '%,' + -y * (z - 1) * 100 + '%) scale(' + z + ')'),
  );
}
function zoomOpacity() {
  $('enlarged').style.setProperty('--zoom-strength', $('zoomAlpha').value / 100);
  $('zoomPercent').value = $('zoomAlpha').value + '%';
}
$('zoomAlpha').oninput = zoomOpacity;
function detailImages() {
  $('zoomStrength').hidden = detailMode !== 'heat';
  if (detailMode === 'heat' && $('zoomAlpha').value === '0') $('zoomAlpha').value = 62;
  zoomOpacity();
  $('zoomHeat').setAttribute('aria-pressed', detailMode === 'heat');
  $('zoomHeat').textContent = detailMode === 'heat' ? '查看原图' : '风险热图';
  $('enlarged').replaceChildren(
    ...region.map((i) => {
      const pan = el('div', 'pan');
      pan.tabIndex = 0;
      pan.setAttribute('aria-label', label(i) + '，使用方向键移动');
      pan.append(frame(i, detailMode), el('span', 'id', letter(i)));
      let drag;
      pan.onpointerdown = (e) => {
        pan.setPointerCapture(e.pointerId);
        drag = { x, y, left: e.clientX, top: e.clientY };
      };
      pan.onpointermove = (e) => {
        if (!drag || !pan.hasPointerCapture(e.pointerId)) return;
        const span = pan.clientWidth * Math.max(+$('magnify').value - 1, 0.1);
        x = drag.x - (e.clientX - drag.left) / span;
        y = drag.y - (e.clientY - drag.top) / span;
        position();
      };
      pan.onlostpointercapture = () => {
        drag = null;
      };
      pan.onkeydown = (e) => {
        const delta = {
          ArrowLeft: [-0.07, 0],
          ArrowUp: [0, -0.07],
          ArrowRight: [0.07, 0],
          ArrowDown: [0, 0.07],
        }[e.key];
        if (delta) {
          e.preventDefault();
          x += delta[0];
          y += delta[1];
          position();
        }
      };
      return pan;
    }),
  );
  position();
}
function enlarge(indices) {
  region = indices;
  detailMode = view;
  $('zoomAlpha').value = $('alpha').value;
  x = y = 0.5;
  $('magnify').value = 2;
  $('detailTitle').textContent =
    indices.length === 1 ? label(indices[0]) + '  /  ' + score(indices[0]) : '同步放大';
  $('detail').dataset.size = indices.length;
  detailImages();
  $('detail').showModal();
}
$('magnify').oninput = position;
$('recenter').onclick = () => {
  x = y = 0.5;
  position();
};
$('inspect').onclick = () => enlarge(shown());
$('zoomHeat').onclick = () => {
  detailMode = detailMode === 'heat' ? 'original' : 'heat';
  detailImages();
};
all('[data-close]').forEach((b) => (b.onclick = () => b.closest('dialog').close()));
all('dialog').forEach(
  (d) =>
    (d.onclick = (e) => {
      if (e.target === d) {
        const rect = d.getBoundingClientRect();
        if (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        )
          d.close();
      }
    }),
);

function receiptImages(interactive) {
  return rank.map((i) => {
    const t = el(interactive ? 'button' : 'figure');
    if (interactive) {
      t.dataset.pick = i;
      t.onclick = () => choose(i);
    }
    t.append(image(i), el('span', '', letter(i) + '　' + score(i)));
    return t;
  });
}
$('proof').replaceChildren(...receiptImages(true));
$('record').onclick = $('review').onclick = () => {
  $('report').showModal();
};
$('reason').oninput = update;
function preparePaper() {
  if (!$('studio').hidden) return renderProposal($('paper'));
  const strip = el('div', 'strip');
  strip.append(...receiptImages(false));
  const decision =
    picked === null ? ($('reason').value.trim() ? '整组退回' : '待复核') : $('status').textContent;
  $('paper').replaceChildren(
    el('h2', '', 'AesthetIQ　电商主图复核单'),
    el('p', '', '高山植萃系列　/　' + new Date().toLocaleDateString('zh-CN')),
    strip,
    el('h3', '', '模型首选 ' + letter(rank[0]) + '　　前两名相差 ' + gap(rank[0], rank[1]) + ' 分'),
    el('p', '', decision),
    el('h3', '', '人工复核意见'),
    el('p', 'memo', $('reason').value.trim() || '未填写'),
    el('p', 'note', 'AesthetIQ 原创 AI 生成案例，评分为预计算结果乘以 100。仅作选图演示。'),
  );
}
$('print').onclick = () => {
  $('report').close();
  preparePaper();
  window.print();
};
window.onbeforeprint = preparePaper;
function diagram(name) {
  all('[data-diagram]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.diagram === name));
  const a = document.querySelector('.drawing');
  a.href = a.firstChild.src = 'assets/architecture/' + name + '.svg';
  a.firstChild.alt = (name === 'workflow' ? '业务流程' : '系统架构') + '图，点击查看完整矢量图';
  $('business').hidden = name !== 'workflow';
  $('technical').hidden = name === 'workflow';
}
all('[data-diagram]').forEach((b) => (b.onclick = () => diagram(b.dataset.diagram)));
$('legendPhotos').replaceChildren(
  ...rank.map((i) => {
    const f = el('figure');
    f.append(frame(i, 'heat'), el('figcaption', '', label(i) + '　' + score(i)));
    return f;
  }),
);
function navigate() {
  const tab = ['#architecture', '#guide', '#compare'].includes(location.hash) ? location.hash : '#studio';
  $('summaryList').hidden = tab !== '#studio';
  $('record').hidden = tab === '#studio';
  all('main>section').forEach((s) => (s.hidden = '#' + s.id !== tab));
  all('nav a').forEach((a) =>
    a.hash === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'),
  );
  document.title =
    'AesthetIQ — ' +
    {
      '#studio': '电商素材提案',
      '#architecture': '电商营销素材质检与优选',
      '#guide': '评估说明',
      '#compare': '电商主图优选',
    }[tab];
  window.scrollTo(0, 0);
}
window.onhashchange = navigate;
window.addEventListener('load', () => {
  if (location.hash) window.scrollTo(0, 0);
});
const renderProposal = setupStudio();
display();
navigate();

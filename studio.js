'use strict';

// Each placement owns its draft. Scores and heatmaps always refer to the untouched original.
function setupStudio() {
  const formats = [
    { name: '活动横幅', ratio: '16:9', crop: '上下', start: 18 },
    { name: '商品主图', ratio: '1:1', crop: '', start: 50 },
    { name: '社媒海报', ratio: '4:5', crop: '左右', start: 68 },
  ];
  const layout = (n) => ({
    title: '高山植萃',
    subtitle: '山野之间，水光入瓶',
    align: 'left',
    tone: 'white',
    position: formats[n].start,
  });
  const plans = formats.map((_, n) => ({
    ...layout(n),
    source: rank[0],
    notes: ['', '', ''],
    confirmed: false,
  }));
  let current = 0;
  const plan = () => plans[current];
  const count = () => plans.filter((d) => d.confirmed).length;
  const reason = (d) => d.notes[d.source].trim();
  const state = (d) => (d.confirmed ? '已确认' : '待确认');
  const desc = (d, n) => formats[n].name + ' · ' + formats[n].ratio + ' · ' + label(d.source);
  function paint(box, d, n) {
    box.className = 'artwork ' + d.align + ' ' + d.tone;
    box.dataset.format = n;
    box.style.setProperty('--focus', d.position + '%');
    const pic = box.querySelector('img');
    if (!pic || pic.dataset.index !== String(d.source)) {
      const photo = image(d.source);
      photo.dataset.index = d.source;
      box.replaceChildren(photo, el('span', 'ad-copy'));
    }
    const print = box.querySelector('.ad-copy');
    const title = d.title.trim(),
      sub = d.subtitle.trim();
    print.replaceChildren();
    if (title) {
      const head = el('strong', '', title);
      const length = Array.from(title).length;
      head.style.fontSize =
        Math.min(n === 0 ? 7.65 : 10.1, (n === 0 ? 40 : 52) / Math.max(1, length * 1.08)) + 'cqw';
      print.append(head);
    }
    if (sub) {
      const line = el('span', '', sub);
      line.style.fontSize =
        Math.min(n === 0 ? 2 : 3, (n === 0 ? 38 : 51) / (Array.from(sub).length * 1.25)) + 'cqw';
      print.append(line);
    }
  }
  const art = el('div');
  $('mockup').append(art);
  const buttons = rank.map((i) => {
    const b = el('button', 'sample');
    b.setAttribute('aria-label', '使用' + label(i) + '，美学分 ' + score(i));
    const id = el('span', 'sample-text'),
      name = el('strong', '', label(i));
    name.append(icon('tick'));
    id.append(name, el('span', '', score(i) + ' 分'));
    b.append(image(i), id);
    b.onclick = () => use(i);
    return b;
  });
  $('contact').append(...buttons);
  let inspecting = false;
  function responseLayer(box) {
    box.querySelector('canvas')?.remove();
    if (inspecting) {
      const map = heatmap(plan().source);
      map.className = 'response';
      box.append(map);
    }
  }
  $('mapLayer').onclick = () => {
    inspecting = !inspecting;
    $('mapLayer').setAttribute('aria-pressed', inspecting);
    draw();
  };
  // The crop and the original response use the same CSS object-position.
  let drag = null;
  art.onpointerdown = (e) => {
    if (current === 1 || e.button !== 0) return;
    art.setPointerCapture(e.pointerId);
    drag = { index: current, initial: plan().position, x: e.clientX, y: e.clientY };
  };
  art.onpointermove = (e) => {
    if (!drag || drag.index !== current || !art.hasPointerCapture(e.pointerId)) return;
    const length = Math.abs(art.clientWidth - art.clientHeight);
    if (!length) return;
    const diff = current === 0 ? e.clientY - drag.y : e.clientX - drag.x;
    const position = Math.max(0, Math.min(100, Math.round(drag.initial - (100 * diff) / length)));
    if (plan().position !== position) {
      plan().position = position;
      $('anchor').value = position;
      revise();
    }
  };
  art.onlostpointercapture = () => {
    drag = null;
  };
  $('inspectSource').onclick = () => {
    view = 'heat';
    $('pair').value = 'all';
    if ($('alpha').value === '0') {
      $('alpha').value = 62;
      $('alpha').oninput();
    }
    setTimeout(() => {
      display();
      if (mobile.matches)
        grid.scrollLeft =
          grid.children[rank.indexOf(plan().source)].offsetLeft - grid.firstChild.offsetLeft;
    }, 0);
  };
  function use(i) {
    if (plan().source !== i) {
      plan().source = i;
      plan().confirmed = false;
    }
    displayStudio();
  }
  function displayStudio() {
    const d = plan(),
      f = formats[current];
    for (const [id, key] of [
      ['copyTitle', 'title'],
      ['copySub', 'subtitle'],
      ['anchor', 'position'],
    ])
      $(id).value = d[key];
    $('why').value = d.notes[d.source];
    $('cropArea').hidden = !f.crop;
    $('anchorLabel').textContent = f.crop + '取景';
    $('mockup').dataset.format = current;
    $('notice').textContent = '';
    $('notice').hidden = true;
    draw();
  }
  function draw() {
    const d = plan(),
      i = d.source;
    paint(art, d, current);
    responseLayer(art);
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', rank[j] === i));
    all('[data-align]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.align === d.align));
    all('[data-tone]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tone === d.tone));
    all('button[data-format]').forEach((b, j) => {
      b.setAttribute('aria-pressed', current === j);
      b.classList.toggle('signed', plans[j].confirmed);
      b.setAttribute('aria-label', formats[j].name + '，' + state(plans[j]));
    });
    $('approvedCount').textContent = count() + '/3';
    $('titleN').textContent = d.title.length + '/10';
    $('subN').textContent = d.subtitle.length + '/16';
    $('anchorVal').value = d.position + '%';
    $('feedback').textContent =
      i === rank[0]
        ? '模型首选 ' + letter(i) + '，与第二名相差 ' + gap(i, rank[1]) + ' 分。'
        : '候选 ' + letter(i) + ' 比模型首选 ' + letter(rank[0]) + ' 低 ' + gap(i, rank[0]) + ' 分。';
    if (inspecting) $('feedback').textContent = '原图响应随取景裁切，暖色不等于缺陷。';
    $('whyHelp').textContent = i === rank[0] ? '选填' : '改选必填';
    $('why').required = i !== rank[0];
    $('approve').textContent = d.confirmed
      ? '已确认 · ' + formats[current].name
      : '确认' + formats[current].name;
    $('approve').disabled = d.confirmed;
    const next = plans.findIndex((p) => !p.confirmed);
    $('advance').hidden = !d.confirmed;
    $('advance').textContent = next === -1 ? '查看完整提案 →' : '继续制作' + formats[next].name + ' →';
  }
  function revise() {
    plan().confirmed = false;
    $('notice').hidden = true;
    draw();
  }
  for (const [id, key] of [
    ['copyTitle', 'title'],
    ['copySub', 'subtitle'],
    ['anchor', 'position'],
    ['why', 'notes'],
  ]) {
    $(id).oninput = (e) => {
      const d = plan();
      if (key === 'notes') d.notes[d.source] = e.target.value;
      else d[key] = key === 'position' ? Number(e.target.value) : e.target.value;
      revise();
    };
  }
  for (const key of ['tone', 'align'])
    all('[data-' + key + ']').forEach(
      (b) =>
        (b.onclick = () => {
          const value = b.dataset[key];
          if (plan()[key] !== value) {
            plan()[key] = value;
            revise();
          }
        }),
    );
  function openSlot(n) {
    current = n;
    displayStudio();
  }
  all('button[data-format]').forEach((b, n) => (b.onclick = () => openSlot(n)));
  $('resetStyle').onclick = () => {
    const original = layout(current);
    if (Object.keys(original).some((k) => plan()[k] !== original[k])) {
      Object.assign(plan(), original, { confirmed: false });
      displayStudio();
    }
  };
  $('sendToStudio').onclick = () => {
    if (picked === null) return;
    use(picked);
    location.hash = 'studio';
  };
  $('expandArt').onclick = () => {
    $('artCaption').textContent = desc(plan(), current);
    const preview = el('div');
    paint(preview, plan(), current);
    responseLayer(preview);
    $('bigArt').replaceChildren(preview);
    $('artModal').showModal();
  };
  function problem(message) {
    $('notice').textContent = message;
    $('notice').hidden = false;
  }
  $('approve').onclick = () => {
    const d = plan();
    if (d.source !== rank[0] && !reason(d)) {
      problem('请写下改选原因，便于审核人核对。');
      $('why').focus();
      return;
    }
    const pic = art.querySelector('img');
    if (!pic.complete || !pic.naturalWidth) {
      problem('图片还未完整载入，请检查网络后重试。');
      return;
    }
    d.confirmed = true;
    $('notice').hidden = true;
    draw();
    $('advance').focus({ preventScroll: true });
    $('advance').scrollIntoView({ block: 'nearest' });
  };
  $('advance').onclick = () => {
    const next = plans.findIndex((p) => !p.confirmed);
    if (next === -1) return $('summaryList').click();
    openSlot(next);
    all('button[data-format]')[current].focus({ preventScroll: true });
    $('studio').scrollIntoView({ block: 'start' });
  };
  function item(d, n, print) {
    const row = el('div', 'proposal-item'),
      preview = el('div'),
      info = el('div', 'prop-info');
    paint(preview, d, n);
    const status = el('strong', d.confirmed ? 'ok' : '', state(d));
    const title = el('h3', '', desc(d, n));
    title.append(status);
    const id = d.source;
    info.append(
      title,
      el(
        'p',
        '',
        candidates[id].image.split('/').pop() +
          '　' +
          score(id) +
          ' 分 · ' +
          (id === rank[0] ? '模型首选' : '人工改选'),
      ),
      el('p', '', reason(d) || '未填写理由'),
    );
    row.append(preview, info);
    if (!print) {
      const reviseButton = el('button', '', d.confirmed ? '调整' : '去确认');
      reviseButton.setAttribute('aria-label', formats[n].name + reviseButton.textContent);
      reviseButton.onclick = () => {
        $('proposal').close();
        openSlot(n);
        $('studio').scrollIntoView({ block: 'start' });
      };
      row.append(reviseButton);
    }
    return row;
  }
  const summary = () => (count() === 3 ? '三个版位均已确认' : '草稿 · 已确认 ' + count() + ' / 3 个版位');
  $('summaryList').onclick = () => {
    $('propState').textContent = summary() + '。修改后须重新确认。';
    $('propItems').replaceChildren(...plans.map((d, n) => item(d, n, false)));
    $('saveJSON').disabled = count() !== 3;
    $('saveJSON').title = count() === 3 ? '导出三个版位' : '确认所有版位后可导出';
    $('proposalPDF').textContent = count() === 3 ? '打印 / 保存 PDF' : '打印草稿';
    if (count() !== 3) $('propState').textContent += ' 确认全部版位后可导出 JSON。';
    $('proposal').showModal();
  };
  $('saveJSON').onclick = () => {
    if (count() !== 3) return;
    const data = {
      project: 'AesthetIQ',
      series: '高山植萃系列',
      scoreSource: 'precomputed original · ×100',
      generatedAt: new Date().toISOString(),
      placements: plans.map((d, n) => ({
        placement: formats[n].name,
        aspect: formats[n].ratio,
        source: candidates[d.source].image.split('/').pop(),
        originalScore: Number(score(d.source)),
        modelFirst: candidates[rank[0]].image.split('/').pop(),
        override: d.source !== rank[0],
        headline: d.title.trim(),
        subtitle: d.subtitle.trim(),
        align: d.align,
        tone: d.tone,
        objectPosition: formats[n].crop ? d.position + '% ' + d.position + '%' : '50% 50%',
        note: reason(d),
        confirmed: d.confirmed,
      })),
    };
    const link = el('a');
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    );
    link.download = 'AesthetIQ-proposal.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  };
  $('proposalPDF').onclick = () => {
    $('proposal').close();
    window.print();
  };
  displayStudio();
  return (paper) => {
    paper.replaceChildren(
      el('h2', '', 'AesthetIQ　高山植萃系列 / 素材提案'),
      el('p', '', summary() + '　' + new Date().toLocaleDateString('zh-CN')),
      ...plans.map((d, n) => item(d, n, true)),
      el(
        'p',
        'note',
        '虚构商品展示 · 分数为原图预计算值 × 100。裁切和文案未重新评分。版位决定来自本次人工操作。',
      ),
    );
  };
}

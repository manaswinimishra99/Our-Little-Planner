export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v; // trusted SVG only
    else if (k === 'style') el.style.cssText = v;
    else if (k in el && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(Infinity).filter(c => c != null && c !== false && c !== ''));
  return el;
}

export function toast(msg) {
  document.querySelector('.toast')?.remove();
  const t = h('div', { class: 'toast', role: 'status' }, msg);
  document.body.append(t);
  setTimeout(() => t.remove(), 2600);
}

export function sheet(title, build) {
  let open = true;
  const close = () => {
    if (!open) return;
    open = false;
    removeEventListener('keydown', onKey);
    wrap.classList.add('out');
    setTimeout(() => wrap.remove(), 220);
  };
  const onKey = e => e.key === 'Escape' && close();
  const wrap = h('div', { class: 'backdrop', onClick: e => e.target === wrap && close() },
    h('section', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('header', {}, h('h2', {}, title), h('button', { class: 'x', 'aria-label': 'Close', onClick: close }, '✕')),
      build(close)));
  addEventListener('keydown', onKey);
  document.body.append(wrap);
  return close;
}

export function confirmSheet(title, text, yes = 'Yes') {
  return new Promise(resolve => {
    let answer = false;
    const done = sheet(title, close => [
      h('p', {}, text),
      h('div', { class: 'row' },
        h('button', { class: 'btn ghost', onClick: close }, 'Cancel'),
        h('button', { class: 'btn primary', onClick: () => { answer = true; close(); } }, yes))
    ]);
    // resolve however the sheet closes
    const el = document.body.lastElementChild;
    new MutationObserver((_, o) => { if (!el.isConnected) { o.disconnect(); resolve(answer); } })
      .observe(document.body, { childList: true });
    void done;
  });
}

export function canon(v) {
  if (Array.isArray(v)) return `[${v.map(canon).join(',')}]`;
  if (v && typeof v === 'object')
    return `{${Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',')}}`;
  return JSON.stringify(v) ?? 'null';
}

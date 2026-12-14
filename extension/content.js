(() => {
  if (globalThis.krStyleActive) return;
  globalThis.krStyleActive = true;
  const kit = globalThis.KrStyle;
  const dialogSelector = 'mat-dialog-container, [role="dialog"]';
  const controls = new WeakMap();
  const edits = new WeakMap();
  const patterns = {
    slides: /슬라이드|slide deck|presentation/i,
    infographic: /인포그래픽|infographic/i,
    comic: /만화|코믹스?|\bcomics?\b/i,
    video: /동영상|비디오|video overview/i,
    report: /보고서|report/i,
    quiz: /퀴즈|\bquiz(?:zes)?\b/i,
    cards: /플래시\s*카드|flash\s*cards?/i
  };

  function detect(text) {
    return Object.keys(patterns).find(key => patterns[key].test(text));
  }

  function visible(el) {
    return el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'
      && !el.closest('[inert], [aria-hidden="true"]');
  }

  function target(dialog) {
    if (!dialog || !visible(dialog)) return null;
    const title = dialog.querySelector('.mat-mdc-dialog-title, [mat-dialog-title], h1, h2, h3, [role="heading"]');
    const name = title?.innerText || dialog.getAttribute('aria-label') || '';
    const fields = [...dialog.querySelectorAll('textarea')].filter(el =>
      el.closest(dialogSelector) === dialog && !el.disabled && !el.readOnly && visible(el)
    );
    let type = detect(name);
    if (dialog.querySelector('report-customization-dialog')) type = 'report';
    const label = el => el.getAttribute('aria-label') || '';
    if (!type && dialog.querySelector('configurable-form-dialog')) {
      type = fields.map(el => detect(label(el))).find(Boolean);
    }
    if (!type) return null;
    const matches = fields.filter(el => detect(label(el)) === type);
    const field = matches.length === 1 ? matches[0] : fields.length === 1 && fields[0];
    if (!field || /전체 프롬프트|full prompt/i.test(label(field))) return null;
    return { field, type };
  }

  function activeTarget() {
    const dialogs = [...document.querySelectorAll(dialogSelector)].filter(visible);
    return target(dialogs.at(-1));
  }

  // 설정 창이 다시 만들어진 경우에도 완전히 일치하는 지침만 복원한다.
  function findEdit(field, type) {
    const text = field.value;
    const previous = edits.get(field);
    if (previous && text.includes(previous.block)) return previous;
    edits.delete(field);
    if (!text.includes(kit.closing)) return;
    for (const key of kit.keys) {
      const block = kit.prompt(key, type);
      if (!text.includes(block)) continue;
      const restored = { key, block, separator: '' };
      edits.set(field, restored);
      return restored;
    }
  }

  // 사용자가 직접 쓴 앞뒤 문장은 그대로 두고 이 확장이 추가한 부분만 바꾼다.
  function edit({ field, type }, key) {
    const current = field.value;
    const previous = findEdit(field, type);
    let start = current.length;
    let end = start;
    let separator = current ? '\n\n' : '';
    if (previous) {
      start = current.indexOf(previous.block);
      end = start + previous.block.length;
      separator = '';
      if (previous.separator && current.slice(0, start).endsWith(previous.separator)) {
        start -= previous.separator.length;
        separator = previous.separator;
      }
    }
    const outside = current.slice(0, start) + current.slice(end);
    if (outside.includes(' 스타일 참고 지침]') || outside.includes(kit.closing)) {
      return { error: '수정되거나 중복된 스타일 지침이 있습니다. 기존 지침을 직접 정리해 주세요.' };
    }
    if (!key && start === end) return { error: '되돌릴 스타일이 없습니다.' };
    const block = key ? kit.prompt(key, type) : '';
    const value = current.slice(0, start) + (key ? separator + block : '') + current.slice(end);
    if (field.maxLength >= 0 && value.length > field.maxLength) {
      return { error: `입력 한도를 ${value.length - field.maxLength}자 초과합니다. 기존 내용을 줄여 주세요.` };
    }
    field.focus();
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    if (field.value !== value || !field.isConnected) return { error: '입력 결과를 확인할 수 없습니다. 입력란을 확인하세요.' };
    if (key) {
      edits.set(field, { key, block, separator });
      kit.remember(key);
    } else {
      edits.delete(field);
    }
    return { success: true, message: key ? kit.styles[key].name + ' 스타일을 적용했습니다.' : '추가한 스타일을 제거했습니다.' };
  }

  function refresh(field) {
    const ui = controls.get(field);
    if (!ui) return;
    const key = findEdit(field, ui.type)?.key;
    ui.open.textContent = key ? '🎨 ' + kit.styles[key].name + ' ▾' : '🎨 한국 기업 스타일';
    ui.undo.hidden = !key;
  }

  function apply(item, key) {
    const result = edit(item, key);
    refresh(item.field);
    const ui = controls.get(item.field);
    if (ui) {
      clearTimeout(ui.timer);
      ui.status.textContent = result.message || result.error;
      ui.timer = setTimeout(() => { ui.status.textContent = ''; }, 4200);
    }
    return result;
  }

  function attach(dialog) {
    const item = target(dialog);
    const existing = dialog.querySelector('[data-krs-toolbar]');
    const current = item && controls.get(item.field);
    if (current && existing === current.bar && current.type === item.type) return;
    existing?.remove();
    if (!item) return;
    const { field } = item;
    const bar = document.createElement('div');
    bar.dataset.krsToolbar = '';
    const open = kit.button('🎨 한국 기업 스타일');
    const undo = kit.button('되돌리기');
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    const panel = document.createElement('div');
    panel.className = 'krs-panel';
    panel.popover = 'auto';
    const heading = document.createElement('strong');
    heading.textContent = kit.types[item.type] + ' 스타일 · 비공식';
    const notice = document.createElement('p');
    notice.textContent = 'Google 및 각 기업과 제휴·승인·후원 관계가 없습니다.';
    const list = document.createElement('div');
    panel.append(heading, notice, list);
    open.popoverTargetElement = panel;
    open.setAttribute('aria-label', '한국 기업 스타일 선택');
    panel.addEventListener('beforetoggle', event => {
      if (event.newState !== 'open') return;
      list.replaceChildren();
      kit.picker(list, key => {
        panel.hidePopover();
        const active = activeTarget();
        if (active?.field === field && active.type === item.type) {
          apply(active, key);
        } else {
          status.textContent = '현재 열린 맞춤설정 창에서 다시 선택해 주세요.';
        }
      }, edits.get(field)?.key);
    });
    undo.onclick = () => {
      if (activeTarget()?.field === field) apply(item, null);
    };
    bar.append(open, undo, status, panel);
    if (!controls.has(field)) field.addEventListener('input', () => refresh(field));
    controls.set(field, { bar, open, undo, status, type: item.type });
    (field.closest('mat-form-field') || field).before(bar);
    refresh(field);
  }

  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (!['styleContext', 'applyStyle', 'undoStyle'].includes(message.action)) return;
    const item = activeTarget();
    if (!item) {
      respond({ error: '노트북에서 콘텐츠 맞춤설정 창을 열어 주세요.' });
      return;
    }
    if (message.action === 'styleContext') {
      respond({ type: item.type, applied: findEdit(item.field, item.type)?.key });
      return;
    }
    if (message.type !== item.type || (message.action === 'applyStyle' && !kit.keys.includes(message.styleKey))) {
      respond({ error: '현재 설정 창과 일치하지 않습니다. 팝업을 다시 열어 주세요.' });
      return;
    }
    respond(apply(item, message.action === 'undoStyle' ? null : message.styleKey));
  });

  // 채팅이나 소스 목록이 바뀌어도 문서 전체를 다시 검색하지 않는다.
  const pending = new Set();
  let frame;
  function schedule(dialog) {
    if (!dialog) return;
    pending.add(dialog);
    if (frame) return;
    frame = requestAnimationFrame(() => {
      for (const el of pending) if (el.isConnected) attach(el);
      pending.clear();
      frame = null;
    });
  }
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.target.closest('[data-krs-toolbar]')) continue;
      const dialog = record.target.closest(dialogSelector);
      if (dialog) {
        schedule(dialog);
        continue;
      }
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.matches(dialogSelector)) schedule(node);
        else if (node.childElementCount) node.querySelectorAll(dialogSelector).forEach(schedule);
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
  document.querySelectorAll(dialogSelector).forEach(schedule);
})();

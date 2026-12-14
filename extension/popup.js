const kit = globalThis.KrStyle;
const byId = id => document.getElementById(id);
const type = byId('type');
const apply = byId('apply');
const copy = byId('copy');
const undo = byId('undo');
const statusLine = byId('status');
let tabId;
let context;
let selected;
let updateRecent;
let busy = false;

function message(action) {
  return chrome.tabs.sendMessage(tabId, { action, type: type.value, styleKey: selected });
}

async function getContext() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url) return;
  const url = new URL(tab.url);
  if (url.protocol !== 'https:' || !['notebooklm.google.com', 'notebook.google.com'].includes(url.host)) return;
  tabId = tab.id;
  try {
    return await message('styleContext');
  } catch (error) {
    if (!error.message.includes('Receiving end does not exist')) throw error;
    // 설치 전에 열어 둔 탭을 지원한다. 작업 자체는 재전송하지 않는다.
    const target = { tabId };
    const script = chrome.runtime.getManifest().content_scripts[0];
    await chrome.scripting.insertCSS({ target, files: script.css });
    await chrome.scripting.executeScript({ target, files: script.js });
    return message('styleContext');
  }
}

function updateActions() {
  const compatible = context?.type === type.value;
  apply.disabled = busy || !selected || !compatible;
  copy.disabled = busy || !selected;
  undo.hidden = !compatible || !context?.applied;
  undo.disabled = busy;
  type.disabled = busy;
}

function showPreview() {
  updateActions();
  if (!context?.type) {
    statusLine.textContent = '지침을 복사하거나 노트북에서 맞춤설정 창을 여세요.';
  } else if (context.type !== type.value) {
    statusLine.textContent = '열린 창은 ' + kit.types[context.type] + '입니다. 선택한 유형은 복사할 수 있습니다.';
  } else {
    statusLine.textContent = selected ? '기존 요청을 유지하고 스타일 부분만 변경합니다.' : '적용할 스타일을 선택하세요.';
  }
  if (!selected) return;
  const style = kit.styles[selected];
  const preview = byId('preview');
  preview.hidden = false;
  byId('details').hidden = false;
  byId('styleName').textContent = style.name + ' · ' + kit.types[type.value];
  byId('tone').textContent = style.tone;
  byId('prompt').textContent = kit.prompt(selected, type.value);
  const chips = Object.entries(style.colors).map(([name, color]) => {
    preview.style.setProperty('--' + name, color);
    const chip = document.createElement('span');
    chip.style.background = color;
    chip.title = color;
    return chip;
  });
  byId('palette').replaceChildren(...chips);
  preview.querySelector('.sample').hidden = type.value === 'comic';
  preview.classList.toggle('text-only', ['quiz', 'cards', 'report'].includes(type.value));
}

async function run(action) {
  if (busy) return;
  busy = true;
  updateActions();
  const key = selected;
  try {
    if (action === 'copy') {
      const text = kit.prompt(key, type.value);
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const field = document.createElement('textarea');
        field.value = text;
        document.body.append(field);
        try {
          field.select();
          if (!document.execCommand('copy')) throw new Error('copy failed');
        } finally {
          field.remove();
          copy.focus();
        }
      }
      updateRecent(key);
      kit.remember(key);
      statusLine.textContent = '지침을 복사했습니다.';
    } else {
      const result = await message(action);
      if (!result?.success) {
        statusLine.textContent = result?.error || '입력 결과를 확인할 수 없습니다.';
        return;
      }
      context.applied = action === 'applyStyle' ? key : null;
      if (context.applied) updateRecent(key);
      statusLine.textContent = result.message;
    }
  } catch {
    statusLine.textContent = action === 'copy' ? '복사에 실패했습니다. 전체 지침에서 직접 복사하세요.' : '노트북을 새로고침하고 설정 창을 다시 열어 주세요.';
  } finally {
    busy = false;
    updateActions();
  }
}

async function init() {
  for (const [value, label] of Object.entries(kit.types)) type.add(new Option(label, value));
  context = await getContext().catch(() => null);
  if (context?.type) type.value = context.type;
  const { lastSelectedStyle } = await chrome.storage.local.get('lastSelectedStyle');
  const initial = context?.applied || lastSelectedStyle;
  selected = kit.keys.includes(initial) ? initial : null;
  updateRecent = await kit.picker(byId('picker'), key => {
    selected = key;
    chrome.storage.local.set({ lastSelectedStyle: key });
    showPreview();
  }, selected);
  type.onchange = showPreview;
  apply.onclick = () => run('applyStyle');
  undo.onclick = () => run('undoStyle');
  copy.onclick = () => run('copy');
  showPreview();
}

init();

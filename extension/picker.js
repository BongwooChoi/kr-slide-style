// 팝업과 페이지 안의 선택기가 같은 지침과 로컬 환경설정을 사용한다.
globalThis.KrStyle = (() => {
  const styles = globalThis.KR_STYLES;
  const keys = Object.keys(styles);
  const types = {
    slides: '슬라이드',
    infographic: '인포그래픽',
    comic: '만화',
    video: '동영상',
    report: '보고서',
    quiz: '퀴즈',
    cards: '플래시카드'
  };

  const closing = '위 지침은 표현 방식에만 적용하고 요청한 주제와 내용은 유지하세요. 기업 로고, 심벌, 슬로건, 캐릭터를 추가하거나 기업의 공식 자료로 표시하지 마세요.';

  function prompt(key, type) {
    const { colors, tone, prompt: slides } = styles[key];
    const palette = `기본색 ${colors.primary}, 보조색 ${colors.secondary}, 강조색 ${colors.accent}. 밝은 배경에서 본문과 충분한 명도 대비를 유지하세요.`;
    const instructions = {
      slides,
      infographic: `${palette}\n가장 중요한 수치를 상단에 크게 배치하고 관련 항목을 묶어 한 화면에 정리하세요. 비교에는 막대그래프, 과정에는 화살표와 간결한 아이콘을 사용하세요. 단위와 출처를 표시하세요.`,
      comic: `${palette}\n컷마다 한 가지 행동이나 핵심 내용을 보여 주세요. 컷 사이의 여백과 말풍선 위치로 읽는 순서를 안내하세요. 대사는 짧게 쓰고 말풍선이 얼굴을 가리지 않게 하세요. 장면이 바뀌어도 등장인물의 외형과 의상, 배경의 색감을 일관되게 유지하세요.`,
      video: `${palette}\n장면마다 핵심 메시지 하나를 전달하세요. 장면 전환에 기본색을 활용하고 짧은 자막과 도표에서 핵심어만 강조하세요. 내레이션과 시각 자료의 순서를 맞추세요.`,
      report: '핵심 요약으로 시작하고, 소제목 아래에 결론과 근거를 연결하세요. 수치 비교는 단위와 출처가 있는 표로 정리하고 마지막에 시사점을 제시하세요.',
      quiz: '문항마다 개념 하나를 묻고 보기는 길이와 문법을 통일하세요. 정답 해설은 자료의 근거를 짚어 간결하게 작성하세요.',
      cards: '앞면에는 짧은 질문 하나, 뒷면에는 핵심 답과 이해를 돕는 예시를 넣으세요. 같은 개념에는 일관된 용어를 쓰세요.'
    };
    return [
      `[${types[type]} 스타일 참고 지침]`,
      tone,
      instructions[type],
      closing
    ].join('\n');
  }

  function remember(key) {
    // 서로 다른 탭에서 기록해도 다른 스타일의 이력을 덮어쓰지 않는다.
    return chrome.storage.local.set({ lastSelectedStyle: key, ['used.' + key]: Date.now() });
  }

  function button(label) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = label;
    return el;
  }

  async function picker(root, onSelect, selected) {
    const data = await chrome.storage.local.get(null);
    const recent = keys.filter(k => data['used.' + k])
      .sort((a, b) => data['used.' + b] - data['used.' + a]).slice(0, 4);
    if (!recent.length && keys.includes(data.lastSelectedStyle)) recent.push(data.lastSelectedStyle);
    const filters = document.createElement('div');
    filters.className = 'krs-filters';
    const grid = document.createElement('div');
    grid.className = 'krs-grid';
    root.replaceChildren(filters, grid);
    let filter = '전체';

    function render() {
      const list = filter === '최근 사용' ? recent : keys.filter(k => filter === '전체' || data['fav.' + k]);
      grid.replaceChildren();
      if (!list.length) {
        const empty = document.createElement('p');
        empty.textContent = filter === '최근 사용' ? '적용하거나 복사한 스타일이 여기에 표시됩니다.' : '스타일 옆 ☆을 눌러 즐겨찾기에 추가하세요.';
        grid.append(empty);
      }
      for (const key of list) {
        const style = styles[key];
        const card = document.createElement('div');
        card.className = 'krs-card';
        card.style.setProperty('--swatch', style.colors.primary);
        const choice = button(style.name);
        choice.title = style.nameEn + ' · ' + style.tone;
        choice.setAttribute('aria-pressed', String(selected === key));
        choice.onclick = () => {
          selected = key;
          for (const el of grid.querySelectorAll('.krs-card > button:first-child')) {
            el.setAttribute('aria-pressed', String(el === choice));
          }
          onSelect(key);
        };
        const pref = 'fav.' + key;
        const star = button(data[pref] ? '★' : '☆');
        star.setAttribute('aria-label', style.name + ' 즐겨찾기');
        star.setAttribute('aria-pressed', String(!!data[pref]));
        star.onclick = async () => {
          const value = !data[pref];
          await chrome.storage.local.set({ [pref]: value });
          data[pref] = value;
          if (filter === '즐겨찾기') {
            render();
            (grid.querySelector('button') || filters.querySelector('[aria-pressed=true]')).focus();
          } else {
            star.textContent = value ? '★' : '☆';
            star.setAttribute('aria-pressed', String(value));
          }
        };
        card.append(choice, star);
        grid.append(card);
      }
    }

    for (const name of ['전체', '즐겨찾기', '최근 사용']) {
      const tab = button(name);
      tab.setAttribute('aria-pressed', String(filter === name));
      tab.onclick = () => {
        filter = name;
        for (const el of filters.children) el.setAttribute('aria-pressed', String(el === tab));
        render();
      };
      filters.append(tab);
    }
    render();
    return key => {
      const index = recent.indexOf(key);
      if (index >= 0) recent.splice(index, 1);
      recent.unshift(key);
      recent.length = Math.min(4, recent.length);
      if (filter === '최근 사용') render();
    };
  }

  return { styles, keys, types, prompt, closing, remember, picker, button };
})();

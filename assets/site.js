// 시안은 정적 파일만 사용한다. 설치된 확장이나 사용자 저장소에 접근하지 않는다.
for (const demo of document.querySelectorAll('.demo')) {
  const options = demo.querySelector('.options');
  const picture = demo.querySelector('img');
  const caption = demo.querySelector('figcaption');
  options.hidden = false;
  for (const button of options.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      for (const choice of options.querySelectorAll('button')) {
        choice.setAttribute('aria-pressed', String(choice === button));
      }
      picture.src = button.dataset.image;
      picture.alt = button.dataset.alt;
      caption.textContent = button.dataset.caption;
    });
  }
}

for (const box of document.querySelectorAll('.request')) {
  const button = box.querySelector('button');
  const content = box.querySelector('blockquote');
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(content.innerText.trim());
      button.textContent = '복사했어요';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(content);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = '선택한 글을 복사하세요';
    }
    setTimeout(() => { button.textContent = '요청 복사'; }, 2500);
  });
}

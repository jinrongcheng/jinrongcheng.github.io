// Your rankings go here, best first: ['Title', 'your score or a short note'].
// The section stays hidden while the list is empty.
const RANKINGS = [];
(() => {
  const block = document.querySelector('[data-ranks]');
  if (!block || !RANKINGS.length) return;
  const list = block.querySelector('ol');
  RANKINGS.forEach(([title, note]) => {
    const li = document.createElement('li');
    const extra = document.createElement('span');
    li.textContent = title;
    extra.textContent = note || '';
    li.append(extra);
    list.append(li);
  });
  block.hidden = false;
})();

// Instagram only loads once the visitor asks for it
(() => {
  const button = document.querySelector('[data-instagram]');
  if (!button) return;
  button.hidden = false;
  button.addEventListener('click', () => {
    const feed = document.querySelector('.feed');
    feed.innerHTML = '<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/jinrong_cheng/" data-instgrm-version="14"><a href="https://www.instagram.com/jinrong_cheng/">@jinrong_cheng on Instagram</a></blockquote>';
    const script = document.createElement('script');
    script.src = 'https://www.instagram.com/embed.js';
    script.async = true;
    document.body.append(script);
    button.hidden = true;
  });
})();

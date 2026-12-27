// Personal page.
// IMDB: paste the address of your IMDb list to show a card linking to it.
// RANKINGS: your list, best first, as ['Title', 'your score or a short note'].
// Both stay hidden while empty.
(() => {
  const IMDB = '';
  const RANKINGS = [];

  const cards = document.querySelector('.profiles');
  if (cards && IMDB) {
    const card = document.createElement('a');
    card.className = 'profile';
    card.href = IMDB;
    card.innerHTML = '<h2>IMDb</h2><p>My film and TV list</p>';
    cards.append(card);
  }

  const block = document.querySelector('[data-ranks]');
  if (block && RANKINGS.length) {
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
  }

  const feed = document.querySelector('.feed[data-instagram]');
  if (!feed) return;
  feed.innerHTML = '<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/jinrong_cheng/" data-instgrm-version="14"><a href="https://www.instagram.com/jinrong_cheng/">See @jinrong_cheng on Instagram</a></blockquote>';
  if (window.instgrm) return window.instgrm.Embeds.process();
  const script = document.createElement('script');
  script.src = 'https://www.instagram.com/embed.js';
  script.async = true;
  document.body.append(script);
})();

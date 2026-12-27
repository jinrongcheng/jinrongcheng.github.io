// Loads the Instagram profile embed on the Media page.
(() => {
  const feed = document.querySelector('.feed[data-instagram]');
  if (!feed) return;
  feed.innerHTML = '<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/jinrong_cheng/" data-instgrm-version="14"><a href="https://www.instagram.com/jinrong_cheng/">See @jinrong_cheng on Instagram</a></blockquote>';
  if (window.instgrm) return window.instgrm.Embeds.process();
  const script = document.createElement('script');
  script.src = 'https://www.instagram.com/embed.js';
  script.async = true;
  document.body.append(script);
})();

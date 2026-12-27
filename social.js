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

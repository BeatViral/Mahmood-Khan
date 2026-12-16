(() => {
  const screen = document.getElementById('screen');
  const playback = document.getElementById('playback');
  const title = document.getElementById('screen-title');
  const next = document.getElementById('next');
  const close = screen.querySelector('button');
  if (!screen.showModal) return;

  function show(link) {
    const id = link.dataset.film;
    const label = link.getAttribute('aria-label').replace(/^Watch /, '');
    title.textContent = label;
    document.getElementById('external').href = link.href;
    const part = document.querySelector('.parts a[data-film="' + id + '"]');
    const following = part && part.nextElementSibling;
    next.hidden = !following;
    next.onclick = following ? () => show(following) : null;
    const player = document.createElement('iframe');
    player.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
    player.title = label;
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.allowFullscreen = true;
    playback.replaceChildren(player);
    if (!screen.open) screen.showModal();
    else if (!following) close.focus();
  }

  document.querySelectorAll('a[data-film]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey || event.button) return;
      event.preventDefault();
      show(link);
    });
  });
  close.addEventListener('click', () => screen.close());
  screen.addEventListener('close', () => playback.replaceChildren());
  screen.addEventListener('click', event => {
    if (event.target === screen) screen.close();
  });
})();

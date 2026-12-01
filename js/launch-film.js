const template = document.querySelector('#launch-film-template');
const film = template?.content.firstElementChild?.cloneNode(true);
const player = film?.querySelector('video');
const sources = player?.querySelectorAll('source[src]');

if (sources?.length) {
  const label = document.querySelector('[data-launch-film-label]');
  const originalLabel = label.textContent;
  const restoreDemo = () => {
    if (!film.isConnected) return;
    const hadFocus = film.contains(document.activeElement);
    film.remove();
    label.textContent = originalLabel;
    document.querySelector('[data-launch-film-status]').textContent =
      'The launch film is unavailable. You can still watch the prepared edit.';
    if (hadFocus) document.querySelector('#play').focus();
  };
  let remaining = sources.length;
  for (const source of sources) {
    source.addEventListener('error', () => {
      if (--remaining === 0) restoreDemo();
    }, { once: true });
  }
  player.addEventListener('error', restoreDemo, { once: true });
  template.after(film);
  label.textContent = 'Watch the launch film';
}

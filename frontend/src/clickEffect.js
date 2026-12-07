// A tiny padel ball pops out wherever you click a button or link.
// It is pure decoration: it does not change any data.
export function startClickEffect() {
  // Respect users who turned off animations on their device
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('button, a')) return;

    const ball = document.createElement('span');
    ball.className = 'ball-pop';
    ball.style.left = e.clientX + 'px';
    ball.style.top = e.clientY + 'px';
    // random small sideways direction so every hit feels a bit different
    ball.style.setProperty('--dx', (Math.random() * 40 - 20) + 'px');
    document.body.appendChild(ball);

    ball.addEventListener('animationend', () => ball.remove());
  });
}

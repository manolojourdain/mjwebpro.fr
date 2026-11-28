for (const button of document.querySelectorAll('.review-toggle')) {
  const card = button.closest('.review-card');
  const rest = document.getElementById(button.getAttribute('aria-controls'));
  const ellipsis = card.querySelector('.review-ellipsis');
  if (!rest || !ellipsis) continue;
  function setExpanded(expanded) {
    rest.hidden = !expanded;
    ellipsis.hidden = expanded;
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? 'Moins −' : 'Plus +';
    button.setAttribute('aria-label', (expanded ? 'Moins − : réduire' : 'Plus + : lire en entier') + ' l’avis de ' + card.querySelector('h3').textContent);
  }
  setExpanded(false);
  button.hidden = false;
  button.addEventListener('click', () => setExpanded(button.getAttribute('aria-expanded') !== 'true'));
  function openFromAnchor() { if (location.hash === '#' + card.id) setExpanded(true); }
  window.addEventListener('hashchange', openFromAnchor);
  openFromAnchor();
  for (const link of document.querySelectorAll('.review-teaser')) {
    if (link.hash === '#' + card.id) link.addEventListener('click', () => setExpanded(true));
  }
}

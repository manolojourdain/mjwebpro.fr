// Native buttons, no layout changes or network calls.
(() => {
 const stack = document.querySelector('.mobile-stack');
 if (!stack) return;
 const mobile = matchMedia('(width < 600px)');
 const controls = [...stack.querySelectorAll('.mobile-window-control')];
 for (const button of controls) button.addEventListener('click', () => {
   if (!mobile.matches) return;
   stack.dataset.front = button.closest('.win-mail') ? 'mail' : 'message';
   controls.forEach(c => c.setAttribute('aria-pressed', String(c === button)));
 });
})();

// Use the existing one-shot section reveals, leaving headings readable without JS.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)) return;

  for (const heading of document.querySelectorAll('main h1, main h2')) {
    if (!heading.closest('[data-reveal]')) heading.setAttribute('data-reveal', '');
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const parts = [];
    while (walker.nextNode()) {
      if (walker.currentNode.textContent.trim()) parts.push(walker.currentNode);
    }
    let order = 0;
    for (const node of parts) {
      const words = node.data.split(/(\s+)/).map(text => {
        if (!text.trim()) return text;
        const word = document.createElement('span');
        word.className = 'rise-word';
        word.style.setProperty('--order', order++);
        word.textContent = text;
        return word;
      });
      node.replaceWith(...words);
    }
  }
})();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const beobachter = new IntersectionObserver(eintraege => {
    for (const eintrag of eintraege) {
      if (!eintrag.isIntersecting) continue;
      eintrag.target.dataset.auftritt = 'sichtbar';
      beobachter.unobserve(eintrag.target);
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  for (const stueck of document.querySelectorAll('.stueck, .weg')) {
    stueck.dataset.auftritt = '';
    beobachter.observe(stueck);
  }
}

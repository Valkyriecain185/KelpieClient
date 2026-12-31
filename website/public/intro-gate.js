// Runs before the first paint, so the page never flashes up ahead of the opening animation.
// It plays once per visit, and never over the terms or privacy pages.
try {
  if (
    !/^\/(terms|privacy)\b/.test(location.pathname) &&
    !sessionStorage.getItem('intro-seen') &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    document.documentElement.classList.add('intro');
  }
} catch {
  // Storage is blocked: skip the animation rather than repeat it on every page
}

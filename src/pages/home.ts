import '../styles/home.css';
import { boot } from '../main.ts';
import { mountSun } from '../visual/sun.ts';

boot();
// The suns start after the first frame, so their first layout read never blocks the initial paint.
requestAnimationFrame(() => setTimeout(() => document.querySelectorAll<HTMLCanvasElement>('[data-sun]').forEach(mountSun), 0));

/*
 * Day flyers stack with position: sticky, but a sheet taller than the viewport would never show
 * its bottom edge. Each sheet's sticky top is clamped so its last line can always scroll into view.
 */
const flyers = document.querySelectorAll<HTMLElement>('.dayflyer');
const fitSticky = () => {
  flyers.forEach((el, i) => {
    const want = 88 + i * 28;
    const room = innerHeight - el.offsetHeight - 16;
    el.style.top = `${Math.min(want, room)}px`;
  });
};
addEventListener('resize', fitSticky, { passive: true });
requestAnimationFrame(() => new ResizeObserver(fitSticky).observe(document.body));

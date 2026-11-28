/** "My schedule": a set of artist slugs kept in localStorage and synced across tabs. */

const KEY = 'pulse.my-schedule.v1';
type Listener = (slugs: Set<string>) => void;
const listeners = new Set<Listener>();

function read(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return new Set(Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

function write(slugs: Set<string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...slugs]));
  } catch {
    /* private mode or quota: the in-memory state still works for this page */
  }
  for (const fn of listeners) fn(slugs);
}

let current = read();

export const favourites = {
  all: () => new Set(current),
  has: (slug: string) => current.has(slug),
  toggle(slug: string): boolean {
    const next = new Set(current);
    const on = !next.has(slug);
    if (on) next.add(slug);
    else next.delete(slug);
    current = next;
    write(next);
    return on;
  },
  clear() {
    current = new Set();
    write(current);
  },
  subscribe(fn: Listener) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

window.addEventListener('storage', (e) => {
  if (e.key !== KEY) return;
  current = read();
  for (const fn of listeners) fn(current);
});

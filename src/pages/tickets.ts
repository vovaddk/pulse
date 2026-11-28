import '../styles/pages.css';
import { announce, boot } from '../main.ts';
import { dayById, type DayId } from '../data/festival.ts';

boot();

const MAX = 8;
const form = document.querySelector<HTMLFormElement>('[data-tickets]')!;
const tiers = [...form.querySelectorAll<HTMLElement>('[data-tier]')];
const lines = form.querySelector<HTMLUListElement>('[data-order-lines]')!;
const emptyMsg = form.querySelector<HTMLElement>('[data-order-empty]')!;
const total = form.querySelector<HTMLOutputElement>('[data-total]')!;
const limit = form.querySelector<HTMLElement>('[data-limit]')!;
const qty = new Map<string, number>(tiers.map((t) => [t.dataset.tier!, 0]));
const names: Record<string, string> = { day: 'Day ticket', weekend: 'Weekend', camping: 'Weekend + camping' };
const euro = (n: number) => `€${n.toLocaleString('en-IE')}`;

const chosenDay = () => (form.querySelector<HTMLInputElement>('input[name="day"]:checked')?.value ?? 'fri') as DayId;

function render() {
  const count = [...qty.values()].reduce((a, b) => a + b, 0);
  let sum = 0;
  const items: HTMLLIElement[] = [];
  for (const t of tiers) {
    const id = t.dataset.tier!;
    const n = qty.get(id)!;
    const price = Number(t.dataset.price);
    t.querySelector('[data-qty]')!.textContent = String(n);
    const [minus, plus] = t.querySelectorAll<HTMLButtonElement>('[data-step]');
    minus.setAttribute('aria-disabled', String(n === 0));
    plus.setAttribute('aria-disabled', String(count >= MAX));
    if (!n) continue;
    sum += n * price;
    const li = document.createElement('li');
    const label = id === 'day' ? `${names[id]} · ${dayById(chosenDay()).name}` : names[id];
    const what = document.createElement('span');
    what.textContent = `${n} × ${label}`;
    const cost = document.createElement('span');
    cost.className = 'num';
    cost.textContent = euro(n * price);
    li.append(what, cost);
    items.push(li);
  }
  lines.replaceChildren(...items);
  emptyMsg.hidden = items.length > 0;
  total.value = euro(sum);
  limit.hidden = count < MAX;
}

form.addEventListener('click', (e) => {
  const btn = (e.target as Element).closest<HTMLButtonElement>('[data-step]');
  if (!btn || btn.getAttribute('aria-disabled') === 'true') return;
  const tier = btn.closest<HTMLElement>('[data-tier]')!.dataset.tier!;
  const count = [...qty.values()].reduce((a, b) => a + b, 0);
  const step = Number(btn.dataset.step);
  if (step > 0 && count >= MAX) return;
  qty.set(tier, Math.max(0, qty.get(tier)! + step));
  render();
  announce(`${names[tier]}: ${qty.get(tier)}. Total ${total.value}.`);
});

// Picking a day re-inks the day ticket (and the page) in that day's colours.
form.addEventListener('change', (e) => {
  const input = e.target as HTMLInputElement;
  if (input.name !== 'day') return;
  document.body.dataset.day = input.value;
  render();
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  announce('Checkout is switched off. PULSE is a fictional festival, so nothing is charged or sent.');
});

render();

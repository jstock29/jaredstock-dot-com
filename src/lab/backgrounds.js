// Background experiments, switched with ?bg=<name>. Without the param nothing happens.
// The choice is kept for the browser tab, so it survives moving between pages.
import './backgrounds.css';

const VARIANTS = {
  original: 'Original gradient',
  richer: 'Gradient: richer',
  warm: 'Gradient: warm middle',
  cool: 'Gradient: cool',
  grain: 'Gradient: with grain',
  'sky-day': 'Sky: day',
  'sky-night': 'Sky: night',
  sky: 'Sky: follow light/dark mode',
};

const THEME_COLOR = { day: '#1f5aa0', night: '#010309' };

const fromUrl = new URLSearchParams(window.location.search).get('bg');
if (fromUrl === 'off') sessionStorage.removeItem('bg-lab');
else if (fromUrl && VARIANTS[fromUrl]) sessionStorage.setItem('bg-lab', fromUrl);

const active = sessionStorage.getItem('bg-lab');

if (active) {
  const root = document.documentElement;
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const originalTheme = themeMeta?.getAttribute('content');

  const apply = (name) => {
    root.dataset.bg = name;
    let sky = null;
    if (name === 'sky-day') sky = 'day';
    if (name === 'sky-night') sky = 'night';
    if (name === 'sky') sky = darkQuery.matches ? 'night' : 'day';
    if (sky) root.dataset.sky = sky;
    else delete root.dataset.sky;
    themeMeta?.setAttribute('content', sky ? THEME_COLOR[sky] : originalTheme);
  };

  apply(active);
  darkQuery.addEventListener('change', () => apply(root.dataset.bg));

  const picker = document.createElement('label');
  picker.className = 'bg-lab-picker';
  picker.textContent = 'Background ';
  const select = document.createElement('select');
  for (const [value, label] of Object.entries(VARIANTS)) {
    select.append(new Option(label, value, false, value === active));
  }
  select.addEventListener('change', () => {
    sessionStorage.setItem('bg-lab', select.value);
    apply(select.value);
  });
  picker.append(select);
  document.addEventListener('DOMContentLoaded', () => document.body.append(picker));
  if (document.readyState !== 'loading') document.body.append(picker);
}

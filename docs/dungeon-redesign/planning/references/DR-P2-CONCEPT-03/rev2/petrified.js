import { paint as paintFlask } from '../overlay.js';

const controls = [
  { role: 'main', glyph: 'A1', vi: 'Chính', en: 'Main', key: 'LMB' },
  { role: 'aux1', glyph: 'A5', vi: 'Phụ 1', en: 'Aux 1', key: 'Q' },
  { role: 'aux2', glyph: 'A7', vi: 'Phụ 2', en: 'Aux 2', key: 'E' },
  { role: 'dash', glyph: 'dash', vi: 'Lướt', en: 'Dash', key: 'Space' },
];

export function paint(state, locale, glyph) {
  paintFlask(state, locale);
  const flask = document.querySelector('[data-dungeon-action="flask"]');
  flask.toggleAttribute('data-p2-petrified', flask.dataset.p2FlaskPreview !== 'ready');
  const touch = Boolean(flask.closest('.p3-touch'));
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  for (const control of controls) {
    const button = document.querySelector(`[data-dungeon-action="${control.role}"]`);
    const face = button.querySelector('.p3-combat-face');
    const sample = state.actions[control.role];
    const empty = sample.equipped === false;
    const dash = control.role === 'dash';
    const cooldown = Math.max(0, sample.readyTick - state.tick);
    const blocked = empty || (dash ? sample.charges === 0 : cooldown > 0);
    const label = touch ? control[locale] : control.key;
    const seconds = number.format(Math.ceil(cooldown / 6) / 10) + ' s';
    const caption = empty ? label
      : dash ? `${label} · ${sample.charges}`
      : cooldown > 0 ? touch ? seconds : `${label} · ${seconds}`
      : label;
    button.toggleAttribute('data-p2-petrified', blocked);
    button.dataset.p2SampleAction = '';
    button.setAttribute('aria-disabled', String(empty));
    face.querySelector('.p3-ability-icon').replaceChildren(empty ? '–' : glyph(control.glyph));
    face.querySelector('small').dataset.p2ActionCaption = caption;
    face.querySelector('.p2-stone-arc')?.remove();
    if (blocked && !empty && cooldown > 0) {
      const arc = face.appendChild(document.createElement('i'));
      arc.className = 'p2-stone-arc';
      arc.setAttribute('aria-hidden', 'true');
      arc.style.setProperty('--p2-stone-left', Math.min(100, cooldown / sample.cooldownTicks * 100) + '%');
    }
  }
}

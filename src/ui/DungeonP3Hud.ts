
import { t, type TranslationKey } from '../i18n';
import { FIXED_STEP } from '../game/movement';
import { DUNGEON_DASH } from '../game/config/dungeonActions';
import { DUNGEON_CLEAR, DUNGEON_FLASK } from '../game/config/dungeonEncounters';
import type { DungeonActions } from '../game/dungeon/actions';
import type { DungeonEncounterProgress } from '../game/dungeon/encounterProgress';
import type { SkillId, SupportId } from '../game/config/dungeonResolution';
import type { Point } from '../game/dungeon/geometry';
import { elementRect } from '../game/dungeon/actionInput';

export const slotNames = { main: 'dungeonMain', sub1: 'dungeonAux1', sub2: 'dungeonAux2' } as const;
export const format = (key: TranslationKey, ...values: (number | string)[]) =>
  t(key).replace(/\{(\d+)\}/g, (_, index: string) => String(values[Number(index)]));
export const itemName = (id: SkillId | SupportId) => t(`p3${id}`);
export const itemInfo = (id: SkillId | SupportId) => t(`p3${id}Info`);

export function p3Glyph(asset: (path: string) => string) {
  const ns = 'http://www.w3.org/2000/svg';
  return (id: SkillId | SupportId | 'dash' | 'flask' | 'auto') => {
    const svg = document.createElementNS(ns, 'svg');
    const use = document.createElementNS(ns, 'use');
    const legacy = { A1: 'melee', A2: 'shoot', dash: 'dash' };
    const symbol = legacy[id as keyof typeof legacy];
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('p3-glyph');
    use.setAttribute('href', asset(symbol ? 'assets/ui/hud-icons.svg' : 'assets/dungeon/p3/glyphs-v1.svg') +
      '#' + (symbol ?? id.toLowerCase()));
    svg.append(use);
    return svg;
  };
}

const roles = ['main', 'aux1', 'aux2', 'dash', 'flask'] as const;
const labelKeys = ['dungeonMain', 'dungeonAux1', 'dungeonAux2', 'dash', 'dungeonFlask'] as const;
const shortcutKeys = ['p3Lmb', null, null, 'p3Space', null] as const;
const shortcuts = ['', 'Q', 'E', '', 'F'];

type P2Resources = Pick<ReturnType<DungeonEncounterProgress['snapshot']>, 'hp' | 'maxHP' | 'tick' | 'flask'>;

export function mountP3CombatHud(root: HTMLElement, asset: (path: string) => string, liveCombat: boolean) {
  const glyph = p3Glyph(asset);
  root.style.setProperty('--p3-seal', 'url("' + asset('assets/dungeon/p3/fractured-seal-v1.svg') + '")');
  if (liveCombat) {
    const stone = asset('assets/dungeon/p2/petrified-button-v1.webp');
    root.style.setProperty('--p2-stone-face', `url("${stone}")`);
  }
  const controls = root.appendChild(document.createElement('div'));
  controls.className = 'dungeon-action-controls';
  const buttons = roles.map((role, i) => {
    const button = controls.appendChild(document.createElement('button'));
    button.type = 'button';
    button.dataset.dungeonAction = role;
    button.dataset.inputBlock = '';
    const face = button.appendChild(document.createElement('span'));
    face.className = 'p3-combat-face';
    const icon = face.appendChild(document.createElement('span'));
    icon.className = 'p3-ability-icon';
    const caption = face.appendChild(document.createElement('small'));
    const cooldownRing = i < 3 || liveCombat ? face.appendChild(document.createElement('i')) : null;
    if (cooldownRing) {
      cooldownRing.className = 'p3-cooldown-ring';
      cooldownRing.setAttribute('aria-hidden', 'true');
      cooldownRing.hidden = true;
    }
    return { button, face, icon, caption, cooldownRing, key: labelKeys[i] };
  });
  if (liveCombat) {
    const shortcut = buttons[4].face.appendChild(document.createElement('kbd'));
    shortcut.className = 'p2-flask-key';
    shortcut.setAttribute('aria-hidden', 'true');
    shortcut.textContent = shortcuts[4];
  }
  const ring = buttons[0].face.appendChild(document.createElement('i'));
  ring.className = 'p3-auto-ring';
  const cancel = controls.appendChild(document.createElement('button'));
  cancel.type = 'button';
  cancel.dataset.actionCancel = cancel.dataset.inputBlock = '';
  cancel.hidden = true;
  const joystick = root.appendChild(document.createElement('i'));
  joystick.className = 'dungeon-joystick';
  joystick.setAttribute('aria-hidden', 'true');

  let bounds: { element: HTMLElement; rect: ReturnType<typeof elementRect> }[] = [];
  const readBounds = () => {
    bounds = [...root.querySelectorAll<HTMLElement>('[data-p3-world-overlay]'), ...buttons.map(({button}) => button)]
      .map(element => ({ element, rect: elementRect(element) })).filter(({rect}) => rect.width > 0 && rect.height > 0);
  };
  const observer = new ResizeObserver(readBounds);
  observer.observe(root);
  observer.observe(controls);
  for (const element of root.querySelectorAll('[data-p3-world-overlay]')) observer.observe(element);

  let currentIds: readonly (SkillId | null)[] = [];
  let numberLocale = '';
  let decimal: Intl.NumberFormat;
  function updateSkills(ids: readonly (SkillId | null)[]) {
    currentIds = ids;
    buttons.forEach(({button, icon, key}, index) => {
      const id = index < 3 ? ids[index] : index === 3 ? 'dash' : 'flask';
      icon.replaceChildren(id ? glyph(id) : '–');
      button.setAttribute('aria-disabled', String(!id));
      const label = t(key) + (index < 3 ? ' · ' + (id ? itemName(id as SkillId) : t('p3Empty')) : '');
      button.setAttribute('aria-label', label);
      button.title = index === 4 ? t('p3FlaskUnavailable') : label;
    });
    cancel.textContent = t('dungeonCancelAim');
  }

  function draw(state: ReturnType<DungeonActions['snapshot']> | undefined, auto: boolean, touch: boolean, resources?: P2Resources) {
    ring.hidden = !auto || liveCombat && (!currentIds[0] || !state || state.cooldownRemaining[0] > 0);
    if (!state) {
      for (const { button, cooldownRing } of buttons) {
        button.removeAttribute('data-p2-petrified');
        if (cooldownRing) cooldownRing.hidden = true;
      }
      return;
    }
    const tick = Math.max(0, state.tick);
    const time = (until: number) => Math.max(0, Math.ceil((until - tick - 1e-9) * FIXED_STEP * 10)) / 10;
    if (numberLocale !== document.documentElement.lang || !decimal) {
      numberLocale = document.documentElement.lang;
      decimal = new Intl.NumberFormat(numberLocale, {maximumFractionDigits: 1});
    }
    const values = [time(state.mainReady), time(state.auxReady[0]), time(state.auxReady[1])];
    const reuse = resources ? Math.max(0, resources.flask.reuseReadyTick - resources.tick) / DUNGEON_FLASK.reuseTicks : 0;
    const flaskLocked = !!resources && (resources.hp >= resources.maxHP || reuse > 0 || resources.flask.charge < DUNGEON_FLASK.cost);
    const charge = resources ? `${Math.floor(resources.flask.charge)}/${DUNGEON_CLEAR.maxCharge}` : '–';
    const dashEmpty = state.dashCharges === 0;
    const dashRemaining = dashEmpty && state.dashRechargeAt !== null
      ? Math.max(0, state.dashRechargeAt - tick) / (DUNGEON_DASH.recharge / FIXED_STEP) : 0;
    buttons.forEach(({button, caption, cooldownRing, key}, i) => {
      const empty = i < 3 && !currentIds[i];
      const cooldown = values[i] ?? 0;
      const remaining = i === 4 ? reuse : i === 3 ? dashRemaining : empty ? 0 : state.cooldownRemaining[i];
      const recharging = cooldown > 0 || i === 3 && dashEmpty;
      if (liveCombat) button.toggleAttribute('data-p2-petrified', empty || recharging || i === 4 && flaskLocked);
      if (cooldownRing) {
        cooldownRing.hidden = remaining <= 0;
        if (remaining > 0) cooldownRing.style.setProperty('--p3-cooldown-remaining', `${Math.min(remaining, 1) * 100}%`);
      }
      const label = i === 3 ? String(state.dashCharges) : i === 4 ? charge
        : !empty && cooldown ? format('p3Seconds', decimal.format(cooldown)) : '';
      const shortcut = shortcutKeys[i];
      const prefix = touch ? t(key) : shortcut ? t(shortcut) : shortcuts[i];
      const value = liveCombat && i === 4 ? label : label ? (touch && i !== 3 ? label : prefix + ' · ' + label) : prefix;
      if (caption.textContent !== value) caption.textContent = value;
      if (i === 4 && resources) {
        const title = t('dungeonFlask') + ' · ' + label;
        if (button.title !== title) {
          button.title = title;
          button.setAttribute('aria-label', title);
        }
      }
      button.toggleAttribute('data-recharging', recharging);
    });
  }

  function markWorldOverlap(player: Point, margin: number) {
    for (const {element, rect} of bounds) {
      const x = Math.max(rect.x, Math.min(rect.x + rect.width, player.x));
      const y = Math.max(rect.y, Math.min(rect.y + rect.height, player.y));
      element.toggleAttribute('data-world-overlap', (player.x - x) ** 2 + (player.y - y) ** 2 < margin ** 2);
    }
  }

  return { controls, cancel, joystick, draw, readBounds, markWorldOverlap, updateSkills,
    destroy() { observer.disconnect(); } };
}

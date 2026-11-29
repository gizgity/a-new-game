import { mountDungeonExpeditionFixture } from './game/dungeon/expeditionApp';

mountDungeonExpeditionFixture(document.querySelector<HTMLElement>('#app')!, undefined, {
  experienceP6: true,
});

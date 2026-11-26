const playtest = new URLSearchParams(location.search).get('playtest');
if (playtest === 'dungeon-p3' || playtest === 'dungeon-p2') {
  void Promise.all([import('./playtest/dungeonFixture'), import('./playtest/dungeonActionFixture')]).then(([world, actions]) =>
    world.mountDungeonFixture(document.querySelector<HTMLElement>('#app')!, undefined, actions, playtest === 'dungeon-p2'));
} else if (playtest === 'dungeon-p1') {
  void import('./playtest/dungeonFixture').then(({ mountDungeonFixture }) => mountDungeonFixture(document.querySelector<HTMLElement>('#app')!));
} else {
  void import('./main');
}

import type { DungeonRendererAdapter, RendererKind } from './types';

/**
 * Resolves the requested dungeon renderer from the URL query string (?renderer=three).
 */
export function resolveRendererKind(search?: string): RendererKind {
  const query = search ?? (typeof window !== 'undefined' ? window.location.search : '');
  return new URLSearchParams(query).get('renderer') === 'three' ? 'three' : 'phaser';
}

/**
 * Dynamically imports and instantiates the adapter for the selected renderer kind.
 */
export async function createDungeonRendererAdapter(kind: RendererKind): Promise<DungeonRendererAdapter> {
  if (kind === 'three') {
    const { ThreeDungeonAdapter } = await import('./three/ThreeDungeonAdapter');
    return new ThreeDungeonAdapter();
  }
  const { PhaserDungeonAdapter } = await import('./phaser/PhaserDungeonAdapter');
  return new PhaserDungeonAdapter();
}

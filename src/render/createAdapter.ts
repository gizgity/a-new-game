import type { DungeonRendererAdapter, RendererKind } from './types';

/**
 * Resolves the active dungeon renderer (Three.js HD-2D is the sole renderer since H-P6).
 */
export function resolveRendererKind(_search?: string): RendererKind {
  return 'three';
}

/**
 * Dynamically imports and instantiates the Three.js HD-2D dungeon renderer adapter.
 */
export async function createDungeonRendererAdapter(_kind: RendererKind = 'three'): Promise<DungeonRendererAdapter> {
  const { ThreeDungeonAdapter } = await import('./three/ThreeDungeonAdapter');
  return new ThreeDungeonAdapter();
}

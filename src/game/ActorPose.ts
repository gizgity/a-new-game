export type ArtDirection = 'south' | 'east' | 'north' | 'west';
export type ArtPose = 'idle' | 'move' | 'windup' | 'attack' | 'recovery' | 'hit' | 'death';

export const PLAYER_WALK_PHASE_PER_PIXEL = 0.085;

export function playerWalkArt(phase: number): { pose: 'idle' | 'move'; bob: number } {
  const step = Math.sin(phase);
  return { pose: step >= 0 ? 'move' : 'idle', bob: -Math.abs(step) * 1.2 };
}

/** Facing in the ground plane; never rotate a standing 3/4 sprite flat around Z. */
export function artDirection(angle: number): ArtDirection {
  const x = Math.cos(angle), y = Math.sin(angle);
  return Math.abs(x) >= Math.abs(y) ? (x >= 0 ? 'east' : 'west') : (y >= 0 ? 'south' : 'north');
}

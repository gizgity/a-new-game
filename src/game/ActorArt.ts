import { artDirection } from './ActorPose';

export const ACTOR_TEXTURE = 'occult-actors';
export type ActorKind = 'player' | 'grunt' | 'archer' | 'volatile' | 'bulwark' | 'boss';
export const ART_SIZE = { player: 40, grunt: 36, archer: 38, volatile: 36, bulwark: 50, boss: 76 } as const;

export function actorFrame(kind: ActorKind, angle: number, pose: string): string {
  return `${kind}/${artDirection(angle)}/${pose}`;
}

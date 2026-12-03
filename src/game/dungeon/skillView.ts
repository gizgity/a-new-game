import { ACTOR_TEXTURE, actorFrame } from '../ActorArt';
import { artDirection } from '../ActorPose';
import type { DungeonSkillFrame } from './skillPresentation';

const skillTexture = 'dungeon-p3-skills';
const poses = {
  A1: { prepare: 'windup', commit: 'attack' },
  A2: { prepare: 'shoot', commit: 'shoot' },
  A3: { prepare: '+deploy', commit: '+pulse' },
  A4: { prepare: 'shoot', channel: '+channel' },
  A5: { prepare: '+deploy', commit: '+cast' },
  A6: { prepare: 'idle', commit: '+deploy' },
  A7: { commit: 'recovery' },
  A8: { prepare: 'idle', commit: '+deploy' },
  A9: { prepare: 'windup', commit: '+pulse', channel: '+pulse' },
  A10: { prepare: 'shoot', commit: 'shoot' },
  A11: { prepare: '+deploy', commit: '+cast' },
  A12: { prepare: 'idle', commit: '+deploy' },
};
type PoseStage = NonNullable<DungeonSkillFrame['pose']>['stage'];

export function dungeonPoseFrame(pose: NonNullable<DungeonSkillFrame['pose']>) {
  const mapping: Partial<Record<PoseStage, string>> = poses[pose.id];
  const key = mapping[pose.stage] ?? 'recovery';
  return key.startsWith('+')
    ? { texture: skillTexture, frame: `player/${artDirection(pose.angle)}/${key.slice(1)}` }
    : { texture: ACTOR_TEXTURE, frame: actorFrame('player', pose.angle, key) };
}

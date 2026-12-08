import { Euler, Quaternion, Vector3, type Bone, type Group } from 'three';
import type { MixamoBoneRefs } from './StylizedAvatar';

export interface BonePoseTargets {
  hipsZ: number;
  spineX: number;
  spineY: number;
  spineZ: number;
  headX: number;
  headY: number;
  leftThighX: number;
  rightThighX: number;
  leftKneeX: number;
  rightKneeX: number;
  leftArmX: number;
  rightArmX: number;
  leftArmZ: number;
  rightArmZ: number;
  rightArmY: number;
  leftElbowX: number;
  rightElbowX: number;
  rightElbowY: number;
  rightElbowZ: number;
}

export function createNeutralBonePose(): BonePoseTargets {
  return {
    hipsZ: 0,
    spineX: 0,
    spineY: 0,
    spineZ: 0,
    headX: 0,
    headY: 0,
    leftThighX: 0,
    rightThighX: 0,
    leftKneeX: 0,
    rightKneeX: 0,
    leftArmX: 0,
    rightArmX: 0,
    leftArmZ: 0.06,
    rightArmZ: -0.06,
    rightArmY: 0,
    leftElbowX: 0,
    rightElbowX: 0,
    rightElbowY: 0,
    rightElbowZ: 0,
  };
}

export function blendBonePose(current: BonePoseTargets, target: BonePoseTargets, factor: number): void {
  const keys = Object.keys(current) as Array<keyof BonePoseTargets>;
  for (const key of keys) {
    current[key] += (target[key] - current[key]) * factor;
  }
}

export class BoneAnimatorScratch {
  readonly rootQ = new Quaternion();
  readonly parentQ = new Quaternion();
  readonly parentModelQ = new Quaternion();
  readonly euler = new Euler(0, 0, 0, 'YXZ');
  readonly deltaQ = new Quaternion();
  readonly localDeltaQ = new Quaternion();
  readonly handPos = new Vector3();
}

function applyModelSpaceDelta(
  bone: Bone | null,
  glbMotion: Group,
  rx: number,
  ry: number,
  rz: number,
  scratch: BoneAnimatorScratch,
): void {
  if (!bone) return;
  if (Math.abs(rx) < 0.0005 && Math.abs(ry) < 0.0005 && Math.abs(rz) < 0.0005) return;

  glbMotion.getWorldQuaternion(scratch.rootQ);
  if (bone.parent) {
    bone.parent.getWorldQuaternion(scratch.parentQ);
    scratch.parentModelQ.copy(scratch.rootQ).invert().multiply(scratch.parentQ);
  } else {
    scratch.parentModelQ.identity();
  }

  scratch.euler.set(rx, ry, rz, 'YXZ');
  scratch.deltaQ.setFromEuler(scratch.euler);
  scratch.localDeltaQ
    .copy(scratch.parentModelQ)
    .invert()
    .multiply(scratch.deltaQ)
    .multiply(scratch.parentModelQ);
  bone.quaternion.premultiply(scratch.localDeltaQ);
}

export function applyMixamoBonePose({
  glbMotion,
  bones,
  restQuaternions,
  pose,
  idleBlend,
  scratch,
}: {
  readonly glbMotion: Group;
  readonly bones: MixamoBoneRefs;
  readonly restQuaternions?: ReadonlyMap<Bone, Quaternion>;
  readonly pose: BonePoseTargets;
  readonly idleBlend: number;
  readonly scratch: BoneAnimatorScratch;
}): void {
  // Blend the current mixer clip pose softly back toward rest proportions before overlaying procedural motion.
  if (restQuaternions && idleBlend < 0.999) {
    const restAlpha = Math.max(0, Math.min(1, 1 - idleBlend));
    for (const [bone, restQ] of restQuaternions) {
      bone.quaternion.slerp(restQ, restAlpha);
    }
  }

  glbMotion.updateMatrixWorld(true);

  applyModelSpaceDelta(bones.hips, glbMotion, 0, 0, pose.hipsZ, scratch);
  applyModelSpaceDelta(bones.spine, glbMotion, pose.spineX, pose.spineY, pose.spineZ, scratch);
  bones.spine?.updateMatrixWorld(true);

  applyModelSpaceDelta(bones.head, glbMotion, pose.headX, pose.headY, 0, scratch);

  applyModelSpaceDelta(bones.leftUpLeg, glbMotion, pose.leftThighX, 0, 0, scratch);
  applyModelSpaceDelta(bones.rightUpLeg, glbMotion, pose.rightThighX, 0, 0, scratch);
  bones.leftUpLeg?.updateMatrixWorld(true);
  bones.rightUpLeg?.updateMatrixWorld(true);

  applyModelSpaceDelta(bones.leftLeg, glbMotion, pose.leftKneeX, 0, 0, scratch);
  applyModelSpaceDelta(bones.rightLeg, glbMotion, pose.rightKneeX, 0, 0, scratch);

  applyModelSpaceDelta(bones.leftArm, glbMotion, pose.leftArmX, 0, pose.leftArmZ, scratch);
  applyModelSpaceDelta(bones.rightArm, glbMotion, pose.rightArmX, pose.rightArmY, pose.rightArmZ, scratch);
  bones.leftArm?.updateMatrixWorld(true);
  bones.rightArm?.updateMatrixWorld(true);

  applyModelSpaceDelta(bones.leftForeArm, glbMotion, pose.leftElbowX, 0, 0, scratch);
  applyModelSpaceDelta(bones.rightForeArm, glbMotion, pose.rightElbowX, pose.rightElbowY, pose.rightElbowZ, scratch);

  glbMotion.updateMatrixWorld(true);
}

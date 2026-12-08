import { useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Vector3, type Group } from 'three';
import {
  applyMixamoBonePose,
  blendBonePose,
  BoneAnimatorScratch,
  createNeutralBonePose,
} from '../mesa1/ui/avatarBoneAnimator';
import { DefensorAvatarModel } from '../mesa1/ui/DefensorAvatarModel';
import type { AvatarAppearance, AvatarJointRefs } from '../mesa1/ui/StylizedAvatar';
import { playSip, playStep } from '../shared/audio/officeSfx';
import {
  computeRoomWalkPath,
  findClosestRoomStation,
  resolveWalkablePositionInRoom,
  type RoomLayoutConfig,
  type RoomPoint2D,
} from './roomNavigation';

const DEFAULT_AVATAR_APPEARANCE: AvatarAppearance = {
  presentation: 'woman',
  skinTone: 'medium',
  hair: 'curly',
  outfit: 'navy',
};

const MAX_WALK_SPEED = 3.35;
const ACCEL_RATE = 11.5;
const DECEL_RATE = 14.5;
const STEP_RADS_PER_UNIT = 3.05;
const COFFEE_DRINK_DURATION = 2.55;
const CELEBRATION_DANCE_DURATION = 3.0;
const IDLE_FIDGET_THRESHOLD_SEC = 18;
const IDLE_SIT_THRESHOLD_SEC = 60;
const COFFEE_CAMERA_THREE_QUARTER_YAW = 0.45;

type WalkDirectionKey = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type CoffeeState = 'NONE' | 'WALKING' | 'DRINKING';
type SitState = 'NONE' | 'WALKING_TO_CHAIR' | 'SLIDING_IN' | 'SEATED';

function mapKeyToWalkDirection(code: string): WalkDirectionKey | null {
  if (code === 'ArrowUp' || code === 'KeyW') return 'UP';
  if (code === 'ArrowDown' || code === 'KeyS') return 'DOWN';
  if (code === 'ArrowLeft' || code === 'KeyA') return 'LEFT';
  if (code === 'ArrowRight' || code === 'KeyD') return 'RIGHT';
  return null;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (isEditableElement(target)) return true;
  return Boolean(target.closest('button, a, summary, [role="button"]'));
}

function wrapAngleDelta(diff: number): number {
  let wrapped = diff;
  while (wrapped > Math.PI) wrapped -= Math.PI * 2;
  while (wrapped < -Math.PI) wrapped += Math.PI * 2;
  return wrapped;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function resolveSeatPose(
  sitState: SitState,
  sitBlend: number,
  seatX: number,
  seatZ: number,
  yaw: number,
): { y: number; x: number; z: number; yaw: number } {
  const blend = sitState === 'SEATED' ? 1 : sitBlend;
  return {
    y: -0.34 * blend,
    x: seatX + (0.04 * blend),
    z: seatZ,
    yaw: yaw + wrapAngleDelta(Math.PI - yaw) * blend,
  };
}

export interface RoomAvatarRigProps<Id extends string> {
  readonly layout: RoomLayoutConfig<Id>;
  readonly targetPoint: Id | null;
  readonly completedCount: number;
  readonly celebrateTargetCount?: number;
  readonly arrivalRequest?: { readonly pointId: Id; readonly seq: number } | null;
  readonly coffeeRequestSeq?: number;
  readonly appearance?: AvatarAppearance;
  readonly idleAnimated?: boolean;
  readonly keyboardEnabled?: boolean;
  readonly reducedMotion?: boolean;
  readonly onMugHeldChange?: (held: boolean) => void;
  readonly onProximityPoint?: (pointId: Id) => void;
  readonly onActivatePoint?: (pointId: Id) => void;
}

export function RoomAvatarRig<Id extends string>({
  layout,
  targetPoint,
  completedCount,
  celebrateTargetCount = 3,
  arrivalRequest = null,
  coffeeRequestSeq = 0,
  appearance = DEFAULT_AVATAR_APPEARANCE,
  idleAnimated = true,
  keyboardEnabled = true,
  reducedMotion = false,
  onMugHeldChange,
  onProximityPoint,
  onActivatePoint,
}: RoomAvatarRigProps<Id>): React.JSX.Element {
  const rig = useRef<Group>(null);
  const jointRefs = useRef<AvatarJointRefs>({
    glbMotion: null,
    mixamoBones: undefined,
    restQuaternions: undefined,
    mixer: null,
    idleAction: null,
    torso: null,
    head: null,
    leftLeg: null,
    rightLeg: null,
    leftArm: null,
    rightArm: null,
    handCup: null,
    steam: null,
  });
  const bonePoseRef = useRef(createNeutralBonePose());
  const animatorScratch = useMemo(() => new BoneAnimatorScratch(), []);
  const walkPhase = useRef(0);
  const lastStride = useRef(0);
  const manualWalk = useRef(false);
  const velocityRef = useRef({ x: 0, z: 0 });
  const waypointsRef = useRef<Array<RoomPoint2D>>([]);
  const finalFacingRef = useRef(0);
  const pendingArrivalPointRef = useRef<Id | null>(null);
  const lastProximity = useRef<Id | null>(targetPoint);
  const lastActivityMs = useRef(Date.now());
  const coffeeStateRef = useRef<CoffeeState>('NONE');
  const coffeeTimerRef = useRef(0);
  const sipPlayedRef = useRef(false);
  const danceActiveRef = useRef(false);
  const danceTimerRef = useRef(0);
  const danceAnchorRef = useRef<{ x: number; z: number } | null>(null);
  const celebratedCompletionRef = useRef(false);
  const sitStateRef = useRef<SitState>('NONE');
  const sitBlendRef = useRef(0);
  const pressedKeys = useRef(new Set<WalkDirectionKey>());
  const camDirScratch = useMemo(() => new Vector3(), []);
  const invalidate = useThree((state) => (state as { invalidate?: () => void }).invalidate);
  const lastHandledCoffeeSeq = useRef(coffeeRequestSeq);
  const lastHandledArrivalSeq = useRef(arrivalRequest?.seq ?? 0);

  const initialPos = useMemo(
    () => (targetPoint ? layout.points[targetPoint].avatarPosition : layout.overview.avatarPosition),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const setMugHeld = useCallback(
    (held: boolean): void => {
      onMugHeldChange?.(held);
    },
    [onMugHeldChange],
  );

  const cancelCoffeeEgg = useCallback((): void => {
    if (coffeeStateRef.current !== 'NONE') {
      coffeeStateRef.current = 'NONE';
      coffeeTimerRef.current = 0;
      sipPlayedRef.current = false;
      setMugHeld(false);
    }
    if (jointRefs.current.handCup) jointRefs.current.handCup.visible = false;
    if (jointRefs.current.steam) jointRefs.current.steam.visible = false;
  }, [setMugHeld]);

  const cancelDance = useCallback((): void => {
    if (danceActiveRef.current) {
      danceActiveRef.current = false;
      danceTimerRef.current = 0;
      danceAnchorRef.current = null;
    }
  }, []);

  const buildPathFromRig = useCallback(
    (gx: number, gz: number): Array<RoomPoint2D> => {
      const curX = rig.current?.position.x ?? gx;
      const curZ = rig.current?.position.z ?? gz;
      if (layout.chairSit && (sitStateRef.current === 'SLIDING_IN' || sitStateRef.current === 'SEATED')) {
        const [ax, , az] = layout.chairSit.approach;
        return [[ax, az], ...computeRoomWalkPath(ax, az, gx, gz, layout.obstacles, layout.corridorWaypoints)];
      }
      return [...computeRoomWalkPath(curX, curZ, gx, gz, layout.obstacles, layout.corridorWaypoints)];
    },
    [layout],
  );

  const cancelSit = useCallback((): void => {
    if (sitStateRef.current !== 'NONE') {
      sitStateRef.current = 'NONE';
      sitBlendRef.current = 0;
    }
  }, []);

  const beginChairSit = useCallback((): void => {
    if (reducedMotion || !layout.chairSit) return;
    cancelCoffeeEgg();
    cancelDance();
    const [ax, , az] = layout.chairSit.approach;
    waypointsRef.current = [...computeRoomWalkPath(rig.current?.position.x ?? ax, rig.current?.position.z ?? az, ax, az, layout.obstacles, layout.corridorWaypoints)];
    finalFacingRef.current = layout.chairSit.facing;
    sitStateRef.current = 'WALKING_TO_CHAIR';
    sitBlendRef.current = 0;
    invalidate?.();
  }, [cancelCoffeeEgg, cancelDance, invalidate, layout, reducedMotion]);

  const beginCelebrationDance = useCallback((): void => {
    if (reducedMotion) return;
    cancelCoffeeEgg();
    cancelSit();
    waypointsRef.current = [];
    velocityRef.current.x = 0;
    velocityRef.current.z = 0;
    pendingArrivalPointRef.current = null;
    danceAnchorRef.current = { x: rig.current?.position.x ?? 0, z: rig.current?.position.z ?? 0 };
    danceActiveRef.current = true;
    danceTimerRef.current = 0;
    lastActivityMs.current = Date.now();
    invalidate?.();
  }, [cancelCoffeeEgg, cancelSit, invalidate, reducedMotion]);

  const triggerCoffeeWalk = useCallback((): void => {
    if (reducedMotion || !layout.coffeeStand) return;
    cancelDance();
    cancelSit();
    pendingArrivalPointRef.current = null;
    const [gx, , gz] = layout.coffeeStand.position;
    waypointsRef.current = buildPathFromRig(gx, gz);
    finalFacingRef.current = layout.coffeeStand.facing;
    coffeeStateRef.current = 'WALKING';
    coffeeTimerRef.current = 0;
    sipPlayedRef.current = false;
    setMugHeld(false);
    lastActivityMs.current = Date.now();
    invalidate?.();
  }, [buildPathFromRig, cancelDance, cancelSit, invalidate, layout.coffeeStand, reducedMotion, setMugHeld]);

  useEffect(() => {
    if (coffeeRequestSeq !== lastHandledCoffeeSeq.current) {
      lastHandledCoffeeSeq.current = coffeeRequestSeq;
      triggerCoffeeWalk();
    }
  }, [coffeeRequestSeq, triggerCoffeeWalk]);

  useEffect(() => {
    if (arrivalRequest && arrivalRequest.seq !== lastHandledArrivalSeq.current) {
      lastHandledArrivalSeq.current = arrivalRequest.seq;
      const pointId = arrivalRequest.pointId;
      manualWalk.current = false;
      cancelCoffeeEgg();
      cancelDance();
      cancelSit();
      pendingArrivalPointRef.current = pointId;
      const [gx, , gz] = layout.points[pointId].avatarPosition;
      const curX = rig.current?.position.x ?? gx;
      const curZ = rig.current?.position.z ?? gz;
      if (reducedMotion) {
        if (rig.current) {
          rig.current.position.set(gx, 0, gz);
          rig.current.rotation.y = layout.points[pointId].avatarFacing;
        }
        waypointsRef.current = [];
        pendingArrivalPointRef.current = null;
        lastProximity.current = pointId;
        onActivatePoint?.(pointId);
        return;
      }
      if (Math.hypot(gx - curX, gz - curZ) < 0.28) {
        waypointsRef.current = [];
        pendingArrivalPointRef.current = null;
        lastProximity.current = pointId;
        onActivatePoint?.(pointId);
        return;
      }
      waypointsRef.current = buildPathFromRig(gx, gz);
      finalFacingRef.current = layout.points[pointId].avatarFacing;
      invalidate?.();
    }
  }, [arrivalRequest, buildPathFromRig, cancelCoffeeEgg, cancelDance, cancelSit, invalidate, layout.points, onActivatePoint, reducedMotion]);

  useEffect(() => {
    if (completedCount >= celebrateTargetCount && !celebratedCompletionRef.current) {
      celebratedCompletionRef.current = true;
      beginCelebrationDance();
    } else if (completedCount < celebrateTargetCount) {
      celebratedCompletionRef.current = false;
    }
  }, [beginCelebrationDance, celebrateTargetCount, completedCount]);

  useEffect(() => {
    if (!targetPoint) return;
    manualWalk.current = false;
    cancelCoffeeEgg();
    cancelDance();
    cancelSit();
    const goal = layout.points[targetPoint].avatarPosition;
    const facing = layout.points[targetPoint].avatarFacing;
    finalFacingRef.current = facing;
    lastProximity.current = targetPoint;
    if (reducedMotion) {
      waypointsRef.current = [];
      if (rig.current) {
        rig.current.position.set(goal[0], goal[1], goal[2]);
        rig.current.rotation.y = facing;
      }
      invalidate?.();
      return;
    }
    waypointsRef.current = buildPathFromRig(goal[0], goal[2]);
    invalidate?.();
  }, [buildPathFromRig, cancelCoffeeEgg, cancelDance, cancelSit, invalidate, layout.points, reducedMotion, targetPoint]);

  useEffect(() => {
    if (!keyboardEnabled || typeof window === 'undefined') return undefined;
    const keys = pressedKeys.current;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isEditableElement(event.target)) return;

      if (event.code === 'KeyC') {
        triggerCoffeeWalk();
        return;
      }
      if (event.code === 'KeyB') {
        beginCelebrationDance();
        return;
      }

      const direction = mapKeyToWalkDirection(event.code);
      if (direction) {
        event.preventDefault();
        keys.add(direction);
        manualWalk.current = true;
        cancelCoffeeEgg();
        cancelDance();
        cancelSit();
        pendingArrivalPointRef.current = null;
        waypointsRef.current = [];
        lastActivityMs.current = Date.now();
        invalidate?.();
        return;
      }

      if ((event.code === 'Enter' || event.code === 'Space') && !isInteractiveElement(event.target)) {
        if (!rig.current || !onActivatePoint) return;
        const nearby = findClosestRoomStation(rig.current.position.x, rig.current.position.z, layout.points, 2.0);
        if (nearby) {
          event.preventDefault();
          onActivatePoint(nearby);
        }
      }
    };

    const handleKeyUp = (event: KeyboardEvent): void => {
      const direction = mapKeyToWalkDirection(event.code);
      if (direction) keys.delete(direction);
    };

    const clearKeys = (): void => {
      keys.clear();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearKeys);
    return () => {
      keys.clear();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearKeys);
    };
  }, [beginCelebrationDance, cancelCoffeeEgg, cancelDance, cancelSit, invalidate, keyboardEnabled, layout.points, onActivatePoint, triggerCoffeeWalk]);

  useFrame((state, delta) => {
    const group = rig.current;
    if (!group) return;
    const dt = Math.min(delta, 0.05);
    const joints = jointRefs.current;
    if (joints.mixer) joints.mixer.update(dt);
    const t = state.clock.elapsedTime;
    const activeKeys = pressedKeys.current;

    let moveX = 0;
    let moveZ = 0;
    if (keyboardEnabled && activeKeys.size > 0) {
      state.camera.getWorldDirection(camDirScratch);
      camDirScratch.y = 0;
      const len = Math.hypot(camDirScratch.x, camDirScratch.z);
      const fwdX = len > 0.001 ? camDirScratch.x / len : -0.5;
      const fwdZ = len > 0.001 ? camDirScratch.z / len : -0.866;
      const rightX = -fwdZ;
      const rightZ = fwdX;
      if (activeKeys.has('UP')) { moveX += fwdX; moveZ += fwdZ; }
      if (activeKeys.has('DOWN')) { moveX -= fwdX; moveZ -= fwdZ; }
      if (activeKeys.has('LEFT')) { moveX -= rightX; moveZ -= rightZ; }
      if (activeKeys.has('RIGHT')) { moveX += rightX; moveZ += rightZ; }
    }

    const inputLen = Math.hypot(moveX, moveZ);
    const hasManualInput = inputLen > 0.001;
    let targetVx = 0;
    let targetVz = 0;

    if (hasManualInput) {
      targetVx = (moveX / inputLen) * MAX_WALK_SPEED;
      targetVz = (moveZ / inputLen) * MAX_WALK_SPEED;
      lastActivityMs.current = Date.now();
    } else if (!manualWalk.current && waypointsRef.current.length > 0) {
      const [wx, wz] = waypointsRef.current[0];
      const dx = wx - group.position.x;
      const dz = wz - group.position.z;
      const dist = Math.hypot(dx, dz);
      const isFinalWp = waypointsRef.current.length === 1;
      const threshold = isFinalWp ? 0.08 : 0.24;

      if (dist <= threshold) {
        if (isFinalWp) {
          group.position.x = wx;
          group.position.z = wz;
          waypointsRef.current.shift();
          velocityRef.current.x = 0;
          velocityRef.current.z = 0;
          if (sitStateRef.current === 'WALKING_TO_CHAIR') {
            sitStateRef.current = 'SLIDING_IN';
            sitBlendRef.current = 0;
          }
          if (coffeeStateRef.current === 'WALKING') {
            coffeeStateRef.current = 'DRINKING';
            coffeeTimerRef.current = 0;
            sipPlayedRef.current = false;
            setMugHeld(true);
            group.rotation.y = layout.coffeeStand?.facing ?? group.rotation.y;
          }
          if (pendingArrivalPointRef.current) {
            const arrivedId = pendingArrivalPointRef.current;
            pendingArrivalPointRef.current = null;
            onActivatePoint?.(arrivedId);
          }
        } else {
          waypointsRef.current.shift();
        }
      }

      if (waypointsRef.current.length > 0) {
        const [nwx, nwz] = waypointsRef.current[0];
        const ndx = nwx - group.position.x;
        const ndz = nwz - group.position.z;
        const ndist = Math.hypot(ndx, ndz);
        if (ndist > 0.001) {
          const speedScale = waypointsRef.current.length === 1 && ndist < 0.5 ? Math.max(0.45, ndist / 0.5) : 1;
          targetVx = (ndx / ndist) * MAX_WALK_SPEED * speedScale;
          targetVz = (ndz / ndist) * MAX_WALK_SPEED * speedScale;
        }
      }
      lastActivityMs.current = Date.now();
    }

    const vel = velocityRef.current;
    const hasDesiredMove = Math.hypot(targetVx, targetVz) > 0.01;
    const rate = hasDesiredMove ? ACCEL_RATE : DECEL_RATE;
    const blend = 1 - Math.exp(-rate * dt);
    vel.x += (targetVx - vel.x) * blend;
    vel.z += (targetVz - vel.z) * blend;
    if (!hasDesiredMove && Math.hypot(vel.x, vel.z) < 0.025) {
      vel.x = 0;
      vel.z = 0;
    }

    const curSpeed = Math.hypot(vel.x, vel.z);
    if (curSpeed > 0.015) {
      const nextX = group.position.x + vel.x * dt;
      const nextZ = group.position.z + vel.z * dt;
      if (hasManualInput) {
        const [rx, rz] = resolveWalkablePositionInRoom(nextX, nextZ, group.position.x, group.position.z, layout.bounds, layout.obstacles);
        group.position.x = rx;
        group.position.z = rz;
      } else {
        group.position.x = nextX;
        group.position.z = nextZ;
      }
    }

    let desiredYaw = group.rotation.y;
    if (curSpeed > 0.14) {
      desiredYaw = Math.atan2(vel.x, vel.z);
    } else if (danceActiveRef.current) {
      desiredYaw = wrapAngleDelta(Math.sin(danceTimerRef.current * 4.2) * 0.42);
    } else if (coffeeStateRef.current === 'DRINKING') {
      const targetCamYaw = Math.atan2(state.camera.position.x - group.position.x, state.camera.position.z - group.position.z);
      desiredYaw = targetCamYaw - COFFEE_CAMERA_THREE_QUARTER_YAW;
    } else if (sitStateRef.current === 'SLIDING_IN' || sitStateRef.current === 'SEATED') {
      desiredYaw = layout.chairSit?.facing ?? group.rotation.y;
    } else if (!manualWalk.current && waypointsRef.current.length === 0) {
      desiredYaw = finalFacingRef.current;
    }
    const yawDiff = wrapAngleDelta(desiredYaw - group.rotation.y);
    group.rotation.y += yawDiff * Math.min(1, dt * 11);

    if (keyboardEnabled && manualWalk.current && curSpeed > 0.05) {
      const nearby = findClosestRoomStation(group.position.x, group.position.z, layout.points, 1.75);
      if (nearby && nearby !== lastProximity.current) {
        lastProximity.current = nearby;
        onProximityPoint?.(nearby);
      } else if (!nearby) {
        lastProximity.current = null;
      }
    }

    if (coffeeStateRef.current === 'DRINKING') {
      coffeeTimerRef.current += dt;
      if (coffeeTimerRef.current >= 0.45 && !sipPlayedRef.current) {
        sipPlayedRef.current = true;
        playSip();
      }
      if (coffeeTimerRef.current >= COFFEE_DRINK_DURATION) {
        cancelCoffeeEgg();
      }
    }

    if (danceActiveRef.current) {
      danceTimerRef.current += dt;
      const anchor = danceAnchorRef.current;
      if (anchor) {
        group.position.x = anchor.x + Math.sin(danceTimerRef.current * 4.2) * 0.12;
        group.position.z = anchor.z + Math.cos(danceTimerRef.current * 8.4) * 0.04;
      }
      if (danceTimerRef.current >= CELEBRATION_DANCE_DURATION) {
        if (anchor) {
          group.position.x = anchor.x;
          group.position.z = anchor.z;
        }
        cancelDance();
      }
    }

    if (sitStateRef.current === 'SLIDING_IN' && layout.chairSit) {
      sitBlendRef.current = Math.min(1, sitBlendRef.current + dt * 1.6);
      const [ax, , az] = layout.chairSit.approach;
      const [sx, , sz] = layout.chairSit.seat;
      group.position.x = ax + (sx - ax) * sitBlendRef.current;
      group.position.z = az + (sz - az) * sitBlendRef.current;
      if (sitBlendRef.current >= 1) {
        sitStateRef.current = 'SEATED';
      }
    }

    const idleSec = (Date.now() - lastActivityMs.current) / 1000;
    if (
      idleAnimated &&
      !reducedMotion &&
      layout.chairSit &&
      curSpeed <= 0.02 &&
      waypointsRef.current.length === 0 &&
      coffeeStateRef.current === 'NONE' &&
      !danceActiveRef.current &&
      sitStateRef.current === 'NONE' &&
      !hasManualInput &&
      idleSec >= IDLE_SIT_THRESHOLD_SEC
    ) {
      beginChairSit();
    }

    const walkRatio = Math.min(1, curSpeed / MAX_WALK_SPEED);
    if (walkRatio > 0.04) {
      walkPhase.current += curSpeed * STEP_RADS_PER_UNIT * dt;
      const strideCount = Math.floor(walkPhase.current / Math.PI);
      if (strideCount !== lastStride.current) {
        lastStride.current = strideCount;
        playStep();
      }
    } else {
      walkPhase.current = 0;
      lastStride.current = 0;
    }

    const phase = walkPhase.current;
    const isDrinking = coffeeStateRef.current === 'DRINKING';
    const isDancing = danceActiveRef.current;
    const isSitting = sitStateRef.current === 'SLIDING_IN' || sitStateRef.current === 'SEATED';

    if (joints.glbMotion) {
      const targetPose = createNeutralBonePose();
      const limbLerp = 1 - Math.exp(-dt * 14);
      let glbY = 0;
      let glbXRot = 0;
      let glbZRot = 0;

      if (walkRatio > 0.04) {
        const stride = Math.sin(phase);
        targetPose.leftThighX = -0.52 * stride * walkRatio;
        targetPose.rightThighX = 0.52 * stride * walkRatio;
        targetPose.leftKneeX = (Math.max(0, Math.sin(phase - 0.55)) * 0.62 + 0.06) * walkRatio;
        targetPose.rightKneeX = (Math.max(0, -Math.sin(phase - 0.55)) * 0.62 + 0.06) * walkRatio;
        targetPose.leftArmX = 0.64 * stride * walkRatio;
        targetPose.rightArmX = -0.64 * stride * walkRatio;
        targetPose.leftArmZ = 0.06 + 0.02 * walkRatio;
        targetPose.rightArmZ = -0.06 - 0.02 * walkRatio;
        targetPose.leftElbowX = (-0.22 - Math.max(0, -stride) * 0.18) * walkRatio;
        targetPose.rightElbowX = (-0.22 - Math.max(0, stride) * 0.18) * walkRatio;
        targetPose.spineX = 0.07 * walkRatio;
        targetPose.spineZ = stride * 0.04 * walkRatio;
        targetPose.hipsZ = -stride * 0.03 * walkRatio;
        targetPose.headX = -0.03 * walkRatio;
        glbY = Math.abs(Math.sin(phase)) * 0.038 * walkRatio;
        glbZRot = stride * 0.028 * walkRatio;
        glbXRot = 0.04 * walkRatio;
      } else if (isDrinking) {
        const cTime = coffeeTimerRef.current;
        const liftUp = smoothstep(0.0, 0.55, cTime);
        const putDown = 1 - smoothstep(1.95, COFFEE_DRINK_DURATION, cTime);
        const drinkPose = Math.min(liftUp, putDown);
        targetPose.rightArmX = -1.08 * drinkPose;
        targetPose.rightArmZ = -0.04 * drinkPose - 0.07 * (1 - drinkPose);
        targetPose.rightArmY = 0.68 * drinkPose;
        targetPose.rightElbowX = -1.15 * drinkPose;
        targetPose.rightElbowY = 0.32 * drinkPose;
        targetPose.rightElbowZ = -0.38 * drinkPose;
        targetPose.leftArmZ = 0.07;
        targetPose.headX = 0.08 * drinkPose;
        targetPose.headY = -0.06 * drinkPose;
        targetPose.spineX = -0.02 * drinkPose;
      } else if (isDancing) {
        const dTime = danceTimerRef.current;
        const fadeIn = smoothstep(0.0, 0.25, dTime);
        const fadeOut = 1 - smoothstep(CELEBRATION_DANCE_DURATION - 0.35, CELEBRATION_DANCE_DURATION, dTime);
        const amp = Math.min(fadeIn, fadeOut);
        const beat = dTime * Math.PI * 3.4;
        targetPose.leftThighX = (-0.28 + Math.sin(beat) * 0.26) * amp;
        targetPose.rightThighX = (-0.28 - Math.sin(beat) * 0.26) * amp;
        targetPose.leftKneeX = Math.max(0.08, 0.32 - Math.sin(beat) * 0.28) * amp;
        targetPose.rightKneeX = Math.max(0.08, 0.32 + Math.sin(beat) * 0.28) * amp;
        targetPose.leftArmX = (-1.18 - Math.sin(beat) * 0.22) * amp;
        targetPose.rightArmX = (-1.18 + Math.sin(beat) * 0.22) * amp;
        targetPose.leftArmZ = 0.52 * amp + 0.07 * (1 - amp);
        targetPose.rightArmZ = -0.52 * amp - 0.07 * (1 - amp);
        targetPose.leftElbowX = (-0.56 + Math.cos(beat) * 0.22) * amp;
        targetPose.rightElbowX = (-0.56 - Math.cos(beat) * 0.22) * amp;
        targetPose.hipsZ = Math.sin(beat * 0.5) * 0.08 * amp;
        targetPose.spineZ = -Math.sin(beat * 0.5) * 0.06 * amp;
        targetPose.headX = Math.sin(beat * 2) * 0.09 * amp;
        targetPose.headY = Math.sin(beat) * 0.18 * amp;
        glbY = Math.abs(Math.sin(beat)) * 0.055 * amp;
      } else if (isSitting && layout.chairSit) {
        const sitFactor = sitStateRef.current === 'SEATED' ? 1 : sitBlendRef.current;
        const breath = idleAnimated ? Math.sin(t * 1.8) : 0;
        const seatWorld = resolveSeatPose(
          sitStateRef.current,
          sitBlendRef.current,
          layout.chairSit.seat[0],
          layout.chairSit.seat[2],
          group.rotation.y,
        );
        targetPose.leftThighX = -1.45 * sitFactor;
        targetPose.rightThighX = -1.45 * sitFactor;
        targetPose.leftKneeX = 1.45 * sitFactor;
        targetPose.rightKneeX = 1.45 * sitFactor;
        targetPose.leftArmX = -0.34 * sitFactor;
        targetPose.rightArmX = -0.34 * sitFactor;
        targetPose.leftArmZ = 0.08;
        targetPose.rightArmZ = -0.08;
        targetPose.leftElbowX = -0.78 * sitFactor;
        targetPose.rightElbowX = -0.78 * sitFactor;
        targetPose.spineX = -0.06 * sitFactor + breath * 0.012;
        targetPose.headY = Math.sin(t * 0.45) * 0.16 * sitFactor;
        glbY = Math.max(-0.25 * sitFactor, seatWorld.y + 0.09) + breath * 0.003;
      } else if (idleAnimated) {
        const breath = Math.sin(t * 2.1);
        glbY = breath * 0.005;
        targetPose.spineX = breath * 0.014;
        if (idleSec >= IDLE_FIDGET_THRESHOLD_SEC) {
          targetPose.headY = Math.sin(t * 1.35) * 0.18;
        }
      }

      blendBonePose(bonePoseRef.current, targetPose, limbLerp);
      joints.glbMotion.position.y += (glbY - joints.glbMotion.position.y) * limbLerp;
      joints.glbMotion.rotation.x += (glbXRot - joints.glbMotion.rotation.x) * limbLerp;
      joints.glbMotion.rotation.z += (glbZRot - joints.glbMotion.rotation.z) * limbLerp;

      if (joints.restQuaternions) {
        for (const [bone, restQ] of joints.restQuaternions) {
          bone.quaternion.copy(restQ);
        }
      }
      joints.mixer?.update(dt);

      if (joints.mixamoBones) {
        const isActionActive = walkRatio > 0.04 || isDrinking || isDancing || isSitting;
        applyMixamoBonePose({
          glbMotion: joints.glbMotion,
          bones: joints.mixamoBones,
          restQuaternions: joints.restQuaternions,
          pose: bonePoseRef.current,
          idleBlend: isActionActive ? 0.22 : 0.85,
          scratch: animatorScratch,
        });
      }
    }

    if (isDrinking) {
      const cTime = coffeeTimerRef.current;
      const liftUp = smoothstep(0.0, 0.55, cTime);
      const putDown = 1 - smoothstep(1.95, COFFEE_DRINK_DURATION, cTime);
      const drinkPose = Math.min(liftUp, putDown);

      if (joints.handCup) {
        joints.handCup.visible = true;
        if (joints.glbMotion && joints.mixamoBones?.rightHand) {
          joints.mixamoBones.rightHand.getWorldPosition(animatorScratch.handPos);
          joints.glbMotion.worldToLocal(animatorScratch.handPos);
          joints.handCup.position.set(
            animatorScratch.handPos.x + 0.02 * (1 - drinkPose),
            animatorScratch.handPos.y + 0.03,
            animatorScratch.handPos.z + 0.03,
          );
          joints.handCup.rotation.set(-0.36 * drinkPose, 0, 0.1 * drinkPose);
        } else if (joints.glbMotion) {
          joints.handCup.position.set(
            0.24 + (0.12 - 0.24) * drinkPose,
            0.78 + (1.18 - 0.78) * drinkPose,
            0.14 + (0.23 - 0.14) * drinkPose,
          );
          joints.handCup.rotation.set(-0.36 * drinkPose, 0, 0.16 * drinkPose);
        }
      }
      if (joints.steam) {
        joints.steam.visible = true;
        joints.steam.position.y = 0.14 + Math.sin(t * 6.5) * 0.025;
      }
    } else {
      if (joints.handCup) joints.handCup.visible = false;
      if (joints.steam) joints.steam.visible = false;
    }

    const activeAnimation =
      hasDesiredMove ||
      curSpeed > 0.02 ||
      Math.abs(yawDiff) > 0.01 ||
      waypointsRef.current.length > 0 ||
      coffeeStateRef.current !== 'NONE' ||
      danceActiveRef.current ||
      sitStateRef.current === 'WALKING_TO_CHAIR' ||
      sitStateRef.current === 'SLIDING_IN';
    if (activeAnimation) {
      invalidate?.();
    }
  });

  return (
    <group ref={rig} position={[initialPos[0], initialPos[1], initialPos[2]]}>
      <DefensorAvatarModel appearance={appearance} activePoint={targetPoint} jointRefs={jointRefs} />
    </group>
  );
}

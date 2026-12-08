import { useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Vector3, type Group } from 'three';
import { INTERACTION_POINT_IDS } from '../content/interactionPoints';
import type { InteractionPointId } from '../domain/interactionGraph';
import { playSip, playStep } from '../../shared/audio/officeSfx';
import { OfficeEnvironment } from './OfficeEnvironment';
import { OfficeHotspots } from './OfficeHotspots';
import {
  applyMixamoBonePose,
  blendBonePose,
  BoneAnimatorScratch,
  createNeutralBonePose,
} from './avatarBoneAnimator';
import {
  COFFEE_MUG_STAND_POINT,
  DESK_CHAIR_SIT_POINT,
  computeOfficeWalkPath,
  findClosestOfficeStation,
  getOfficeAvatarFacing,
  getOfficeAvatarPosition,
  getOfficeNavigationSource,
  getOfficeObjectPosition,
  getOfficeOverviewAvatarPosition,
  resolveWalkablePosition,
  setDeskMugHeld,
  subscribeCoffeeEasterEgg,
  subscribeSceneStationArrival,
} from './officePresentation';
import { OfficeCameraRig } from './OfficeCameraRig';
import { DefensorAvatarModel } from './DefensorAvatarModel';
import type { AvatarAppearance, AvatarJointRefs } from './StylizedAvatar';
import { publishOfficeStationTags, type StationTagCoord } from './OfficeStationTags';

export type OfficeCameraMode = 'OVERVIEW' | 'FOCUS';

export interface OfficeSceneContentProps {
  readonly activePoint?: InteractionPointId | null;
  readonly availablePoints?: readonly InteractionPointId[];
  readonly completedPoints?: ReadonlySet<InteractionPointId>;
  readonly neutralStatus?: boolean;
  readonly onSelectPoint?: (pointId: InteractionPointId) => void;
  readonly onSceneSelectPoint?: (pointId: InteractionPointId) => void;
  readonly onProximityPoint?: (pointId: InteractionPointId) => void;
  readonly onActivatePoint?: (pointId: InteractionPointId) => void;
  readonly avatarAppearance?: AvatarAppearance;
  readonly idleAnimated?: boolean;
  readonly cameraMode?: OfficeCameraMode;
  readonly keyboardEnabled?: boolean;
  readonly projectTags?: boolean;
  readonly reducedMotion?: boolean;
}

const DEFAULT_AVATAR_APPEARANCE: AvatarAppearance = {
  presentation: 'woman',
  skinTone: 'medium',
  hair: 'curly',
  outfit: 'navy',
};

const TAG_HEIGHT_OFFSETS: Readonly<Record<InteractionPointId, number>> = {
  INBOX: 1.38,
  DESK: 1.72,
  AREA_DIRECTORY: 1.78,
  ARCHIVE: 2.04,
  LEGAL_LIBRARY: 2.04,
  OUTPUT: 1.54,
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
  const tag = target.tagName;
  return tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY' || target.getAttribute('role') === 'button';
}

function shortestAngleDiff(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(0.0001, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function StationLabelProjector({
  enabled,
}: {
  readonly enabled: boolean;
}): null {
  const lastSignature = useRef('');
  const scratchVec = useMemo(() => new Vector3(), []);

  useFrame((state) => {
    if (!enabled) return;
    const projected: StationTagCoord[] = INTERACTION_POINT_IDS.map((pointId) => {
      const [x, , z] = getOfficeObjectPosition(pointId);
      scratchVec.set(x, TAG_HEIGHT_OFFSETS[pointId], z);
      scratchVec.project(state.camera);
      const valid = Number.isFinite(scratchVec.x) && Number.isFinite(scratchVec.y) && scratchVec.z >= -1 && scratchVec.z <= 1;
      const rawX = (scratchVec.x * 0.5 + 0.5) * 100;
      const rawY = (-scratchVec.y * 0.5 + 0.5) * 100;
      return {
        pointId,
        xPct: Math.max(7, Math.min(93, Math.round(rawX * 10) / 10)),
        yPct: Math.max(14, Math.min(82, Math.round(rawY * 10) / 10)),
        visible: valid,
      };
    });
    const signature = projected.map((t) => `${t.pointId}:${Math.round(t.xPct * 2)}:${Math.round(t.yPct * 2)}:${t.visible ? 1 : 0}`).join('|');
    if (signature !== lastSignature.current) {
      lastSignature.current = signature;
      publishOfficeStationTags(projected);
    }
  });

  return null;
}

function AvatarRig({
  targetPoint,
  completedCount,
  appearance,
  idleAnimated,
  keyboardEnabled,
  reducedMotion,
  onProximityPoint,
  onActivatePoint,
}: {
  readonly targetPoint: InteractionPointId | null;
  readonly completedCount: number;
  readonly appearance: AvatarAppearance;
  readonly idleAnimated: boolean;
  readonly keyboardEnabled: boolean;
  readonly reducedMotion: boolean;
  readonly onProximityPoint?: (pointId: InteractionPointId) => void;
  readonly onActivatePoint?: (pointId: InteractionPointId) => void;
}): React.JSX.Element {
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
  const waypointsRef = useRef<Array<readonly [number, number]>>([]);
  const finalFacingRef = useRef(0);
  const pendingArrivalPointRef = useRef<InteractionPointId | null>(null);
  const lastProximity = useRef<InteractionPointId | null>(targetPoint);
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
  const invalidate = useThree((state) => state.invalidate);

  const initialPos = useMemo(
    () => (targetPoint ? getOfficeAvatarPosition(targetPoint) : getOfficeOverviewAvatarPosition()),
    // Initial mount position only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const cancelCoffeeEgg = useCallback((): void => {
    if (coffeeStateRef.current !== 'NONE') {
      coffeeStateRef.current = 'NONE';
      coffeeTimerRef.current = 0;
      sipPlayedRef.current = false;
      setDeskMugHeld(false);
    }
    if (jointRefs.current.handCup) jointRefs.current.handCup.visible = false;
    if (jointRefs.current.steam) jointRefs.current.steam.visible = false;
  }, []);

  const cancelDance = useCallback((): void => {
    if (danceActiveRef.current) {
      danceActiveRef.current = false;
      danceTimerRef.current = 0;
      danceAnchorRef.current = null;
    }
  }, []);

  const buildPathFromRig = useCallback((gx: number, gz: number): Array<readonly [number, number]> => {
    const curX = rig.current?.position.x ?? gx;
    const curZ = rig.current?.position.z ?? gz;
    if (sitStateRef.current === 'SLIDING_IN' || sitStateRef.current === 'SEATED') {
      const [ax, , az] = DESK_CHAIR_SIT_POINT.approach;
      return [[ax, az], ...computeOfficeWalkPath(ax, az, gx, gz)];
    }
    return [...computeOfficeWalkPath(curX, curZ, gx, gz)];
  }, []);

  const cancelSit = useCallback((): void => {
    if (sitStateRef.current !== 'NONE') {
      sitStateRef.current = 'NONE';
      sitBlendRef.current = 0;
    }
  }, []);

  const beginChairSit = useCallback((): void => {
    if (!keyboardEnabled || !rig.current || reducedMotion) return;
    cancelCoffeeEgg();
    cancelDance();
    pendingArrivalPointRef.current = null;
    manualWalk.current = false;
    const curX = rig.current.position.x;
    const curZ = rig.current.position.z;
    const [ax, , az] = DESK_CHAIR_SIT_POINT.approach;
    waypointsRef.current = [...computeOfficeWalkPath(curX, curZ, ax, az)];
    finalFacingRef.current = DESK_CHAIR_SIT_POINT.facing;
    sitStateRef.current = 'WALKING_TO_CHAIR';
    sitBlendRef.current = 0;
    invalidate();
  }, [cancelCoffeeEgg, cancelDance, invalidate, keyboardEnabled, reducedMotion]);

  const beginCelebrationDance = useCallback((): void => {
    if (!keyboardEnabled || !rig.current || reducedMotion) return;
    cancelCoffeeEgg();
    cancelSit();
    pendingArrivalPointRef.current = null;
    waypointsRef.current = [];
    velocityRef.current = { x: 0, z: 0 };
    manualWalk.current = false;
    lastActivityMs.current = Date.now();
    danceActiveRef.current = true;
    danceTimerRef.current = 0;
    danceAnchorRef.current = { x: rig.current.position.x, z: rig.current.position.z };
    finalFacingRef.current = 0.28;
    invalidate();
  }, [cancelCoffeeEgg, cancelSit, invalidate, keyboardEnabled, reducedMotion]);

  const beginCoffeeEgg = useCallback((): void => {
    if (!keyboardEnabled || !rig.current) return;
    cancelDance();
    pendingArrivalPointRef.current = null;
    manualWalk.current = false;
    lastActivityMs.current = Date.now();
    const [gx, , gz] = COFFEE_MUG_STAND_POINT.position;
    waypointsRef.current = buildPathFromRig(gx, gz);
    cancelSit();
    finalFacingRef.current = COFFEE_MUG_STAND_POINT.facing;
    coffeeStateRef.current = 'WALKING';
    coffeeTimerRef.current = 0;
    sipPlayedRef.current = false;
    setDeskMugHeld(false);
    invalidate();
  }, [buildPathFromRig, cancelDance, cancelSit, invalidate, keyboardEnabled]);

  useEffect(() => {
    if (completedCount < 4) {
      celebratedCompletionRef.current = false;
      return;
    }
    if (!celebratedCompletionRef.current && keyboardEnabled && !reducedMotion) {
      celebratedCompletionRef.current = true;
      beginCelebrationDance();
    }
  }, [beginCelebrationDance, completedCount, keyboardEnabled, reducedMotion]);

  useEffect(() => () => {
    setDeskMugHeld(false);
  }, []);

  useEffect(() => {
    if (getOfficeNavigationSource() === 'pointer' && targetPoint) {
      cancelCoffeeEgg();
      cancelDance();
      manualWalk.current = false;
      lastActivityMs.current = Date.now();
      const [gx, , gz] = getOfficeAvatarPosition(targetPoint);
      finalFacingRef.current = getOfficeAvatarFacing(targetPoint);
      if (reducedMotion) {
        cancelSit();
        rig.current?.position.set(gx, 0, gz);
        if (rig.current) rig.current.rotation.y = finalFacingRef.current;
        waypointsRef.current = [];
        velocityRef.current = { x: 0, z: 0 };
      } else {
        waypointsRef.current = buildPathFromRig(gx, gz);
        cancelSit();
      }
      invalidate();
    }
    lastProximity.current = targetPoint;
  }, [buildPathFromRig, cancelCoffeeEgg, cancelDance, cancelSit, invalidate, reducedMotion, targetPoint]);

  useEffect(() => subscribeSceneStationArrival((pointId) => {
    if (!rig.current || !onActivatePoint) return;
    cancelCoffeeEgg();
    cancelDance();
    manualWalk.current = false;
    lastActivityMs.current = Date.now();
    const [gx, , gz] = getOfficeAvatarPosition(pointId);
    const curX = rig.current.position.x;
    const curZ = rig.current.position.z;
    if (reducedMotion || Math.hypot(gx - curX, gz - curZ) < 0.42) {
      cancelSit();
      pendingArrivalPointRef.current = null;
      onActivatePoint(pointId);
      return;
    }
    pendingArrivalPointRef.current = pointId;
    finalFacingRef.current = getOfficeAvatarFacing(pointId);
    waypointsRef.current = buildPathFromRig(gx, gz);
    cancelSit();
    invalidate();
  }), [buildPathFromRig, cancelCoffeeEgg, cancelDance, cancelSit, invalidate, onActivatePoint, reducedMotion]);

  useEffect(() => subscribeCoffeeEasterEgg(() => {
    beginCoffeeEgg();
  }), [beginCoffeeEgg]);

  useEffect(() => {
    if (!keyboardEnabled || typeof window === 'undefined') {
      pressedKeys.current.clear();
      pendingArrivalPointRef.current = null;
      cancelCoffeeEgg();
      cancelDance();
      cancelSit();
      return undefined;
    }

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const dir = mapKeyToWalkDirection(event.code);
      if (dir) {
        if (isEditableElement(event.target)) return;
        if (event.code.startsWith('Arrow')) event.preventDefault();
        cancelCoffeeEgg();
        cancelDance();
        cancelSit();
        pendingArrivalPointRef.current = null;
        waypointsRef.current = [];
        manualWalk.current = true;
        lastActivityMs.current = Date.now();
        pressedKeys.current.add(dir);
        invalidate();
        return;
      }
      if (event.code === 'KeyC' && !event.repeat) {
        if (isInteractiveElement(event.target)) return;
        event.preventDefault();
        beginCoffeeEgg();
        return;
      }
      if (event.code === 'KeyB' && !event.repeat) {
        if (isInteractiveElement(event.target)) return;
        event.preventDefault();
        beginCelebrationDance();
        return;
      }
      if ((event.code === 'Enter' || event.code === 'Space') && !event.repeat) {
        if (isInteractiveElement(event.target)) return;
        event.preventDefault();
        cancelCoffeeEgg();
        cancelDance();
        cancelSit();
        pendingArrivalPointRef.current = null;
        lastActivityMs.current = Date.now();
        if (targetPoint && onActivatePoint) {
          onActivatePoint(targetPoint);
        }
      }
    };

    const onKeyUp = (event: KeyboardEvent): void => {
      const dir = mapKeyToWalkDirection(event.code);
      if (dir) {
        pressedKeys.current.delete(dir);
      }
    };

    const onBlur = (): void => {
      pressedKeys.current.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [beginCelebrationDance, beginCoffeeEgg, cancelCoffeeEgg, cancelDance, cancelSit, invalidate, keyboardEnabled, onActivatePoint, targetPoint]);

  useEffect(() => {
    if (!idleAnimated || typeof window === 'undefined') return undefined;
    const timer = window.setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        invalidate();
      }
    }, 120);
    return () => window.clearInterval(timer);
  }, [idleAnimated, invalidate]);

  useFrame((state, delta) => {
    if (!rig.current) return;
    const stepDelta = Math.min(delta, 0.1);
    const held = pressedKeys.current;
    const forwardAxis = keyboardEnabled ? (held.has('UP') ? 1 : 0) - (held.has('DOWN') ? 1 : 0) : 0;
    const rightAxis = keyboardEnabled ? (held.has('RIGHT') ? 1 : 0) - (held.has('LEFT') ? 1 : 0) : 0;

    let desiredVx = 0;
    let desiredVz = 0;
    let hasDesiredMove = false;
    let desiredFacing: number | null = null;

    if (forwardAxis !== 0 || rightAxis !== 0) {
      hasDesiredMove = true;
      state.camera.getWorldDirection(camDirScratch);
      let fx = camDirScratch.x;
      let fz = camDirScratch.z;
      const flatLen = Math.hypot(fx, fz);
      if (flatLen > 0.001) {
        fx /= flatLen;
        fz /= flatLen;
      } else {
        fx = -0.47;
        fz = -0.88;
      }
      const rx = -fz;
      const rz = fx;
      let vxDir = fx * forwardAxis + rx * rightAxis;
      let vzDir = fz * forwardAxis + rz * rightAxis;
      const dirLen = Math.hypot(vxDir, vzDir) || 1;
      vxDir /= dirLen;
      vzDir /= dirLen;
      desiredVx = vxDir * MAX_WALK_SPEED;
      desiredVz = vzDir * MAX_WALK_SPEED;
      desiredFacing = Math.atan2(vxDir, vzDir);
    } else if (!manualWalk.current && waypointsRef.current.length > 0) {
      while (waypointsRef.current.length > 0) {
        const [wx, wz] = waypointsRef.current[0];
        const dx = wx - rig.current.position.x;
        const dz = wz - rig.current.position.z;
        const dist = Math.hypot(dx, dz);
        const isLast = waypointsRef.current.length === 1;
        const threshold = isLast ? 0.08 : 0.28;
        if (dist <= threshold) {
          waypointsRef.current.shift();
          continue;
        }
        hasDesiredMove = true;
        const taper = isLast ? Math.max(0.32, Math.min(1, dist / 0.5)) : 1;
        const speedTarget = MAX_WALK_SPEED * taper;
        desiredVx = (dx / dist) * speedTarget;
        desiredVz = (dz / dist) * speedTarget;
        desiredFacing = Math.atan2(dx, dz);
        break;
      }
    }

    const vBlend = 1 - Math.exp(-stepDelta * (hasDesiredMove ? ACCEL_RATE : DECEL_RATE));
    velocityRef.current.x += (desiredVx - velocityRef.current.x) * vBlend;
    velocityRef.current.z += (desiredVz - velocityRef.current.z) * vBlend;
    if (!hasDesiredMove && Math.hypot(velocityRef.current.x, velocityRef.current.z) < 0.05) {
      velocityRef.current.x = 0;
      velocityRef.current.z = 0;
    }

    const curSpeed = Math.hypot(velocityRef.current.x, velocityRef.current.z);
    if (curSpeed > 0.01) {
      const [nextX, nextZ] = resolveWalkablePosition(
        rig.current.position.x + velocityRef.current.x * stepDelta,
        rig.current.position.z + velocityRef.current.z * stepDelta,
        rig.current.position.x,
        rig.current.position.z,
      );
      rig.current.position.set(nextX, 0, nextZ);

      if (manualWalk.current) {
        const nearest = findClosestOfficeStation(nextX, nextZ);
        if (nearest && nearest !== lastProximity.current) {
          lastProximity.current = nearest;
          onProximityPoint?.(nearest);
        }
      }
    }

    const yawTarget = curSpeed > 0.18 && desiredFacing !== null
      ? desiredFacing
      : !manualWalk.current
        ? finalFacingRef.current
        : rig.current.rotation.y;
    const yawDiff = shortestAngleDiff(rig.current.rotation.y, yawTarget);
    if (Math.abs(yawDiff) > 0.004) {
      rig.current.rotation.y += yawDiff * Math.min(1, stepDelta * 11);
    } else {
      rig.current.rotation.y = yawTarget;
    }

    // Handle arrival events after path completion.
    const arrivedAtDestination = !hasDesiredMove && curSpeed < 0.08 && waypointsRef.current.length === 0;
    if (arrivedAtDestination && pendingArrivalPointRef.current && Math.abs(yawDiff) < 0.18) {
      const arrivalPoint = pendingArrivalPointRef.current;
      pendingArrivalPointRef.current = null;
      onActivatePoint?.(arrivalPoint);
    }
    if (arrivedAtDestination && coffeeStateRef.current === 'WALKING' && Math.abs(yawDiff) < 0.18) {
      coffeeStateRef.current = 'DRINKING';
      coffeeTimerRef.current = 0;
      sipPlayedRef.current = false;
      finalFacingRef.current = COFFEE_CAMERA_THREE_QUARTER_YAW;
      setDeskMugHeld(true);
    }
    if (arrivedAtDestination && sitStateRef.current === 'WALKING_TO_CHAIR') {
      sitStateRef.current = 'SLIDING_IN';
      finalFacingRef.current = DESK_CHAIR_SIT_POINT.facing;
    }

    if (sitStateRef.current === 'SLIDING_IN') {
      const [sx, , sz] = DESK_CHAIR_SIT_POINT.seat;
      const slideLerp = 1 - Math.exp(-stepDelta * 5.2);
      rig.current.position.x += (sx - rig.current.position.x) * slideLerp;
      rig.current.position.z += (sz - rig.current.position.z) * slideLerp;
      sitBlendRef.current = Math.min(1, sitBlendRef.current + stepDelta * 2.4);
      if (Math.hypot(sx - rig.current.position.x, sz - rig.current.position.z) < 0.04 && sitBlendRef.current >= 0.98) {
        rig.current.position.set(sx, 0, sz);
        sitBlendRef.current = 1;
        sitStateRef.current = 'SEATED';
      }
    } else if (sitStateRef.current === 'SEATED') {
      sitBlendRef.current = 1;
    } else {
      sitBlendRef.current = 0;
    }

    // Articulated limb targets & exact footstep synchronization.
    const speedFactor = Math.min(1, curSpeed / MAX_WALK_SPEED);
    if (speedFactor > 0.03) {
      walkPhase.current += curSpeed * STEP_RADS_PER_UNIT * stepDelta;
      const stridePlant = Math.floor((walkPhase.current + Math.PI * 0.35) / Math.PI);
      if (speedFactor > 0.22 && stridePlant !== lastStride.current) {
        lastStride.current = stridePlant;
        playStep();
      }
    }

    const joints = jointRefs.current;
    const limbLerp = 1 - Math.exp(-stepDelta * 14);
    const desiredBonePose = createNeutralBonePose();

    let leftLegX = 0;
    let rightLegX = 0;
    let leftArmX = 0;
    let rightArmX = 0;
    let leftArmZ = -0.04;
    let rightArmZ = 0.04;
    let torsoY = 0;
    let torsoX = 0;
    let torsoYRot = 0;
    let torsoScaleY = 1;
    let torsoScaleXZ = 1;
    let headX = 0;
    let headY = 0;
    let glbY = 0;
    let glbXRot = 0;
    let glbYRot = 0;
    let glbZRot = 0;
    let glbScaleY = 1;
    let glbScaleXZ = 1;

    if (speedFactor > 0.04) {
      const stride = Math.sin(walkPhase.current);
      const swingAmp = 0.56 * speedFactor;

      // Chibi-calibrated Mixamo bone angles with sustained arm clearance outside the coat.
      desiredBonePose.leftThighX = -0.52 * stride * speedFactor;
      desiredBonePose.rightThighX = 0.52 * stride * speedFactor;
      desiredBonePose.leftKneeX = (Math.max(0, Math.sin(walkPhase.current - 0.55)) * 0.62 + 0.06) * speedFactor;
      desiredBonePose.rightKneeX = (Math.max(0, -Math.sin(walkPhase.current - 0.55)) * 0.62 + 0.06) * speedFactor;
      desiredBonePose.leftArmX = 0.64 * stride * speedFactor;
      desiredBonePose.rightArmX = -0.64 * stride * speedFactor;
      desiredBonePose.leftArmZ = 0.06 + 0.02 * speedFactor;
      desiredBonePose.rightArmZ = -0.06 - 0.02 * speedFactor;
      desiredBonePose.leftElbowX = (-0.22 - Math.max(0, -stride) * 0.18) * speedFactor;
      desiredBonePose.rightElbowX = (-0.22 - Math.max(0, stride) * 0.18) * speedFactor;
      desiredBonePose.spineX = 0.07 * speedFactor;
      desiredBonePose.spineZ = stride * 0.04 * speedFactor;
      desiredBonePose.hipsZ = -stride * 0.03 * speedFactor;
      desiredBonePose.headX = -0.03 * speedFactor;

      // Procedural fallback rig values + gentle root bounce.
      leftLegX = stride * swingAmp;
      rightLegX = -stride * swingAmp;
      leftArmX = -stride * swingAmp * 0.72;
      rightArmX = stride * swingAmp * 0.72;
      leftArmZ = -0.04 - 0.03 * speedFactor;
      rightArmZ = 0.04 + 0.03 * speedFactor;
      torsoY = (1 - Math.cos(walkPhase.current * 2)) * 0.022 * speedFactor;
      torsoX = 0.08 * speedFactor;
      torsoYRot = stride * 0.065 * speedFactor;
      headX = -0.035 * speedFactor;
      glbY = Math.abs(Math.sin(walkPhase.current)) * 0.038 * speedFactor;
      glbZRot = stride * 0.028 * speedFactor;
      glbXRot = 0.04 * speedFactor;
    } else if (coffeeStateRef.current === 'DRINKING') {
      coffeeTimerRef.current += stepDelta;
      const t = coffeeTimerRef.current;
      const liftUp = smoothstep(0.0, 0.55, t);
      const putDown = 1 - smoothstep(1.95, COFFEE_DRINK_DURATION, t);
      const drinkPose = Math.min(liftUp, putDown);

      if (t >= 0.65 && !sipPlayedRef.current) {
        sipPlayedRef.current = true;
        playSip();
      }

      // Raise RightArm + RightForeArm calibrated so RightHand + held cup reach mouth/chin cleanly.
      desiredBonePose.rightArmX = -1.08 * drinkPose;
      desiredBonePose.rightArmZ = -0.04 * drinkPose - 0.07 * (1 - drinkPose);
      desiredBonePose.rightArmY = 0.68 * drinkPose;
      desiredBonePose.rightElbowX = -1.15 * drinkPose;
      desiredBonePose.rightElbowY = 0.32 * drinkPose;
      desiredBonePose.rightElbowZ = -0.38 * drinkPose;
      desiredBonePose.leftArmZ = 0.07;
      desiredBonePose.headX = 0.08 * drinkPose;
      desiredBonePose.headY = -0.06 * drinkPose;
      desiredBonePose.spineX = -0.02 * drinkPose;

      rightArmX = -1.42 * drinkPose;
      rightArmZ = -0.34 * drinkPose + 0.04 * (1 - drinkPose);
      headX = -0.14 * drinkPose;
      headY = -0.08 * drinkPose;

      if (t >= COFFEE_DRINK_DURATION) {
        cancelCoffeeEgg();
        lastActivityMs.current = Date.now();
      }
    } else if (danceActiveRef.current) {
      danceTimerRef.current += stepDelta;
      const t = danceTimerRef.current;
      const fadeIn = smoothstep(0.0, 0.25, t);
      const fadeOut = 1 - smoothstep(CELEBRATION_DANCE_DURATION - 0.35, CELEBRATION_DANCE_DURATION, t);
      const amp = Math.min(fadeIn, fadeOut);
      const beat = t * Math.PI * 3.4;

      if (danceAnchorRef.current) {
        const [sx, sz] = resolveWalkablePosition(
          danceAnchorRef.current.x + Math.sin(beat * 0.5) * 0.15 * amp,
          danceAnchorRef.current.z,
          rig.current.position.x,
          rig.current.position.z,
        );
        rig.current.position.set(sx, 0, sz);
      }

      // Celebration sequence on Mixamo bones with wide arm elevation clear of torso.
      desiredBonePose.leftThighX = (-0.28 + Math.sin(beat) * 0.26) * amp;
      desiredBonePose.rightThighX = (-0.28 - Math.sin(beat) * 0.26) * amp;
      desiredBonePose.leftKneeX = Math.max(0.08, 0.32 - Math.sin(beat) * 0.28) * amp;
      desiredBonePose.rightKneeX = Math.max(0.08, 0.32 + Math.sin(beat) * 0.28) * amp;
      desiredBonePose.leftArmX = (-1.18 - Math.sin(beat) * 0.22) * amp;
      desiredBonePose.rightArmX = (-1.18 + Math.sin(beat) * 0.22) * amp;
      desiredBonePose.leftArmZ = 0.52 * amp + 0.07 * (1 - amp);
      desiredBonePose.rightArmZ = -0.52 * amp - 0.07 * (1 - amp);
      desiredBonePose.leftElbowX = (-0.56 + Math.cos(beat) * 0.22) * amp;
      desiredBonePose.rightElbowX = (-0.56 - Math.cos(beat) * 0.22) * amp;
      desiredBonePose.hipsZ = Math.sin(beat * 0.5) * 0.08 * amp;
      desiredBonePose.spineZ = -Math.sin(beat * 0.5) * 0.06 * amp;
      desiredBonePose.headX = Math.sin(beat * 2) * 0.09 * amp;
      desiredBonePose.headY = Math.sin(beat) * 0.18 * amp;

      glbY = Math.abs(Math.sin(beat)) * 0.055 * amp;
      torsoY = glbY;
      leftArmX = -1.2 * amp;
      rightArmX = -1.2 * amp;
      headX = desiredBonePose.headX;
      headY = desiredBonePose.headY;

      if (t >= CELEBRATION_DANCE_DURATION) {
        if (danceAnchorRef.current) {
          rig.current.position.set(danceAnchorRef.current.x, 0, danceAnchorRef.current.z);
        }
        cancelDance();
        lastActivityMs.current = Date.now();
      }
    } else if (sitStateRef.current === 'SLIDING_IN' || sitStateRef.current === 'SEATED') {
      const sitFactor = sitBlendRef.current;
      const breath = Math.sin(state.clock.elapsedTime * 1.8);
      desiredBonePose.leftThighX = -1.45 * sitFactor;
      desiredBonePose.rightThighX = -1.45 * sitFactor;
      desiredBonePose.leftKneeX = 1.45 * sitFactor;
      desiredBonePose.rightKneeX = 1.45 * sitFactor;
      desiredBonePose.leftArmX = -0.34 * sitFactor;
      desiredBonePose.rightArmX = -0.34 * sitFactor;
      desiredBonePose.leftArmZ = 0.08;
      desiredBonePose.rightArmZ = -0.08;
      desiredBonePose.leftElbowX = -0.78 * sitFactor;
      desiredBonePose.rightElbowX = -0.78 * sitFactor;
      desiredBonePose.spineX = -0.06 * sitFactor + breath * 0.012;
      desiredBonePose.headY = Math.sin(state.clock.elapsedTime * 0.45) * 0.16 * sitFactor;
      glbY = -0.25 * sitFactor + breath * 0.003;
      torsoY = glbY;
    } else if (idleAnimated) {
      const elapsed = state.clock.elapsedTime;
      const breath = Math.sin(elapsed * 2.1);
      torsoY = breath * 0.006;
      torsoScaleY = 1 + breath * 0.009;
      torsoScaleXZ = 1 - breath * 0.004;
      glbY = breath * 0.005;
      glbScaleY = 1 + breath * 0.008;
      glbScaleXZ = 1 - breath * 0.003;

      const idleSeconds = (Date.now() - lastActivityMs.current) / 1000;
      if (idleSeconds >= IDLE_SIT_THRESHOLD_SEC && sitStateRef.current === 'NONE' && keyboardEnabled && !reducedMotion) {
        beginChairSit();
      } else if (idleSeconds > IDLE_FIDGET_THRESHOLD_SEC) {
        const cycle = (idleSeconds - IDLE_FIDGET_THRESHOLD_SEC) % 14;
        if (cycle >= 0.5 && cycle <= 3.2) {
          const env = Math.sin((Math.PI * (cycle - 0.5)) / 2.7);
          desiredBonePose.headX = 0.13 * env;
          desiredBonePose.headY = 0.09 * env;
          desiredBonePose.spineX = 0.03 * env;
          rightArmX = -0.68 * env;
          rightArmZ = -0.26 * env + 0.04 * (1 - env);
          headX = 0.13 * env;
          headY = 0.08 * env;
        } else if (cycle >= 7.0 && cycle <= 10.2) {
          const env = Math.sin((Math.PI * (cycle - 7.0)) / 3.2);
          const toWindow = shortestAngleDiff(rig.current.rotation.y, -Math.PI / 2);
          const clampedLook = Math.max(-0.55, Math.min(0.55, toWindow));
          desiredBonePose.headY = clampedLook * env;
          desiredBonePose.spineY = clampedLook * 0.2 * env;
          headY = clampedLook * env;
          torsoYRot = clampedLook * 0.22 * env;
        }
      }
    }

    // Smoothly blend pose parameters and drive the real Mixamo skeleton + optional Idle clip.
    blendBonePose(bonePoseRef.current, desiredBonePose, limbLerp);

    if (joints.glbMotion) {
      joints.glbMotion.position.y += (glbY - joints.glbMotion.position.y) * limbLerp;
      joints.glbMotion.rotation.x += (glbXRot - joints.glbMotion.rotation.x) * limbLerp;
      joints.glbMotion.rotation.y += (glbYRot - joints.glbMotion.rotation.y) * limbLerp;
      joints.glbMotion.rotation.z += (glbZRot - joints.glbMotion.rotation.z) * limbLerp;
      joints.glbMotion.scale.set(
        joints.glbMotion.scale.x + (glbScaleXZ - joints.glbMotion.scale.x) * limbLerp,
        joints.glbMotion.scale.y + (glbScaleY - joints.glbMotion.scale.y) * limbLerp,
        joints.glbMotion.scale.z + (glbScaleXZ - joints.glbMotion.scale.z) * limbLerp,
      );

      if (joints.restQuaternions) {
        for (const [bone, restQ] of joints.restQuaternions) {
          bone.quaternion.copy(restQ);
        }
      }
      joints.mixer?.update(stepDelta);

      if (joints.mixamoBones) {
        const isActionActive =
          speedFactor > 0.04 ||
          coffeeStateRef.current === 'DRINKING' ||
          danceActiveRef.current ||
          sitStateRef.current === 'SLIDING_IN' ||
          sitStateRef.current === 'SEATED';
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

    if (coffeeStateRef.current === 'DRINKING') {
      const t = coffeeTimerRef.current;
      const liftUp = smoothstep(0.0, 0.55, t);
      const putDown = 1 - smoothstep(1.95, COFFEE_DRINK_DURATION, t);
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
        joints.steam.children.forEach((puff, idx) => {
          const cycle = (t * 0.9 + idx * 0.33) % 1;
          puff.position.y = cycle * 0.14;
          puff.position.x = Math.sin(t * 2.5 + idx) * 0.015;
        });
      }
    } else {
      if (joints.handCup) joints.handCup.visible = false;
      if (joints.steam) joints.steam.visible = false;
    }

    if (joints.leftLeg) joints.leftLeg.rotation.x += (leftLegX - joints.leftLeg.rotation.x) * limbLerp;
    if (joints.rightLeg) joints.rightLeg.rotation.x += (rightLegX - joints.rightLeg.rotation.x) * limbLerp;
    if (joints.leftArm) {
      joints.leftArm.rotation.x += (leftArmX - joints.leftArm.rotation.x) * limbLerp;
      joints.leftArm.rotation.z += (leftArmZ - joints.leftArm.rotation.z) * limbLerp;
    }
    if (joints.rightArm) {
      joints.rightArm.rotation.x += (rightArmX - joints.rightArm.rotation.x) * limbLerp;
      joints.rightArm.rotation.z += (rightArmZ - joints.rightArm.rotation.z) * limbLerp;
    }
    if (joints.torso) {
      joints.torso.position.y += (torsoY - joints.torso.position.y) * limbLerp;
      joints.torso.rotation.x += (torsoX - joints.torso.rotation.x) * limbLerp;
      joints.torso.rotation.y += (torsoYRot - joints.torso.rotation.y) * limbLerp;
      joints.torso.scale.set(
        joints.torso.scale.x + (torsoScaleXZ - joints.torso.scale.x) * limbLerp,
        joints.torso.scale.y + (torsoScaleY - joints.torso.scale.y) * limbLerp,
        joints.torso.scale.z + (torsoScaleXZ - joints.torso.scale.z) * limbLerp,
      );
    }
    if (joints.head) {
      joints.head.rotation.x += (headX - joints.head.rotation.x) * limbLerp;
      joints.head.rotation.y += (headY - joints.head.rotation.y) * limbLerp;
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
      (state as { invalidate?: () => void }).invalidate?.();
    }
  });

  return (
    <group ref={rig} position={[initialPos[0], initialPos[1], initialPos[2]]}>
      <DefensorAvatarModel appearance={appearance} activePoint={targetPoint} jointRefs={jointRefs} />
    </group>
  );
}

export function OfficeSceneContent({
  activePoint = null,
  availablePoints = INTERACTION_POINT_IDS,
  completedPoints,
  neutralStatus = false,
  onSelectPoint = () => undefined,
  onSceneSelectPoint,
  onProximityPoint,
  onActivatePoint,
  avatarAppearance = DEFAULT_AVATAR_APPEARANCE,
  idleAnimated = true,
  cameraMode = 'OVERVIEW',
  keyboardEnabled = true,
  projectTags = true,
  reducedMotion = false,
}: OfficeSceneContentProps): React.JSX.Element {
  return (
    <>
      <OfficeCameraRig targetPoint={cameraMode === 'FOCUS' ? activePoint : null} />
      <StationLabelProjector enabled={projectTags} />
      <OfficeEnvironment animated={idleAnimated && !reducedMotion} />
      <OfficeHotspots
        activePoint={activePoint}
        availablePoints={availablePoints}
        completedPoints={completedPoints}
        neutralStatus={neutralStatus}
        onSelectPoint={onSelectPoint}
        onSceneSelectPoint={onSceneSelectPoint}
        onActivatePoint={onActivatePoint}
      />
      <AvatarRig
        targetPoint={activePoint}
        completedCount={completedPoints?.size ?? 0}
        appearance={avatarAppearance}
        idleAnimated={idleAnimated}
        keyboardEnabled={keyboardEnabled}
        reducedMotion={reducedMotion}
        onProximityPoint={onProximityPoint}
        onActivatePoint={onActivatePoint}
      />
    </>
  );
}

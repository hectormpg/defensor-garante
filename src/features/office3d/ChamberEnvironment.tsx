import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import {
  CanvasTexture,
  Color,
  DoubleSide,
  Path,
  Shape,
  SRGBColorSpace,
  type DirectionalLight,
  type Group,
  type MeshBasicMaterial,
} from 'three';

const DEFAULT_NAVY = '#0A263D';
const DEFAULT_GOLD = '#8C6E39';
const DEFAULT_IVORY = '#ded0b9';
const SUN_WARM_LOW = new Color('#ffd18d');
const SUN_WARM_HIGH = new Color('#ffe4b5');

export const CHAMBER_SCENE_LIGHTING = {
  ambientIntensity: 0.78,
  ambientColor: '#fff2dc',
  keyPosition: [-6.1, 6.4, 1.3] as const,
  keyIntensity: 2.15,
  keyColor: '#ffd99c',
};

function ChamberBox({
  position,
  size,
  color,
  roughness = 0.8,
}: {
  readonly position: readonly [number, number, number];
  readonly size: readonly [number, number, number];
  readonly color: string;
  readonly roughness?: number;
}): React.JSX.Element {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

const leftWall = new Shape();
leftWall.moveTo(-4.5, 0);
leftWall.lineTo(4.5, 0);
leftWall.lineTo(4.5, 4.8);
leftWall.lineTo(-4.5, 4.8);
leftWall.closePath();
const opening = new Path();
opening.moveTo(-1.65, 0.8);
opening.lineTo(-1.65, 2.65);
opening.absarc(0, 2.65, 1.65, Math.PI, 0, true);
opening.lineTo(1.65, 0.8);
opening.closePath();
leftWall.holes.push(opening);
const windowShape = new Shape();
windowShape.moveTo(-1.65, 0.8);
windowShape.lineTo(1.65, 0.8);
windowShape.lineTo(1.65, 2.65);
windowShape.absarc(0, 2.65, 1.65, 0, Math.PI, false);
windowShape.closePath();

function ArchedWindow({ navyColor }: { readonly navyColor: string }): React.JSX.Element {
  return (
    <group position={[-4.94, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <mesh castShadow receiveShadow>
        <extrudeGeometry args={[leftWall, { depth: 0.16, bevelEnabled: false }]} />
        <meshStandardMaterial color={DEFAULT_IVORY} roughness={0.95} side={DoubleSide} />
      </mesh>
      <mesh position={[0, 0, -0.025]}>
        <shapeGeometry args={[windowShape]} />
        <meshBasicMaterial color="#f5cf93" side={DoubleSide} />
      </mesh>
      <group name="generic-city-view" position={[0, 0, 0.045]}>
        <mesh position={[0, 1.05, 0]}>
          <shapeGeometry
            args={[
              (() => {
                const skyline = new Shape();
                skyline.moveTo(-1.64, 0);
                skyline.lineTo(-1.64, 0.48);
                skyline.lineTo(-1.18, 0.48);
                skyline.lineTo(-1.18, 0.72);
                skyline.lineTo(-0.82, 0.72);
                skyline.lineTo(-0.82, 0.36);
                skyline.lineTo(-0.35, 0.36);
                skyline.lineTo(-0.35, 0.9);
                skyline.lineTo(0.12, 0.9);
                skyline.lineTo(0.12, 0.53);
                skyline.lineTo(0.58, 0.53);
                skyline.lineTo(0.58, 0.76);
                skyline.lineTo(1.02, 0.76);
                skyline.lineTo(1.02, 0.42);
                skyline.lineTo(1.62, 0.42);
                skyline.lineTo(1.62, 0);
                skyline.closePath();
                return skyline;
              })(),
            ]}
          />
          <meshBasicMaterial color="#9c8a79" side={DoubleSide} />
        </mesh>
        {[-1.4, -0.98, -0.62, -0.1, 0.35, 0.82, 1.28].map((x, index) => (
          <group key={x}>
            <ChamberBox position={[x, 1.17 + (index % 3) * 0.1, 0.008]} size={[0.055, 0.075, 0.012]} color={index % 2 ? '#ffe09c' : '#e0c79e'} />
            <ChamberBox position={[x, 1.38 + (index % 2) * 0.12, 0.008]} size={[0.055, 0.075, 0.012]} color="#ffe09c" />
          </group>
        ))}
        <ChamberBox position={[0, 0.91, -0.01]} size={[3.15, 0.12, 0.04]} color="#76966b" />
      </group>
      {Array.from({ length: 14 }, (_, i) => {
        const angle = ((i + 0.5) * Math.PI) / 14;
        return (
          <group
            key={i}
            position={[Math.cos(angle) * 1.79, 2.65 + Math.sin(angle) * 1.79, 0.13]}
            rotation={[0, 0, angle - Math.PI / 2]}
          >
            <ChamberBox position={[0, 0, 0]} size={[0.39, 0.26, 0.24]} color="#cbb89a" />
          </group>
        );
      })}
      {[-1.78, 1.78].map((x) => (
        <ChamberBox key={x} position={[x, 1.73, 0.13]} size={[0.26, 1.85, 0.24]} color="#cbb89a" />
      ))}
      <ChamberBox position={[0, 0.78, 0.2]} size={[3.9, 0.18, 0.55]} color="#e9d9bc" />
      {[-1.54, 0, 1.54].map((x) => (
        <ChamberBox key={x} position={[x, 1.75, 0.18]} size={[0.055, 1.86, 0.07]} color={navyColor} />
      ))}
      <ChamberBox position={[0, 2.65, 0.18]} size={[3.25, 0.06, 0.07]} color={navyColor} />
      <mesh position={[0, 2.65, 0.18]}>
        <torusGeometry args={[1.56, 0.035, 8, 48, Math.PI]} />
        <meshStandardMaterial color={navyColor} />
      </mesh>
      <ChamberBox position={[0, 3.42, 0.18]} size={[0.055, 1.55, 0.07]} color={navyColor} />
    </group>
  );
}

export function ChamberPlaque({
  title,
  position = [1.05, 3.88, -4.3],
  width = 2.76,
}: {
  readonly title: string;
  readonly position?: readonly [number, number, number];
  readonly width?: number;
}): React.JSX.Element {
  const faceTexture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 176;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = DEFAULT_NAVY;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#d4a238';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    ctx.fillStyle = '#f5da88';
    ctx.font = title.length > 26 ? '700 42px Georgia, "Times New Roman", serif' : '700 48px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 + 2);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }, [title]);

  const halfOffset = Math.max(1.0, width / 2 - 0.14);
  return (
    <group name="institutional-wall-sign" position={position}>
      <ChamberBox position={[0, 0, 0.025]} size={[width, 0.52, 0.05]} color="#d4a238" roughness={0.32} />
      <ChamberBox position={[0, 0, 0.045]} size={[width - 0.14, 0.41, 0.03]} color={DEFAULT_NAVY} roughness={0.55} />
      <mesh position={[0, 0, 0.064]}>
        <planeGeometry args={[width - 0.2, 0.37]} />
        <meshStandardMaterial
          color="#ffffff"
          map={faceTexture ?? undefined}
          emissive="#5c4212"
          emissiveIntensity={faceTexture ? 0.16 : 0}
          roughness={0.42}
        />
      </mesh>
      {[-halfOffset, halfOffset].map((x) => (
        <ChamberBox key={x} position={[x, 0, 0.064]} size={[0.045, 0.045, 0.018]} color="#ebc25d" roughness={0.28} />
      ))}
    </group>
  );
}

export function InstitutionalWallClock({
  hourRef,
  minuteRef,
  secondRef,
  position = [-1.45, 2.72, -4.33],
}: {
  readonly hourRef: React.RefObject<Group | null>;
  readonly minuteRef: React.RefObject<Group | null>;
  readonly secondRef: React.RefObject<Group | null>;
  readonly position?: readonly [number, number, number];
}): React.JSX.Element {
  const hourTicks = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => {
        const angle = (index / 12) * Math.PI * 2;
        const radius = 0.315;
        return {
          key: index,
          x: Math.sin(angle) * radius,
          y: Math.cos(angle) * radius,
          rotZ: -angle,
          major: index % 3 === 0,
        };
      }),
    [],
  );

  return (
    <group name="institutional-wall-clock" position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.43, 0.06, 32]} />
        <meshStandardMaterial color={DEFAULT_NAVY} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <torusGeometry args={[0.415, 0.032, 10, 36]} />
        <meshStandardMaterial color="#d4a238" metalness={0.38} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0, 0.033]}>
        <circleGeometry args={[0.38, 32]} />
        <meshStandardMaterial color="#fdfbf6" roughness={0.78} />
      </mesh>
      {hourTicks.map((tick) => (
        <mesh key={tick.key} position={[tick.x, tick.y, 0.037]} rotation={[0, 0, tick.rotZ]}>
          <boxGeometry args={[tick.major ? 0.024 : 0.014, tick.major ? 0.062 : 0.038, 0.008]} />
          <meshStandardMaterial color={tick.major ? DEFAULT_GOLD : DEFAULT_NAVY} roughness={0.45} />
        </mesh>
      ))}
      <group
        ref={hourRef}
        name="clock-hour-hand"
        position={[0, 0, 0.043]}
        rotation={[0, 0, -((10 + 10 / 60) / 12) * Math.PI * 2]}
      >
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.026, 0.19, 0.01]} />
          <meshStandardMaterial color={DEFAULT_NAVY} roughness={0.4} />
        </mesh>
      </group>
      <group
        ref={minuteRef}
        name="clock-minute-hand"
        position={[0, 0, 0.05]}
        rotation={[0, 0, -(10 / 60) * Math.PI * 2]}
      >
        <mesh position={[0, 0.125, 0]}>
          <boxGeometry args={[0.018, 0.275, 0.01]} />
          <meshStandardMaterial color="#17344f" roughness={0.4} />
        </mesh>
      </group>
      <group ref={secondRef} name="clock-second-hand" position={[0, 0, 0.057]} rotation={[0, 0, 0]}>
        <mesh position={[0, 0.135, 0]}>
          <boxGeometry args={[0.008, 0.305, 0.008]} />
          <meshStandardMaterial color="#b88228" metalness={0.3} roughness={0.3} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.062]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.024, 0.024, 0.014, 16]} />
        <meshStandardMaterial color="#d4a238" metalness={0.42} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function ChamberEnvironmentShell({
  animated = true,
  plaqueTitle,
  plaquePosition,
  plaqueWidth,
  clockPosition,
  rugColor = DEFAULT_NAVY,
  rugSize = [4.4, 3.25],
  rugPosition = [0, 0.038, 0.7],
  floorTileTintA = '#d8c5a8',
  floorTileTintB = '#e6d7c0',
  children,
}: {
  readonly animated?: boolean;
  readonly plaqueTitle: string;
  readonly plaquePosition?: readonly [number, number, number];
  readonly plaqueWidth?: number;
  readonly clockPosition?: readonly [number, number, number];
  readonly rugColor?: string;
  readonly rugSize?: readonly [number, number];
  readonly rugPosition?: readonly [number, number, number];
  readonly floorTileTintA?: string;
  readonly floorTileTintB?: string;
  readonly children?: ReactNode;
}): React.JSX.Element {
  const keyLightRef = useRef<DirectionalLight>(null);
  const sunPatchMatRef = useRef<MeshBasicMaterial>(null);
  const rayMat0Ref = useRef<MeshBasicMaterial>(null);
  const rayMat1Ref = useRef<MeshBasicMaterial>(null);
  const hourRef = useRef<Group>(null);
  const minuteRef = useRef<Group>(null);
  const secondRef = useRef<Group>(null);
  const invalidate = useThree((state) => (state as { invalidate?: () => void }).invalidate);

  useEffect(() => {
    if (!animated || typeof window === 'undefined') return undefined;
    const timer = window.setInterval(() => invalidate?.(), 100);
    return () => window.clearInterval(timer);
  }, [animated, invalidate]);

  useFrame((state) => {
    const wave = animated ? Math.sin(state.clock.elapsedTime * 0.45) : 0;
    const warmth = (wave + 1) * 0.5;
    if (keyLightRef.current) {
      keyLightRef.current.intensity = CHAMBER_SCENE_LIGHTING.keyIntensity + wave * 0.14;
      keyLightRef.current.color.copy(SUN_WARM_LOW).lerp(SUN_WARM_HIGH, warmth);
    }
    if (sunPatchMatRef.current) sunPatchMatRef.current.opacity = 0.18 + wave * 0.025;
    if (rayMat0Ref.current) rayMat0Ref.current.opacity = 0.075 + wave * 0.015;
    if (rayMat1Ref.current) rayMat1Ref.current.opacity = 0.055 + wave * 0.012;

    if (animated && hourRef.current && minuteRef.current && secondRef.current) {
      const now = new Date();
      const secs = now.getSeconds() + now.getMilliseconds() / 1000;
      const mins = now.getMinutes() + secs / 60;
      const hrs = (now.getHours() % 12) + mins / 60;
      secondRef.current.rotation.z = -(secs / 60) * Math.PI * 2;
      minuteRef.current.rotation.z = -(mins / 60) * Math.PI * 2;
      hourRef.current.rotation.z = -(hrs / 12) * Math.PI * 2;
    }
  });

  return (
    <>
      <color attach="background" args={['#cbb89b']} />
      <ambientLight intensity={CHAMBER_SCENE_LIGHTING.ambientIntensity} color={CHAMBER_SCENE_LIGHTING.ambientColor} />
      <hemisphereLight args={['#dce7f2', '#826a51', 0.8]} />
      <directionalLight position={[4.5, 5.2, 8.2]} intensity={0.92} color="#fff1dc" />
      <directionalLight
        ref={keyLightRef}
        position={CHAMBER_SCENE_LIGHTING.keyPosition}
        intensity={CHAMBER_SCENE_LIGHTING.keyIntensity}
        color={CHAMBER_SCENE_LIGHTING.keyColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-normalBias={0.035}
        shadow-radius={5}
      />
      <group name="office-diorama-shell">
        <ChamberBox position={[0, -0.17, 0]} size={[10.2, 0.32, 9.2]} color="#b4a18d" />
        {Array.from({ length: 10 }, (_, x) =>
          Array.from({ length: 9 }, (_, z) => (
            <ChamberBox
              key={`${x}:${z}`}
              position={[x - 4.5, 0, z - 4]}
              size={[0.985, 0.035, 0.985]}
              color={(x + z) % 3 === 0 ? floorTileTintA : floorTileTintB}
              roughness={0.76}
            />
          )),
        )}
        <mesh position={[-2.2, 0.022, 0.3]} rotation={[-Math.PI / 2, 0, -0.22]} raycast={() => null}>
          <planeGeometry args={[3.1, 2.35]} />
          <meshBasicMaterial ref={sunPatchMatRef} color="#ffe4a6" transparent opacity={0.18} depthWrite={false} />
        </mesh>
        <group name="afternoon-window-rays">
          <mesh position={[-3.25, 1.48, -0.25]} rotation={[0.06, 0.18, -0.78]} renderOrder={2} raycast={() => null}>
            <planeGeometry args={[1.35, 3.35]} />
            <meshBasicMaterial ref={rayMat0Ref} color="#ffe5a3" transparent opacity={0.075} side={DoubleSide} depthWrite={false} />
          </mesh>
          <mesh position={[-2.45, 1.15, 0.5]} rotation={[0.06, 0.18, -0.78]} renderOrder={2} raycast={() => null}>
            <planeGeometry args={[1.55, 3.15]} />
            <meshBasicMaterial ref={rayMat1Ref} color="#ffe5a3" transparent opacity={0.055} side={DoubleSide} depthWrite={false} />
          </mesh>
        </group>
        <ChamberBox position={[0, 2.4, -4.48]} size={[10, 4.8, 0.18]} color={DEFAULT_IVORY} />
        <ChamberBox position={[1.8, 2.8, -4.37]} size={[4.6, 2.8, 0.04]} color="#e7dac2" roughness={0.92} />
        <ChamberBox position={[1.8, 3.35, -4.34]} size={[2.9, 0.035, 0.03]} color={DEFAULT_GOLD} roughness={0.42} />
        <ChamberPlaque title={plaqueTitle} position={plaquePosition} width={plaqueWidth} />
        <InstitutionalWallClock hourRef={hourRef} minuteRef={minuteRef} secondRef={secondRef} position={clockPosition} />
        <ArchedWindow navyColor={DEFAULT_NAVY} />
        {[0.25, 1.15, 4.56].map((y) => (
          <group key={y}>
            <ChamberBox position={[0, y, -4.32]} size={[10, 0.1, 0.13]} color={y > 4 ? DEFAULT_GOLD : '#c7b291'} />
            {y === 1.15 ? (
              [-3.2, 3.2].map((z) => (
                <ChamberBox key={z} position={[-4.76, y, z]} size={[0.13, 0.1, 2.6]} color="#c7b291" />
              ))
            ) : (
              <ChamberBox position={[-4.76, y, 0]} size={[0.13, 0.1, 9]} color={y > 4 ? DEFAULT_GOLD : '#c7b291'} />
            )}
          </group>
        ))}
        <ChamberBox position={[0, 4.78, -4.43]} size={[10.3, 0.28, 0.48]} color={DEFAULT_NAVY} />
        <ChamberBox position={[-4.94, 4.78, 0]} size={[0.48, 0.28, 9.3]} color={DEFAULT_NAVY} />
        {[-4.65, -0.7, 4.65].map((x) => (
          <group key={x}>
            <ChamberBox position={[x, 2.35, -4.26]} size={[0.29, 4.5, 0.27]} color="#d2bea0" />
            <ChamberBox position={[x, 4.38, -4.23]} size={[0.5, 0.18, 0.4]} color={DEFAULT_GOLD} />
          </group>
        ))}
        <group name="institutional-rug">
          <ChamberBox position={rugPosition} size={[rugSize[0], 0.028, rugSize[1]]} color={rugColor} />
          <ChamberBox position={[rugPosition[0], rugPosition[1] + 0.017, rugPosition[2]]} size={[rugSize[0] - 0.2, 0.008, rugSize[1] - 0.2]} color={DEFAULT_GOLD} />
          <ChamberBox position={[rugPosition[0], rugPosition[1] + 0.023, rugPosition[2]]} size={[rugSize[0] - 0.28, 0.008, rugSize[1] - 0.28]} color={rugColor} />
        </group>
        {[-3.8, 3.8].map((x) => (
          <group key={x} position={[x, 3.1, -4.12]}>
            <ChamberBox position={[0, 0, 0]} size={[0.25, 0.65, 0.22]} color={DEFAULT_GOLD} />
            <mesh position={[0, 0, 0.13]}>
              <boxGeometry args={[0.14, 0.5, 0.03]} />
              <meshStandardMaterial color="#ffdf97" emissive="#ffc46b" emissiveIntensity={1.65} />
            </mesh>
            <pointLight position={[0, 0, 0.4]} color="#ffd89c" intensity={2.4} distance={3.6} />
          </group>
        ))}
        {children}
      </group>
    </>
  );
}

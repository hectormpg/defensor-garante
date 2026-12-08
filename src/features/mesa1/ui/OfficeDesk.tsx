import { RoundedBox } from '@react-three/drei';
import { useEffect, useState } from 'react';
import { subscribeDeskMugHeld, triggerCoffeeEasterEgg } from './officePresentation';

const WOOD = '#704425';
const WOOD_EDGE = '#8a5a32';
const WOOD_DARK = '#42291d';
const GOLD = '#c79236';

function DeskInstitutionalMug(): React.JSX.Element {
  const [hidden, setHidden] = useState(false);

  useEffect(() => subscribeDeskMugHeld(setHidden), []);

  const setCursor = (cursor: string): void => {
    if (typeof document !== 'undefined') document.body.style.cursor = cursor;
  };

  return (
    <group
      name="desk-institutional-mug"
      position={[-0.18, 1.045, 0.28]}
      visible={!hidden}
      onClick={(event) => {
        if (hidden) return;
        event.stopPropagation();
        triggerCoffeeEasterEgg();
      }}
      onPointerOver={(event) => {
        if (hidden) return;
        event.stopPropagation();
        setCursor('pointer');
      }}
      onPointerOut={(event) => {
        event.stopPropagation();
        setCursor('auto');
      }}
    >
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.046, 0.042, 0.11, 20]} />
        <meshStandardMaterial color="#0e2c48" roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.01, 0]}>
        <cylinderGeometry args={[0.0475, 0.0475, 0.024, 20]} />
        <meshStandardMaterial color={GOLD} metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.056, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.039, 18]} />
        <meshStandardMaterial color="#4e311d" roughness={0.22} />
      </mesh>
      <mesh position={[0.048, 0.002, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <torusGeometry args={[0.026, 0.0085, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#0e2c48" roughness={0.28} />
      </mesh>
    </group>
  );
}

export const OFFICE_DESK_DIMENSIONS = {
  tabletop: [2.15, 0.14, 1.4] as const,
  frontPanel: [1.82, 0.42, 0.08] as const,
  sidePanel: [0.14, 0.46, 1.15] as const,
  leg: [0.15, 0.68, 0.15] as const,
};

export function OfficeDesk(): React.JSX.Element {
  return (
    <group name="office-desk-v1">
      <RoundedBox name="desk-top" position={[0, 0.92, 0]} args={[...OFFICE_DESK_DIMENSIONS.tabletop]} radius={0.035} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color={WOOD} roughness={0.48} metalness={0.025} />
      </RoundedBox>
      {[-0.3, 0, 0.3].map((z, index) => <mesh key={z} position={[0, 0.992, z]} receiveShadow>
        <boxGeometry args={[1.88 - (index % 2) * 0.16, 0.0025, 0.008]} />
        <meshStandardMaterial color={index % 2 ? '#76502f' : '#704627'} roughness={0.82} />
      </mesh>)}
      <mesh name="desk-front-panel" position={[0, 0.61, 0.65]} castShadow receiveShadow>
        <boxGeometry args={OFFICE_DESK_DIMENSIONS.frontPanel} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.72} />
      </mesh>
      <mesh name="desk-side-panel-left" position={[-0.95, 0.61, 0]} castShadow receiveShadow>
        <boxGeometry args={OFFICE_DESK_DIMENSIONS.sidePanel} />
        <meshStandardMaterial color={WOOD_EDGE} roughness={0.68} />
      </mesh>
      <mesh name="desk-side-panel-right" position={[0.95, 0.61, 0]} castShadow receiveShadow>
        <boxGeometry args={OFFICE_DESK_DIMENSIONS.sidePanel} />
        <meshStandardMaterial color={WOOD_EDGE} roughness={0.68} />
      </mesh>
      {[-0.95, 0.95].flatMap((x) => [-0.55, 0.55].map((z) => (
        <mesh key={`${x}:${z}`} name={`desk-leg-${x}-${z}`} position={[x, 0.34, z]} castShadow receiveShadow>
          <boxGeometry args={OFFICE_DESK_DIMENSIONS.leg} />
          <meshStandardMaterial color={WOOD_DARK} roughness={0.72} />
        </mesh>
      )))}
      <mesh name="desk-drawer-frame-top" position={[0, 0.77, 0.697]}>
        <boxGeometry args={[0.82, 0.02, 0.012]} />
        <meshStandardMaterial color={GOLD} metalness={0.52} roughness={0.34} />
      </mesh>
      <mesh name="desk-drawer-frame-bottom" position={[0, 0.47, 0.697]}>
        <boxGeometry args={[0.82, 0.02, 0.012]} />
        <meshStandardMaterial color={GOLD} metalness={0.52} roughness={0.34} />
      </mesh>
      <mesh name="desk-drawer-frame-left" position={[-0.4, 0.62, 0.697]}>
        <boxGeometry args={[0.02, 0.32, 0.012]} />
        <meshStandardMaterial color={GOLD} metalness={0.52} roughness={0.34} />
      </mesh>
      <mesh name="desk-drawer-frame-right" position={[0.4, 0.62, 0.697]}>
        <boxGeometry args={[0.02, 0.32, 0.012]} />
        <meshStandardMaterial color={GOLD} metalness={0.52} roughness={0.34} />
      </mesh>
      <mesh name="desk-drawer-pull" position={[0, 0.7, 0.71]}>
        <boxGeometry args={[0.2, 0.025, 0.025]} />
        <meshStandardMaterial color={GOLD} metalness={0.62} roughness={0.3} />
      </mesh>
      <mesh name="desk-lamp-base" position={[-0.52, 1.02, -0.18]} castShadow>
        <cylinderGeometry args={[0.15, 0.17, 0.055, 20]} />
        <meshStandardMaterial color={GOLD} metalness={0.66} roughness={0.28} />
      </mesh>
      <mesh name="desk-lamp-stem" position={[-0.52, 1.2, -0.18]} castShadow>
        <cylinderGeometry args={[0.026, 0.034, 0.34, 12]} />
        <meshStandardMaterial color={GOLD} metalness={0.66} roughness={0.28} />
      </mesh>
      <mesh name="desk-lamp-arm" position={[-0.43, 1.34, -0.18]} rotation={[0, 0, -0.58]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.25, 10]} />
        <meshStandardMaterial color={GOLD} metalness={0.66} roughness={0.28} />
      </mesh>
      <mesh name="desk-lamp-shade" position={[-0.34, 1.43, -0.18]} rotation={[Math.PI, 0, 0]} castShadow>
        <coneGeometry args={[0.16, 0.18, 18]} />
        <meshStandardMaterial color={GOLD} emissive="#482709" emissiveIntensity={0.25} metalness={0.58} roughness={0.3} />
      </mesh>
      <pointLight position={[-0.34, 1.35, -0.18]} color="#ffd99a" intensity={0.32} distance={2.2} />
      <mesh name="desk-folder-stack" position={[0.18, 1.025, -0.18]} rotation={[0, -0.08, 0]} castShadow>
        <boxGeometry args={[0.4, 0.06, 0.3]} />
        <meshStandardMaterial color="#0a263d" roughness={0.78} />
      </mesh>
      <mesh name="desk-folder-top" position={[0.14, 1.085, -0.14]} rotation={[0, -0.08, 0]} castShadow>
        <boxGeometry args={[0.37, 0.055, 0.28]} />
        <meshStandardMaterial color="#244a67" roughness={0.78} />
      </mesh>
      <mesh name="desk-document-sheet" position={[0.48, 1.014, 0.12]} rotation={[-0.02, 0.04, 0]} castShadow>
        <boxGeometry args={[0.36, 0.012, 0.28]} />
        <meshStandardMaterial color="#f4efe2" roughness={0.9} />
      </mesh>
      <group name="desk-pencil-cup" position={[0.74, 1.04, -0.22]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.065, 0.058, 0.12, 16]} />
          <meshStandardMaterial color={GOLD} metalness={0.58} roughness={0.32} />
        </mesh>
        <mesh position={[-0.015, 0.09, 0.01]} rotation={[0.12, 0, 0.14]} castShadow>
          <cylinderGeometry args={[0.01, 0.01, 0.14, 8]} />
          <meshStandardMaterial color="#1a3e5c" roughness={0.5} />
        </mesh>
        <mesh position={[0.02, 0.095, -0.01]} rotation={[-0.1, 0, -0.16]} castShadow>
          <cylinderGeometry args={[0.01, 0.01, 0.15, 8]} />
          <meshStandardMaterial color="#b28b45" roughness={0.4} />
        </mesh>
      </group>
      <DeskInstitutionalMug />
    </group>
  );
}

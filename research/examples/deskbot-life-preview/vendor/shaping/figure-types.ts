import type * as THREE from "three";

export interface CitizenFigure {
  group: THREE.Group;
  body: THREE.Group;
  upper: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>;
  limbs: {
    armLeft: THREE.Object3D;
    armRight: THREE.Object3D;
    legLeft: THREE.Object3D;
    legRight: THREE.Object3D;
  };
  focusRing: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  pulseRing: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  updateLife?: (seconds: number, kind: string, walking: boolean, reducedMotion: boolean, night?: number, activityId?: string) => void;
  updateCarry?: (stock?: Readonly<Record<string, number>>, travelling?: boolean) => void;
}

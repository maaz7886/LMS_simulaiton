export type OfficeZoneId =
  | 'ceo_cabin'
  | 'sales_dept'
  | 'engineering_dept'
  | 'product_dept'
  | 'meeting_room'
  | 'ai_workspace'
  | 'security_desk'
  | 'coffee_area'
  | 'learner_desk'
  | 'presentation_room';

export type CharacterId =
  | 'learner'
  | 'ceo'
  | 'priya'
  | 'arjun'
  | 'riya'
  | 'rahul'
  | 'neha'
  | 'karan'
  | 'ravi';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface ZoneDef {
  id: OfficeZoneId;
  name: string;
  purpose: string;
  walkTarget: [number, number, number];
  cameraOffset: [number, number, number];
}

export interface ObstacleBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface CharacterDef {
  id: CharacterId;
  name: string;
  role: string;
  personality: string;
  zoneId: OfficeZoneId;
  position: [number, number, number];
  interactPoint: [number, number, number];
  rotationY: number;
  shirtColor: string;
  pantsColor: string;
  hairColor: string;
  skinColor: string;
  hairStyle: 'short' | 'ponytail' | 'bob' | 'parted';
  hasGlasses?: boolean;
  hasHeadphones?: boolean;
  hasWatch?: boolean;
  activity: 'sitting' | 'standing' | 'typing' | 'coffee';
}

export const OFFICE_ZONES: ZoneDef[] = [
  {
    id: 'ceo_cabin',
    name: 'CEO Cabin',
    purpose: 'Business problems and leadership discussions',
    walkTarget: [-7.2, 0, -4.4],
    cameraOffset: [-4, 6.5, 2],
  },
  {
    id: 'meeting_room',
    name: 'Meeting Room',
    purpose: 'Stakeholder meetings',
    walkTarget: [0, 0, -4.2],
    cameraOffset: [4, 7, 3],
  },
  {
    id: 'presentation_room',
    name: 'Presentation Room',
    purpose: 'Final demonstration and evaluation',
    walkTarget: [7.5, 0, -4.2],
    cameraOffset: [11, 7, 3],
  },
  {
    id: 'sales_dept',
    name: 'Sales Department',
    purpose: 'User research and problem discovery',
    walkTarget: [-7.2, 0, 2.2],
    cameraOffset: [-4, 6.5, 8],
  },
  {
    id: 'learner_desk',
    name: 'Your PM Desk',
    purpose: 'Tasks, documents and project management',
    walkTarget: [-2.2, 0, 1.5],
    cameraOffset: [1.5, 6.5, 7],
  },
  {
    id: 'product_dept',
    name: 'Product Department',
    purpose: 'Product planning and prioritisation',
    walkTarget: [2.2, 0, 1.5],
    cameraOffset: [6, 6.5, 7],
  },
  {
    id: 'engineering_dept',
    name: 'Engineering Department',
    purpose: 'Technical feasibility',
    walkTarget: [7.2, 0, 1.8],
    cameraOffset: [11, 6.5, 7.5],
  },
  {
    id: 'ai_workspace',
    name: 'AI Workspace',
    purpose: 'Building workflows and AI agents',
    walkTarget: [6.8, 0, 5.8],
    cameraOffset: [10.5, 6.5, 11],
  },
  {
    id: 'security_desk',
    name: 'Security Desk',
    purpose: 'Data privacy and approvals',
    walkTarget: [0.5, 0, 5.8],
    cameraOffset: [4.5, 6.5, 11],
  },
  {
    id: 'coffee_area',
    name: 'Coffee Area',
    purpose: 'Informal conversations and discoveries',
    walkTarget: [-6.8, 0, 6.0],
    cameraOffset: [-3, 6.5, 11],
  },
];

// Axis-aligned bounding boxes for furniture & interior partition walls (with padding)
export const OFFICE_OBSTACLES: ObstacleBox[] = [
  // CEO desk + partition walls
  { id: 'ceo_desk', minX: -9.8, maxX: -7.4, minZ: -7.2, maxZ: -5.4 },
  { id: 'ceo_wall_right', minX: -5.2, maxX: -4.6, minZ: -8.5, maxZ: -3.5 },
  { id: 'ceo_wall_front', minX: -11.5, maxX: -8.6, minZ: -3.7, maxZ: -3.1 },
  // Meeting room table & glass wall
  { id: 'meeting_table', minX: -1.8, maxX: 1.8, minZ: -6.9, maxZ: -4.9 },
  { id: 'meeting_wall_right', minX: 4.3, maxX: 4.9, minZ: -8.5, maxZ: -3.5 },
  // Presentation table
  { id: 'pres_podium', minX: 7.4, maxX: 9.6, minZ: -7.2, maxZ: -5.6 },
  // Sales desks
  { id: 'priya_desk', minX: -10.0, maxX: -7.6, minZ: 0.3, maxZ: 1.8 },
  { id: 'rahul_desk', minX: -10.0, maxX: -7.6, minZ: 2.8, maxZ: 4.2 },
  // Learner PM Cabin & Product desks
  { id: 'learner_desk_box', minX: -3.4, maxX: -1.2, minZ: -0.4, maxZ: 0.9 },
  { id: 'pm_cabin_left', minX: -4.3, maxX: -4.1, minZ: -1.2, maxZ: 2.0 },
  { id: 'pm_cabin_right', minX: -0.5, maxX: -0.3, minZ: -1.2, maxZ: 2.0 },
  { id: 'pm_cabin_back', minX: -4.2, maxX: -0.4, minZ: -1.3, maxZ: -1.1 },
  { id: 'pm_cabin_front_left', minX: -4.2, maxX: -3.3, minZ: 1.9, maxZ: 2.1 },
  { id: 'pm_cabin_front_right', minX: -1.3, maxX: -0.4, minZ: 1.9, maxZ: 2.1 },
  { id: 'product_desk_box', minX: 1.2, maxX: 3.4, minZ: -0.4, maxZ: 0.9 },
  // Engineering & AI desks
  { id: 'arjun_desk', minX: 7.6, maxX: 10.0, minZ: 0.3, maxZ: 1.8 },
  { id: 'ai_lab_desk', minX: 7.6, maxX: 10.2, minZ: 4.4, maxZ: 6.2 },
  // Security desk
  { id: 'sec_desk', minX: -1.1, maxX: 1.3, minZ: 6.4, maxZ: 7.7 },
  // Coffee counter
  { id: 'coffee_bar', minX: -9.8, maxX: -7.4, minZ: 6.2, maxZ: 7.8 },
];

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'learner',
    name: 'You (PM)',
    role: 'Product & Project Manager',
    personality: 'Player-controlled',
    zoneId: 'learner_desk',
    position: [-2.2, 0, 1.8],
    interactPoint: [-2.2, 0, 1.8],
    rotationY: 0,
    shirtColor: '#064E3B',
    pantsColor: '#1E293B',
    hairColor: '#1F2937',
    skinColor: '#E5B89B',
    hairStyle: 'short',
    activity: 'standing',
  },
  {
    id: 'ceo',
    name: 'Tanay (CEO)',
    role: 'Founder & CEO',
    personality: 'Ambitious and outcome-driven',
    zoneId: 'ceo_cabin',
    position: [-8.6, 0, -6.98],
    interactPoint: [-7.2, 0, -4.6],
    rotationY: 0,
    shirtColor: '#1E3A8A',
    pantsColor: '#D6C7B2',
    hairColor: '#111827',
    skinColor: '#D9A787',
    hairStyle: 'parted',
    activity: 'sitting',
  },
  {
    id: 'priya',
    name: 'Priya',
    role: 'Sales Executive',
    personality: 'Frustrated with repetitive research',
    zoneId: 'sales_dept',
    position: [-9.48, 0, 1.0],
    interactPoint: [-7.0, 0, 1.0],
    rotationY: Math.PI / 2,
    shirtColor: '#EAB308',
    pantsColor: '#1E293B',
    hairColor: '#1F2937',
    skinColor: '#D6A182',
    hairStyle: 'ponytail',
    hasWatch: true,
    activity: 'typing',
  },
  {
    id: 'rahul',
    name: 'Rahul',
    role: 'Sales Head',
    personality: 'Revenue-driven',
    zoneId: 'sales_dept',
    position: [-7.3, 0, 3.5],
    interactPoint: [-6.2, 0, 3.5],
    rotationY: Math.PI * 0.65,
    shirtColor: '#0F766E',
    pantsColor: '#334155',
    hairColor: '#111827',
    skinColor: '#C99677',
    hairStyle: 'short',
    activity: 'standing',
  },
  {
    id: 'riya',
    name: 'Riya',
    role: 'Product Designer',
    personality: 'User-focused',
    zoneId: 'product_dept',
    position: [2.3, 0, -0.48],
    interactPoint: [2.3, 0, 1.5],
    rotationY: 0,
    shirtColor: '#C4B5FD',
    pantsColor: '#334155',
    hairColor: '#1F2937',
    skinColor: '#E3B699',
    hairStyle: 'bob',
    activity: 'typing',
  },
  {
    id: 'arjun',
    name: 'Arjun',
    role: 'Tech Lead',
    personality: 'Practical and technically focused',
    zoneId: 'engineering_dept',
    position: [8.12, 0, 1.0],
    interactPoint: [6.8, 0, 1.0],
    rotationY: Math.PI / 2,
    shirtColor: '#374151',
    pantsColor: '#1E293B',
    hairColor: '#111827',
    skinColor: '#D19D7D',
    hairStyle: 'short',
    hasGlasses: true,
    hasHeadphones: true,
    activity: 'typing',
  },
  {
    id: 'karan',
    name: 'Karan',
    role: 'AI Engineer',
    personality: 'Automation-focused',
    zoneId: 'ai_workspace',
    position: [8.22, 0, 5.3],
    interactPoint: [6.8, 0, 5.3],
    rotationY: Math.PI / 2,
    shirtColor: '#2563EB',
    pantsColor: '#1E293B',
    hairColor: '#1F2937',
    skinColor: '#DBA98B',
    hairStyle: 'parted',
    hasHeadphones: true,
    activity: 'typing',
  },
  {
    id: 'neha',
    name: 'Neha',
    role: 'Security Lead',
    personality: 'Risk-conscious',
    zoneId: 'security_desk',
    position: [0.1, 0, 7.68],
    interactPoint: [0.1, 0, 5.6],
    rotationY: Math.PI,
    shirtColor: '#064E3B',
    pantsColor: '#111827',
    hairColor: '#111827',
    skinColor: '#DFB092',
    hairStyle: 'bob',
    activity: 'sitting',
  },
];

// Simple grid A* pathfinder to walk around furniture and interior walls
const GRID_STEP = 0.6;
const MIN_X = -10.8;
const MAX_X = 10.8;
const MIN_Z = -7.8;
const MAX_Z = 7.8;

function isPointBlocked(x: number, z: number): boolean {
  if (x < MIN_X || x > MAX_X || z < MIN_Z || z > MAX_Z) return true;
  const pad = 0.35;
  return OFFICE_OBSTACLES.some(
    (b) =>
      x >= b.minX - pad &&
      x <= b.maxX + pad &&
      z >= b.minZ - pad &&
      z <= b.maxZ + pad
  );
}

function toGrid(v: number, min: number): number {
  return Math.round((v - min) / GRID_STEP);
}

function toWorld(g: number, min: number): number {
  return min + g * GRID_STEP;
}

export function findWalkablePath(
  start: [number, number, number],
  end: [number, number, number]
): [number, number, number][] {
  const cols = Math.floor((MAX_X - MIN_X) / GRID_STEP) + 1;
  const rows = Math.floor((MAX_Z - MIN_Z) / GRID_STEP) + 1;

  const sx = Math.max(0, Math.min(cols - 1, toGrid(start[0], MIN_X)));
  const sz = Math.max(0, Math.min(rows - 1, toGrid(start[2], MIN_Z)));
  let ex = Math.max(0, Math.min(cols - 1, toGrid(end[0], MIN_X)));
  let ez = Math.max(0, Math.min(rows - 1, toGrid(end[2], MIN_Z)));

  // If destination cell is inside an obstacle, nudge to nearest free neighbor
  if (isPointBlocked(toWorld(ex, MIN_X), toWorld(ez, MIN_Z))) {
    outer: for (let r = 1; r <= 4; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          const nx = ex + dx;
          const nz = ez + dz;
          if (
            nx >= 0 &&
            nx < cols &&
            nz >= 0 &&
            nz < rows &&
            !isPointBlocked(toWorld(nx, MIN_X), toWorld(nz, MIN_Z))
          ) {
            ex = nx;
            ez = nz;
            break outer;
          }
        }
      }
    }
  }

  const key = (gx: number, gz: number) => `${gx},${gz}`;
  const open: { gx: number; gz: number; g: number; f: number }[] = [
    { gx: sx, gz: sz, g: 0, f: Math.hypot(ex - sx, ez - sz) },
  ];
  const cameFrom = new Map<string, string>();
  const gScore = new Map<string, number>([[key(sx, sz), 0]]);
  const closed = new Set<string>();

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];

  let iter = 0;
  while (open.length > 0 && iter < 1400) {
    iter++;
    open.sort((a, b) => a.f - b.f);
    const curr = open.shift()!;
    const ck = key(curr.gx, curr.gz);

    if (curr.gx === ex && curr.gz === ez) {
      const path: [number, number, number][] = [];
      let trace: string | undefined = ck;
      while (trace) {
        const [gx, gz] = trace.split(',').map(Number);
        path.unshift([toWorld(gx, MIN_X), 0, toWorld(gz, MIN_Z)]);
        trace = cameFrom.get(trace);
      }
      if (path.length > 1) path.shift();
      return path;
    }

    closed.add(ck);

    for (const [dx, dz] of dirs) {
      const nx = curr.gx + dx;
      const nz = curr.gz + dz;
      if (nx < 0 || nx >= cols || nz < 0 || nz >= rows) continue;
      const nk = key(nx, nz);
      if (closed.has(nk)) continue;

      const wx = toWorld(nx, MIN_X);
      const wz = toWorld(nz, MIN_Z);
      if (isPointBlocked(wx, wz)) continue;

      const tentativeG = curr.g + (dx !== 0 && dz !== 0 ? 1.414 : 1);
      if (tentativeG < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, ck);
        gScore.set(nk, tentativeG);
        open.push({
          gx: nx,
          gz: nz,
          g: tentativeG,
          f: tentativeG + Math.hypot(ex - nx, ez - nz),
        });
      }
    }
  }

  return [end];
}

export type LocationId =
  | 'reception'
  | 'delivery_cabin'
  | 'client_meeting'
  | 'finance_dept'
  | 'delivery_floor'
  | 'pm_workstation';

export interface OfficeLocation {
  id: LocationId;
  number: string;
  name: string;
  characterId?: 'ravi' | 'vikram' | 'meera';
  purpose: string;
  sceneLabel: string;
  floorCoords: { col: number; row: number };
}

export const OFFICE_LOCATIONS: OfficeLocation[] = [
  {
    id: 'reception',
    number: '01',
    name: 'Reception',
    purpose: 'Employee onboarding and workplace credentials',
    sceneLabel: 'Scene 01 · First Day at Sahyadri Tech',
    floorCoords: { col: 1, row: 1 },
  },
  {
    id: 'delivery_cabin',
    number: '02',
    name: "Delivery Head's Cabin",
    characterId: 'ravi',
    purpose: 'Project briefing, contract review, and final debrief',
    sceneLabel: 'Scene 02 & 06 · Briefing & Debrief',
    floorCoords: { col: 2, row: 1 },
  },
  {
    id: 'client_meeting',
    number: '03',
    name: 'Client Meeting Room',
    characterId: 'ravi',
    purpose: 'Client requirements and contractual documents',
    sceneLabel: 'Documents · Northstar Contract Room',
    floorCoords: { col: 3, row: 1 },
  },
  {
    id: 'finance_dept',
    number: '04',
    name: 'Finance Department',
    characterId: 'vikram',
    purpose: 'Business economics, hourly billing, and gross profit',
    sceneLabel: 'Scene 03 · Business Economics',
    floorCoords: { col: 1, row: 2 },
  },
  {
    id: 'delivery_floor',
    number: '05',
    name: 'Complaint Delivery Floor',
    characterId: 'meera',
    purpose: 'Operational investigation and ticket shadowing',
    sceneLabel: 'Scene 04 · Shadowing Meera',
    floorCoords: { col: 2, row: 2 },
  },
  {
    id: 'pm_workstation',
    number: '06',
    name: 'PM Workstation',
    purpose: 'As-is process mapping and deliverable submission',
    sceneLabel: 'Scene 05 · Process Mapping',
    floorCoords: { col: 3, row: 2 },
  },
];

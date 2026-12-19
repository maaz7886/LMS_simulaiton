export type CharacterId = 'ravi' | 'vikram' | 'meera';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  role: string;
  department: string;
  experience: string;
  personality: string;
  responsibility: string;
  avatarBg: string;
  initials: string;
  locationId: string;
}

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  ravi: {
    id: 'ravi',
    name: 'Ravi Menon',
    role: 'Delivery Head',
    department: 'Banking & Financial Services',
    experience: '15 years',
    personality: 'Professional, practical, business-focused',
    responsibility: 'Client relationships and project delivery for Northstar Bank',
    avatarBg: '#064E3B',
    initials: 'RM',
    locationId: 'delivery_cabin',
  },
  vikram: {
    id: 'vikram',
    name: 'Vikram',
    role: 'Finance Manager',
    department: 'Commercial & Finance',
    experience: '11 years',
    personality: 'Analytical and commercially focused',
    responsibility: 'Account economics, hourly billing, and gross profit tracking',
    avatarBg: '#0F766E',
    initials: 'VK',
    locationId: 'finance_dept',
  },
  meera: {
    id: 'meera',
    name: 'Meera',
    role: 'Senior Complaint Analyst',
    department: 'Northstar Card Operations',
    experience: '5 years',
    personality: 'Helpful, experienced, and detail-oriented',
    responsibility: 'Handling card complaints, transaction lookups, and SOP escalations',
    avatarBg: '#B45309',
    initials: 'MR',
    locationId: 'delivery_floor',
  },
};

export const LEARNER_DEFAULTS = {
  fallbackName: 'Maaz Patel',
  designation: 'Product & Project Manager',
  company: 'Sahyadri Tech',
  location: 'Pune, India',
  department: 'Banking and Financial Services',
  reportingManager: 'Ravi Menon',
  assignedClient: 'Northstar Bank',
};

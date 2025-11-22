import { Project, Material, User } from './types';

export const MOCK_USERS: User[] = [];

const CENNET_CINARCIK_MATERIALS: Material[] = [
  {
    id: 'concrete',
    name: 'Ready-mix Concrete',
    unit: 'm³',
    totalQuantity: 16000,
    unitCost: 3575, // 110 USD * 32.5
    currency: 'TRY',
    entries: [],
    deliveries: [],
  },
  {
    id: 'steel',
    name: 'Steel Reinforcement',
    unit: 't',
    totalQuantity: 1444,
    unitCost: 27625, // 850 USD * 32.5
    currency: 'TRY',
    entries: [],
    deliveries: [],
  },
  {
    id: 'labor',
    name: 'Concrete Labor Works',
    description: 'Includes the labor costs for formwork, rebar installation, and concrete casting, as well as the use of the crane associated with these works.',
    unit: 'm²',
    totalQuantity: 47000,
    unitCost: 2400.13, // 73.85 USD * 32.5
    currency: 'TRY',
    entries: [],
    deliveries: [],
  },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'cennet-cinarcik-1',
    name: 'Cennet Cinarcik Construction',
    description: 'Residential construction project located in Cinarcik, Yalova.',
    materials: CENNET_CINARCIK_MATERIALS,
    isArchived: false,
    users: {},
  }
];
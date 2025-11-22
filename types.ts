// FIX: Import `React` to make `React.FC` available for the `FCWithChildren` type.
import React, { ReactNode } from 'react';

export type UserRole = 'admin' | 'user';

export type Permission = 
  | 'viewProject'
  | 'editMaterials'
  | 'deleteMaterials'
  | 'addEntries'
  | 'deleteEntries'
  | 'editDeliveries'
  | 'addDeliveries'
  | 'deleteDeliveries'
  | 'generateReport'
  | 'manageUsers';

export const ALL_PERMISSIONS: Permission[] = [
  'viewProject',
  'editMaterials',
  'deleteMaterials',
  'addEntries',
  'deleteEntries',
  'editDeliveries',
  'addDeliveries',
  'deleteDeliveries',
  'generateReport',
  'manageUsers'
];

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
}

export interface ProjectUser {
  permissions: Permission[];
}

export interface ChangeLog {
  user: string;
  timestamp: Date;
  previousQuantity: number;
  newQuantity: number;
  reason: string;
}

export interface Entry {
  id: string;
  quantity: number;
  entryDate: Date;
  deliveryDate: Date;
  unitCost: number;
  currency: 'TRY' | 'USD';
  exchangeRateApplied: number;
  history?: ChangeLog[];
  isDeleted?: boolean;
  deletedAt?: Date;
}

export interface Delivery {
  id:string;
  deliveryDate: Date;
  quantity: number;
  history?: ChangeLog[];
  isDeleted?: boolean;
  deletedAt?: Date;
}

export interface Material {
  id:string;
  name: string;
  description?: string;
  unit: string;
  totalQuantity: number;
  unitCost: number;
  currency: 'TRY' | 'USD';
  entries: Entry[];
  deliveries: Delivery[];
  history?: ChangeLog[];
  isDeleted?: boolean;
  deletedAt?: Date;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  materials: Material[];
  isArchived?: boolean;
  users: Record<string, ProjectUser>; // userId -> ProjectUser
  isDeleted?: boolean;
  deletedAt?: Date;
}

// FIX: Added a new `FCWithChildren` type to correctly type functional components that accept children, ensuring better TypeScript support.
export type FCWithChildren<P = {}> = React.FC<P & { children?: ReactNode }>;
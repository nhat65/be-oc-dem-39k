export interface Category {
  id?: string;
  name: string;
  description: string;
  status: CategoryStatus;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
}

export enum CategoryStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

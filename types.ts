
export enum CleaningTask {
  DAMP_WET_MOPPING = 'Damp/Wet Mopping',
  DUSTING_WIPING = 'Dusting and Wiping',
  DUST_MOPPING = 'Dust Mopping',
  ELEVATOR_CLEANING = 'Elevator Cleaning',
  FLOOR_SCRUBBING = 'Floor Scrubbing',
  GLASS_DOOR_CLEANING = 'Glass Door Cleaning',
  OFFICE_CUBICLE_CLEANING = 'Office/Cubicle Cleaning',
  RESTOCKING = 'Restocking',
  RESTROOM_LOCKER_CLEANING = 'Restroom and Locker Room Cleaning',
  TRASHING = 'Trashing',
  VACUUMING = 'Vacuuming'
}

export enum PricingFrequency {
  DAILY = 'Daily',
  WEEKLY = 'Weekly',
  BIWEEKLY = 'Bi-Weekly',
  MONTHLY = 'Monthly',
  ONE_TIME = 'One Time'
}

export interface WorkloadEntry {
  id: string;
  area: string; // e.g., "Lobby", "First Floor Restrooms"
  task: CleaningTask;
  location: string;
  tool: string;
  variation: string;
  quantity: number;
  quantityUnit: string;
  hours: number;
  notes?: string;
}

export interface PricingConfig {
  hourlyRate: number;
  supplyCostPercent: number;
  overheadPercent: number;
  profitMarginPercent: number;
}

export interface CompanyProfile {
  name: string;
  email: string;
  phone: string;
}

export interface Bid {
  id: string;
  clientName: string;
  clientAddress: string;
  companyProfile?: CompanyProfile;
  dateCreated: string;
  workload: WorkloadEntry[];
  frequency: PricingFrequency;
  pricing: PricingConfig;
  aiProposal?: string;
  status: 'Draft' | 'Sent' | 'Accepted';
}

export interface WorkloadEstimate {
  totalSqFt: number;
  totalHoursPerVisit: number;
  laborCost: number;
  supplyCost: number;
  overheadCost: number;
  profit: number;
  totalPricePerVisit: number;
  monthlyPrice: number;
}

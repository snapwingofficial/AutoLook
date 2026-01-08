export interface VehicleInfo {
  year: string;
  make: string;
  model: string;
  variant: string; 
  preferredBrand?: string;
}

export interface GroundingSource {
  web?: {
    uri: string;
    title: string;
  };
}

export interface LookupResult {
  text: string;
  sources: GroundingSource[];
  timestamp: number;
  vehicle: VehicleInfo;
  category: 'parts' | 'battery' | 'tires' | 'general';
  subCategory?: string;
}

export enum LookupCategory {
  PARTS = 'parts',
  BATTERY = 'battery',
  TIRES = 'tires',
  GENERAL = 'general'
}
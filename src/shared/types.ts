export type CropKind = 'Paddy' | 'Chilli' | 'Blackgram';
export type Irrigation = 'rainfed' | 'canal' | 'bore';
export type Soil = 'Sandy' | 'Loamy' | 'Clay' | 'Silty' | 'Peaty' | 'Chalky';
export type Language = 'en' | 'hi';

export interface Field {
  id: string;
  farmerName: string;
  crop: CropKind;
  seedType?: string;
  soil: Soil;
  address: string;
  lat: number;
  lon: number;
  areaHa: number;
  irrigation: Irrigation;
  sowingDate: string; // ISO date
  createdAt: string;
}

export interface WxCurrent {
  tMin: number;
  tMax: number;
  rh: number;       // %
  rainProb: number; // %
  wind: number;     // km/h
}

export interface WxDay {
  date: string;
  tMin: number;
  tMax: number;
  rh: number;
  rainProb: number;
  rainLast48h: boolean;
  wind: number;
}

export type Stage = 'Nursery' | 'Vegetative' | 'Flowering' | 'FruitSet' | 'Maturity' | 'Harvest';

export interface Phase {
  name: Stage | string;
  days: number;
  tasks: string[];
}

export interface CropTemplate {
  crop: CropKind;
  phases: Phase[];
}

export type RiskBand = 'Low' | 'Med' | 'High';

export interface RiskOut {
  disease: string;
  score: number;
  band: RiskBand;
  tip: string;
}

export interface WeatherData {
  current: WxCurrent;
  forecast: WxDay[];
  lastUpdated: string;
}

export interface FieldRisk {
  fieldId: string;
  date: string;
  risks: RiskOut[];
  stage: Stage;
}

export interface Task {
  id: string;
  fieldId: string;
  title: string;
  completed: boolean;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
}

export interface AppState {
  fields: Field[];
  weather: Record<string, WeatherData>; // keyed by lat,lon
  risks: Record<string, FieldRisk>; // keyed by fieldId-date
  tasks: Task[];
  language: Language;
  lastSync: string;
}
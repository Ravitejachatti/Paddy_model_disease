export type CropKind = 'Paddy' | 'Chilli' | 'Blackgram';
export type Stage = 'Nursery'|'Vegetative'|'Flowering'|'FruitSet'|'Maturity'|'Harvest';

export interface Phase { name: Stage | string; days: number; tasks: string[] }
export interface CropTemplate { crop: CropKind; phases: Phase[] }

export const cropTemplates: CropTemplate[] = [
  { crop: 'Paddy', phases: [
    { name: 'Nursery',    days: 0,  tasks: ['Nursery sowing', 'Light irrigation'] },
    { name: 'Vegetative', days: 25, tasks: ['Weeding', 'Top dress nitrogen'] },
    { name: 'Flowering',  days: 60, tasks: ['Scout for BLB', 'Irrigate every 4–5 days'] },
    { name: 'Maturity',   days: 90, tasks: ['Drain field', 'Harvest in cool hours'] },
  ]},
  { crop: 'Blackgram', phases: [
    { name: 'Nursery',    days: 0,  tasks: ['Seed treatment (demo)', 'Light irrigation'] },
    { name: 'Vegetative', days: 20, tasks: ['Weeding', 'Nutrient spray (demo)'] },
    { name: 'Flowering',  days: 40, tasks: ['Scout for YMV', 'Pheromone/yellow traps'] },
    { name: 'Harvest',    days: 70, tasks: ['Drying', 'Clean storage bags'] },
  ]},
  { crop: 'Chilli', phases: [
    { name: 'Nursery',    days: 0,   tasks: ['Raised seedbeds', 'Light irrigation', 'Sanitation for damping-off'] },
    { name: 'Vegetative', days: 25,  tasks: ['Weeding', 'Top dress N split', 'Scout leaf spots'] },
    { name: 'Flowering',  days: 50,  tasks: ['Scout blight', 'Irrigate regularly'] },
    { name: 'FruitSet',   days: 70,  tasks: ['Scout anthracnose', 'Harvest frequently'] },
    { name: 'Harvest',    days: 100, tasks: ['Harvest in cool hours', 'Drying & grading'] },
  ]},
];

// Helpers expected by your pages
export function getCurrentStage(
  crop: CropKind,
  sowingDate: string | Date,
  ref: Date = new Date()
): Stage {
  const tpl = cropTemplates.find(t => t.crop === crop);
  if (!tpl) return 'Nursery';
  const dap = Math.max(0, Math.floor((+ref - +new Date(sowingDate)) / (86400000)));
  // find the last phase whose anchor day <= DAP
  let current: Stage = tpl.phases[0].name as Stage;
  for (const p of tpl.phases) {
    if (dap >= p.days) current = p.name as Stage;
  }
  return current;
}

export function getCurrentTasks(
  crop: CropKind,
  sowingDate: string | Date,
  ref: Date = new Date()
): string[] {
  const tpl = cropTemplates.find(t => t.crop === crop);
  if (!tpl) return [];
  const stage = getCurrentStage(crop, sowingDate, ref);
  const phase = tpl.phases.find(p => p.name === stage);
  return phase?.tasks ?? [];
}
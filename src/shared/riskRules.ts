import { clamp, band } from './utils';
import type { CropKind } from './types';
import type { Stage } from './cropTemplates';

export type RiskBand = 'Low'|'Med'|'High';
export type Wx = { tMin:number; tMax:number; rh:number; rainProb:number; wind?:number; rainLast48h?:boolean };
export interface RiskOut { disease: string; score: number; band: RiskBand; tip: string; }

// Rules (same logic as before), using WX-normalizer
const WX = (wx: Partial<Wx>): Required<Wx> => ({
  tMin: wx.tMin ?? 0,
  tMax: wx.tMax ?? 0,
  rh: wx.rh ?? 60,
  rainProb: wx.rainProb ?? 0,
  wind: wx.wind ?? 8,
  rainLast48h: wx.rainLast48h ?? false
});

// Paddy
export function riskPaddyBlast(wx0: Partial<Wx>): RiskOut {
  const wx = WX(wx0);
  const score = clamp(40 + wx.rh/2 + wx.rainProb/2 - (wx.wind ?? 0)/3 +
    ((wx.tMin>=20&&wx.tMin<=26)?10:0) + (wx.rainLast48h?10:0));
  return { disease:'Blast', score, band: band(score),
    tip: score>=70 ? 'Delay spray until dry window (24–48h). Scout lesions.' : 'Scout leaves; avoid late irrigation.' };
}
export function riskPaddyBLB(wx0: Partial<Wx>): RiskOut {
  const wx = WX(wx0);
  const tmid=(wx.tMin+wx.tMax)/2; const tempFit=34-Math.abs(31-tmid);
  const score=clamp(35 + tempFit*2 + wx.rh/3 + (wx.rainProb>=50?10:0) - (wx.wind ?? 0)/4);
  return { disease:'Bacterial Leaf Blight', score, band: band(score),
    tip: score>=70 ? 'Avoid wounding, drain standing water; plan protection in next dry slot.' :
                     'Keep field clean; avoid overhead irrigation.' };
}

// Blackgram
export function riskBlackgramYMV(wx0: Partial<Wx>): RiskOut {
  const wx = WX(wx0);
  const v=(wx.tMin>=22&&wx.tMin<=28?20:0)+(wx.rainProb<20?15:0)+((wx.wind ?? 0)<10?10:0);
  const score=clamp(30+v);
  return { disease:'Yellow Mosaic (vector)', score, band: band(score),
    tip: score>=70 ? 'Scout mosaic leaves; traps; protect only if threshold crossed.' : 'Scout at dawn; rogue heavily infected.' };
}
export function riskBlackgramPowdery(wx0: Partial<Wx>): RiskOut {
  const wx = WX(wx0);
  const tmid=(wx.tMin+wx.tMax)/2; const temp=26-Math.abs(26-tmid);
  const score=clamp(25+temp + (wx.rh>=60&&wx.rh<=80?20:10) - wx.rainProb/2);
  return { disease:'Powdery Mildew', score, band: band(score),
    tip: score>=70 ? 'Improve airflow; plan dry-window protective spray.' : 'Avoid overcrowding; monitor lower leaves.' };
}

// Chilli
export function riskChilliDampingOff(wx0: Partial<Wx>, stage: Stage): RiskOut {
  const wx = WX(wx0);
  const tmid=(wx.tMin+wx.tMax)/2; const pyth=30-Math.abs(27.5-tmid); const rhiz=35-Math.abs(32.5-tmid);
  const moisture=(wx.rh/1.2)+(wx.rainProb*0.6)+(wx.rainLast48h?10:0); const nursery=stage==='Nursery'?25:0;
  const score=clamp(20+Math.max(pyth,rhiz)+moisture - (wx.wind ?? 0)/3 + nursery);
  return { disease:'Damping-off', score, band: band(score),
    tip: score>=70 ? 'Keep nursery raised & well-drained; avoid over-watering.' : 'Thin seedlings; water in morning only.' };
}
export function riskChilliAnthracnose(wx0: Partial<Wx>, stage: Stage): RiskOut {
  const wx = WX(wx0);
  const tmid=(wx.tMin+wx.tMax)/2; const temp=30-Math.abs(28-tmid);
  const hum=wx.rh>=97?25:wx.rh/5; const rain=wx.rainProb*0.6+(wx.rainLast48h?15:0);
  const fruit=(stage==='Flowering'||stage==='FruitSet')?15:0;
  const score=clamp(25+temp+hum+rain - (wx.wind ?? 0)/4 + fruit);
  return { disease:'Anthracnose', score, band: band(score),
    tip: score>=70 ? 'Harvest frequently; avoid handling wet fruit; plan dry-window protection.' :
                     'Prune infected twigs; keep fruits off soil.' };
}
export function riskChilliPowdery(wx0: Partial<Wx>): RiskOut {
  const wx = WX(wx0);
  const tmid=(wx.tMin+wx.tMax)/2; const temp=26-Math.abs(26-tmid);
  const score=clamp(25+temp + (wx.rh>=60&&wx.rh<=80?20:10) - wx.rainProb/2);
  return { disease:'Powdery Mildew', score, band: band(score),
    tip: score>=70 ? 'Improve airflow; dry-window protection if needed.' : 'Avoid late overhead irrigation; monitor mid-canopy.' };
}

// ✅ Flexible signature to match your Home.tsx call: (crop, wxCurrent, stage)
export function calculateRisks(crop: CropKind, arg2: any, arg3?: Stage): RiskOut[] {
  const wx = arg2 ?? {};
  const stage = arg3 ?? ('Vegetative' as Stage);
  if (crop === 'Paddy')     return [riskPaddyBlast(wx), riskPaddyBLB(wx)];
  if (crop === 'Blackgram') return [riskBlackgramYMV(wx), riskBlackgramPowdery(wx)];
  return [riskChilliDampingOff(wx, stage), riskChilliAnthracnose(wx, stage), riskChilliPowdery(wx)];
}
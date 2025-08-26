// Basic helpers
export const clamp = (x: number) => Math.max(0, Math.min(100, Math.round(x)));
export const band = (s: number) => (s >= 70 ? 'High' : s >= 40 ? 'Med' : 'Low');

export const formatDate = (d: Date) =>
  d.toLocaleDateString(undefined, { day: '2-digit', month: 'short' });

export const generateId = () =>
  'id_' + Math.random().toString(36).slice(2, 10);

// DAP = Days After Planting
export function calculateDaysAfterPlanting(sowingDate: string | Date, ref: Date = new Date()) {
  const s = new Date(sowingDate);
  return Math.max(0, Math.floor((+ref - +s) / (1000 * 60 * 60 * 24)));
}

// Simple text-to-speech for low-literacy UX
export function speak(text: string) {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1; u.pitch = 1; u.lang = 'en-IN';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    }
  } catch {}
}
export const en = {
  'app.title': 'Agrii Farmer',
  'app.subtitle': 'Weather • Tasks • Disease Risk',
  'actions.listen': 'Listen',
  'navigation.home': 'Home',
  'navigation.weather': 'Weather',
  'navigation.settings': 'Settings'
};

export const hi = {
  'app.title': 'एग्री किसान',
  'app.subtitle': 'मौसम • कार्य • रोग जोखिम',
  'actions.listen': 'सुनें',
  'navigation.home': 'होम',
  'navigation.weather': 'मौसम',
  'navigation.settings': 'सेटिंग्स'
};

export type Lang = 'en' | 'hi';
const dict = { en, hi };

// t(lang) -> (key) => string
export function t(lang: Lang) {
  return (key: keyof typeof en) => (dict[lang] as any)[key] ?? String(key);
}

// Optional: direct translator form if you ever need t(key, lang)
export function tr(key: keyof typeof en, lang: Lang = 'en') {
  return (dict[lang] as any)[key] ?? String(key);
}
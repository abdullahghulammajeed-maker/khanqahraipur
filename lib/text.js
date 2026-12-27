import ar from './locales/ar.json';
import ur from './locales/ur.json';
import en from './locales/en.json';
const translations = {
  ar,
  ur,
  en
};

export const names = {
  ar: 'العربية',
  ur: 'اردو',
  en: 'English'
};

export const dir = l => l === 'en' ? 'ltr' : 'rtl';

export function words(lang) {
  return {
    ...translations[lang]
  };
}

import { locale } from '../../../js/utils/language-preference.js';

/** 1240 → "1.240" */
export const kcal = (value: number) => Math.round(value).toLocaleString(locale());
/** 1200 ml → "1,2" (litros) */
export const liters = (ml: number) => (ml / 1000).toLocaleString(locale(), { maximumFractionDigits: 2 });
/** "TERÇA, 8 DE DEZEMBRO" (o CSS deixa em maiúsculas) */
export const eyebrowDate = (date = new Date()) => date.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' }).replace('-feira', '');

const int = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const dec = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

/** 1240 → "1.240" */
export const kcal = (value: number) => int.format(Math.round(value));
/** 1200 ml → "1,2" (litros) */
export const liters = (ml: number) => dec.format(ml / 1000);
/** "TERÇA, 8 DE DEZEMBRO" (o CSS deixa em maiúsculas) */
export const eyebrowDate = (date = new Date()) => date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).replace('-feira', '');

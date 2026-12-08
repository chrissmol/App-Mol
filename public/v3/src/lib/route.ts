import type { IconName } from './icons';

export const ROUTES = [
  { id: 'hoje', label: 'Hoje', icon: 'House' },
  { id: 'treino', label: 'Treino', icon: 'Dumbbell' },
  { id: 'dieta', label: 'Dieta', icon: 'Utensils' },
  { id: 'assistente', label: 'Assistente', icon: 'Sparkles' },
  { id: 'voce', label: 'Você', icon: 'User' },
] as const satisfies readonly { id: string; label: string; icon: IconName }[];

export type RouteId = (typeof ROUTES)[number]['id'];

/** "#/dieta?x=1" → "dieta"; qualquer coisa desconhecida cai em "hoje". */
export function routeFrom(hash: string): RouteId {
  const id = hash.replace(/^#\/?/, '').split(/[/?]/)[0];
  return ROUTES.find(route => route.id === id)?.id ?? 'hoje';
}

/** "#/voce/ajustes/conta" → ["ajustes", "conta"]: o caminho dentro da tela. */
export const subFrom = (hash: string) => hash.replace(/^#\/?/, '').split('?')[0].split('/').slice(1).filter(Boolean);

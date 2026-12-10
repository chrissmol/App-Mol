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

/** Troca de tela só depois do menu/folha sumir da tela: o iOS tira a "foto" da tela anterior (a do gesto de voltar) na troca. */
export const goAfterPaint = (hash: string) => requestAnimationFrame(() => requestAnimationFrame(() => { location.hash = hash; }));

/** Clique num link dentro de menu/folha: fecha primeiro e troca depois (ver goAfterPaint). */
export function leaveTo(event: MouseEvent, close: () => void) {
  const link = event.currentTarget as HTMLAnchorElement;
  if (event.metaKey || event.ctrlKey || event.shiftKey || link.hash === location.hash) return close();
  event.preventDefault();
  close();
  goAfterPaint(link.hash);
}

/** "#/voce/ajustes/conta" → ["ajustes", "conta"]: o caminho dentro da tela. */
export const subFrom = (hash: string) => hash.replace(/^#\/?/, '').split('?')[0].split('/').slice(1).filter(Boolean);

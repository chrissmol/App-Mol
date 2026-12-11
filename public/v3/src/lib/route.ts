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

/** Vale para TODO link interno (#/...): a troca espera o dedo soltar e o estado "apertado" sumir, senão a foto do gesto de voltar guarda o botão marcado. */
export function deferHashLinks() {
  document.addEventListener('click', event => {
    const link = (event.target as Element | null)?.closest?.('a[href^="#/"]') as HTMLAnchorElement | null;
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || link.target || link.hash === location.hash) return;
    event.preventDefault();
    goAfterPaint(link.hash);
  });
}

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

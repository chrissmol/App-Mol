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

// Caminho percorrido nesta aba, para o "voltar" da tela andar para trás de verdade em vez de empilhar mais uma tela
// (no Android, o voltar do aparelho trazia de novo a tela de onde a pessoa tinha acabado de sair).
const trail: string[] = [];
export function trackTrail() {
  trail.push(location.hash);
  addEventListener('hashchange', () => {
    const now = location.hash;
    if (now === trail.at(-1)) return;
    if (now === trail.at(-2)) trail.pop(); else trail.push(now);
  });
}
/** Troca de tela sem deixar a atual no caminho do voltar (atalhos como ?rotina=, boas-vindas). */
export function replaceHash(hash: string) { trail[trail.length - 1] = hash; location.replace(hash); }
/** Volta para `hash`: anda para trás se foi dali que a pessoa veio; senão troca a tela atual por ela. */
export const goBackTo = (hash: string) => requestAnimationFrame(() => requestAnimationFrame(() => { if (trail.at(-2) === hash) history.back(); else replaceHash(hash); }));

/** Vale para TODO link interno (#/...): a troca espera o dedo soltar e o estado "apertado" sumir, senão a foto do gesto de voltar guarda o botão marcado. */
export function deferHashLinks() {
  document.addEventListener('click', event => {
    const link = (event.target as Element | null)?.closest?.('a[href^="#/"]') as HTMLAnchorElement | null;
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || link.target || link.hash === location.hash) return;
    event.preventDefault();
    if ('back' in link.dataset) goBackTo(link.hash); else goAfterPaint(link.hash);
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

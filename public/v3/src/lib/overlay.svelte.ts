// Avisos e confirmações do Mol novo: um só lugar, desenhados em Overlays.svelte.
import { LEGAL_DOCUMENTS } from '../../../js/modules/login-utils.js';

export interface ConfirmOptions { title: string; message: string; confirmText: string; danger?: boolean }
type Legal = { title: string; updated: string; sections: [string, string][] };

export const overlay = $state<{
  toast: string;
  confirm: (ConfirmOptions & { resolve: (ok: boolean) => void }) | null;
  password: ((value: string) => void) | null;
  legal: Legal | null;
}>({ toast: '', confirm: null, password: null, legal: null });

let toastTimer: ReturnType<typeof setTimeout> | undefined;
export function toast(message: string) {
  overlay.toast = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { overlay.toast = ''; }, 3200);
}

export const confirmAction = (options: ConfirmOptions) => new Promise<boolean>(resolve => { overlay.confirm = { ...options, resolve }; });
export const askPassword = () => new Promise<string>(resolve => { overlay.password = resolve; });
export function openLegal(kind: 'terms' | 'privacy') { overlay.legal = (LEGAL_DOCUMENTS as unknown as Record<string, Legal>)[kind] ?? null; }

// Avisos e confirmações do Mol novo: um só lugar, desenhados em Overlays.svelte.
import { LEGAL_DOCUMENTS } from '../../../js/modules/login-utils.js';

export interface ConfirmOptions { title: string; message: string; confirmText: string; cancelText?: string; danger?: boolean }
type Legal = { title: string; updated: string; sections: [string, string][] };

export const overlay = $state<{
  toast: string;
  toastId: number;
  /** Com uma folha aberta o aviso vai para o alto, para não tapar o botão principal dela. */
  toastTop: boolean;
  toastAction: { label: string; run: () => void } | null;
  confirm: (ConfirmOptions & { resolve: (ok: boolean) => void }) | null;
  password: ((value: string) => void) | null;
  legal: Legal | null;
}>({ toast: '', toastId: 0, toastTop: false, toastAction: null, confirm: null, password: null, legal: null });

let toastTimer: ReturnType<typeof setTimeout> | undefined;
/** Aviso curto; com `action` (ex.: Desfazer) fica mais tempo na tela. */
export function toast(message: string, action: { label: string; run: () => void } | null = null) {
  overlay.toast = message;
  overlay.toastAction = action;
  overlay.toastId += 1;
  overlay.toastTop = Boolean(document.querySelector('dialog[open]'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { overlay.toast = ''; overlay.toastAction = null; }, action ? 6000 : 3200);
}

export const confirmAction = (options: ConfirmOptions) => new Promise<boolean>(resolve => { overlay.confirm = { ...options, resolve }; });
export const askPassword = () => new Promise<string>(resolve => { overlay.password = resolve; });
export function openLegal(kind: 'terms' | 'privacy') { overlay.legal = (LEGAL_DOCUMENTS as unknown as Record<string, Legal>)[kind] ?? null; }

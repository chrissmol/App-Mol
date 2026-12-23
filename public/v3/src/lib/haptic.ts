import { getAccessibilityPreferences } from '../../../js/utils/accessibility.js';

// Toque curto de confirmação, como o Taptic Engine do iPhone. Respeita Ajustes > Acessibilidade > Vibração.
// Android (site, APK, TV com controle que vibra): navigator.vibrate. iPhone não tem vibrate: desde o iOS 17.4
// o Safari dá o toque do sistema quando um <input switch> é tocado, então um interruptor escondido faz o papel.
// Só funciona dentro de um toque da pessoa (no iPhone); PC e Windows ignoram sem erro.
const PATTERN: Record<'tap' | 'success', VibratePattern> = { tap: 10, success: [12, 70, 18] };
let label: HTMLLabelElement | null = null;

export function haptic(kind: keyof typeof PATTERN = 'tap') {
  if (!getAccessibilityPreferences().vibration) return;
  if (typeof navigator.vibrate === 'function') { navigator.vibrate(PATTERN[kind]); return; }
  if (!/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) || !('ontouchend' in document)) return;
  if (!label) {
    label = document.createElement('label');
    label.ariaHidden = 'true';
    label.style.display = 'none';
    label.innerHTML = '<input type="checkbox" switch tabindex="-1">';
    // O clique falso não pode chegar aos ouvintes da página (fechar menu, links).
    label.addEventListener('click', event => event.stopPropagation());
  }
  // Com folha aberta o resto da página fica inerte: o interruptor vai para dentro dela.
  (document.querySelector('dialog[open]') ?? document.body).append(label);
  label.click();
  if (kind !== 'tap') setTimeout(() => label?.click(), 90);
}

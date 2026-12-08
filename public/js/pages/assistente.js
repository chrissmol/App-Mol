import { watchProtectedPage } from '../modules/auth.js';
import { setupAppShell } from '../utils/app-shell.js';
import { mountAssistantChat } from '../utils/assistant-chat.js';

setupAppShell();

let mounted = false;
watchProtectedPage(user => {
  if (!user || mounted) return;
  mounted = true;
  const container = document.getElementById('assistant-chat');
  mountAssistantChat(container, {
    persist: true,
    intro: 'Tire dúvidas de treino e dieta ou peça para ajustar seus dados. Nada muda sem você confirmar.',
    suggestions: [
      'Quanto de proteína tem no peito de frango?',
      'Qual a diferença entre supino reto e inclinado?',
      'Como está a minha dieta hoje?',
      'Registra meu peso de hoje'
    ]
  });
  // Pergunta vinda do Mol novo (/v3): só preenche; a pessoa confere e envia.
  const draft = new URLSearchParams(location.search).get('q');
  const input = /** @type {HTMLTextAreaElement | null} */ (container.querySelector('[data-input]'));
  if (draft && input) { input.value = draft.slice(0, input.maxLength > 0 ? input.maxLength : 2000); input.focus(); }
});

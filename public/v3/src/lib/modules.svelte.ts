// Modo de uso (treino e dieta, só treino, só dieta): o que a pessoa escolheu ver, em todas as telas ao mesmo tempo.
import { getStoredAppModules, syncAppModulesForUser } from '../../../js/utils/app-modules.js';

export const modules = $state(getStoredAppModules() as Record<string, boolean>);

// cacheAppModules avisa toda mudança (Ajustes, boas-vindas, conta sincronizada).
addEventListener('mol-app-modules-changed', event => Object.assign(modules, (event as CustomEvent).detail));

/** Ao entrar: o que está neste aparelho na hora, depois o que está na conta. */
export function loadModules(uid: string) {
  Object.assign(modules, getStoredAppModules(uid));
  syncAppModulesForUser().catch((error: Error) => console.warn('Modo de uso não sincronizado agora:', error.message));
}

/** Aba ligada? Hoje e Você não dependem de modo. */
export const routeOn = (id: string) => modules[id] !== false;

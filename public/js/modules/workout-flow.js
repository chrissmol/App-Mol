// Regras da sessão de treino que não dependem de tela: descanso, série anterior, métodos, recordes e resumo.
// Usadas pelo Treino do Mol novo (/v3); o Treino antigo (pages/treino.html) tem as mesmas regras.
import { locale, tr } from '../utils/language-preference.js';
import { SET_METHODS, WORKOUT_LIMITS, setMethod, setVolume } from './workout-session.js';
import { estimate1RM } from './workout-analytics.js';
import { canonicalExerciseName } from './exercise-aliases.js';
import { formatWeight } from '../utils/units.js';

export const CHECKIN_OPTIONS = [
  { key: 'energia', title: 'Energia', options: [['Baixa', 1], ['Normal', 3], ['Alta', 5]] },
  { key: 'sono', title: 'Sono', options: [['Ruim', 1], ['Ok', 3], ['Bom', 5]] },
  { key: 'dor', title: 'Dor muscular', options: [['Nenhuma', 0], ['Leve', 2], ['Forte', 4]] }
];

export const SET_TYPES = [
  { tipo: 'W', label: 'Aquecimento', hint: 'Prepara carga, articulação e técnica.' },
  { tipo: 'N', label: 'Normal', hint: 'Registro simples de carga, reps e RIR.' },
  { tipo: 'F', label: 'Falha', hint: 'Marca esforço máximo ou falha técnica.' },
  { tipo: 'D', label: 'Drop set', hint: 'Série principal seguida de cargas menores.' }
];

export const METHOD_META = {
  [SET_METHODS.DROP_SET]: { label: 'Drop set', badge: 'D' },
  [SET_METHODS.REST_PAUSE]: { label: 'Rest-pause', badge: 'RP', hint: 'Mesma carga em blocos com pausas curtas.' },
  [SET_METHODS.MYO_REPS]: { label: 'Myo-reps', badge: 'MY', hint: 'Série de ativação e mini-séries.' },
  [SET_METHODS.CLUSTER]: { label: 'Cluster', badge: 'CL', hint: 'Blocos pequenos com descanso entre eles.' },
  [SET_METHODS.ISOMETRIC]: { label: 'Isometria', badge: 'ISO', hint: 'Repetições com segundos parados.' }
};

/** Rótulo da série na tabela: W, F, D ou o número das séries normais. */
export function setLabels(series = []) {
  let normal = 0;
  return series.map(set => (['W', 'F', 'D'].includes(set?.tipo) ? set.tipo : String(++normal)));
}

/** Carga e reps da última vez para esta série: primeiro o que ficou na rotina, depois o histórico. */
export function previousSet(exercise, index, latest) {
  const set = exercise?.series?.[index] || {};
  if (set.anteriorKg !== '' && set.anteriorKg != null && Number(set.anteriorReps) > 0) return { kg: set.anteriorKg, reps: set.anteriorReps, rir: set.anteriorRir };
  const byIndex = latest?.sets?.find(item => item.index === index);
  return byIndex && byIndex.kg >= 0 && Number(byIndex.reps) > 0 ? byIndex : null;
}

/** Carga e reps sugeridas para uma série nova, seguindo o padrão das séries de hoje (ex.: +40 kg a cada série).
 *  Sem padrão, repete a última. O salto nunca passa de 25% da última carga, por segurança. */
export function suggestNextSet(series = []) {
  const pick = (now, before) => (now === '' || now == null ? before : now);
  const done = series.filter(set => set?.tipo !== 'W').map(set => ({ kg: pick(set.kg, set.anteriorKg), reps: Number(pick(set.reps, set.anteriorReps)) }))
    .filter(set => set.kg !== '' && set.kg != null && Number(set.kg) >= 0 && set.reps > 0).map(set => ({ ...set, kg: Number(set.kg) }));
  const last = done.at(-1);
  if (!last) return null;
  const before = done.at(-2);
  let step = before ? last.kg - before.kg : 0;
  step = Math.max(-last.kg * 0.25, Math.min(step, last.kg * 0.25));
  const kg = Math.max(0, Math.round((last.kg + step) * 2) / 2);
  return { kg: String(kg), reps: String(last.reps) };
}

/** Concluir com campos vazios usa a série anterior, como nos apps de treino. */
export function fillFromPrevious({ kg, reps, rir }, previous) {
  return {
    kg: kg || (previous?.kg ?? ''),
    reps: reps || (previous?.reps ?? ''),
    rir: rir || (previous?.rir ?? ''),
    usedPrevious: (!kg || !reps) && Boolean(previous)
  };
}

/** Mantém kg/reps da série em dia com os detalhes do método (histórico e gráficos leem esses campos). */
export function syncSetLegacyFields(set) {
  const method = setMethod(set);
  const details = set.details || {};
  if (method === SET_METHODS.DROP_SET) { set.kg = details.primary?.kg ?? ''; set.reps = details.primary?.reps ?? ''; }
  else if (method === SET_METHODS.REST_PAUSE || method === SET_METHODS.CLUSTER || method === SET_METHODS.ISOMETRIC) {
    set.kg = details.kg ?? '';
    set.reps = method === SET_METHODS.ISOMETRIC ? (details.reps ?? '') : ((details.blocks || []).filter(Boolean)[0] ?? '');
  } else if (method === SET_METHODS.MYO_REPS) { set.kg = details.activation?.kg ?? ''; set.reps = details.activation?.reps ?? ''; }
  return set;
}

/** Próxima série ainda não feita depois de (exercício, série). No superset alterna os exercícios a cada série;
 *  sem nada à frente, volta para a que ficou para trás. */
export function nextOpenSet(exercises = [], exIndex, setIndex) {
  const order = [];
  for (let first = 0; first < exercises.length;) {
    let last = first;
    while (exercises[last].supersetComProximo && last < exercises.length - 1) last += 1;
    const group = exercises.slice(first, last + 1);
    const rounds = Math.max(...group.map(exercise => (exercise.series || []).length));
    for (let set = 0; set < rounds; set++) group.forEach((exercise, offset) => { if (exercise.series?.[set]) order.push({ ex: first + offset, set }); });
    first = last + 1;
  }
  const now = order.findIndex(item => item.ex === exIndex && item.set === setIndex);
  const next = [...order.slice(now + 1), ...order.slice(0, Math.max(0, now))].find(item => !exercises[item.ex].series[item.set].concluida);
  return next ? { exercise: exercises[next.ex], setIndex: next.set } : null;
}

/** Descanso sugerido: superset só troca de aparelho; aquecimento descansa menos; falha, drop e RIR baixo descansam mais. */
export function suggestedRest(exercise, set) {
  if (exercise?.supersetComProximo) return 20;
  let seconds = Number(exercise?.descansoSegundos) || 90;
  if (set?.tipo === 'W') seconds -= 30;
  if (set?.tipo === 'F') seconds += 30;
  if (set?.tipo === 'D') seconds += 45;
  const rir = set?.rir === '' || set?.rir == null ? NaN : Number(set.rir);
  if (Number.isFinite(rir) && rir <= 1) seconds += 30;
  if (Number.isFinite(rir) && rir >= 4) seconds -= 15;
  return Math.max(15, Math.min(WORKOUT_LIMITS.rest, seconds));
}

export function restContext(exercises = [], exIndex, setIndex) {
  const exercise = exercises[exIndex];
  const set = exercise?.series?.[setIndex] || null;
  const next = nextOpenSet(exercises, exIndex, setIndex);
  const nextSet = next?.exercise?.series?.[next.setIndex];
  const kg = nextSet?.kg || nextSet?.anteriorKg || set?.kg || '';
  const reps = nextSet?.reps || nextSet?.anteriorReps || set?.reps || '';
  const heavy = (set?.rir !== '' && set?.rir != null && Number(set.rir) <= 1) || ['F', 'D'].includes(set?.tipo);
  return {
    seconds: suggestedRest(exercise, set),
    title: exercise?.nome || 'Descanso',
    next: next
      ? `Próxima: ${next.exercise === exercise ? '' : `${next.exercise.nome}, `}série ${next.setIndex + 1} de ${next.exercise.series.length}${kg || reps ? ` · ${formatWeight(kg || '-')} × ${reps || '-'}` : ''}`
      : 'Última série registrada. Você pode finalizar o treino.',
    hint: set?.tipo === 'W' ? 'Aquecimento: mantenha o ritmo' : heavy ? 'Série pesada: recupere de verdade' : 'Recupere a respiração'
  };
}

const bestE1rm = (history = []) => history.reduce((best, item) => Math.max(best, item.best ?? estimate1RM(item.kg, item.reps)), 0);

/** Série que bate o melhor e1RM do histórico (só conta se já havia histórico). */
export function isPersonalRecord(set, history = []) {
  const now = estimate1RM(set?.kg, set?.reps);
  const before = bestE1rm(history);
  return now > 0 && before > 0 && now > before;
}

export function sessionRecords(exercises = [], historyByName = new Map()) {
  return exercises.flatMap(exercise => {
    const before = bestE1rm(historyByName.get(canonicalExerciseName(exercise.nome)) || []);
    const now = (exercise.series || []).reduce((best, set) => (set.concluida ? Math.max(best, estimate1RM(set.kg, set.reps)) : best), 0);
    return now > 0 && now > before ? [{ nome: exercise.nome, e1rm: now }] : [];
  });
}

export function sessionHighlight(exercises = []) {
  return exercises.map(exercise => ({
    nome: exercise.nome,
    volume: (exercise.series || []).filter(set => set.concluida).reduce((sum, set) => sum + setVolume(set), 0),
    best: (exercise.series || []).reduce((max, set) => (set.concluida ? Math.max(max, estimate1RM(set.kg, set.reps)) : max), 0)
  })).filter(item => item.volume > 0 || item.best > 0).sort((a, b) => b.volume - a.volume || b.best - a.best)[0] || null;
}

export function volumeComparison(volume) {
  const match = [[2500, 'um carro compacto'], [1200, 'um piano de cauda'], [600, 'um dinossauro pequeno'], [250, 'um gorila adulto'], [100, 'um halter pesado']].find(([threshold]) => volume >= threshold);
  return match ? `Seu volume foi equivalente a levantar ${match[1]}.` : 'Cada quilo conta: hoje você colocou a força em movimento.';
}

/** Imagem 1080×1350 do resumo para compartilhar. */
export async function workoutSummaryImage(summary) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080; canvas.height = 1350;
  const context = canvas.getContext('2d');
  if (!context) return null;
  const font = (weight, size) => `${weight} ${size}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;
  const card = (x, y, width, height, radius = 26) => { context.beginPath(); if (context.roundRect) context.roundRect(x, y, width, height, radius); else context.rect(x, y, width, height); context.fill(); };
  const background = context.createLinearGradient(0, 0, 1080, 1350);
  background.addColorStop(0, '#0b1710'); background.addColorStop(1, '#050806');
  context.fillStyle = background; context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#57d493'; context.font = font(700, 34); context.fillText('MOL', 72, 100);
  context.fillStyle = '#f8fafc'; context.font = font(800, 56); context.fillText(tr(summary.name || 'Treino concluído').slice(0, 24), 72, 205);
  context.fillStyle = '#57d493'; context.font = font(700, 32); context.fillText((summary.groups?.length ? summary.groups.map(tr).join(' · ') : tr('Treino concluído')).slice(0, 48), 72, 255);
  [['SÉRIES', summary.series], ['VOLUME', formatWeight(Math.round(summary.volume))], ['DURAÇÃO', `${summary.minutes} min`], ['EXERCÍCIOS', summary.exercises], ['NOVOS RECORDES', summary.records]].forEach(([label, value], index) => {
    const x = 72 + (index % 2) * 480; const y = 350 + Math.floor(index / 2) * 190;
    context.fillStyle = '#142219'; card(x, y, 420, 140);
    context.fillStyle = '#8b9a91'; context.font = font(700, 22); context.fillText(tr(label), x + 28, y + 42);
    context.fillStyle = index === 1 || index === 4 ? '#57d493' : '#f8fafc'; context.font = font(800, 42); context.fillText(String(value), x + 28, y + 98);
  });
  context.fillStyle = '#1d3b28'; card(72, 890, 936, 190);
  context.fillStyle = '#57d493'; context.font = font(700, 24); context.fillText(tr('COMPARAÇÃO MOL'), 104, 945);
  context.fillStyle = '#f8fafc'; context.font = font(600, 30);
  const comparison = tr(summary.comparison);
  (comparison.match(/.{1,48}(?:\s|$)/g) || [comparison]).slice(0, 3).forEach((line, index) => context.fillText(line.trim(), 104, 995 + index * 38));
  context.fillStyle = '#52645a'; context.font = font(400, 22); context.fillText(new Date().toLocaleDateString(locale()), 72, 1240);
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

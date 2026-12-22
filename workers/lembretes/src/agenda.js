// Funções puras do Worker (testadas em public/tests/reminders-worker.test.js).

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
// Só serviços de push dos navegadores: o Worker nunca chama um endereço qualquer mandado de fora.
const PUSH_HOSTS = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;
const text = (value, max) => String(value || '').slice(0, max);

/** Inscrição do aparelho, ou null se não for de um serviço de push conhecido. */
export function cleanSubscription(raw) {
  try {
    const url = new URL(raw.endpoint);
    const { p256dh, auth } = raw.keys;
    const valid = url.protocol === 'https:' && !url.port && PUSH_HOSTS.test(url.hostname) && url.href.length <= 1000 && /^[\w-]{87}$/.test(p256dh) && /^[\w-]{22}$/.test(auth);
    return valid ? { endpoint: url.href, keys: { p256dh, auth } } : null;
  } catch { return null; }
}

/** Agenda limpa, ou null se faltar horário ou fuso válido. */
export function cleanSchedule(raw) {
  if (!TIME.test(raw?.workoutTime) || !TIME.test(raw?.mealTime)) return null;
  try { new Intl.DateTimeFormat('en-US', { timeZone: raw.timeZone }); } catch { return null; }
  if (typeof raw.timeZone !== 'string') return null;
  const message = value => ({ title: text(value?.title, 60), body: text(value?.body, 200), icon: text(value?.icon, 200) });
  return {
    timeZone: raw.timeZone,
    workoutTime: raw.workoutTime,
    mealTime: raw.mealTime,
    workout: raw.workout === true,
    meal: raw.meal === true,
    routines: (Array.isArray(raw.routines) ? raw.routines : []).slice(0, 50).map(item => ({
      nome: text(item?.nome, 60),
      diasSemana: (Array.isArray(item?.diasSemana) ? item.diasSemana : []).filter(day => Number.isInteger(day) && day >= 0 && day <= 6).slice(0, 7),
      horario: TIME.test(item?.horario) ? item.horario : ''
    })),
    skipWorkoutOn: DAY.test(raw.skipWorkoutOn) ? raw.skipWorkoutOn : '',
    // `today` vem no idioma do app; agenda antiga, sem ele, fica em português.
    texts: { workout: message(raw.texts?.workout), meal: message(raw.texts?.meal), today: text(raw.texts?.today, 60) || 'Hoje é {}.' }
  };
}

// Relógio de parede da pessoa, lido como se fosse UTC.
function wallClock(at, format) {
  const part = Object.fromEntries(format.formatToParts(at).map(({ type, value }) => [type, Number(value)]));
  return Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second);
}

// Momento real em que o relógio da pessoa marca aquele dia e hora (a segunda conta acerta a virada do horário de verão).
function toInstant(wall, format) {
  let at = wall;
  for (let pass = 0; pass < 2; pass += 1) at += wall - wallClock(at, format);
  return at;
}

/**
 * Próximos lembretes depois de `after`: todos os que caem no primeiro horário encontrado, ou null.
 * Mesma regra do app (`dueReminders` em public/js/utils/reminders.js): com dias marcados, o de treino só sai neles, uma vez por dia.
 * @returns {{ at: number, items: { type: 'workout' | 'meal', routine?: string }[] } | null}
 */
export function nextReminders(schedule, after) {
  const format = new Intl.DateTimeFormat('en-US', { timeZone: schedule.timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const midnight = Math.floor(wallClock(after, format) / 86400000) * 86400000;
  const planned = schedule.routines.filter(item => item.diasSemana.length);
  // 8 dias: rotina de um dia só, cujo horário de hoje já passou, volta na semana que vem.
  for (let day = 0; day <= 8; day += 1) {
    const date = midnight + day * 86400000;
    const weekday = new Date(date).getUTCDay();
    const found = [];
    const add = (time, item) => {
      const [hours, minutes] = time.split(':').map(Number);
      const at = toInstant(date + (hours * 60 + minutes) * 60000, format);
      if (at > after) found.push({ at, ...item });
    };
    if (schedule.workout && new Date(date).toISOString().slice(0, 10) !== schedule.skipWorkoutOn) {
      const [first] = planned.filter(item => item.diasSemana.includes(weekday)).map(item => ({ time: item.horario || schedule.workoutTime, routine: item.nome })).sort((a, b) => a.time.localeCompare(b.time));
      if (first) add(first.time, { type: 'workout', routine: first.routine });
      else if (!planned.length) add(schedule.workoutTime, { type: 'workout' });
    }
    if (schedule.meal) add(schedule.mealTime, { type: 'meal' });
    if (found.length) {
      const at = Math.min(...found.map(item => item.at));
      return { at, items: found.filter(item => item.at === at).map(({ at: _, ...item }) => item) };
    }
  }
  return null;
}

/** O que o aparelho mostra (lido pelo `push` em public/pwa/notification-sw.js). */
export function messageFor({ type, routine }, texts) {
  const { title, body, icon } = texts[type];
  const isWorkout = type === 'workout';
  return { title, body: `${isWorkout && routine ? `${(texts.today || 'Hoje é {}.').replace('{}', () => routine)} ` : ''}${body}`, icon, tag: isWorkout ? 'mol-treino' : 'mol-refeicao', url: isWorkout ? '/v3/#/treino' : '/v3/#/dieta' };
}

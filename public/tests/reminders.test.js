import { afterEach, describe, expect, it, vi } from 'vitest';
import { dueReminders, normalizeReminderPreferences, sendTestReminder } from '../js/utils/reminders.js';

afterEach(() => vi.unstubAllGlobals());

describe('preferências de lembretes', () => {
  it('aceita somente booleano explícito e horários válidos', () => {
    expect(normalizeReminderPreferences({ enabled: true, workoutTime: '06:05', mealTime: '23:59' })).toEqual({ enabled: true, workoutTime: '06:05', mealTime: '23:59' });
    expect(normalizeReminderPreferences({ enabled: 'true', workoutTime: '25:00', mealTime: '9:30' })).toEqual({ enabled: false, workoutTime: '18:00', mealTime: '12:00' });
  });

  it('só confirma o teste depois que o service worker exibe a notificação', async () => {
    const showNotification = vi.fn().mockResolvedValue(undefined);
    const NotificationMock = function NotificationMock() {};
    NotificationMock.permission = 'granted';
    vi.stubGlobal('Notification', NotificationMock);
    vi.stubGlobal('window', { Notification: NotificationMock });
    vi.stubGlobal('navigator', { serviceWorker: { getRegistration: vi.fn().mockResolvedValue({ showNotification }) } });
    await sendTestReminder();
    expect(showNotification).toHaveBeenCalledWith('Mol', expect.objectContaining({ body: expect.stringContaining('Lembretes ativados') }));
  });

  it('propaga a falha real de entrega da notificação de teste', async () => {
    const NotificationMock = function NotificationMock() {};
    NotificationMock.permission = 'granted';
    vi.stubGlobal('Notification', NotificationMock);
    vi.stubGlobal('window', { Notification: NotificationMock });
    vi.stubGlobal('navigator', { serviceWorker: { getRegistration: vi.fn().mockResolvedValue({ showNotification: vi.fn().mockRejectedValue(new Error('falhou')) }) } });
    await expect(sendTestReminder()).rejects.toThrow('falhou');
  });
});

describe('quando o lembrete sai', () => {
  const prefs = { workoutTime: '18:00', mealTime: '12:00' };
  const at = (hours, minutes) => new Date(2026, 11, 22, hours, minutes); // terça
  const upper = { nome: 'Upper', diasSemana: [2], horario: '' };

  it('vale por uma hora, uma vez por dia', () => {
    expect(dueReminders(prefs, { now: at(17, 59) })).toEqual([]);
    expect(dueReminders(prefs, { now: at(18, 0) })).toEqual([{ type: 'workout' }]);
    expect(dueReminders(prefs, { now: at(18, 59) })).toEqual([{ type: 'workout' }]);
    expect(dueReminders(prefs, { now: at(19, 0) })).toEqual([]);
    expect(dueReminders(prefs, { now: at(18, 5), sent: ['workout'] })).toEqual([]);
  });

  it('segue os dias e o horário das rotinas', () => {
    expect(dueReminders(prefs, { now: at(18, 0), routines: [upper] })).toEqual([{ type: 'workout', routine: 'Upper' }]);
    expect(dueReminders(prefs, { now: at(18, 0), routines: [{ ...upper, diasSemana: [3] }] })).toEqual([]);
    expect(dueReminders(prefs, { now: at(18, 0), routines: [{ ...upper, horario: '07:00' }] })).toEqual([]);
    expect(dueReminders(prefs, { now: at(7, 10), routines: [{ ...upper, horario: '07:00' }] })).toEqual([{ type: 'workout', routine: 'Upper' }]);
  });

  it('não chama para treinar quem já está treinando nem para o que está desligado', () => {
    expect(dueReminders(prefs, { now: at(18, 0), training: true })).toEqual([]);
    expect(dueReminders(prefs, { now: at(18, 0), modules: { treino: false } })).toEqual([]);
    expect(dueReminders(prefs, { now: at(12, 0), modules: { dieta: false } })).toEqual([]);
    expect(dueReminders(prefs, { now: at(12, 0) })).toEqual([{ type: 'meal' }]);
  });
});

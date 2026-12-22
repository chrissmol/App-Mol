import { EXTRA_PATTERNS, EXTRA_STRINGS } from './language-extra.js';
import { PAGE_STRINGS } from './language-pages.js';
import { V3_ROWS } from './language-v3.js';
import { CONTENT_ROWS } from './language-content.js';
import { canonicalExerciseName } from '../modules/exercise-aliases.js';
import { STORAGE_KEY, closestSupported, readAccessibilityLanguage, resolveLanguagePreference, setTranslator } from './language-preference.js';

export { resolveLanguagePreference, supportedLanguages } from './language-preference.js';

const LEGACY_LANGUAGE_KEY = 'mol-language';

const dictionary = {
  'pt-BR': {},
  'en-US': {
    home: 'Home',
    workout: 'Training',
    diet: 'Diet',
    assistant: 'Assistant',
    profile: 'Profile',
    'Mol': 'Mol',
    'Sistema': 'System',
    'Português': 'Portuguese',
    'Español': 'Spanish',
    'Carregando': 'Loading',
    'Olá,': 'Hello,',
    'Atleta': 'Athlete',
    'Editar painel': 'Edit dashboard',
    'Treino de hoje': "Today's workout",
    'Organize seu treino': 'Organize your training',
    'Crie sua primeira rotina para começar.': 'Create your first routine to get started.',
    'Ver treinos': 'View workouts',
    'Esta semana': 'This week',
    'Carregando histórico…': 'Loading history…',
    'Histórico': 'History',
    'sessões': 'sessions',
    'kg volume': 'kg volume',
    'semanas': 'weeks',
    'Progresso': 'Progress',
    'Seu desempenho aparecerá aqui.': 'Your performance will appear here.',
    'Início': 'Home',
    'Treino': 'Training',
    'Dieta': 'Diet',
    'Perfil': 'Profile',
    'Área privada': 'Private area',
    'Monitoramento': 'Monitoring',
    'Usuários ativos e erros reportados pelo navegador.': 'Active users and browser-reported errors.',
    'Verificando acesso…': 'Checking access…',
    'Ativos agora': 'Active now',
    'Erros registrados': 'Logged errors',
    'Usuários ao vivo': 'Live users',
    'Erros recentes': 'Recent errors',
    'Limpar lista': 'Clear list',
    'Preferências': 'Preferences',
    'Configurações': 'Settings',
    'Personalize a experiência e gerencie sua conta.': 'Customize the experience and manage your account.',
    'Acessibilidade': 'Accessibility',
    'Aparência': 'Appearance',
    'Tema': 'Theme',
    'Contraste elevado': 'High contrast',
    'Reforça a separação entre elementos.': 'Strengthens separation between elements.',
    'Texto ampliado': 'Larger text',
    'Aumenta os textos em todo o app.': 'Increases text size across the app.',
    'Reduzir movimento': 'Reduce motion',
    'Diminui animações e transições para mais conforto.': 'Reduces animations and transitions for more comfort.',
    'Idioma': 'Language',
    'Neste aparelho': 'On this device',
    'Offline e lembretes': 'Offline and reminders',
    'Disponível sem internet': 'Available offline',
    'Guarda treinos e dados acessados neste aparelho. Ative somente em um dispositivo pessoal.': 'Stores workouts and accessed data on this device. Enable only on a personal device.',
    'Lembretes no aparelho': 'Device reminders',
    'Avisa enquanto o Mol estiver aberto. No iPhone, instale na Tela de Início para permitir notificações.': 'Notifies while Mol is open. On iPhone, add it to the Home Screen to allow notifications.',
    'Refeição': 'Meal',
    'Enviar lembrete de teste': 'Send test reminder',
    'As preferências valem somente para este aparelho.': 'These preferences apply only to this device.',
    'Aplicativo': 'App',
    'Atualização e armazenamento': 'Update and storage',
    'Resolva telas desatualizadas ou limpe dados temporários deste aparelho sem apagar sua conta.': 'Fix outdated screens or clear temporary data from this device without deleting your account.',
    'Atualizar aplicativo': 'Update app',
    'Limpar dados temporários': 'Clear temporary data',
    'Conta': 'Account',
    'Sessão e segurança': 'Session and security',
    'Conta conectada': 'Connected account',
    'Carregando…': 'Loading…',
    'Sair desta conta': 'Sign out of this account',
    'Zona de risco': 'Danger zone',
    'Exclui permanentemente perfil, treinos, sessões, pesos e dieta.': 'Permanently deletes profile, workouts, sessions, weights and diet.',
    'Excluir conta e dados': 'Delete account and data',
    'Seu perfil': 'Your profile',
    'Dados pessoais': 'Personal data',
    'Mantenha suas referências pessoais e objetivos atualizados.': 'Keep your personal references and goals up to date.',
    'Carregando seus dados…': 'Loading your data…',
    'Referências': 'References',
    'Corpo e objetivos': 'Body and goals',
    'Altura (cm)': 'Height (cm)',
    'Meta de peso (kg)': 'Weight goal (kg)',
    'Objetivo': 'Goal',
    'Selecione': 'Select',
    'Hipertrofia': 'Hypertrophy',
    'Força': 'Strength',
    'Emagrecimento': 'Weight loss',
    'Saúde': 'Health',
    'Meta semanal de treinos': 'Weekly workout goal',
    'Salvar dados': 'Save data',
    'Unidades': 'Units',
    'Sistema métrico': 'Metric system',
    'Quilogramas e centímetros': 'Kilograms and centimeters',
    'Padrão atual do Mol': 'Current Mol standard',
    'O Mol usa o sistema métrico em treinos, gráficos e históricos para manter todos os registros consistentes.': 'Mol uses the metric system in workouts, charts and history to keep all records consistent.',
    'Privacidade': 'Privacy',
    'Dados privados': 'Private data',
    'O Mol não possui perfil público nem compartilhamento de estatísticas. Seus registros são acessíveis somente pela sua conta autenticada.': 'Mol does not have public profiles or statistics sharing. Your records are only accessible by your authenticated account.',
    'Seus dados': 'Your data',
    'Backup pessoal': 'Personal backup',
    'Exporte perfil, treinos, sessões, pesos e dieta. A restauração preserva IDs, evita duplicações e não apaga dados existentes.': 'Export profile, workouts, sessions, weights and diet. Restore keeps IDs, avoids duplicates and does not delete existing data.',
    'Exportar backup': 'Export backup',
    'Arquivo de backup': 'Backup file',
    'Selecione um arquivo JSON gerado pelo Mol.': 'Select a JSON file generated by Mol.',
    'Restaurar backup': 'Restore backup',
    'Nutrição diária': 'Daily nutrition',
    'Planeje refeições e acompanhe seus nutrientes.': 'Plan meals and track your nutrients.',
    'Carregando sua dieta…': 'Loading your diet…',
    'Visualização': 'View',
    'Edição': 'Edit',
    'Resumo do dia': 'Daily summary',
    'Como está sua rotina': 'How your routine is going',
    'Metas nutricionais': 'Nutrition goals',
    'Planejado hoje': 'Planned today',
    'Meta: 2.400 kcal': 'Goal: 2,400 kcal',
    'Buscar alimento': 'Search food',
    'Plano alimentar': 'Meal plan',
    'Suas refeições': 'Your meals',
    'Valores são estimativas. Confira rótulos e siga a orientação do seu nutricionista.': 'Values are estimates. Check labels and follow your nutritionist’s guidance.',
    'Organização': 'Organization',
    'Editar sua dieta': 'Edit your diet',
    'Ajuste horários, nomes e alimentos sem perder o que já foi salvo.': 'Adjust times, names and foods without losing what is already saved.',
    'Nova refeição': 'New meal',
    'Consistência': 'Consistency',
    'Evolução': 'Evolution',
    'Acompanhe treinos, medidas e mudanças corporais.': 'Track workouts, measurements and body changes.',
    'Carregando sua evolução…': 'Loading your evolution…',
    'Meta da semana': 'Weekly goal',
    'concluído': 'completed',
    'Treinos por semana': 'Workouts per week',
    'Sequência atual': 'Current streak',
    'semanas completas': 'complete weeks',
    'Treinos concluídos': 'Completed workouts',
    'séries concluídas': 'completed sets',
    'Comparativo corporal': 'Body comparison',
    'Peso e meta': 'Weight and goal',
    'Sem meta': 'No goal',
    'Atual': 'Current',
    'Meta': 'Goal',
    'Medidas': 'Measurements',
    'Comparativo em centímetros': 'Comparison in centimeters',
    'Cintura': 'Waist',
    'Peito': 'Chest',
    'Braço': 'Arm',
    'Quadril': 'Hip',
    'Registrar medidas': 'Log measurements',
    'Progresso privado': 'Private progress',
    'Fotos de evolução': 'Progress photos',
    'As fotos são comprimidas e salvas no seu perfil. Máximo de 5 fotos.': 'Photos are compressed and saved to your profile. Maximum of 5 photos.',
    'Adicionar foto': 'Add photo',
    'Calendário': 'Calendar',
    'Toque em um dia com treino para ver o resumo.': 'Tap a workout day to view the summary.',
    'Selecione um dia com treino.': 'Select a workout day.',
    'Conquistas': 'Achievements',
    'Medalhas': 'Badges',
    'desbloqueadas': 'unlocked',
    'Marcos conquistados no seu histórico de treino.': 'Milestones earned from your workout history.',
    'Peso mais recente': 'Latest weight',
    'Registrar peso': 'Log weight',
    'Salvar': 'Save',
    'Histórico de peso': 'Weight history',
    'Edite ou remova registros incorretos.': 'Edit or remove incorrect records.',
    'Relembre sua frequência e os resultados de cada treino.': 'Review your frequency and workout results.',
    'carregando histórico': 'loading history',
    'Volume acumulado': 'Total volume',
    'quilogramas movimentados': 'kilograms moved',
    'Carregando treinos…': 'Loading workouts…',
    'Mostrar todo o histórico': 'Show full history',
    'Atividade': 'Activity',
    'Sessões concluídas': 'Completed sessions',
    'Buscar no histórico': 'Search history',
    'Carregando sessões…': 'Loading sessions…',
    'Mostrar mais sessões': 'Show more sessions',
    'Treinos, dieta e evolução — tudo em um só lugar.': 'Training, diet and progress — all in one place.',
    'Continuar com Google': 'Continue with Google',
    'SEGURO E GRATUITO': 'SECURE AND FREE',
    'Li e concordo com os': 'I have read and agree to the',
    '. Autorizo o tratamento dos meus dados de saúde (treino, alimentação, medidas e fotos) e o envio das minhas mensagens ao assistente (Google Gemini) para o funcionamento do app.': '. I authorize the processing of my health data (training, food, measurements and photos) and sending my messages to the assistant (Google Gemini) for the app to work.',
    'O assistente usa inteligência artificial e pode errar. Não substitui médico, nutricionista ou profissional de educação física.': 'The assistant uses artificial intelligence and can be wrong. It does not replace a doctor, dietitian or fitness professional.',
    'Termos de Uso': 'Terms of Use',
    'e a': 'and',
    'Política de Privacidade': 'Privacy Policy',
    'do Mol.': '.',
    'Meu Perfil': 'My Profile',
    'Carregando sua jornada…': 'Loading your journey…',
    'Sua jornada': 'Your journey',
    'Resumo da sua jornada': 'Journey summary',
    'treinos': 'workouts',
    'séries': 'sets',
    'treinando': 'training',
    'Seus marcos': 'Your milestones',
    'Ver todas as conquistas': 'View all achievements',
    'Atalhos': 'Shortcuts',
    'Usuários ativos e erros do app': 'Active users and app errors',
    'Dados pessoais e metas': 'Personal data and goals',
    'Objetivos, preferências, medidas e backup': 'Goals, preferences, measurements and backup',
    'Evolução corporal': 'Body progress',
    'Peso, medidas e progresso ao longo do tempo': 'Weight, measurements and progress over time',
    'Acessibilidade, notificações e conta': 'Accessibility, notifications and account',
    'Sair da conta': 'Sign out',
    'Desempenho': 'Performance',
    'Entenda a distribuição dos treinos e acompanhe suas melhores marcas.': 'Understand workout distribution and track your best marks.',
    'séries em 7 dias': 'sets in 7 days',
    'grupos treinados': 'trained groups',
    'exercícios monitorados': 'tracked exercises',
    '7 dias': '7 days',
    '30 dias': '30 days',
    '90 dias': '90 days',
    'Leitura do período': 'Period reading',
    'Equilíbrio do treino': 'Workout balance',
    'Analisando distribuição…': 'Analyzing distribution…',
    'Últimos 7 dias': 'Last 7 days',
    'Séries por grupo muscular': 'Sets by muscle group',
    'Séries concluídas, sem contar aquecimentos.': 'Completed sets, excluding warm-ups.',
    'Carregando distribuição…': 'Loading distribution…',
    'Tendência': 'Trend',
    'Evolução por exercício': 'Exercise progress',
    'Compara a primeira e a sessão mais recente no período pela estimativa de força. Use como referência, não como diagnóstico.': 'Compares the first and latest session in the period by estimated strength. Use as reference, not diagnosis.',
    'Calculando tendências…': 'Calculating trends…',
    'Melhores marcas': 'Best marks',
    'Recordes pessoais': 'Personal records',
    'Melhor estimativa de cada exercício, com até 15 repetições. Exercícios diferentes não são comparados entre si.': 'Best estimate for each exercise, up to 15 reps. Different exercises are not compared against each other.',
    'Carregando recordes…': 'Loading records…',
    'Ver histórico': 'View history',
    'Revise cada sessão.': 'Review each session.',
    'Biblioteca pessoal': 'Personal library',
    'Organize suas rotinas e registre cada sessão.': 'Organize your routines and log each session.',
    'Nova rotina': 'New routine',
    'Usar um modelo': 'Use a template',
    'Buscar rotinas': 'Search routines',
    'Minhas rotinas': 'My routines',
    'Carregando seus treinos…': 'Loading your workouts…',
    'Nome do treino': 'Workout name',
    'Concluir': 'Finish',
    'Adicionar exercício': 'Add exercise',
    'Criar rotina': 'Create routine',
    'Nome da rotina': 'Routine name',
    'Dias da semana': 'Weekdays',
    '(opcional)': '(optional)',
    'Use apenas se quiser que esta rotina apareça como treino sugerido do dia.': 'Use only if you want this routine to appear as the suggested workout of the day.',
    'Segunda': 'Monday',
    'Terça': 'Tuesday',
    'Quarta': 'Wednesday',
    'Quinta': 'Thursday',
    'Sexta': 'Friday',
    'Sábado': 'Saturday',
    'Domingo': 'Sunday',
    'Modelos de treino': 'Workout templates',
    'Preparando modelos…': 'Preparing templates…',
    'Exercícios': 'Exercises',
    'Buscar exercício': 'Search exercise',
    'Todos': 'All',
    'Costas': 'Back',
    'Quadríceps': 'Quadriceps',
    'Posterior': 'Hamstrings',
    'Glúteos': 'Glutes',
    'Ombros': 'Shoulders',
    'Braços': 'Arms',
    'Abdômen': 'Abs',
    'Descanso': 'Rest',
    'Pular': 'Skip',
    '+30 s': '+30 s',
    'Selecionar tipo de série': 'Select set type',
    'Série de Aquecimento': 'Warm-up Set',
    'Série Normal': 'Normal Set',
    'Série Falhada': 'Failure Set',
    'Série Drop': 'Drop Set',
    'Remover Série': 'Remove Set',
    offline: 'Offline',
    onlineAgain: 'Back online',
    offlineTrusted: 'Changes waiting to sync',
    offlineTemporary: 'Data available until you close the app',
    syncing: 'Syncing changes'
  },
  'es-ES': {
    home: 'Inicio',
    workout: 'Entreno',
    diet: 'Dieta',
    assistant: 'Asistente',
    profile: 'Perfil',
    'Sistema': 'Sistema',
    'Português': 'Portugués',
    'Español': 'Español',
    'Carregando': 'Cargando',
    'Olá,': 'Hola,',
    'Atleta': 'Atleta',
    'Editar painel': 'Editar panel',
    'Treino de hoje': 'Entreno de hoy',
    'Organize seu treino': 'Organiza tu entrenamiento',
    'Crie sua primeira rotina para começar.': 'Crea tu primera rutina para empezar.',
    'Ver treinos': 'Ver entrenos',
    'Esta semana': 'Esta semana',
    'Carregando histórico…': 'Cargando historial…',
    'Histórico': 'Historial',
    'sessões': 'sesiones',
    'kg volume': 'kg volumen',
    'semanas': 'semanas',
    'Progresso': 'Progreso',
    'Seu desempenho aparecerá aqui.': 'Tu rendimiento aparecerá aquí.',
    'Início': 'Inicio',
    'Treino': 'Entreno',
    'Dieta': 'Dieta',
    'Perfil': 'Perfil',
    'Área privada': 'Área privada',
    'Monitoramento': 'Monitoreo',
    'Usuários ativos e erros reportados pelo navegador.': 'Usuarios activos y errores reportados por el navegador.',
    'Verificando acesso…': 'Verificando acceso…',
    'Ativos agora': 'Activos ahora',
    'Erros registrados': 'Errores registrados',
    'Usuários ao vivo': 'Usuarios en vivo',
    'Erros recentes': 'Errores recientes',
    'Limpar lista': 'Limpiar lista',
    'Preferências': 'Preferencias',
    'Configurações': 'Configuración',
    'Personalize a experiência e gerencie sua conta.': 'Personaliza la experiencia y gestiona tu cuenta.',
    'Acessibilidade': 'Accesibilidad',
    'Aparência': 'Apariencia',
    'Tema': 'Tema',
    'Contraste elevado': 'Alto contraste',
    'Reforça a separação entre elementos.': 'Refuerza la separación entre elementos.',
    'Texto ampliado': 'Texto ampliado',
    'Aumenta os textos em todo o app.': 'Aumenta los textos en toda la app.',
    'Reduzir movimento': 'Reducir movimiento',
    'Diminui animações e transições para mais conforto.': 'Reduce animaciones y transiciones para mayor comodidad.',
    'Idioma': 'Idioma',
    'Neste aparelho': 'En este dispositivo',
    'Offline e lembretes': 'Sin conexión y recordatorios',
    'Disponível sem internet': 'Disponible sin internet',
    'Guarda treinos e dados acessados neste aparelho. Ative somente em um dispositivo pessoal.': 'Guarda entrenos y datos accedidos en este dispositivo. Actívalo solo en un dispositivo personal.',
    'Lembretes no aparelho': 'Recordatorios del dispositivo',
    'Refeição': 'Comida',
    'Enviar lembrete de teste': 'Enviar recordatorio de prueba',
    'As preferências valem somente para este aparelho.': 'Las preferencias valen solo para este dispositivo.',
    'Aplicativo': 'Aplicación',
    'Atualização e armazenamento': 'Actualización y almacenamiento',
    'Atualizar aplicativo': 'Actualizar aplicación',
    'Limpar dados temporários': 'Limpiar datos temporales',
    'Conta': 'Cuenta',
    'Sessão e segurança': 'Sesión y seguridad',
    'Conta conectada': 'Cuenta conectada',
    'Carregando…': 'Cargando…',
    'Sair desta conta': 'Salir de esta cuenta',
    'Zona de risco': 'Zona de riesgo',
    'Excluir conta e dados': 'Eliminar cuenta y datos',
    'Seu perfil': 'Tu perfil',
    'Dados pessoais': 'Datos personales',
    'Referências': 'Referencias',
    'Corpo e objetivos': 'Cuerpo y objetivos',
    'Altura (cm)': 'Altura (cm)',
    'Meta de peso (kg)': 'Meta de peso (kg)',
    'Objetivo': 'Objetivo',
    'Selecione': 'Selecciona',
    'Hipertrofia': 'Hipertrofia',
    'Força': 'Fuerza',
    'Emagrecimento': 'Pérdida de peso',
    'Saúde': 'Salud',
    'Meta semanal de treinos': 'Meta semanal de entrenos',
    'Salvar dados': 'Guardar datos',
    'Unidades': 'Unidades',
    'Sistema métrico': 'Sistema métrico',
    'Privacidade': 'Privacidad',
    'Dados privados': 'Datos privados',
    'Seus dados': 'Tus datos',
    'Backup pessoal': 'Backup personal',
    'Exportar backup': 'Exportar backup',
    'Arquivo de backup': 'Archivo de backup',
    'Restaurar backup': 'Restaurar backup',
    'Nutrição diária': 'Nutrición diaria',
    'Planeje refeições e acompanhe seus nutrientes.': 'Planifica comidas y acompaña tus nutrientes.',
    'Carregando sua dieta…': 'Cargando tu dieta…',
    'Visualização': 'Vista',
    'Edição': 'Edición',
    'Resumo do dia': 'Resumen del día',
    'Metas nutricionais': 'Metas nutricionales',
    'Planejado hoje': 'Planificado hoy',
    'Buscar alimento': 'Buscar alimento',
    'Plano alimentar': 'Plan alimentario',
    'Suas refeições': 'Tus comidas',
    'Organização': 'Organización',
    'Editar sua dieta': 'Editar tu dieta',
    'Nova refeição': 'Nueva comida',
    'Consistência': 'Consistencia',
    'Evolução': 'Evolución',
    'Meta da semana': 'Meta semanal',
    'concluído': 'completado',
    'Treinos por semana': 'Entrenos por semana',
    'Sequência atual': 'Racha actual',
    'Treinos concluídos': 'Entrenos completados',
    'Comparativo corporal': 'Comparación corporal',
    'Peso e meta': 'Peso y meta',
    'Sem meta': 'Sin meta',
    'Atual': 'Actual',
    'Meta': 'Meta',
    'Medidas': 'Medidas',
    'Cintura': 'Cintura',
    'Peito': 'Pecho',
    'Braço': 'Brazo',
    'Quadril': 'Cadera',
    'Registrar medidas': 'Registrar medidas',
    'Fotos de evolução': 'Fotos de evolución',
    'Adicionar foto': 'Agregar foto',
    'Calendário': 'Calendario',
    'Conquistas': 'Logros',
    'Medalhas': 'Insignias',
    'Peso mais recente': 'Peso más reciente',
    'Registrar peso': 'Registrar peso',
    'Salvar': 'Guardar',
    'Histórico de peso': 'Historial de peso',
    'Mostrar todo o histórico': 'Mostrar todo el historial',
    'Atividade': 'Actividad',
    'Sessões concluídas': 'Sesiones completadas',
    'Buscar no histórico': 'Buscar en el historial',
    'Mostrar mais sessões': 'Mostrar más sesiones',
    'Continuar com Google': 'Continuar con Google',
    'Termos de Uso': 'Términos de Uso',
    'Política de Privacidade': 'Política de Privacidad',
    'Meu Perfil': 'Mi Perfil',
    'Sua jornada': 'Tu trayectoria',
    'treinos': 'entrenos',
    'séries': 'series',
    'treinando': 'entrenando',
    'Atalhos': 'Atajos',
    'Dados pessoais e metas': 'Datos personales y metas',
    'Evolução corporal': 'Evolución corporal',
    'Sair da conta': 'Salir de la cuenta',
    'Desempenho': 'Rendimiento',
    'séries em 7 dias': 'series en 7 días',
    'grupos treinados': 'grupos entrenados',
    'exercícios monitorados': 'ejercicios monitoreados',
    '7 dias': '7 días',
    '30 dias': '30 días',
    '90 dias': '90 días',
    'Equilíbrio do treino': 'Equilibrio del entreno',
    'Últimos 7 dias': 'Últimos 7 días',
    'Séries por grupo muscular': 'Series por grupo muscular',
    'Tendência': 'Tendencia',
    'Evolução por exercício': 'Evolución por ejercicio',
    'Melhores marcas': 'Mejores marcas',
    'Recordes pessoais': 'Récords personales',
    'Ver histórico': 'Ver historial',
    'Biblioteca pessoal': 'Biblioteca personal',
    'Nova rotina': 'Nueva rutina',
    'Usar um modelo': 'Usar una plantilla',
    'Buscar rotinas': 'Buscar rutinas',
    'Minhas rotinas': 'Mis rutinas',
    'Nome do treino': 'Nombre del entreno',
    'Concluir': 'Finalizar',
    'Adicionar exercício': 'Agregar ejercicio',
    'Criar rotina': 'Crear rutina',
    'Nome da rotina': 'Nombre de la rutina',
    'Dias da semana': 'Días de la semana',
    '(opcional)': '(opcional)',
    'Segunda': 'Lunes',
    'Terça': 'Martes',
    'Quarta': 'Miércoles',
    'Quinta': 'Jueves',
    'Sexta': 'Viernes',
    'Sábado': 'Sábado',
    'Domingo': 'Domingo',
    'Modelos de treino': 'Plantillas de entreno',
    'Exercícios': 'Ejercicios',
    'Buscar exercício': 'Buscar ejercicio',
    'Todos': 'Todos',
    'Costas': 'Espalda',
    'Quadríceps': 'Cuádriceps',
    'Posterior': 'Isquiotibiales',
    'Glúteos': 'Glúteos',
    'Ombros': 'Hombros',
    'Braços': 'Brazos',
    'Abdômen': 'Abdomen',
    'Descanso': 'Descanso',
    'Pular': 'Saltar',
    'Selecionar tipo de série': 'Seleccionar tipo de serie',
    'Série de Aquecimento': 'Serie de calentamiento',
    'Série Normal': 'Serie normal',
    'Série Falhada': 'Serie al fallo',
    'Série Drop': 'Serie drop',
    'Remover Série': 'Eliminar serie',
    offline: 'Sin conexión',
    onlineAgain: 'En línea otra vez',
    offlineTrusted: 'Cambios esperando sincronización',
    offlineTemporary: 'Datos disponibles hasta cerrar la app',
    syncing: 'Sincronizando cambios'
  }
};

// Textos novos (diário, pets, boas-vindas, treino…) ficam em language-extra.js.
// Telas e avisos que faltavam ficam em language-pages.js; o que já existe acima/abaixo tem prioridade.
for (const code of ['en-US', 'es-ES']) dictionary[code] = { ...PAGE_STRINGS[code], ...dictionary[code], ...EXTRA_STRINGS[code] };

// Telas do /v3 e conteúdo (exercícios, alimentos, guias): [português, inglês, espanhol]. "{}" é qualquer valor.
const TEMPLATES = { 'en-US': [], 'es-ES': [] };
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ROWS = new Set();
for (const [source, en, es] of [...CONTENT_ROWS, ...V3_ROWS]) {
  ROWS.add(source);
  if (!source.includes('{}')) { dictionary['en-US'][source] = en; dictionary['es-ES'][source] = es; continue; }
  // Pouco texto fixo ("{} de {}") casaria com nome escrito pela pessoa: aí o primeiro valor precisa ser número.
  const weak = source.replace(/\{\}|[^\p{L}]/gu, '').length < 5 && !/^\p{L}{3}/u.test(source);
  const parts = source.split('{}').map(escapeRegex);
  const pattern = new RegExp(`^${parts.map((part, index) => (index ? (weak && index === 1 ? '([−+-]?\\d.*?)' : '(.*?)') : '') + part).join('')}$`, 's');
  TEMPLATES['en-US'].push([pattern, en]); TEMPLATES['es-ES'].push([pattern, es]);
}
// Mais texto fixo primeiro: "{} · cerca de {} min" ganha de "{} · {}".
for (const list of Object.values(TEMPLATES)) list.sort((a, b) => b[0].source.length - a[0].source.length);

export function currentLanguage() {
  return document.documentElement.lang || resolveLanguagePreference();
}

export function t(key, fallback = key, language = currentLanguage()) {
  return dictionary[closestSupported(language)]?.[key] || dictionary['pt-BR'][key] || fallback;
}


/** Frases com números ou nomes ("Passo 2 de 5"): o primeiro padrão que casar traduz. */
function translatePattern(clean, language) {
  for (const [pattern, replace] of EXTRA_PATTERNS[language] || []) {
    const match = pattern.exec(clean);
    if (match) return replace(...match.slice(1));
  }
  return '';
}

const lowerFirst = value => value.charAt(0).toLocaleLowerCase() + value.slice(1);
const upperFirst = value => value.charAt(0).toLocaleUpperCase() + value.slice(1);

const looseMaps = {};
const looseWords = code => (looseMaps[code] ||= new Map(Object.entries(dictionary[code]).map(([source, value]) => [source.toLowerCase(), value])));

/** Tradução de um trecho; '' quando não há. Valores dentro da frase (músculo, exercício, contagem) também são traduzidos. */
function translateClean(clean, code) {
  if (!/\p{L}/u.test(clean)) return '';
  const words = dictionary[code];
  if (Object.hasOwn(words, clean)) return words[clean];
  // O valor pode vir com o separador junto (" · Ter").
  const inner = value => {
    const [, lead, rest] = /^([\s·,:–-]*)(.*)$/s.exec(value);
    const done = translateClean(rest.trim(), code);
    return done ? lead + done : value;
  };
  // "3 treinos", "80 kg": o número fica, o resto traduz.
  const counted = /^([−+-]?[\d.,]+%?) (\p{L}.*)$/su.exec(clean);
  if (counted && Object.hasOwn(words, counted[2])) return `${counted[1]} ${words[counted[2]]}`;
  // "Evoluindo +18%"
  const trailing = /^(\p{L}.*?) ([−+-]?[\d.,]+%?)$/su.exec(clean);
  if (trailing && Object.hasOwn(words, trailing[1])) return `${words[trailing[1]]} ${trailing[2]}`;
  for (const [pattern, template] of TEMPLATES[code] || []) {
    const match = pattern.exec(clean);
    if (!match) continue;
    let next = 0;
    return template.replace(/\{(\d?)\}/g, (_, index) => inner(match[index ? Number(index) : ++next] ?? ''));
  }
  const legacy = translatePattern(clean, code);
  if (legacy) return legacy;
  if (clean.includes(' · ')) return clean.split(' · ').map(inner).join(' · ');
  // "Café da manhã: Refeição salva."
  const colon = clean.indexOf(': ');
  const head = colon > 0 && translateClean(clean.slice(0, colon), code);
  if (head) return `${head}: ${inner(clean.slice(colon + 2))}`;
  // Duas frases seguidas: cada uma por si.
  const sentences = clean.split(/(?<=[.!?…]) (?=\p{Lu})/u);
  if (sentences.length > 1) {
    const done = sentences.map(inner);
    return done.join() === sentences.join() ? '' : done.join(' ');
  }
  // "peito, costas e ombros": só quando todos os itens têm tradução.
  const items = clean.split(/(, | e )/);
  if (items.length > 1) {
    const and = code === 'en-US' ? ' and ' : ' y ';
    const done = items.map((item, index) => (index % 2 ? (item === ', ' ? item : and) : translateClean(item, code)));
    if (done.every(Boolean)) return done.join('');
  }
  // "Supino Reto (Barra)": base e variação têm tradução própria.
  const variant = /^(.+) \((.+)\)$/.exec(clean);
  if (variant && Object.hasOwn(words, variant[1])) return `${words[variant[1]]} (${inner(variant[2])})`;
  // Nome antigo de exercício, guardado no histórico: usa a tradução do nome atual.
  const current = canonicalExerciseName(clean);
  if (current && current !== clean) return translateClean(current, code);
  // Maiúsculas diferentes ("Supino reto"): vale a mesma tradução, com a primeira letra como está escrita.
  const loose = looseWords(code).get(clean.toLowerCase());
  if (loose) return clean[0] === clean[0].toUpperCase() ? upperFirst(loose) : lowerFirst(loose);
  // "+ Ovos + café"
  if (clean.startsWith('+ ')) { const rest = translateClean(clean.slice(2), code); if (rest) return `+ ${rest}`; }
  return '';
}

/** O texto fixo (com {} nos valores) tem tradução? Usado pelo teste de cobertura. */
export const hasTranslation = (text, code) => ROWS.has(text) || Boolean(translateClean(text.replace(/\{\}$/, '7 kg').replaceAll('{}', '7'), code));

const cache = new Map();
export function translateTextValue(value, language = currentLanguage()) {
  const original = String(value ?? '');
  const code = closestSupported(language);
  const clean = original.replace(/\s+/g, ' ').trim();
  if (!clean || code === 'pt-BR') return value;
  const key = `${code}|${clean}`;
  if (!cache.has(key)) {
    if (cache.size > 4000) cache.clear();
    cache.set(key, translateClean(clean, code));
  }
  const translated = cache.get(key);
  if (!translated) return value;
  return `${original.match(/^\s*/)[0]}${translated}${original.match(/\s*$/)[0]}`;
}

const SKIP = '[data-no-i18n], script, style, textarea, input, [contenteditable="true"]';
const ATTRIBUTES = ['placeholder', 'aria-label', 'title', 'alt'];
// O texto original de cada nó. Se a tela trocou o texto depois, o valor atual difere do traduzido e vira o novo original.
const sources = new WeakMap();

function translateSlot(owner, slot, current, write, language) {
  if (!current || !/\p{L}/u.test(current)) return;
  const slots = sources.get(owner) || {};
  const known = slots[slot];
  const source = known && known.out === current ? known.source : current;
  const out = translateTextValue(source, language);
  slots[slot] = { source, out };
  sources.set(owner, slots);
  if (out !== current) write(out);
}

function translateTextNode(node, language) {
  if (!node.parentElement || node.parentElement.closest(SKIP)) return;
  translateSlot(node, 'text', node.nodeValue, value => { node.nodeValue = value; }, language);
}

function translateAttributes(element, language) {
  if (element.closest('[data-no-i18n]')) return;
  for (const name of ATTRIBUTES) translateSlot(element, name, element.getAttribute(name), value => element.setAttribute(name, value), language);
}

function translateStaticDom(language, root = document.documentElement) {
  if (root.nodeType === 3) return translateTextNode(root, language);
  if (root.nodeType !== 1) return;
  const walker = document.createTreeWalker(root, 4);
  while (walker.nextNode()) translateTextNode(walker.currentNode, language);
  translateAttributes(root, language);
  root.querySelectorAll(ATTRIBUTES.map(name => `[${name}]`).join()).forEach(element => translateAttributes(element, language));
}

let observed = null;

function observeDynamicText() {
  if (observed === document || !('MutationObserver' in window)) return;
  observed = document;
  // Roda antes de o navegador desenhar: o texto em português não chega a piscar.
  const observer = new window.MutationObserver(mutations => {
    const language = currentLanguage();
    for (const mutation of mutations) {
      if (mutation.type === 'childList') mutation.addedNodes.forEach(node => translateStaticDom(language, node));
      else if (mutation.type === 'attributes') translateAttributes(mutation.target, language);
      else translateTextNode(mutation.target, language);
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
}

export function applyLanguage(preference = readAccessibilityLanguage()) {
  const language = resolveLanguagePreference(preference);
  document.documentElement.lang = language;
  setTranslator(language, value => translateTextValue(value, language));
  document.documentElement.dataset.language = language;
  try { localStorage.setItem(LEGACY_LANGUAGE_KEY, language); } catch { /* armazenamento pode estar indisponível */ }
  document.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = t(element.dataset.i18n, element.textContent, language);
  });
  if ('createTreeWalker' in document) translateStaticDom(language);
  observeDynamicText();
  window.dispatchEvent(new CustomEvent('mol-languagechange', { detail: { language } }));
  return language;
}

export function initializeLanguage() {
  applyLanguage();
  if (window.__molLanguageListener) return;
  window.__molLanguageListener = true;
  window.addEventListener('pageshow', () => applyLanguage());
  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY || event.key === LEGACY_LANGUAGE_KEY) applyLanguage();
  });
}

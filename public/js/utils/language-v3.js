// Traduções das telas do /v3. Uma por linha: português | inglês | espanhol. "{}" é qualquer valor calculado;
// na tradução, "{}" segue a ordem e "{2}" escolhe o valor. O texto em português é a chave exata da tela.
// O teste tests/language.test.js acusa texto novo sem tradução.
const TEXT = `
Entrar · Mol | Sign in · Mol | Entrar · Mol
Seus dados · Mol | Your data · Mol | Tus datos · Mol
Boas-vindas · Mol | Welcome · Mol | Bienvenida · Mol
Você | You | Tú
Hoje | Today | Hoy
Treino | Training | Entrenamiento
Abrindo a tela | Opening the screen | Abriendo la pantalla
Não deu para abrir esta tela | Couldn't open this screen | No se pudo abrir esta pantalla
Confira a internet e tente de novo. | Check your connection and try again. | Revisa tu conexión e inténtalo de nuevo.
Abrindo o Mol | Opening Mol | Abriendo Mol
Mapa dos músculos treinados, frente e costas. | Map of trained muscles, front and back. | Mapa de los músculos entrenados, frente y espalda.
Frente | Front | Frente
Muito | A lot | Mucho
Pouco | A little | Poco
Nenhum | None | Ninguno
Os dados passam dos limites permitidos. | The data exceeds the allowed limits. | Los datos superan los límites permitidos.
Pronto. | Done. | Listo.
Antes de começar: | Before you start: | Antes de empezar:
as conversas passam pelo Gemini, do Google, que pode usá-las para melhorar os serviços dele. Envie só o necessário sobre a sua saúde. | chats go through Google's Gemini, which may use them to improve its services. Share only what's necessary about your health. | las conversaciones pasan por Gemini, de Google, que puede usarlas para mejorar sus servicios. Envía solo lo necesario sobre tu salud.
{} está escrevendo | {} is typing | {} está escribiendo
Fontes: | Sources: | Fuentes:
Proposta do assistente | Assistant's proposal | Propuesta del asistente
Antes | Before | Antes
Depois | After | Después
Vai ficar assim | It will look like this | Quedará así
Descartar | Discard | Descartar
Salvando… | Saving… | Guardando…
Confirmar | Confirm | Confirmar
Salvo. | Saved. | Guardado.
Descartada. Nada foi alterado. | Discarded. Nothing changed. | Descartada. No se cambió nada.
Desfeito. Voltou como estava. | Undone. Back to how it was. | Deshecho. Volvió a como estaba.
Comece uma conversa | Start a conversation | Empieza una conversación
A IA pode errar e não substitui médico, nutricionista ou educador físico. | AI can make mistakes and doesn't replace a doctor, dietitian or trainer. | La IA puede equivocarse y no sustituye a un médico, nutricionista o entrenador.
Remover anexo | Remove attachment | Quitar archivo adjunto
Anexar foto, PDF ou planilha | Attach a photo, PDF or spreadsheet | Adjuntar foto, PDF u hoja de cálculo
Enviar | Send | Enviar
Confirme sua senha | Confirm your password | Confirma tu contraseña
Precisamos confirmar que é você antes de excluir a conta. | We need to confirm it's you before deleting the account. | Necesitamos confirmar que eres tú antes de eliminar la cuenta.
OK | OK | OK
Fechar | Close | Cerrar
Principal | Main | Principal
Mol | Mol | Mol
Abrir menu | Open menu | Abrir menú
Menu | Menu | Menú
Fechar menu | Close menu | Cerrar menú
Descanso: {}. Abrir controles | Rest: {}. Open controls | Descanso: {}. Abrir controles
Descanso pausado | Rest paused | Descanso en pausa
Pausado | Paused | En pausa
Tirar 15 segundos | Take off 15 seconds | Quitar 15 segundos
Retomar | Resume | Reanudar
Pausar | Pause | Pausar
Somar 15 segundos | Add 15 seconds | Sumar 15 segundos
Sem internet: guardado no aparelho e enviado quando a conexão voltar. | Offline: saved on this device and sent when you're back online. | Sin internet: guardado en el dispositivo y enviado cuando vuelva la conexión.
Copo de água somado (250 ml). | Glass of water added (250 ml). | Vaso de agua sumado (250 ml).
Não foi possível somar a água. Tente de novo. | Couldn't add the water. Try again. | No se pudo sumar el agua. Inténtalo de nuevo.
Olá, {} | Hi, {} | Hola, {}
Continuar treino | Continue workout | Continuar entrenamiento
Feito hoje | Done today | Hecho hoy
Ver no histórico | See in history | Ver en el historial
{} · cerca de {} min | {} · about {} min | {} · unos {} min
{} · cerca de {} min{}{} | {} · about {} min{}{} | {} · unos {} min{}{}
Começar treino | Start workout | Empezar entrenamiento
Adicionar exercícios | Add exercises | Añadir ejercicios
Você ainda não tem uma rotina. | You don't have a routine yet. | Aún no tienes una rutina.
Montar rotina | Build a routine | Armar rutina
Comida | Food | Comida
{} de {} kcal | {} of {} kcal | {} de {} kcal
de {} kcal | of {} kcal | de {} kcal
de {} L | of {} L | de {} L
Água do dia | Today's water | Agua del día
Treinos feitos | Workouts done | Entrenamientos hechos
{} de {} | {} of {} | {} de {}
{} de 7 | {} of 7 | {} de 7
Músculos treinados | Trained muscles | Músculos entrenados
Período | Period | Período
{} dias | {} days | {} días
Mais treinados: {}. | Most trained: {}. | Más entrenados: {}.
Nenhum treino nos últimos {} dias. Os músculos acendem em verde conforme você treina. | No workouts in the last {} days. Muscles light up green as you train. | Ningún entrenamiento en los últimos {} días. Los músculos se encienden en verde a medida que entrenas.
Não deu para carregar os treinos. | Couldn't load your workouts. | No se pudieron cargar los entrenamientos.
Não deu para carregar o seu dia. Confira a internet e abra de novo. | Couldn't load your day. Check your connection and reopen. | No se pudo cargar tu día. Revisa la conexión y vuelve a abrir.
Carregando o seu dia | Loading your day | Cargando tu día
Tema, estilo, densidade e cards | Theme, style, density and cards | Tema, estilo, densidad y tarjetas
Contraste, texto, idioma e unidades | Contrast, text, language and units | Contraste, texto, idioma y unidades
Pet, sons e vibração | Pet, sounds and vibration | Mascota, sonidos y vibración
Lembretes, offline e instalar | Reminders, offline and install | Recordatorios, sin conexión e instalar
Exportar dados e excluir conta | Export data and delete account | Exportar datos y eliminar cuenta
Base | Basic | Base
Madeira | Wood | Madera
Bronze | Bronze | Bronce
Prata | Silver | Plata
Ouro | Gold | Oro
Diamante | Diamond | Diamante
Chefão | Boss | Jefe
Sair desta conta? | Sign out of this account? | ¿Salir de esta cuenta?
Você vai precisar entrar de novo para ver seus dados. | You'll need to sign in again to see your data. | Tendrás que volver a entrar para ver tus datos.
Sair | Sign out | Salir
Foto do perfil, moldura {}. Trocar moldura | Profile photo, {} frame. Change frame | Foto de perfil, marco {}. Cambiar marco
Sem nome | No name | Sin nombre
treino | workout | entrenamiento
treinos | workouts | entrenamientos
Conquistas | Awards | Logros
conquistas | awards | logros
meta {} | goal {} | meta {}
copo | glass | vaso
copos | glasses | vasos
alimento | food | alimento
alimentos | foods | alimentos
grupos | groups | grupos
grupo | group | grupo
dia | day | día
dias | days | días
semana | week | semana
semanas | weeks | semanas
Começar {} | Start {} | Empezar {}
Adicionar {} | Add {} | Añadir {}
ombro | shoulder | hombro
ombros | shoulders | hombros
Continuar {} | Continue {} | Continuar {}
opcional | optional | opcional
Pet, vibração e o que aparece | Pet, vibration and what shows up | Mascota, vibración y lo que aparece
Chegam no horário, mesmo com o Mol fechado. | They arrive on time, even with Mol closed. | Llegan a la hora, incluso con Mol cerrado.
Neste aparelho, saem só com o Mol aberto. | On this device, they only show with Mol open. | En este dispositivo, solo salen con Mol abierto.
meta semanal | weekly goal | meta semanal
peso atual | current weight | peso actual
Seu progresso | Your progress | Tu progreso
Peso, medidas e conquistas | Weight, measurements and awards | Peso, medidas y logros
Peso e medidas | Weight and measurements | Peso y medidas
Todas as sessões de treino | All your workout sessions | Todas tus sesiones de entrenamiento
Meta, músculos, cargas e recordes | Goal, muscles, loads and records | Meta, músculos, cargas y récords
Corpo, objetivo e meta diária | Body, goal and daily target | Cuerpo, objetivo y meta diaria
Moldura do avatar | Avatar frame | Marco del avatar
Painel do administrador | Admin panel | Panel del administrador
Ajustes | Settings | Ajustes
Liberadas conforme você conclui treinos. | Unlocked as you complete workouts. | Se desbloquean a medida que completas entrenamientos.
Em uso | In use | En uso
Desbloqueie com {} treinos | Unlock with {} workouts | Desbloquea con {} entrenamientos
Limpo, com o verde como assinatura. | Clean, with green as its signature. | Limpio, con el verde como firma.
Gamer neon | Gamer neon | Gamer neón
Mais brilho e contraste, bom à noite. | More glow and contrast, good at night. | Más brillo y contraste, bueno de noche.
Caveira | Skull | Calavera
Mais escuro e seco, sem trocar o verde. | Darker and drier, still green. | Más oscuro y seco, sin cambiar el verde.
Do aparelho | Device language | Del dispositivo
Treino e dieta | Training and diet | Entrenamiento y dieta
Tudo o que o Mol tem. | Everything Mol has. | Todo lo que tiene Mol.
Só treino | Training only | Solo entrenamiento
Esconde a dieta e o que é de alimentação. | Hides diet and food features. | Oculta la dieta y lo de alimentación.
Só dieta | Diet only | Solo dieta
Esconde o treino e o que é de academia. | Hides training and gym features. | Oculta el entrenamiento y lo del gimnasio.
Personalizado | Custom | Personalizado
Você escolhe o que aparece. | You choose what shows up. | Tú eliges lo que aparece.
Não deu para salvar o pet. Confira a internet. | Couldn't save the pet. Check your connection. | No se pudo guardar la mascota. Revisa la conexión.
Apagar memória? | Clear memory? | ¿Borrar memoria?
O assistente esquece o que você pediu para ele lembrar. | The assistant forgets what you asked it to remember. | El asistente olvida lo que le pediste recordar.
Apagar | Clear | Borrar
Aplicado neste aparelho. A conta atualiza quando voltar a internet. | Applied on this device. Your account updates when you're back online. | Aplicado en este dispositivo. La cuenta se actualiza cuando vuelva internet.
Modo offline ligado. Reiniciando o Mol… | Offline mode on. Restarting Mol… | Modo sin conexión activado. Reiniciando Mol…
Dados offline removidos. Reiniciando… | Offline data removed. Restarting… | Datos sin conexión eliminados. Reiniciando…
Não foi possível mudar o modo offline. | Couldn't change offline mode. | No se pudo cambiar el modo sin conexión.
Não foi possível ligar os lembretes. | Couldn't turn on reminders. | No se pudieron activar los recordatorios.
Lembrete enviado. | Reminder sent. | Recordatorio enviado.
Use o ícone de instalar na barra de endereço do navegador. | Use the install icon in your browser's address bar. | Usa el icono de instalar en la barra de direcciones del navegador.
Atualizar o Mol? | Update Mol? | ¿Actualizar Mol?
Busca a versão mais nova e recarrega. Seus dados e ajustes ficam. | Gets the latest version and reloads. Your data and settings stay. | Busca la versión más nueva y recarga. Tus datos y ajustes se quedan.
Atualizar | Update | Actualizar
Não foi possível atualizar. | Couldn't update. | No se pudo actualizar.
Limpar temporários? | Clear temporary files? | ¿Limpiar temporales?
Remove caches deste aparelho. Treinos, dieta, conta e ajustes ficam. | Removes caches from this device. Workouts, diet, account and settings stay. | Quita las cachés de este dispositivo. Entrenamientos, dieta, cuenta y ajustes se quedan.
Limpar | Clear | Limpiar
Dados exportados. | Data exported. | Datos exportados.
Excluir conta? | Delete account? | ¿Eliminar cuenta?
Perfil, treinos, sessões, pesos, dieta e diário serão apagados para sempre. | Profile, workouts, sessions, weights, diet and diary will be deleted forever. | Perfil, entrenamientos, sesiones, pesos, dieta y diario se borrarán para siempre.
Mol instalado neste aparelho. | Mol installed on this device. | Mol instalado en este dispositivo.
Automático | Automatic | Automático
Segue o claro ou escuro do aparelho | Follows your device's light or dark mode | Sigue el modo claro u oscuro del dispositivo
Claro | Light | Claro
Escuro | Dark | Oscuro
Compacta | Compact | Compacta
Mais itens na tela | More items on screen | Más elementos en pantalla
Cards | Cards | Tarjetas
Discreto | Subtle | Discreto
Linha fina, sem sombra | Thin line, no shadow | Línea fina, sin sombra
Elevado | Raised | Elevado
Sombra leve | Light shadow | Sombra ligera
Neon | Neon | Neón
Contorno verde iluminado | Glowing green outline | Contorno verde iluminado
O Mol escolhe a ordem pelo seu dia | Mol picks the order based on your day | Mol elige el orden según tu día
Personalizada | Custom | Personalizada
Você escolhe a ordem | You choose the order | Tú eliges el orden
Tudo aqui vale neste aparelho e nos outros em que você entrar com a mesma conta. | Everything here applies to this device and any other where you sign in with the same account. | Todo esto vale en este dispositivo y en los demás donde entres con la misma cuenta.
Leitura | Reading | Lectura
Textos secundários e linhas mais fortes | Stronger secondary text and lines | Textos secundarios y líneas más fuertes
Aumenta todos os textos do app | Makes all text in the app larger | Aumenta todos los textos de la app
Tira animações e transições | Removes animations and transitions | Quita animaciones y transiciones
Quilos e centímetros | Kilograms and centimeters | Kilos y centímetros
Libras e polegadas | Pounds and inches | Libras y pulgadas
Pet | Pet | Mascota
Todos sabem e fazem as mesmas coisas. Escolha quem você prefere ver. | They all know and do the same things. Choose who you'd rather see. | Todos saben y hacen lo mismo. Elige a quién prefieres ver.
No treino | During workouts | En el entrenamiento
Animações | Animations | Animaciones
Sons | Sounds | Sonidos
Vibração | Vibration | Vibración
O que aparece no app | What shows in the app | Qué aparece en la app
Modo de uso | Usage mode | Modo de uso
Guarda seus dados aqui. Ligue só em aparelho pessoal. | Keeps your data here. Turn on only on a personal device. | Guarda tus datos aquí. Actívalo solo en un dispositivo personal.
Lembretes | Reminders | Recordatorios
No iPhone, instale na Tela de Início para receber. | On iPhone, add to the Home Screen to receive them. | En iPhone, instálalo en la pantalla de inicio para recibirlos.
Saem com o Mol aberto, no horário ou até 1 hora depois. | Sent while Mol is open, on time or up to 1 hour later. | Salen con Mol abierto, a la hora o hasta 1 hora después.
Com dias marcados nas rotinas, o aviso de treino só sai nesses dias e usa o horário da rotina, se ela tiver um. | If your routines have set days, the workout reminder only goes out on those days and uses the routine's time, if it has one. | Con días marcados en las rutinas, el aviso solo sale esos días y usa la hora de la rutina, si la tiene.
Instalar o Mol | Install Mol | Instalar Mol
Como instalar o Mol | How to install Mol | Cómo instalar Mol
Abre em tela cheia e mais rápido na academia. | Opens full screen and faster at the gym. | Se abre a pantalla completa y más rápido en el gimnasio.
Atualizar o Mol | Update Mol | Actualizar Mol
O Mol já está instalado neste aparelho. | Mol is already installed on this device. | Mol ya está instalado en este dispositivo.
Exportando… | Exporting… | Exportando…
Baixa um arquivo com perfil, treinos, sessões, pesos e dieta. | Downloads a file with your profile, workouts, sessions, weights and diet. | Descarga un archivo con perfil, entrenamientos, sesiones, pesos y dieta.
Documentos | Documents | Documentos
Excluindo… | Deleting… | Eliminando…
Excluir apaga perfil, treinos, sessões, pesos e dieta para sempre. | Deleting erases your profile, workouts, sessions, weights and diet forever. | Eliminar borra perfil, entrenamientos, sesiones, pesos y dieta para siempre.
Buscando o produto… | Looking up the product… | Buscando el producto…
Produto não encontrado. Use os valores do rótulo. | Product not found. Use the values on the label. | Producto no encontrado. Usa los valores de la etiqueta.
Produto {} | Product {} | Producto {}
sem câmera | no camera | sin cámara
Em qual refeição? | Which meal? | ¿En qué comida?
Desligado | Off | Desactivado
Carboidrato | Carbs | Carbohidratos
Gordura | Fat | Grasa
refeição marcada | meal logged | comida marcada
refeições marcadas | meals logged | comidas marcadas
Minha dieta no Mol · {} | My diet on Mol · {} | Mi dieta en Mol · {}
Minha dieta no Mol | My diet on Mol | Mi dieta en Mol
Dieta copiada. | Diet copied. | Dieta copiada.
Carregando sua dieta | Loading your diet | Cargando tu dieta
Planejado · {} | Planned · {} | Planificado · {}
Faltam {} de {} | {} of {} left | Faltan {} de {}
{} acima da meta de {} | {} over the {} goal | {} por encima de la meta de {}
Planejado: {} kcal | Planned: {} kcal | Planificado: {} kcal
Faltam {} g de proteína para a recuperação. | {} g of protein left for recovery. | Faltan {} g de proteína para la recuperación.
Você treinou {} hoje. {} | You trained {} today. {} | Hoy entrenaste {}. {}
Registrar alimento | Log food | Registrar alimento
Refeições · {} | Meals · {} | Comidas · {}
· fora da janela do jejum | · outside the eating window | · fuera de la ventana de ayuno
Comi: {} | Ate: {} | Lo comí: {}
Nenhuma refeição neste dia. | No meals on this day. | No hay comidas este día.
Crie uma refeição ou importe um plano pronto. | Create a meal or import a ready-made plan. | Crea una comida o importa un plan listo.
Tirar {} do diário | Remove {} from the diary | Quitar {} del diario
Tirado do diário. | Removed from the diary. | Quitado del diario.
Plano | Plan | Plan
Jejum intermitente | Intermittent fasting | Ayuno intermitente
Importar plano pronto | Import a ready-made plan | Importar un plan listo
Compartilhar {} | Share {} | Compartir {}
Jejum salvo. | Fasting saved. | Ayuno guardado.
Jejum desligado. | Fasting turned off. | Ayuno desactivado.
Janela de comer aberta | Eating window open | Ventana de comida abierta
{} · {} às {} | {} · {} to {} | {} · {} a {}
Acompanhar jejum | Track fasting | Seguir el ayuno
Mostra a janela de comer e as fases estimadas. | Shows the eating window and estimated phases. | Muestra la ventana de comida y las fases estimadas.
Protocolo | Protocol | Protocolo
Começa às | Starts at | Empieza a las
Termina às | Ends at | Termina a las
Depende do dia | Depends on the day | Depende del día
Costumo treinar em jejum | I usually train fasted | Suelo entrenar en ayunas
Prefiro treinar alimentado | I prefer to train fed | Prefiero entrenar habiendo comido
Pausar hoje | Pause today | Pausar hoy
Mantém o jejum, mas não cobra hoje. | Keeps your fasting plan, but gives you today off. | Mantiene el ayuno, pero hoy no lo exige.
O começo segue o protocolo: escolha quando termina. | The start follows the protocol: choose when it ends. | El inicio sigue el protocolo: elige cuándo termina.
As fases são estimativas educativas, não orientação médica. Pare o jejum se passar mal. | Phases are educational estimates, not medical advice. Stop fasting if you feel unwell. | Las fases son estimaciones educativas, no orientación médica. Deja el ayuno si te sientes mal.
Remover jejum | Remove fasting | Quitar ayuno
Calorias | Calories | Calorías
Informe a quantidade, de 0,25 a 100. | Enter an amount from 0.25 to 100. | Indica la cantidad, de 0,25 a 100.
Informe o peso de 1 {}, em gramas. | Enter the weight of 1 {}, in grams. | Indica el peso de 1 {}, en gramos.
No diário: {}. | In diary: {}. | En el diario: {}.
Alimento adicionado. | Food added. | Alimento añadido.
Porção | Portion | Porción
Registrar | Log | Registrar
Adicionar | Add | Añadir
Alimento | Food | Alimento
Medida | Measure | Medida
Gramas | Grams | Gramos
Quantidade | Amount | Cantidad
Peso de cada | Weight of each | Peso de cada uno
Peso médio de 1 {}. Ajuste se o seu for diferente. | Average weight of 1 {}. Adjust if yours is different. | Peso medio de 1 {}. Ajústalo si el tuyo es distinto.
Essa porção{}: {} kcal · P {} g · C {} g · G {} g | This portion{}: {} kcal · P {} g · C {} g · F {} g | Esta porción{}: {} kcal · P {} g · C {} g · G {} g
Valores por 100 g | Values per 100 g | Valores por 100 g
Adicionar à refeição | Add to meal | Añadir a la comida
{} kcal · P {} · C {} · G {} por 100 g | {} kcal · P {} · C {} · F {} per 100 g | {} kcal · P {} · C {} · G {} por 100 g
Arroz, frango, banana… | Rice, chicken, banana… | Arroz, pollo, plátano…
Recentes | Recent | Recientes
Catálogo | Catalog | Catálogo
Nada no catálogo com esse nome. | Nothing in the catalog with that name. | Nada en el catálogo con ese nombre.
Valores médios por 100 g. Confira o rótulo quando for um produto específico. | Average values per 100 g. Check the label for a specific product. | Valores medios por 100 g. Revisa la etiqueta si es un producto específico.
Buscando produtos… | Searching products… | Buscando productos…
Sugestões de nome | Name suggestions | Sugerencias de nombre
Horário | Time | Hora
Observação | Note | Nota
Ex.: feijão opcional, sábado sem jantar | E.g. beans optional, no dinner on Saturday | Ej.: frijoles opcionales, sábado sin cena
{} · {} kcal · P {} · C {} · G {} | {} · {} kcal · P {} · C {} · F {} | {} · {} kcal · P {} · C {} · G {}
Alimento tirado. | Food removed. | Alimento quitado.
Essa refeição chegou ao limite de 50 alimentos. | This meal reached the 50-food limit. | Esta comida llegó al límite de 50 alimentos.
{} na refeição. | {} added to the meal. | {} en la comida.
{} e seus alimentos saem do plano. | {} and its foods will leave the plan. | {} y sus alimentos salen del plan.
Alimentos | Foods | Alimentos
Tirar {} | Remove {} | Quitar {}
Nenhum alimento fixo nesta refeição. | No fixed foods in this meal. | Ningún alimento fijo en esta comida.
· escolha uma | · pick one | · elige una
Excluir refeição | Delete meal | Eliminar comida
Essa refeição não existe mais. | This meal no longer exists. | Esta comida ya no existe.
Trocar a dieta? | Replace your diet? | ¿Cambiar la dieta?
{} substitui todas as refeições atuais. Treinos, perfil e histórico não mudam. | {} replaces all current meals. Workouts, profile and history don't change. | {} sustituye todas las comidas actuales. Entrenamientos, perfil e historial no cambian.
Trocar | Replace | Cambiar
Plano importado. | Plan imported. | Plan importado.
Dieta anterior de volta. | Previous diet restored. | Dieta anterior restaurada.
Planos prontos | Ready-made plans | Planes listos
Importando… | Importing… | Importando…
Usar | Use | Usar
Usar um plano troca as refeições atuais por ele. | Using a plan replaces your current meals. | Usar un plan sustituye las comidas actuales.
A dieta | The diet | La dieta
O perfil | The profile | El perfil
O diário | The diary | El diario
A dieta passou dos limites permitidos. | The diet exceeds the allowed limits. | La dieta superó los límites permitidos.
Sem internet: a dieta não foi salva. | Offline: the diet wasn't saved. | Sin internet: la dieta no se guardó.
Acompanhar os dois | Track both | Seguir los dos
Esconde a parte de dieta | Hides the diet part | Oculta la parte de dieta
Esconde a parte de treino | Hides the training part | Oculta la parte de entrenamiento
O que você quer acompanhar aqui? | What do you want to track here? | ¿Qué quieres seguir aquí?
o assistente | the assistant | el asistente
A altura deve ficar entre 100 e 250 cm. | Height must be between 100 and 250 cm. | La altura debe estar entre 100 y 250 cm.
sexo | sex | sexo
altura | height | altura
data de nascimento | date of birth | fecha de nacimiento
nível de atividade | activity level | nivel de actividad
Boas-vindas: passo {} de {} | Welcome: step {} of {} | Bienvenida: paso {} de {}
Passo {} de {} | Step {} of {} | Paso {} de {}
Os dois sabem e fazem as mesmas coisas. Dá para trocar depois em Ajustes. | They both know and do the same things. You can switch later in Settings. | Los dos saben y hacen lo mismo. Puedes cambiar después en Ajustes.
Quem vai te acompanhar | Who will join you | Quién te va a acompañar
Para que você vai usar o Mol? | What will you use Mol for? | ¿Para qué vas a usar Mol?
O app mostra só o que você usa. Dá para trocar depois em Ajustes. | The app shows only what you use. You can change it later in Settings. | La app muestra solo lo que usas. Puedes cambiarlo después en Ajustes.
Para que você vai usar o Mol | What you will use Mol for | Para qué vas a usar Mol
Altura | Height | Altura
Peso atual | Current weight | Peso actual
Como é sua rotina no dia a dia? | What is your day-to-day like? | ¿Cómo es tu día a día?
Dias de exercício por semana | Exercise days per week | Días de ejercicio por semana
Menos um treino | One fewer workout | Un entrenamiento menos
Mais um treino | One more workout | Un entrenamiento más
Seu plano | Your plan | Tu plan
{} kcal | {} kcal | {} kcal
Proteína {} g | Protein {} g | Proteína {} g
Carboidrato {} g | Carbs {} g | Carbohidratos {} g
Gordura {} g | Fat {} g | Grasa {} g
{} É uma estimativa: acompanhe seu peso por 2 a 3 semanas e ajuste. Não substitui nutricionista. | {} This is an estimate: track your weight for 2 to 3 weeks and adjust. It doesn't replace a dietitian. | {} Es una estimación: sigue tu peso durante 2 a 3 semanas y ajusta. No sustituye a un nutricionista.
Para calcular sua meta, falta: {}. Dá para completar depois em Você › Dados pessoais. | To calculate your goal, we still need: {}. You can finish later in You › Personal data. | Para calcular tu meta, falta: {}. Puedes completarlo después en Tú › Datos personales.
Completar agora | Complete now | Completar ahora
{} {} por semana | {} {} per week | {} {} por semana
Montar meu treino com {} | Build my workout with {} | Armar mi entrenamiento con {}
Montar minha dieta com {} | Build my diet with {} | Armar mi dieta con {}
Seus dados, do seu jeito | Your data, your way | Tus datos, a tu manera
Para montar seu treino e sua dieta, o Mol precisa usar alguns dados de saúde. | To build your training and diet, Mol needs to use some health data. | Para armar tu entrenamiento y tu dieta, Mol necesita usar algunos datos de salud.
Treino, cargas e descanso | Training, loads and rest | Entrenamiento, cargas y descanso
Alimentação e água | Food and water | Alimentación y agua
Peso, medidas e fotos | Weight, measurements and photos | Peso, medidas y fotos
Mensagens ao assistente, enviadas ao Google Gemini | Messages to the assistant, sent to Google Gemini | Mensajes al asistente, enviados a Google Gemini
Você pode exportar ou apagar tudo em Você › Ajustes › Conta. Saiba mais nos | You can export or delete everything in You › Settings › Account. Learn more in the | Puedes exportar o borrar todo en Tú › Ajustes › Cuenta. Más información en los
e na | and the | y en la
Concordo e continuar | Agree and continue | Acepto y continuar
Agora não, sair | Not now, sign out | Ahora no, salir
O login demorou demais. Confira sua conexão e tente de novo. | Sign-in took too long. Check your connection and try again. | El inicio de sesión tardó demasiado. Revisa tu conexión e inténtalo de nuevo.
Digite o e-mail que recebeu o link e toque em "Entrar com link por e-mail". | Enter the email that received the link and tap "Sign in with an email link". | Escribe el correo que recibió el enlace y toca "Entrar con un enlace por correo".
Abrindo o Google… | Opening Google… | Abriendo Google…
ou com e-mail | or with email | o con correo
Ocultar senha | Hide password | Ocultar contraseña
Aguarde… | Please wait… | Espera…
Enviando… | Sending… | Enviando…
Ao continuar, você concorda com os | By continuing, you agree to the | Al continuar, aceptas los
Superset | Superset | Superserie
{}–{} reps · RIR {} · descanso {}s | {}–{} reps · RIR {} · rest {}s | {}–{} reps · RIR {} · descanso {}s
Opções de {} | Options for {} | Opciones de {}
Séries de {} | Sets of {} | Series de {}
O que é série | What is a set | Qué es serie
O que é anterior | What is previous | Qué es anterior
Anterior | Last | Anterior
O que é {} | What is {} | Qué es {}
O que é reps | What is reps | Qué es reps
Reps | Reps | Reps
O que é RIR | What is RIR | Qué es RIR
RIR | RIR | RIR
Série | Set | Serie
Série {} | Set {} | Serie {}
Tipo da série {} | Type of set {} | Tipo de la serie {}
Usar sugestão | Use suggestion | Usar sugerencia
Copiar anterior | Copy previous | Copiar anterior
Usar sugestão: {} × {} | Use suggestion: {} × {} | Usar sugerencia: {} × {}
Copiar anterior: {} × {} | Copy previous: {} × {} | Copiar anterior: {} × {}
Sem série anterior | No previous set | Sin serie anterior
Carga em {} da série {} | Load in {} for set {} | Carga en {} de la serie {}
Repetições da série {} | Reps for set {} | Repeticiones de la serie {}
RIR da série {} | RIR for set {} | RIR de la serie {}
Concluir série {} | Complete set {} | Completar serie {}
Outros | Other | Otros
Evolução recente | Recent progress | Evolución reciente
1RM estimada: {} | Estimated 1RM: {} | 1RM estimada: {}
Execução | How to do it | Ejecución
Nesta variação | In this variation | En esta variación
Cuidados e erros para evitar | Tips and mistakes to avoid | Cuidados y errores a evitar
Pode trocar por | You can swap for | Puedes cambiar por
Adicionar à rotina | Add to routine | Añadir a la rutina
Reps mínimas | Minimum reps | Reps mínimas
Reps máximas | Maximum reps | Reps máximas
RIR alvo | Target RIR | RIR objetivo
Descanso (segundos) | Rest (seconds) | Descanso (segundos)
Excluir {}? | Delete {}? | ¿Eliminar {}?
As séries já feitas dele nesta sessão saem do treino. | Its sets already done in this session will leave the workout. | Las series ya hechas en esta sesión salen del entrenamiento.
Como fazer | How to do it | Cómo se hace
Trocar exercício | Swap exercise | Cambiar ejercicio
Mover para cima | Move up | Mover arriba
Mover para baixo | Move down | Mover abajo
Superset com o próximo | Superset with the next one | Superserie con el siguiente
Descanso curto entre os dois | Short rest between the two | Descanso corto entre los dos
Metas e progressão | Targets and progression | Metas y progresión
Ao bater as reps máximas com o RIR alvo, o Mol sugere subir a carga. | When you hit the maximum reps at the target RIR, Mol suggests adding weight. | Al llegar a las reps máximas con el RIR objetivo, Mol sugiere subir la carga.
Observação do exercício | Exercise note | Nota del ejercicio
Ex.: máquina 3, banco na posição 4, atenção ao ombro | E.g. machine 3, bench at position 4, watch the shoulder | Ej.: máquina 3, banco en posición 4, cuidado con el hombro
Salva ao sair do campo. | Saves when you leave the field. | Se guarda al salir del campo.
Excluir exercício | Delete exercise | Eliminar ejercicio
Favoritos | Favorites | Favoritos
Esse você já adicionou agora. | You just added that one. | Ese ya lo añadiste ahora.
Trocar por | Swap for | Cambiar por
Último: {} × {} | Last: {} × {} | Último: {} × {}
Adicionado | Added | Añadido
Favoritar {} | Favorite {} | Marcar {} como favorito
Como fazer {} | How to do {} | Cómo se hace {}
Ex.: Remada unilateral | E.g. Single-arm row | Ej.: Remo unilateral
Fica na sua biblioteca pessoal, em todos os aparelhos. | Stays in your personal library, on every device. | Queda en tu biblioteca personal, en todos los dispositivos.
Criar exercício | Create exercise | Crear ejercicio
Voltar para a biblioteca | Back to the library | Volver a la biblioteca
Trocando | Swapping | Cambiando
Nome, músculo ou aparelho | Name, muscle or equipment | Nombre, músculo o equipo
Filtros | Filters | Filtros
Nenhum exercício encontrado. | No exercises found. | No se encontraron ejercicios.
Criar "{}" | Create "{}" | Crear "{}"
variação | variation | variación
variações | variations | variaciones
Mostrar mais {} | Show {} more | Mostrar {} más
Concluir · {} | Done · {} | Listo · {}
Método | Method | Método
{} · série {} | {} · set {} | {} · serie {}
Série principal | Main set | Serie principal
Carga ({}) | Load ({}) | Carga ({})
Drops | Drops | Drops
Drop {} ({}) | Drop {} ({}) | Drop {} ({})
Descanso entre drops (s) | Rest between drops (s) | Descanso entre drops (s)
Descanso (s) | Rest (s) | Descanso (s)
Blocos (reps) | Blocks (reps) | Bloques (reps)
Série de ativação | Activation set | Serie de activación
Mini-séries (reps) | Mini-sets (reps) | Miniseries (reps)
Parado (s) | Hold (s) | Sostener (s)
Observação da série | Set note | Nota de la serie
Salvar método | Save method | Guardar método
Peito e tríceps | Chest and triceps | Pecho y tríceps
Nos dias marcados, a rotina aparece primeiro e no Hoje. | On the selected days, the routine shows up first and on Today. | En los días marcados, la rutina aparece primero y en Hoy.
Criar e adicionar exercícios | Create and add exercises | Crear y añadir ejercicios
Todo dia | Every day | Todos los días
Excluir "{}"? | Delete "{}"? | ¿Eliminar "{}"?
Você ainda pode desfazer logo depois. | You can still undo right after. | Aún puedes deshacerlo justo después.
Modelos prontos | Ready-made templates | Plantillas listas
Montar com o assistente | Build with the assistant | Armar con el asistente
Carregando suas rotinas | Loading your routines | Cargando tus rutinas
Você ainda não tem rotinas. | You don't have any routines yet. | Aún no tienes rutinas.
Crie uma rotina ou comece por um modelo pronto. | Create a routine or start from a ready-made template. | Crea una rutina o empieza con una plantilla lista.
Buscar rotina | Search routine | Buscar rutina
Nenhuma rotina com esse nome. | No routine with that name. | Ninguna rutina con ese nombre.
Mais opções de {} | More options for {} | Más opciones de {}
Acompanhar | Track | Seguimiento
Adiciona remada curvada na minha rotina | Add bent-over row to my routine | Añade remo inclinado a mi rutina
Encerrar | End | Terminar
Finalizar | Finish | Finalizar
Finalizar {}/{} | Finish {}/{} | Finalizar {}/{}
Uma tentativa do exercício. W é aquecimento, os números são séries de trabalho, F indica falha e D, drop set. Toque no rótulo para trocar o tipo. | One attempt at the exercise. W is warm-up, numbers are working sets, F means failure and D, drop set. Tap the label to change the type. | Un intento del ejercicio. W es calentamiento, los números son series de trabajo, F indica fallo y D, drop set. Toca la etiqueta para cambiar el tipo.
A última carga e repetições registradas para esta série. Toque no valor para copiar. Numa série nova, a estrelinha indica que a carga em cinza é uma sugestão pelo padrão das suas séries de hoje: toque para usar ou digite outra. | The last load and reps logged for this set. Tap the value to copy it. On a new set, the little star means the gray load is a suggestion based on today's sets: tap to use it or type another. | La última carga y repeticiones registradas para esta serie. Toca el valor para copiarlo. En una serie nueva, la estrellita indica que la carga en gris es una sugerencia según tus series de hoy: toca para usarla o escribe otra.
A carga usada na série, em {}. | The load used in the set, in {}. | La carga usada en la serie, en {}.
RIR: repetições em reserva | RIR: reps in reserve | RIR: repeticiones en reserva
Quantas repetições você ainda conseguiria fazer antes da falha. RIR 2 significa que sobrariam cerca de duas. | How many more reps you could do before failure. RIR 2 means you had about two left. | Cuántas repeticiones más podrías hacer antes del fallo. RIR 2 significa que te quedarían unas dos.
Toque quando carga e repetições estiverem registradas. Em branco, vale a série anterior. O descanso começa sozinho. | Tap once load and reps are filled in. If blank, the previous set counts. Rest starts on its own. | Toca cuando la carga y las repeticiones estén registradas. En blanco, vale la serie anterior. El descanso empieza solo.
Conclua o treino antes de trocar um exercício que já tem séries registradas. | Finish the workout before swapping an exercise that already has logged sets. | Termina el entrenamiento antes de cambiar un ejercicio que ya tiene series registradas.
Rotina | Routine | Rutina
Carregando a rotina… | Loading the routine… | Cargando la rutina…
Ver minhas rotinas | See my routines | Ver mis rutinas
Sessão | Session | Sesión
Músculos da sessão | Session muscles | Músculos de la sesión
Progresso da sessão | Session progress | Progreso de la sesión
Mostrar todos | Show all | Mostrar todos
Modo foco | Focus mode | Modo enfoque
Cancelar treino | Cancel workout | Cancelar entrenamiento
A tela fica acesa durante o treino. Pode sair: o treino continua e volta com um toque. | The screen stays on during the workout. You can leave: it keeps going and comes back with a tap. | La pantalla sigue encendida durante el entrenamiento. Puedes salir: continúa y vuelve con un toque.
Monte sua rotina | Build your routine | Arma tu rutina
Adicione os exercícios para começar a treinar. | Add exercises to start training. | Añade los ejercicios para empezar a entrenar.
Pronto para treinar? | Ready to train? | ¿Listo para entrenar?
Ir para o treino em andamento | Go to the workout in progress | Ir al entrenamiento en curso
Detalhes | Details | Detalles
Salvar detalhes | Save details | Guardar detalles
Nenhum exercício ainda. | No exercises yet. | Aún no hay ejercicios.
Adicione exercícios da biblioteca para montar esta rotina. | Add exercises from the library to build this routine. | Añade ejercicios de la biblioteca para armar esta rutina.
Tipo | Type | Tipo
Métodos avançados | Advanced methods | Métodos avanzados
exercício registrado | exercise logged | ejercicio registrado
exercícios registrados | exercises logged | ejercicios registrados
{} no seu histórico. | {} in your history. | {} en tu historial.
Volume ({}) | Volume ({}) | Volumen ({})
{} min | {} min | {} min
Novos recordes | New records | Nuevos récords
Recordes | Records | Récords
Destaque: | Highlight: | Destacado:
{} com {} de volume{}. | {} with {} of volume{}. | {} con {} de volumen{}.
Músculos trabalhados | Muscles worked | Músculos trabajados
Preparando… | Preparing… | Preparando…
Compartilhar | Share | Compartir
Meu treino no Mol | My workout on Mol | Mi entrenamiento en Mol
Estruturas com base em evidências. Viram rotinas suas, que você edita como quiser. | Evidence-based structures. They become your own routines, to edit as you like. | Estructuras basadas en evidencia. Se convierten en rutinas tuyas, que editas como quieras.
Criando… | Creating… | Creando…
Retomar treino? | Resume workout? | ¿Retomar entrenamiento?
"{}" ficou pela metade. Suas séries continuam guardadas. | "{}" was left halfway. Your sets are still saved. | "{}" quedó a medias. Tus series siguen guardadas.
Agora não | Not now | Ahora no
Abrindo o treino | Opening the workout | Abriendo el entrenamiento
O banco recusou a mudança. Confira os limites da rotina. | The change was rejected. Check the routine limits. | El cambio fue rechazado. Revisa los límites de la rutina.
As rotinas | The routines | Las rutinas
Sem permissão para ler treinos. | No permission to read workouts. | Sin permiso para leer entrenamientos.
As preferências da conta | The account preferences | Las preferencias de la cuenta
Você pode salvar até {} exercícios personalizados. | You can save up to {} custom exercises. | Puedes guardar hasta {} ejercicios personalizados.
Você pode salvar até {} rotinas. | You can save up to {} routines. | Puedes guardar hasta {} rutinas.
Rotina criada. | Routine created. | Rutina creada.
Não foi possível criar a rotina. Tente de novo. | Couldn't create the routine. Try again. | No se pudo crear la rutina. Inténtalo de nuevo.
Modelo criado. Ajuste para a sua realidade. | Template created. Adjust it to your needs. | Plantilla creada. Ajústala a tu realidad.
{} (cópia) | {} (copy) | {} (copia)
Rotina duplicada. | Routine duplicated. | Rutina duplicada.
Finalize ou descarte o treino em andamento antes de excluir a rotina. | Finish or discard the workout in progress before deleting the routine. | Finaliza o descarta el entrenamiento en curso antes de eliminar la rutina.
Rotina excluída: {}. | Routine deleted: {}. | Rutina eliminada: {}.
sem nome | untitled | sin nombre
Não foi possível excluir a rotina. | Couldn't delete the routine. | No se pudo eliminar la rutina.
Rotina atualizada. | Routine updated. | Rutina actualizada.
Cada rotina pode ter até {} exercícios. | Each routine can have up to {} exercises. | Cada rutina puede tener hasta {} ejercicios.
Não foi possível trocar o exercício. | Couldn't swap the exercise. | No se pudo cambiar el ejercicio.
Exercício trocado. | Exercise swapped. | Ejercicio cambiado.
Exercício removido: {}. | Exercise removed: {}. | Ejercicio quitado: {}.
Confira os valores. | Check the values. | Revisa los valores.
Cada exercício pode ter até {} séries. | Each exercise can have up to {} sets. | Cada ejercicio puede tener hasta {} series.
O exercício precisa de ao menos uma série. Para tirá-lo, use Excluir exercício. | The exercise needs at least one set. To remove it, use Delete exercise. | El ejercicio necesita al menos una serie. Para quitarlo, usa Eliminar ejercicio.
Não foi possível salvar a série. | Couldn't save the set. | No se pudo guardar la serie.
Comece o treino para marcar séries. | Start the workout to check off sets. | Empieza el entrenamiento para marcar series.
Carga anterior copiada. | Previous load copied. | Carga anterior copiada.
Termine ou descarte o treino em andamento antes de começar outro. | Finish or discard the workout in progress before starting another. | Termina o descarta el entrenamiento en curso antes de empezar otro.
Treino retomado de onde parou. | Workout resumed where you left off. | Entrenamiento retomado donde quedó.
"{}" ficou pela metade. Finalize ou cancele antes de começar outro. | "{}" was left halfway. Finish or cancel it before starting another. | "{}" quedó a medias. Finalízalo o cancélalo antes de empezar otro.
Adicione um exercício antes de começar. | Add an exercise before starting. | Añade un ejercicio antes de empezar.
Hora de voltar para {}. | Time to get back to {}. | Hora de volver a {}.
Cancelar treino? | Cancel workout? | ¿Cancelar entrenamiento?
Tudo que você preencheu nesta sessão será apagado e nada será salvo no histórico. | Everything you entered in this session will be erased and nothing will be saved to history. | Todo lo que registraste en esta sesión se borrará y nada se guardará en el historial.
treino pendente enviado | pending workout sent | entrenamiento pendiente enviado
treinos pendentes enviados | pending workouts sent | entrenamientos pendientes enviados
{} como não {}. | {} as not {}. | {} como no {}.
série ficará | set will be left | serie quedará
séries ficarão | sets will be left | series quedarán
Finalizar assim | Finish anyway | Finalizar así
Dados salvos. Meta diária: {} kcal. | Data saved. Daily goal: {} kcal. | Datos guardados. Meta diaria: {} kcal.
Dados salvos. | Data saved. | Datos guardados.
Carregando seus dados | Loading your data | Cargando tus datos
Corpo | Body | Cuerpo
Ex.: 69 | E.g. 69 | Ej.: 69
Meta de peso | Target weight | Meta de peso
Ex.: 165 | E.g. 165 | Ej.: 165
Objetivo e rotina | Goal and routine | Objetivo y rutina
Leve: 0,25 kg/sem. | Light: 0.25 kg/wk | Suave: 0,25 kg/sem.
Moderado: 0,5 kg/sem. | Moderate: 0.5 kg/wk | Moderado: 0,5 kg/sem.
O ritmo ajusta a meta diária. O resultado depende de cada corpo. | The pace adjusts your daily goal. Results vary from person to person. | El ritmo ajusta la meta diaria. El resultado depende de cada cuerpo.
Para calcular sua meta, preencha: {}. | To calculate your goal, fill in: {}. | Para calcular tu meta, completa: {}.
Carregando sua evolução | Loading your progress | Cargando tu evolución
{} de {} desbloqueadas | {} of {} unlocked | {} de {} desbloqueados
Conquistada | Earned | Conseguido
{} rep. | {} reps | {} rep.
{} será removido para sempre do histórico. | {} will be removed from history forever. | {} se eliminará para siempre del historial.
Este treino | This workout | Este entrenamiento
Sessões | Sessions | Sesiones
Volume total | Total volume | Volumen total
treino concluído | workout completed | entrenamiento completado
treinos concluídos | workouts completed | entrenamientos completados
{} neste mês | {} this month | {} este mes
Buscar treino ou exercício | Search workout or exercise | Buscar entrenamiento o ejercicio
sessão | session | sesión
sessões | sessions | sesiones
em {} de {} | on {2} {1} | el {} de {}
{} em {} de {} | {1} on {3} {2} | {} el {} de {}
{} em {} | {} in {} | {} en {}
Não foi possível carregar as sessões. | Couldn't load your sessions. | No se pudieron cargar las sesiones.
Carregando sessões | Loading sessions | Cargando sesiones
Ao concluir uma sessão, os detalhes aparecem aqui. | When you finish a session, the details show up here. | Al completar una sesión, los detalles aparecen aquí.
Nenhuma sessão encontrada | No sessions found | No se encontraron sesiones
Mude o mês, o dia escolhido ou a busca. | Change the month, the selected day or the search. | Cambia el mes, el día elegido o la búsqueda.
Dor | Soreness | Dolor
Recorde | Record | Récord
Feita | Done | Hecha
Não feita | Not done | No hecha
Sem séries registradas. | No sets logged. | Sin series registradas.
Sem exercícios registrados. | No exercises logged. | Sin ejercicios registrados.
Treinar de novo | Train again | Entrenar de nuevo
Mostrar mais ({}) | Show more ({}) | Mostrar más ({})
Preencha pelo menos uma medida. | Fill in at least one measurement. | Completa al menos una medida.
As medidas devem estar entre 20 e 250 cm. | Measurements must be between 20 and 250 cm. | Las medidas deben estar entre 20 y 250 cm.
Medidas registradas. | Measurements logged. | Medidas registradas.
Desde a primeira medição: {}. | Since the first measurement: {}. | Desde la primera medición: {}.
Últimos registros | Latest entries | Últimos registros
nenhum treino | no workouts | ningún entrenamiento
, hoje | , today | , hoy
{} de {}, {}, hoje | {2} {1}, {3}, today | {} de {}, {}, hoy
{} de {}, {} | {2} {1}, {3} | {} de {}, {}
Registre o peso e uma meta em Dados pessoais para ver sua trajetória. | Log your weight and set a goal in Personal data to see your path. | Registra tu peso y una meta en Datos personales para ver tu trayectoria.
Você chegou à meta de peso registrada. | You reached your target weight. | Llegaste a la meta de peso registrada.
Faltam {} para chegar à meta. | {} to go to reach your goal. | Faltan {} para llegar a la meta.
Você está {} além da meta. | You are {} past your goal. | Estás {} más allá de la meta.
IMC atual: {}. | Current BMI: {}. | IMC actual: {}.
O registro sai do histórico e dos comparativos. | The entry leaves your history and comparisons. | El registro sale del historial y de las comparaciones.
Pesos importados do Apple Saúde: {} | Weights imported from Apple Health: {} | Pesos importados de Apple Salud: {}
{} desde o primeiro registro. | {} since the first entry. | {} desde el primer registro.
Peso em {} | Weight in {} | Peso en {}
Novo peso | New weight | Nuevo peso
Peso de {} em {} para {} em {}, {} registros. Média de 7 dias: {}{}. | Weight from {} on {} to {} on {}, {} entries. 7-day average: {}{}. | Peso de {} el {} a {} el {}, {} registros. Promedio de 7 días: {}{}.
Tracejado: meta ({}). | Dashed: goal ({}). | Línea punteada: meta ({}).
Média de 7 dias: {}.{} | 7-day average: {}.{} | Promedio de 7 días: {}.{}
O gráfico aparece depois de 2 registros de peso. | The chart appears after 2 weight entries. | El gráfico aparece después de 2 registros de peso.
Editar peso de {}: {} | Edit weight from {}: {} | Editar peso de {}: {}
Mostrar menos | Show less | Mostrar menos
Mostrar todos ({}) | Show all ({}) | Mostrar todos ({})
Sem registros ainda | No entries yet | Aún sin registros
Registre seu peso acima para acompanhar a evolução. | Log your weight above to track progress. | Registra tu peso arriba para seguir la evolución.
Apple Saúde | Apple Health | Apple Salud
Peso ({}) | Weight ({}) | Peso ({})
Excluir este registro | Delete this entry | Eliminar este registro
Esta semana: {}{}. | This week: {}{}. | Esta semana: {}{}.
· média das anteriores: {} | · previous average: {} | · promedio de las anteriores: {}
Evoluindo | Improving | Mejorando
Meu resumo Mol · últimos {} dias {} · {} de volume · {} | My Mol summary · last {} days {} · {} of volume · {} | Mi resumen Mol · últimos {} días {} · {} de volumen · {}
exercício monitorado | exercise tracked | ejercicio monitoreado
exercícios monitorados | exercises tracked | ejercicios monitoreados
Meu progresso no Mol | My progress on Mol | Mi progreso en Mol
Resumo copiado. | Summary copied. | Resumen copiado.
Carregando seu progresso | Loading your progress | Cargando tu progreso
Mudar | Change | Cambiar
· sequência de {} | · streak of {} | · racha de {}
{} {} nesta semana. | {} {} this week. | {} {} esta semana.
Falta 1 treino nesta semana. | 1 workout to go this week. | Falta 1 entrenamiento esta semana.
Faltam {} nesta semana. | {} to go this week. | Faltan {} esta semana.
Falta | To go: | Falta
Faltam | To go: | Faltan
Séries por grupo | Sets per muscle group | Series por grupo
{}{} vs. antes | {}{} vs. before | {}{} vs. antes
Nenhuma série nos últimos {} dias | No sets in the last {} days | Ninguna serie en los últimos {} días
Conclua um treino para ver a distribuição. | Finish a workout to see the breakdown. | Completa un entrenamiento para ver la distribución.
Volume das últimas 8 semanas: {} | Volume over the last 8 weeks: {} | Volumen de las últimas 8 semanas: {}
Tendência por exercício | Trend by exercise | Tendencia por ejercicio
{} sessões · 1RM {} | {} sessions · 1RM {} | {} sesiones · 1RM {}
1RM estimado de {}: de {} para {} em {} treinos | Estimated 1RM for {}: from {} to {} over {} workouts | 1RM estimado de {}: de {} a {} en {} entrenamientos
Repita um exercício com carga registrada para ver a tendência. | Repeat an exercise with a logged load to see the trend. | Repite un ejercicio con carga registrada para ver la tendencia.
sem data | no date | sin fecha
{} × {} rep. · {} | {} × {} reps · {} | {} × {} rep. · {}
Primeira marca calculável | First measurable mark | Primera marca calculable
+{}% sobre a marca anterior | +{}% over the previous mark | +{}% sobre la marca anterior
1RM estimado | Estimated 1RM | 1RM estimado
Ver todos ({}) | See all ({}) | Ver todos ({})
O histórico | The history | El historial
Os pesos | The weights | Los pesos
As conquistas | The awards | Los logros
Os lembretes | The reminders | Los recordatorios
Hoje é {}. {} | Today is {}. {} | Hoy toca {}. {}
Hoje é {}. | Today is {}. | Hoy toca {}.
Bíceps | Biceps | Bíceps
Tríceps | Triceps | Tríceps
Antebraço | Forearms | Antebrazo
Panturrilha | Calves | Gemelos
FRENTE | FRONT | FRENTE
COSTAS | BACK | ESPALDA
O limite gratuito de perguntas foi atingido. Tente de novo em 1 minuto. | The free question limit was reached. Try again in 1 minute. | Se alcanzó el límite gratuito de preguntas. Inténtalo de nuevo en 1 minuto.
O assistente não está liberado neste aparelho agora. Atualize a página e tente de novo. | The assistant isn't available on this device right now. Refresh the page and try again. | El asistente no está disponible en este dispositivo ahora. Actualiza la página e inténtalo de nuevo.
Sem internet. Conecte-se para usar o assistente. | You're offline. Connect to use the assistant. | Sin internet. Conéctate para usar el asistente.
O assistente não respondeu agora. Tente de novo em instantes. | The assistant didn't respond. Try again in a moment. | El asistente no respondió. Inténtalo de nuevo en unos instantes.
Planilha | Spreadsheet | Hoja de cálculo
Moldrian | Moldrian | Moldrian
Marlô | Marlô | Marlô
Proposta desconhecida. | Unknown proposal. | Propuesta desconocida.
O diário aceita até {} itens por dia. | The diary takes up to {} items per day. | El diario acepta hasta {} elementos por día.
Pernas | Legs | Piernas
Foco em {} | Focus on {} | Enfoque en {}
Maior concentração em {} | Most focus on {} | Mayor concentración en {}
{}% das séries do período foram para esse grupo. Compare com o objetivo do seu programa. | {}% of the sets in this period went to that group. Compare it with your program's goal. | El {}% de las series del período fue para ese grupo. Compáralo con el objetivo de tu programa.
{} grupos receberam estímulo no período, sem um único grupo concentrar metade das séries. | {} muscle groups were trained in this period, with no single group taking half the sets. | {} grupos recibieron estímulo en el período, sin que uno solo concentrara la mitad de las series.
Sem internet. | You're offline. | Sin internet.
Armazenamento do aparelho indisponível. | Device storage unavailable. | Almacenamiento del dispositivo no disponible.
Os módulos do app | The app modules | Los módulos de la app
{} está desativado no seu perfil. | {} is turned off in your profile. | {} está desactivado en tu perfil.
Login cancelado. Tente novamente quando quiser. | Sign-in canceled. Try again whenever you like. | Inicio de sesión cancelado. Inténtalo de nuevo cuando quieras.
A tentativa anterior foi cancelada. Tente novamente. | The previous attempt was canceled. Try again. | El intento anterior fue cancelado. Inténtalo de nuevo.
Muitas tentativas foram feitas. Aguarde alguns minutos e tente novamente. | Too many attempts. Wait a few minutes and try again. | Demasiados intentos. Espera unos minutos e inténtalo de nuevo.
Muitas tentativas seguidas. Aguarde {} min e tente novamente. | Too many attempts in a row. Wait {} min and try again. | Demasiados intentos seguidos. Espera {} min e inténtalo de nuevo.
E-mail ou senha incorretos. | Incorrect email or password. | Correo o contraseña incorrectos.
Senha incorreta. | Incorrect password. | Contraseña incorrecta.
As preferências de acessibilidade | The accessibility preferences | Las preferencias de accesibilidad
Online | Online | En línea
Dados sincronizados pela internet. | Data synced over the internet. | Datos sincronizados por internet.
Offline | Offline | Sin conexión
Jantar | Dinner | Cena
Ceia | Evening snack | Tentempié nocturno
Ovos + café | Eggs + coffee | Huevos + café
Pão + carne | Bread + beef | Pan + carne
Iogurte + aveia + banana | Yogurt + oats + banana | Yogur + avena + plátano
Arroz + feijão + frango | Rice + beans + chicken | Arroz + frijoles + pollo
Tapioca + ovos | Tapioca + eggs | Tapioca + huevos
Whey + banana | Whey + banana | Whey + plátano
{} excedeu o tempo de resposta. | {} took too long to respond. | {} superó el tiempo de respuesta.
A gravação | Saving | El guardado
{} deve estar entre {} e {}{}. | {} must be between {} and {}{}. | {} debe estar entre {} y {}{}.
, sem casas decimais | , with no decimals | , sin decimales
A altura | Height | La altura
O peso | Weight | El peso
A meta de peso | Target weight | La meta de peso
A meta semanal | The weekly goal | La meta semanal
Registro inválido em {}. | Invalid entry in {}. | Registro inválido en {}.
Estrutura inválida em {}. | Invalid structure in {}. | Estructura inválida en {}.
O backup excede o limite seguro de {} registros. | The backup exceeds the safe limit of {} entries. | La copia supera el límite seguro de {} registros.
Seu gasto estimado é de {} kcal por dia; a meta fica {}. | You burn an estimated {} kcal per day; the goal is {}. | Tu gasto estimado es de {} kcal por día; la meta queda {}.
menos 15% para emagrecer | 15% less, to lose fat | un 15% menos, para adelgazar
mais 10% para ganhar massa | 10% more, to gain muscle | un 10% más, para ganar masa
mais 5% para ganhar força | 5% more, to gain strength | un 5% más, para ganar fuerza
para manter o peso | set to maintain your weight | para mantener el peso
no mínimo seguro | at the safe minimum | en el mínimo seguro
menos {} kcal por dia, para um ritmo de cerca de {} kg por semana | {} kcal less per day, for a pace of about {} kg per week | {} kcal menos por día, para un ritmo de unos {} kg por semana
mais {} kcal por dia, para um ritmo de cerca de {} kg por semana | {} kcal more per day, for a pace of about {} kg per week | {} kcal más por día, para un ritmo de unos {} kg por semana
Aquecimento | Warm-up | Calentamiento
Falha | Failure | Fallo
Drop set | Drop set | Drop set
Série principal seguida de cargas menores. | Main set followed by lighter loads. | Serie principal seguida de cargas menores.
Rest-pause | Rest-pause | Rest-pause
RP | RP | RP
Mesma carga em blocos com pausas curtas. | Same load in blocks with short pauses. | La misma carga en bloques con pausas cortas.
Myo-reps | Myo-reps | Myo-reps
MY | MY | MY
Série de ativação e mini-séries. | Activation set and mini-sets. | Serie de activación y miniseries.
Cluster | Cluster | Cluster
CL | CL | CL
Blocos pequenos com descanso entre eles. | Small blocks with rest in between. | Bloques pequeños con descanso entre ellos.
Isometria | Isometric | Isometría
ISO | ISO | ISO
Repetições com segundos parados. | Reps with a held pause. | Repeticiones con segundos sostenidos.
Próxima: série {} de {} | Next: set {} of {} | Siguiente: serie {} de {}
Próxima: série {} de {} · {} × {} | Next: set {} of {} · {} × {} | Siguiente: serie {} de {} · {} × {}
Próxima: {}, série {} de {} | Next: {}, set {} of {} | Siguiente: {}, serie {} de {}
Próxima: {}, série {} de {} · {} × {} | Next: {}, set {} of {} · {} × {} | Siguiente: {}, serie {} de {} · {} × {}
Aquecimento: mantenha o ritmo | Warm-up: keep the pace | Calentamiento: mantén el ritmo
Recupere a respiração | Catch your breath | Recupera el aliento
um carro compacto | a compact car | un coche compacto
um piano de cauda | a grand piano | un piano de cola
um dinossauro pequeno | a small dinosaur | un dinosaurio pequeño
um gorila adulto | an adult gorilla | un gorila adulto
um halter pesado | a heavy dumbbell | una mancuerna pesada
Seu volume foi equivalente a levantar {}. | Your volume was like lifting {}. | Tu volumen fue como levantar {}.
Cada quilo conta: hoje você colocou a força em movimento. | Every kilo counts: today you put your strength in motion. | Cada kilo cuenta: hoy pusiste la fuerza en movimiento.
MOL | MOL | MOL
SÉRIES | SETS | SERIES
VOLUME | VOLUME | VOLUMEN
DURAÇÃO | DURATION | DURACIÓN
EXERCÍCIOS | EXERCISES | EJERCICIOS
NOVOS RECORDES | NEW RECORDS | NUEVOS RÉCORDS
COMPARAÇÃO MOL | MOL COMPARISON | COMPARACIÓN MOL
Comece com uma carga controlável para {}–{} reps e registre o RIR. | Start with a load you can control for {}–{} reps and log the RIR. | Empieza con una carga controlable para {}–{} reps y registra el RIR.
Mesma carga e repetições nos últimos 3 treinos.{} | Same load and reps in the last 3 workouts.{} | Misma carga y repeticiones en los últimos 3 entrenamientos.{}
Sua 1RM estimada é {}. | Your estimated 1RM is {}. | Tu 1RM estimada es {}.
Você atingiu o topo da faixa. Próxima sessão: tente {} mantendo RIR {}. | You hit the top of the range. Next session: try {} keeping RIR {}. | Llegaste al tope del rango. Próxima sesión: prueba {} manteniendo RIR {}.
A série ficou abaixo do alvo. Tente {} e recupere a faixa de repetições. | The set was below target. Try {} and get back into the rep range. | La serie quedó por debajo del objetivo. Prueba {} y recupera el rango de repeticiones.
Continue consolidando | Keep building | Sigue consolidando
Mantenha {} até alcançar {} reps com RIR {}. | Keep {} until you reach {} reps at RIR {}. | Mantén {} hasta llegar a {} reps con RIR {}.
Configure o drop set | Set up the drop set | Configura el drop set
Configure o rest-pause | Set up the rest-pause | Configura el rest-pause
Configure o myo-reps | Set up the myo-reps | Configura el myo-reps
Configure o cluster | Set up the cluster | Configura el cluster
Configure a isometria | Set up the isometric hold | Configura la isometría
{} · {} reps + {}s | {} · {} reps + {}s | {} · {} reps + {}s
Complete a carga e pelo menos dois blocos. | Fill in the load and at least two blocks. | Completa la carga y al menos dos bloques.
Informe uma carga entre 0 e {}. | Enter a load between 0 and {}. | Indica una carga entre 0 y {}.
Informe entre 1 e {} repetições inteiras. | Enter between 1 and {} whole reps. | Indica entre 1 y {} repeticiones enteras.
O RIR alvo deve ficar entre 0 e 10. | Target RIR must be between 0 and 10. | El RIR objetivo debe estar entre 0 y 10.
O descanso deve ficar entre 15 segundos e 60 minutos. | Rest must be between 15 seconds and 60 minutes. | El descanso debe estar entre 15 segundos y 60 minutos.
A meta deve ficar entre 1 e {} repetições. | The target must be between 1 and {} reps. | La meta debe estar entre 1 y {} repeticiones.
O treino em andamento | The workout in progress | El entrenamiento en curso
🏅 Marco de {} treinos conquistado. | 🏅 {}-workout milestone reached. | 🏅 Hito de {} entrenamientos conseguido.
Plástico | Plastic | Plástico
Em movimento | In motion | En movimiento
Complete {} treinos. | Complete {} workouts. | Completa {} entrenamientos.
Dez na conta | Ten in the bank | Diez en la cuenta
Rotina firmada | Routine locked in | Rutina firme
Carga pesada | Heavy load | Carga pesada
Tempo investido | Time invested | Tiempo invertido
Treine por 10 horas no total. | Train for 10 hours in total. | Entrena 10 horas en total.
Tire dúvidas de treino e dieta ou peça para ajustar seus dados. Nada muda sem você confirmar. | Ask about training and diet, or ask to adjust your data. Nothing changes without your confirmation. | Resuelve dudas de entrenamiento y dieta o pide ajustar tus datos. Nada cambia sin que lo confirmes.
Me conte o que você comeu (ou mande foto do prato) que eu registro no diário. Também troco alimentos, ajusto porções ou **importo sua dieta** de foto, PDF ou planilha. Nada muda sem você confirmar. | Tell me what you ate (or send a photo of your plate) and I'll log it in your diary. I can also swap foods, adjust portions or **import your diet** from a photo, PDF or spreadsheet. Nothing changes without your confirmation. | Cuéntame qué comiste (o envía una foto del plato) y lo registro en el diario. También cambio alimentos, ajusto porciones o **importo tu dieta** desde una foto, PDF u hoja de cálculo. Nada cambia sin que lo confirmes.
Posso montar rotinas novas, ajustar séries e exercícios das suas rotinas ou **importar um treino** de foto, PDF ou planilha (use o clipe). Nada muda sem você confirmar. | I can build new routines, adjust sets and exercises in your routines or **import a workout** from a photo, PDF or spreadsheet (use the paperclip). Nothing changes without your confirmation. | Puedo crear rutinas nuevas, ajustar series y ejercicios de tus rutinas o **importar un entrenamiento** desde una foto, PDF u hoja de cálculo (usa el clip). Nada cambia sin que lo confirmes.
{} / {} | {} / {} | {} / {}
Esta semana: {} · média das anteriores: {}. | This week: {} · average of previous weeks: {}. | Esta semana: {} · media de las anteriores: {}.
{}: {} séries | {}: {} sets | {}: {} series
{}: {} série | {}: {} set | {}: {} serie
treinos na semana | workouts in a week | entrenamientos en la semana
Treine em {} dias diferentes. | Train on {} different days. | Entrena en {} días distintos.
Longo caminho | Long road | Largo camino
Lenda Mol | Mol legend | Leyenda Mol
`;
export const V3_ROWS = TEXT.trim().split('\n').map(line => line.split(' | '));

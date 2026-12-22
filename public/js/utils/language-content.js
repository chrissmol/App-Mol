// Conteúdo do app (exercícios, guias, alimentos, planos e textos legais): "português | inglês | espanhol", um por linha.
const TEXT = `
Supino Reto | Bench Press | Press de Banca
Supino Inclinado | Incline Bench Press | Press Inclinado
Supino Declinado | Decline Bench Press | Press Declinado
Chest Press | Chest Press | Press de Pecho
Crucifixo | Chest Fly | Aperturas
Crossover | Cable Crossover | Cruce de Poleas
Pullover | Pullover | Pullover
Paralelas | Parallel Bars | Paralelas
Flexão de Braço | Push-up | Flexiones
Squeeze Press com Halteres | Dumbbell Squeeze Press | Squeeze Press con Mancuernas
Puxada Alta | Lat Pulldown | Jalón al Pecho
Barra Fixa | Pull-up | Dominadas
Remada Baixa | Seated Cable Row | Remo Bajo
Remada Curvada | Bent-over Row | Remo Inclinado
Remada Unilateral | Single-arm Row | Remo Unilateral
Remada Cavalinho | T-Bar Row | Remo en T
Remada na Máquina | Machine Row | Remo en Máquina
Pulldown Braços Estendidos | Straight-arm Pulldown | Pulldown con Brazos Estirados
Levantamento Terra | Deadlift | Peso Muerto
Hiperextensão Lombar | Back Extension | Hiperextensión Lumbar
Desenvolvimento | Shoulder Press | Press de Hombros
Elevação Lateral | Lateral Raise | Elevación Lateral
Elevação Frontal | Front Raise | Elevación Frontal
Crucifixo Inverso | Reverse Fly | Aperturas Inversas
Face Pull na Polia | Cable Face Pull | Face Pull en Polea
Remada Alta | Upright Row | Remo al Mentón
Encolhimento | Shrug | Encogimiento
Rosca Direta | Biceps Curl | Curl de Bíceps
Rosca Martelo | Hammer Curl | Curl Martillo
Rosca Scott | Preacher Curl | Curl Scott
Rosca Inclinada | Incline Curl | Curl Inclinado
Rosca Concentrada | Concentration Curl | Curl Concentrado
Rosca Bayesian na Polia | Bayesian Cable Curl | Curl Bayesian en Polea
Rosca Spider | Spider Curl | Curl Spider
Rosca 21 | 21s Curl | Curl 21
Rosca 21 (Barra W) | 21s Curl (EZ Bar) | Curl 21 (Barra Z)
Rosca Invertida | Reverse Curl | Curl Invertido
Rosca Punho | Wrist Curl | Curl de Muñeca
Rosca Punho Invertida | Reverse Wrist Curl | Curl de Muñeca Invertido
Caminhada do Fazendeiro | Farmer's Walk | Paseo del Granjero
Tríceps na Polia | Triceps Pushdown | Tríceps en Polea
Tríceps Francês | Overhead Triceps Extension | Tríceps Francés
Tríceps Testa | Skull Crusher | Rompecráneos
Tríceps Coice | Triceps Kickback | Patada de Tríceps
Tríceps na Máquina | Machine Triceps Extension | Tríceps en Máquina
Mergulho | Triceps Dip | Fondos
Supino Fechado | Close-grip Bench Press | Press Cerrado
Agachamento Livre | Squat | Sentadilla Libre
Agachamento no Smith | Smith Machine Squat | Sentadilla en Smith
Agachamento Hack | Hack Squat | Sentadilla Hack
Agachamento Pendular | Pendulum Squat | Sentadilla Pendular
Belt Squat na Máquina | Machine Belt Squat | Belt Squat en Máquina
Leg Press | Leg Press | Prensa de Piernas
Cadeira Extensora | Leg Extension | Extensión de Piernas
Afundo | Lunge | Zancada
Agachamento Búlgaro | Bulgarian Split Squat | Sentadilla Búlgara
Subida no Banco | Step-up | Subida al Banco
Agachamento Sissy | Sissy Squat | Sentadilla Sissy
Mesa Flexora | Lying Leg Curl | Curl Femoral Tumbado
Cadeira Flexora | Seated Leg Curl | Curl Femoral Sentado
Flexora em Pé na Máquina | Standing Machine Leg Curl | Curl Femoral de Pie en Máquina
Stiff | Stiff-leg Deadlift | Peso Muerto Piernas Rígidas
Levantamento Terra Romeno | Romanian Deadlift | Peso Muerto Rumano
Good Morning | Good Morning | Buenos Días
Flexão Nórdica | Nordic Curl | Curl Nórdico
Elevação Pélvica | Hip Thrust | Hip Thrust
Glúteo na Polia | Cable Glute Kickback | Patada de Glúteo en Polea
Glúteo na Máquina | Machine Glute Kickback | Patada de Glúteo en Máquina
Pull-through na Polia | Cable Pull-through | Pull-through en Polea
Cadeira Abdutora | Hip Abduction Machine | Máquina Abductora
Abdução na Polia | Cable Hip Abduction | Abducción en Polea
Cadeira Adutora | Hip Adduction Machine | Máquina Aductora
Adução na Polia | Cable Hip Adduction | Aducción en Polea
Panturrilha em Pé | Standing Calf Raise | Gemelos de Pie
Panturrilha Sentado | Seated Calf Raise | Gemelos Sentado
Panturrilha no Leg Press | Leg Press Calf Raise | Gemelos en Prensa
Panturrilha no Hack | Hack Squat Calf Raise | Gemelos en Hack
Abdominal na Polia | Cable Crunch | Abdominales en Polea
Abdominal na Máquina | Machine Crunch | Abdominales en Máquina
Abdominal Supra | Crunch | Crunch Abdominal
Elevação de Pernas | Leg Raise | Elevación de Piernas
Prancha | Plank | Plancha
Abdominal com Roda | Ab Wheel Rollout | Rueda Abdominal
Woodchopper na Polia | Cable Woodchopper | Woodchopper en Polea
Pallof Press na Polia | Cable Pallof Press | Pallof Press en Polea
Russian Twist | Russian Twist | Giro Ruso
Barra | Barbell | Barra
Halteres | Dumbbells | Mancuernas
Máquina | Machine | Máquina
Smith | Smith | Smith
Máquina Sentado | Seated Machine | Máquina Sentado
Máquina Convergente | Converging Machine | Máquina Convergente
Unilateral | Single-side | Unilateral
Halteres no Banco Reto | Dumbbells on Flat Bench | Mancuernas en Banco Plano
Halteres no Banco Inclinado | Dumbbells on Incline Bench | Mancuernas en Banco Inclinado
Peck Deck | Pec Deck | Peck Deck
Polia em Pé | Standing Cable | Polea de Pie
Polia Alta | High Cable | Polea Alta
Polia Média | Mid Cable | Polea Media
Polia Baixa | Low Cable | Polea Baja
Banco Inclinado | Incline Bench | Banco Inclinado
Halter | Dumbbell | Mancuerna
Polia com Barra | Cable with Bar | Polea con Barra
Peso do Corpo | Bodyweight | Peso Corporal
Peso corporal | Bodyweight | Peso corporal
Com Carga | Weighted | Con Carga
Máquina Assistida | Assisted Machine | Máquina Asistida
Solo | Floor | Suelo
Inclinada | Incline | Inclinada
Declinada | Decline | Declinada
Pegada Aberta | Wide Grip | Agarre Ancho
Triângulo | V-Handle | Triángulo
Supinada | Underhand | Supino
Neutra Fechada | Close Neutral | Neutro Cerrado
Corda | Rope | Cuerda
Pronada | Overhand | Prono
Neutra | Neutral | Neutro
Barra Reta | Straight Bar | Barra Recta
Barra Pronada | Barbell Overhand | Barra Prono
Barra Supinada | Barbell Underhand | Barra Supino
Pendlay | Pendlay | Pendlay
Serrote com Halter | Dumbbell on Bench | Mancuerna en Banco
Polia | Cable | Polea
Máquina Articulada | Lever Machine | Máquina Articulada
Landmine | Landmine | Landmine
Barra T Livre | Free T-Bar | Barra T Libre
Com Apoio de Peito | Chest-supported | Con Apoyo de Pecho
Articulada | Lever | Articulada
Convencional | Conventional | Convencional
Sumô | Sumo | Sumo
Trap Bar | Trap Bar | Trap Bar
Rack Pull | Rack Pull | Rack Pull
Banco 45º | 45º Bench | Banco 45º
Barra em Pé | Standing Barbell | Barra de Pie
Barra Sentado | Seated Barbell | Barra Sentado
Arnold | Arnold | Arnold
Unilateral na Polia | Single-arm Cable | Unilateral en Polea
Sentado com Halteres | Seated Dumbbells | Sentado con Mancuernas
Polia por Trás do Corpo | Cable Behind the Body | Polea por Detrás del Cuerpo
Deitado no Banco Inclinado | Lying on Incline Bench | Tumbado en Banco Inclinado
Anilha | Plate | Disco
Polia com Corda | Cable with Rope | Polea con Cuerda
Peck Deck Inverso | Reverse Pec Deck | Peck Deck Inverso
Barra W | EZ Bar | Barra Z
Halteres Alternada | Alternating Dumbbells | Mancuernas Alternado
Halteres Simultânea | Both Dumbbells | Mancuernas Simultáneo
Corda na Polia | Cable Rope | Cuerda en Polea
Cruzada no Corpo | Cross-body | Cruzado al Cuerpo
Halter Unilateral | Single Dumbbell | Mancuerna Unilateral
Barra V | V-Bar | Barra V
Pegada Invertida | Reverse Grip | Agarre Invertido
Halter com as Duas Mãos | Two-handed Dumbbell | Mancuerna con las Dos Manos
Banco | Bench | Banco
Frontal com Barra | Front Barbell | Frontal con Barra
Com Pausa | Paused | Con Pausa
Goblet com Halter | Dumbbell Goblet | Goblet con Mancuerna
Sumô com Halter | Dumbbell Sumo | Sumo con Mancuerna
Tradicional | Traditional | Tradicional
Pés à Frente | Feet Forward | Pies Adelante
Frontal | Front | Frontal
Pés Juntos | Feet Together | Pies Juntos
Pés Afastados | Wide Stance | Pies Separados
45º | 45º | 45º
45º Pés Juntos | 45º Feet Together | 45º Pies Juntos
45º Pés Altos | 45º High Feet | 45º Pies Altos
45º Unilateral | 45º Single-leg | 45º Unilateral
Horizontal | Horizontal | Horizontal
Horizontal Unilateral | Horizontal Single-leg | Horizontal Unilateral
Vertical | Vertical | Vertical
Com Isometria | With Hold | Con Isometría
Reverso no Smith | Reverse on Smith | Inverso en Smith
Caminhando com Halteres | Walking with Dumbbells | Caminando con Mancuernas
Unilateral com Halter | Single-leg Dumbbell | Unilateral con Mancuerna
Joelho Flexionado | Bent Knee | Rodilla Flexionada
Perna Estendida | Straight Leg | Pierna Estirada
Tronco à Frente | Leaning Forward | Tronco Adelante
Burrinho | Donkey | Burrito
Halter nos Joelhos | Dumbbell on Knees | Mancuerna en las Rodillas
Ajoelhado | Kneeling | De Rodillas
Em Pé | Standing | De Pie
Crunch | Crunch | Crunch
Rotação de Tronco | Torso Rotation | Rotación de Tronco
Banco Declinado | Decline Bench | Banco Declinado
Cadeira do Capitão | Captain's Chair | Silla del Capitán
Lateral | Side | Lateral
Com Anilha | With Plate | Con Disco
Alta | High | Alta
Baixa | Low | Baja
Elástico | Band | Banda elástica
Arroz branco cozido | Cooked white rice | Arroz blanco cocido
Feijão carioca cozido | Cooked pinto beans | Frijoles pintos cocidos
Peito de frango grelhado | Grilled chicken breast | Pechuga de pollo a la plancha
Ovo cozido | Boiled egg | Huevo cocido
Carne bovina magra grelhada | Grilled lean beef | Carne de res magra a la plancha
Batata-doce cozida | Boiled sweet potato | Batata cocida
Aveia em flocos | Rolled oats | Copos de avena
Banana | Banana | Plátano
Leite integral | Whole milk | Leche entera
Iogurte natural integral | Whole plain yogurt | Yogur natural entero
Pão francês | French bread roll | Pan francés
Queijo muçarela | Mozzarella cheese | Queso mozzarella
Azeite de oliva | Olive oil | Aceite de oliva
Brócolis cozido | Cooked broccoli | Brócoli cocido
Whey protein | Whey protein | Proteína whey
Café coado sem açúcar | Black filter coffee, no sugar | Café filtrado sin azúcar
Pão integral | Whole wheat bread | Pan integral
Tapioca pronta | Tapioca crepe | Tapioca lista
Cuscuz de milho cozido | Steamed corn couscous | Cuscús de maíz cocido
Queijo cottage | Cottage cheese | Queso cottage
Requeijão light | Light cream cheese spread | Queso crema ligero
Peito de peru | Turkey breast | Pechuga de pavo
Atum em água | Tuna in water | Atún en agua
Salmão grelhado | Grilled salmon | Salmón a la plancha
Tilápia grelhada | Grilled tilapia | Tilapia a la plancha
Patinho moído refogado | Sautéed lean ground beef | Carne molida magra salteada
Carne suína magra grelhada | Grilled lean pork | Carne de cerdo magra a la plancha
Macarrão cozido | Cooked pasta | Pasta cocida
Pão de forma | Sliced bread | Pan de molde
Mandioca cozida | Boiled cassava | Yuca cocida
Batata inglesa cozida | Boiled potato | Patata cocida
Abóbora cozida | Cooked pumpkin | Calabaza cocida
Milho cozido | Cooked corn | Maíz cocido
Lentilha cozida | Cooked lentils | Lentejas cocidas
Grão-de-bico cozido | Cooked chickpeas | Garbanzos cocidos
Tofu | Tofu | Tofu
Leite desnatado | Skim milk | Leche desnatada
Iogurte grego natural | Plain Greek yogurt | Yogur griego natural
Kefir natural | Plain kefir | Kéfir natural
Maçã | Apple | Manzana
Mamão | Papaya | Papaya
Morango | Strawberry | Fresa
Uva | Grapes | Uva
Abacate | Avocado | Aguacate
Pasta de amendoim | Peanut butter | Crema de cacahuete
Amendoim torrado | Roasted peanuts | Cacahuetes tostados
Castanha-do-pará | Brazil nuts | Nuez de Brasil
Chia | Chia | Chía
Granola | Granola | Granola
Tomate | Tomato | Tomate
Alface | Lettuce | Lechuga
Cenoura cozida | Cooked carrot | Zanahoria cocida
Abobrinha cozida | Cooked zucchini | Calabacín cocido
Arroz integral cozido | Cooked brown rice | Arroz integral cocido
Feijão preto cozido | Cooked black beans | Frijoles negros cocidos
Feijão-fradinho cozido | Cooked black-eyed peas | Frijoles carilla cocidos
Ervilha cozida | Cooked peas | Guisantes cocidos
Quinoa cozida | Cooked quinoa | Quinoa cocida
Farofa de mandioca | Toasted cassava flour | Farofa de yuca
Polenta cozida | Cooked polenta | Polenta cocida
Inhame cozido | Boiled yam | Ñame cocido
Acém bovino cozido | Braised beef chuck | Aguja de res cocida
Coxão mole grelhado | Grilled top round beef | Tapa de res a la plancha
Filé de frango grelhado | Grilled chicken fillet | Filete de pollo a la plancha
Coxa de frango assada sem pele | Roasted skinless chicken thigh | Muslo de pollo asado sin piel
Sardinha assada | Baked sardines | Sardina asada
Merluza assada | Baked hake | Merluza asada
Ovo mexido | Scrambled egg | Huevo revuelto
Clara de ovo cozida | Boiled egg white | Clara de huevo cocida
Ricota | Ricotta | Ricota
Queijo minas frescal | Minas fresh cheese | Queso fresco minas
Leite sem lactose integral | Lactose-free whole milk | Leche entera sin lactosa
Bebida de soja sem açúcar | Unsweetened soy drink | Bebida de soja sin azúcar
Laranja | Orange | Naranja
Manga | Mango | Mango
Melancia | Watermelon | Sandía
Pera | Pear | Pera
Beterraba cozida | Cooked beetroot | Remolacha cocida
Couve refogada | Sautéed collard greens | Col rizada salteada
Espinafre cozido | Cooked spinach | Espinaca cocida
Pepino | Cucumber | Pepino
Creatina monohidratada | Creatine monohydrate | Creatina monohidrato
unidade | unit | unidad
unidades | units | unidades
fatia | slice | rebanada
fatias | slices | rebanadas
dose | scoop | dosis
doses | scoops | dosis
A glicose tende a estabilizar e o corpo usa reservas imediatas. | Glucose tends to stabilize and the body uses immediate reserves. | La glucosa tiende a estabilizarse y el cuerpo usa reservas inmediatas.
Jejum prolongado | Extended fast | Ayuno prolongado
As calorias devem ficar entre 0 e 1.000 por 100 g. | Calories must be between 0 and 1,000 per 100 g. | Las calorías deben estar entre 0 y 1.000 por 100 g.
Cada macronutriente deve ficar entre 0 e 100 g por 100 g. | Each macronutrient must be between 0 and 100 g per 100 g. | Cada macronutriente debe estar entre 0 y 100 g por 100 g.
Total: {} kcal · P {} g · C {} g · G {} g | Total: {} kcal · P {} g · C {} g · F {} g | Total: {} kcal · P {} g · C {} g · G {} g
some todas | add all | suma todas
escolha uma | pick one | elige una
Obs.: {} | Note: {} | Nota: {}
R1 - Todos os dias | M1 - Every day | C1 - Todos los días
Caso queira fazer mingau de aveia, pode colocar entre 120 e 200 ml de leite. | If you want oatmeal, you can add 120 to 200 ml of milk. | Si quieres hacer avena cocida, puedes poner entre 120 y 200 ml de leche.
Banana - 1 unidade | Banana - 1 unit | Plátano - 1 unidad
Paçoquita - 1 unidade | Paçoquita (peanut candy) - 1 unit | Paçoquita (dulce de cacahuete) - 1 unidad
Pão de forma - 6 fatias | Sliced bread - 6 slices | Pan de molde - 6 rebanadas
Ovos inteiros - 2 unidades | Whole eggs - 2 units | Huevos enteros - 2 unidades
R2 - Almoço 250 g arroz | M2 - Lunch 250 g rice | C2 - Almuerzo 250 g arroz
Segunda, quarta, quinta e domingo. Feijão opcional, mas importante. | Monday, Wednesday, Thursday and Sunday. Beans optional, but important. | Lunes, miércoles, jueves y domingo. Frijoles opcionales, pero importantes.
Arroz | Rice | Arroz
Feijão | Beans | Frijoles
Frango | Chicken | Pollo
Legumes | Vegetables | Verduras
R2 - Almoço 300 g arroz | M2 - Lunch 300 g rice | C2 - Almuerzo 300 g arroz
Terça, sexta e sábado. Feijão opcional, mas importante. | Tuesday, Friday and Saturday. Beans optional, but important. | Martes, viernes y sábado. Frijoles opcionales, pero importantes.
R3 - Lanche | M3 - Snack | C3 - Merienda
Escolha a opção salgada ou a opção doce. | Choose the savory or the sweet option. | Elige la opción salada o la opción dulce.
Opções da R3 | M3 options | Opciones de la C3
Opção salgada | Savory option | Opción salada
Pão de forma - 3 fatias | Sliced bread - 3 slices | Pan de molde - 3 rebanadas
Geleia | Jam | Mermelada
Opção doce | Sweet option | Opción dulce
Aveia | Oats | Avena
Leite | Milk | Leche
Whey | Whey | Whey
R4 - Jantar 200 g arroz | M4 - Dinner 200 g rice | C4 - Cena 200 g arroz
Terça, quarta, quinta e domingo. Feijão opcional. | Tuesday, Wednesday, Thursday and Sunday. Beans optional. | Martes, miércoles, jueves y domingo. Frijoles opcionales.
Abacaxi | Pineapple | Piña
R4 - Jantar 250 g arroz | M4 - Dinner 250 g rice | C4 - Cena 250 g arroz
Segunda e sexta. Sábado não tem R4 no plano. | Monday and Friday. No M4 on Saturday in this plan. | Lunes y viernes. El sábado no hay C4 en el plan.
Plano alimentar sem iogurte | Meal plan without yogurt | Plan alimentario sin yogur
Organização semanal com R2 e R4 por dia e R3 com opção salgada ou doce. | Weekly plan with M2 and M4 by day and M3 with a savory or sweet option. | Organización semanal con C2 y C4 por día y C3 con opción salada o dulce.
Dupla progressão: ao bater o topo da faixa de reps em todas as séries com RIR 2 ou mais, suba a carga 2–5%. | Double progression: when you hit the top of the rep range on every set with RIR 2 or more, add 2–5% load. | Doble progresión: al llegar al tope del rango de reps en todas las series con RIR 2 o más, sube la carga un 2–5%.
{} Nas 2 primeiras semanas pare com 3–4 reps de folga para aprender o movimento. | {} In the first 2 weeks stop with 3–4 reps left to learn the movement. | {} En las 2 primeras semanas para con 3–4 reps de margen para aprender el movimiento.
{} Se o desempenho cair por 2 semanas seguidas, faça uma semana com metade das séries. | {} If performance drops 2 weeks in a row, do a week with half the sets. | {} Si el rendimiento baja 2 semanas seguidas, haz una semana con la mitad de las series.
Iniciante Full Body 3x | Beginner Full Body 3x | Principiante Full Body 3x
3 dias · iniciante · corpo todo, máquinas e halteres, séries fáceis de aprender | 3 days · beginner · full body, machines and dumbbells, easy-to-learn sets | 3 días · principiante · cuerpo completo, máquinas y mancuernas, series fáciles de aprender
Corpo todo A | Full body A | Cuerpo completo A
Corpo todo B | Full body B | Cuerpo completo B
Sem leg press: {}. | No leg press: {}. | Sin prensa: {}.
Sem máquina: {}. | No machine: {}. | Sin máquina: {}.
Sem barra: {}. | No barbell: {}. | Sin barra: {}.
Sem rack: {}. | No rack: {}. | Sin rack: {}.
Sem polia: {}. | No cable: {}. | Sin polea: {}.
Valores em segundos. | Values in seconds. | Valores en segundos.
Valores em segundos, cada lado. | Values in seconds, each side. | Valores en segundos, cada lado.
Upper / Lower | Upper / Lower | Upper / Lower
4 dias · intermediário · cada músculo 2x por semana, 10+ séries semanais | 4 days · intermediate · each muscle 2x a week, 10+ weekly sets | 4 días · intermedio · cada músculo 2x por semana, 10+ series semanales
Superior A | Upper A | Superior A
Superior B | Upper B | Superior B
Inferior A | Lower A | Inferior A
Inferior B | Lower B | Inferior B
Panturrilhas | Calves | Gemelos
Push Pull Legs | Push Pull Legs | Push Pull Legs
6 dias · avançado · cada músculo 2x por semana, volume alto | 6 days · advanced · each muscle 2x a week, high volume | 6 días · avanzado · cada músculo 2x por semana, volumen alto
Push (empurrar) | Push | Push (empujar)
Pull (puxar) | Pull | Pull (tirar)
Legs (pernas) | Legs | Legs (piernas)
Força A/B 5x5 | Strength A/B 5x5 | Fuerza A/B 5x5
3 dias · intermediário · agachamento, supino e terra com poucas variações | 3 days · intermediate · squat, bench and deadlift with few variations | 3 días · intermedio · sentadilla, press y peso muerto con pocas variaciones
Se completar todas as séries com a técnica boa, suba 2,5 kg (parte superior) ou 5 kg (parte inferior) na próxima sessão. Falhou 2 vezes seguidas: reduza 10%. | If you complete every set with good form, add 2.5 kg (upper body) or 5 kg (lower body) next session. Failed twice in a row: drop 10%. | Si completas todas las series con buena técnica, sube 2,5 kg (tren superior) o 5 kg (tren inferior) en la próxima sesión. Si fallas 2 veces seguidas: reduce un 10%.
Força A | Strength A | Fuerza A
Força B | Strength B | Fuerza B
Casa / Sem academia | Home / No gym | Casa / Sin gimnasio
3 dias · iniciante · peso corporal, halteres e elástico, ideal para viagem | 3 days · beginner · bodyweight, dumbbells and band, great for travel | 3 días · principiante · peso corporal, mancuernas y banda elástica, ideal para viajes
Sem carga para subir: aumente reps até o topo da faixa, depois use a variação mais difícil (ex.: flexão inclinada → flexão no solo → pés elevados) ou desacelere a descida (3 s). | No heavier load: add reps to the top of the range, then use the harder variation (e.g. incline push-up → floor push-up → feet elevated) or slow the lowering (3 s). | Sin más carga: aumenta reps hasta el tope del rango, luego usa la variación más difícil (ej.: flexión inclinada → flexión en el suelo → pies elevados) o baja más lento (3 s).
Casa A | Home A | Casa A
Casa B | Home B | Casa B
Muito difícil: Flexão Inclinada (mãos no sofá ou na mesa). | Too hard: Incline Push-up (hands on the sofa or table). | Muy difícil: Flexión Inclinada (manos en el sofá o la mesa).
Sem halter: use mochila com livros. | No dumbbell: use a backpack with books. | Sin mancuerna: usa una mochila con libros.
Apoie o pé de trás no sofá. | Rest your back foot on the sofa. | Apoya el pie de atrás en el sofá.
Só consigo ajudar com treino, exercícios, dieta, refeições, peso e o uso do Mol. | I can only help with training, exercises, diet, meals, weight and using Mol. | Solo puedo ayudar con entrenamiento, ejercicios, dieta, comidas, peso y el uso de Mol.
Refeição {} | Meal {} | Comida {}
Registrar {} kg | Log {} kg | Registrar {} kg
{} kg hoje | {} kg today | {} kg hoy
Mensagem longa demais. Resuma em até {} caracteres. | Message too long. Keep it under {} characters. | Mensaje demasiado largo. Resúmelo en hasta {} caracteres.
sem alimentos | no foods | sin alimentos
{} kcal · P {} g · C {} g · G {} g | {} kcal · P {} g · C {} g · F {} g | {} kcal · P {} g · C {} g · G {} g
Alterar rotina: {} | Change routine: {} | Cambiar rutina: {}
Nova rotina: {} | New routine: {} | Nueva rutina: {}
Atualizado em 23 de outubro de 2026 | Updated October 23, 2026. This translation is for reference; the Portuguese version prevails. | Actualizado el 23 de octubre de 2026. Esta traducción es de referencia; prevalece la versión en portugués.
Atualizada em 23 de outubro de 2026 | Updated October 23, 2026. This translation is for reference; the Portuguese version prevails. | Actualizada el 23 de octubre de 2026. Esta traducción es de referencia; prevalece la versión en portugués.
Pese uma vez ou veja na embalagem; o Mol lembra para a próxima. | Weigh it once or check the package; Mol remembers for next time. | Pésalo una vez o míralo en el envase; Mol lo recuerda para la próxima.
Só um grupo aparece neste período. Isso pode ser esperado pelo seu programa; confira os outros dias da semana. | Only one group shows up in this period. That may be expected in your program; check the other days of the week. | Solo aparece un grupo en este período. Puede ser lo esperado en tu programa; revisa los otros días de la semana.
Estabilize ombros e cotovelos; mova somente o antebraço. Estenda até contrair o tríceps sem perder o controle. | Keep shoulders and elbows steady; move only the forearm. Extend until the triceps contract without losing control. | Estabiliza hombros y codos; mueve solo el antebrazo. Extiende hasta contraer el tríceps sin perder el control.
Posicione o banco para a barra descer no meio do peito; a trajetória é fixa, então ajuste antes de começar e use as travas. | Set the bench so the bar comes down to mid-chest; the path is fixed, so adjust before you start and use the safety stops. | Coloca el banco para que la barra baje a la mitad del pecho; la trayectoria es fija, así que ajusta antes de empezar y usa los seguros.
Pegada na largura de sempre; tenha ajuda ou travas para cargas altas. | Your usual grip width; have a spotter or safeties for heavy loads. | Agarre del ancho de siempre; ten ayuda o seguros para cargas altas.
Comece com poucas repetições bem feitas; se ainda não consegue, use a máquina assistida. | Start with a few well-done reps; if you can't yet, use the assisted machine. | Empieza con pocas repeticiones bien hechas; si aún no puedes, usa la máquina asistida.
A barra guiada deixa focar no puxar; ajuste a altura das travas. | The guided bar lets you focus on the pull; adjust the height of the stops. | La barra guiada permite centrarse en tirar; ajusta la altura de los seguros.
Peito no apoio; um braço por vez. | Chest on the pad; one arm at a time. | Pecho en el apoyo; un brazo a la vez.
Uma ponta da barra presa; puxe a outra ponta até o quadril com o tronco inclinado. | One end of the bar anchored; pull the other end to your hip with the torso leaning forward. | Un extremo de la barra fijo; lleva el otro extremo hasta la cadera con el tronco inclinado.
A barra fica presa numa ponta; mantenha a lombar firme o tempo todo. | The bar is anchored at one end; keep your lower back firm the whole time. | La barra queda fija por un extremo; mantén la zona lumbar firme todo el tiempo.
Halteres ao lado das pernas; ótimo para aprender o movimento. | Dumbbells beside your legs; great for learning the movement. | Mancuernas al lado de las piernas; ideal para aprender el movimiento.
Contraia glúteos e abdômen; tire a cabeça do caminho e passe-a por baixo da barra no topo. | Squeeze glutes and abs; move your head out of the way and bring it under the bar at the top. | Contrae glúteos y abdomen; aparta la cabeza del camino y pásala por debajo de la barra arriba.
Banco com encosto quase reto; barra desce à frente do rosto. | Bench with an almost upright backrest; the bar comes down in front of your face. | Banco con respaldo casi recto; la barra baja por delante de la cara.
Polia baixa do lado oposto ao braço; tensão constante. | Low cable on the side opposite the arm; constant tension. | Polea baja del lado opuesto al brazo; tensión constante.
Cabos cruzados na altura dos ombros; abra para os lados. | Cables crossed at shoulder height; open out to the sides. | Cables cruzados a la altura de los hombros; abre hacia los lados.
Pegada na largura dos ombros; se o punho reclamar, use a barra W. | Shoulder-width grip; if your wrists complain, use the EZ bar. | Agarre al ancho de los hombros; si la muñeca se queja, usa la barra Z.
Palmas viradas uma para a outra o movimento todo. Cotovelos colados ao corpo; suba dobrando o cotovelo e desça devagar. | Palms facing each other throughout. Elbows close to your body; lift by bending the elbow and lower slowly. | Palmas enfrentadas durante todo el movimiento. Codos pegados al cuerpo; sube doblando el codo y baja despacio.
Mãos num banco atrás do corpo, pernas à frente; quadril perto do banco. | Hands on a bench behind you, legs forward; hips close to the bench. | Manos en un banco detrás del cuerpo, piernas adelante; cadera cerca del banco.
Uma perna por vez, pé no meio da plataforma; a outra fica apoiada fora dela. | One leg at a time, foot in the middle of the platform; the other rests off it. | Una pierna a la vez, pie en el centro de la plataforma; la otra queda apoyada fuera.
Pendurado na barra; joelhos dobrados se ainda for difícil. | Hanging from the bar; knees bent if it's still hard. | Colgado de la barra; rodillas dobladas si aún es difícil.
Deite com olhos abaixo da barra, pés firmes no chão e escápulas juntas e para baixo. Desça controlando até tocar o meio do peito e empurre de volta, mantendo a mesma trajetória. | Lie with your eyes under the bar, feet flat and shoulder blades together and down. Lower under control to mid-chest and press back along the same path. | Acuéstate con los ojos bajo la barra, pies firmes y escápulas juntas y hacia abajo. Baja con control hasta la mitad del pecho y empuja de vuelta por la misma trayectoria.
Quicar a carga no peito, tirar o quadril do banco, abrir demais os cotovelos (mais de 75° do tronco) e soltar as escápulas no topo. | Bouncing the load off the chest, lifting the hips, flaring the elbows too much (over 75° from the torso) and letting the shoulder blades go at the top. | Rebotar la carga en el pecho, levantar la cadera, abrir demasiado los codos (más de 75° del tronco) y soltar las escápulas arriba.
Pegada um pouco mais aberta que os ombros e punho reto sobre o cotovelo. Treine pesado só com alguém para ajudar ou com as travas no rack. | Grip a little wider than your shoulders, wrists straight over the elbows. Go heavy only with a spotter or the rack safeties on. | Agarre un poco más ancho que los hombros y muñeca recta sobre el codo. Entrena pesado solo con ayuda o con los seguros del rack.
Os halteres podem descer um pouco além do peito e se aproximar no topo, sem bater um no outro. Para subir e descer do banco, apoie os halteres nas coxas. | The dumbbells can go slightly below the chest and come close at the top without touching. To get on and off the bench, rest them on your thighs. | Las mancuernas pueden bajar un poco más allá del pecho y acercarse arriba sin chocar. Para subir y bajar del banco, apóyalas en los muslos.
Ajuste o banco para que as pegadas fiquem na linha do meio do peito. | Set the bench so the handles line up with mid-chest. | Ajusta el banco para que los agarres queden a la altura de la mitad del pecho.
Banco entre 30° e 45°. Escápulas juntas, pés firmes. Desça até a parte de cima do peito, logo abaixo da clavícula, e empurre para cima e um pouco para trás. | Bench between 30° and 45°. Shoulder blades together, feet flat. Lower to the upper chest, just below the collarbone, and press up and slightly back. | Banco entre 30° y 45°. Escápulas juntas, pies firmes. Baja hasta la parte alta del pecho, justo bajo la clavícula, y empuja hacia arriba y un poco atrás.
Inclinar demais o banco (vira exercício de ombro), arquear muito a lombar para tirar o peito do apoio e descer a carga no pescoço. | Setting the bench too steep (it becomes a shoulder exercise), over-arching the lower back and lowering the load to the neck. | Inclinar demasiado el banco (se vuelve ejercicio de hombro), arquear mucho la zona lumbar y bajar la carga al cuello.
Comece com os halteres na altura do peito e una-os no topo sem travar os cotovelos. | Start with the dumbbells at chest height and bring them together at the top without locking the elbows. | Empieza con las mancuernas a la altura del pecho y júntalas arriba sin bloquear los codos.
Regule o assento para a pegada ficar na altura da parte de cima do peito. | Adjust the seat so the handles are level with your upper chest. | Regula el asiento para que el agarre quede a la altura de la parte alta del pecho.
Ajuste o banco para a barra descer logo abaixo da clavícula. | Set the bench so the bar comes down just below the collarbone. | Ajusta el banco para que la barra baje justo bajo la clavícula.
Prenda bem as pernas no apoio, junte as escápulas e desça até a parte de baixo do peito. Empurre na vertical. | Lock your legs in, squeeze the shoulder blades and lower to the lower chest. Press straight up. | Sujeta bien las piernas en el apoyo, junta las escápulas y baja hasta la parte baja del pecho. Empuja en vertical.
Descer a carga no pescoço, não travar as pernas e ficar de cabeça para baixo por muito tempo entre as séries. | Lowering the load to the neck, not securing the legs and staying head-down too long between sets. | Bajar la carga al cuello, no asegurar las piernas y quedarte cabeza abajo mucho tiempo entre series.
Peça ajuda para tirar e devolver a barra: na posição declinada é difícil sozinho. | Ask for help unracking and reracking the bar: it's hard to do alone on a decline. | Pide ayuda para sacar y devolver la barra: en declinado es difícil hacerlo solo.
Entregue os halteres a alguém ou desça-os com cuidado ao terminar, sem soltar de lado. | Hand the dumbbells to someone or lower them carefully when done, without dropping them sideways. | Entrega las mancuernas a alguien o bájalas con cuidado al terminar, sin soltarlas de lado.
Ajuste o assento para a pegada ficar na linha da parte de baixo do peito. | Adjust the seat so the handles line up with your lower chest. | Ajusta el asiento para que el agarre quede en la línea de la parte baja del pecho.
Ajuste o assento para as pegadas ficarem na linha do meio do peito. Costas e cabeça no encosto, escápulas juntas. Empurre até quase esticar e volte devagar até sentir o peito alongar. | Adjust the seat so the handles line up with mid-chest. Back and head on the pad, shoulder blades together. Press until almost straight and return slowly until you feel the chest stretch. | Ajusta el asiento para que los agarres queden en la mitad del pecho. Espalda y cabeza en el respaldo, escápulas juntas. Empuja hasta casi estirar y vuelve lento hasta sentir el estiramiento del pecho.
Tirar as costas do encosto, deixar os ombros subirem para a orelha e voltar a carga batendo na pilha de pesos. | Taking your back off the pad, shrugging the shoulders and letting the weight stack slam. | Despegar la espalda del respaldo, subir los hombros hacia las orejas y dejar que la carga golpee la pila.
Pegada horizontal ou neutra, a que for mais confortável para o ombro. | Horizontal or neutral grip, whichever feels better on your shoulders. | Agarre horizontal o neutro, el que sea más cómodo para el hombro.
Os braços se aproximam no final: feche bem o movimento e segure um instante. | Your arms come together at the end: finish the movement and hold for a moment. | Los brazos se acercan al final: cierra bien el movimiento y sostén un instante.
Um braço por vez. Segure o tronco firme sem girar para o lado que empurra. | One arm at a time. Keep the torso firm without turning toward the pressing side. | Un brazo a la vez. Mantén el tronco firme sin girar hacia el lado que empuja.
Braços levemente dobrados e travados nesse ângulo. Abra até sentir o peito alongar, na altura do ombro, e feche como se abraçasse uma árvore. | Arms slightly bent and fixed at that angle. Open until you feel the chest stretch, at shoulder height, and close as if hugging a tree. | Brazos ligeramente doblados y fijos en ese ángulo. Abre hasta sentir el estiramiento del pecho, a la altura del hombro, y cierra como si abrazaras un árbol.
Dobrar e esticar o cotovelo durante o movimento (vira supino), descer além do ombro e usar carga que não deixa controlar a descida. | Bending and straightening the elbows during the movement (it becomes a press), going below the shoulders and using a load you can't lower under control. | Doblar y estirar el codo durante el movimiento (se vuelve press), bajar más allá del hombro y usar una carga que no puedes controlar.
Desça até os cotovelos ficarem na altura do banco, não abaixo. | Lower until the elbows are level with the bench, not below. | Baja hasta que los codos queden a la altura del banco, no más abajo.
Banco a 30°: foca a parte de cima do peito. | Bench at 30°: targets the upper chest. | Banco a 30°: enfoca la parte alta del pecho.
Ajuste o banco para as pegadas ficarem na altura do peito e os ombros não irem para a frente. | Set the seat so the handles are at chest height and the shoulders don't roll forward. | Ajusta el banco para que los agarres queden a la altura del pecho y los hombros no se vayan hacia delante.
Dê um passo à frente das polias, tronco um pouco inclinado, e feche as mãos à frente do peito. | Step in front of the pulleys, lean forward slightly and bring your hands together in front of your chest. | Da un paso delante de las poleas, tronco un poco inclinado, y junta las manos delante del pecho.
Fique no meio das polias com um pé à frente. Cotovelos levemente dobrados e fixos. Traga as mãos para a frente do corpo apertando o peito e volte devagar até sentir alongar. | Stand between the pulleys with one foot forward. Elbows slightly bent and fixed. Bring your hands in front of you squeezing the chest and return slowly until you feel a stretch. | Colócate entre las poleas con un pie delante. Codos ligeramente doblados y fijos. Lleva las manos al frente apretando el pecho y vuelve lento hasta sentir el estiramiento.
Dobrar os cotovelos para puxar com os braços, girar o tronco e deixar os ombros caírem para a frente no fim. | Bending the elbows to pull with the arms, twisting the torso and letting the shoulders roll forward at the end. | Doblar los codos para tirar con los brazos, girar el tronco y dejar caer los hombros hacia delante al final.
Puxe de cima para baixo, mãos se encontrando na altura do umbigo: foca a parte de baixo do peito. | Pull from high to low, hands meeting at navel height: targets the lower chest. | Tira de arriba abajo, con las manos encontrándose a la altura del ombligo: enfoca la parte baja del pecho.
Puxe na altura do peito, mãos se encontrando à frente do esterno. | Pull at chest height, hands meeting in front of the breastbone. | Tira a la altura del pecho, con las manos encontrándose delante del esternón.
Puxe de baixo para cima, mãos terminando na altura do queixo: foca a parte de cima do peito. | Pull from low to high, hands finishing at chin height: targets the upper chest. | Tira de abajo arriba, con las manos terminando a la altura del mentón: enfoca la parte alta del pecho.
Um braço por vez, cruzando um pouco à frente do corpo. Segure-se na máquina com a outra mão. | One arm at a time, crossing slightly in front of the body. Hold the machine with the other hand. | Un brazo a la vez, cruzando un poco delante del cuerpo. Sujétate a la máquina con la otra mano.
Banco inclinado entre as polias baixas, como um crucifixo inclinado com tensão constante. | Incline bench between low pulleys, like an incline fly with constant tension. | Banco inclinado entre las poleas bajas, como una apertura inclinada con tensión constante.
Braços quase esticados acima do peito. Leve a carga para trás da cabeça num arco, até sentir alongar o peito e as costas, e volte até a linha dos ombros. | Arms almost straight above the chest. Take the load behind your head in an arc until you feel the chest and back stretch, then return to shoulder line. | Brazos casi estirados sobre el pecho. Lleva la carga detrás de la cabeza en arco, hasta sentir el estiramiento del pecho y la espalda, y vuelve a la línea de los hombros.
Dobrar e esticar muito os cotovelos, arquear a lombar para descer mais e ir além do que o ombro aguenta sem dor. | Bending and straightening the elbows a lot, arching the lower back to go deeper and going past what the shoulder tolerates without pain. | Doblar y estirar mucho los codos, arquear la zona lumbar para bajar más y pasar de lo que el hombro aguanta sin dolor.
Segure um halter com as duas mãos, deitado no banco, quadril estável. | Hold one dumbbell with both hands, lying on the bench, hips stable. | Sujeta una mancuerna con las dos manos, tumbado en el banco, cadera estable.
Em pé, de frente para a polia alta, quadril para trás e braços quase retos: puxe a barra até as coxas. | Standing, facing the high pulley, hips back and arms almost straight: pull the bar to your thighs. | De pie, frente a la polea alta, cadera atrás y brazos casi rectos: lleva la barra hasta los muslos.
Ajuste o assento para o ombro ficar alinhado ao eixo da máquina. | Adjust the seat so your shoulder lines up with the machine's pivot. | Ajusta el asiento para que el hombro quede alineado con el eje de la máquina.
Segure as barras com os braços esticados, tronco um pouco inclinado à frente. Desça até o ombro ficar na altura do cotovelo e empurre de volta. | Hold the bars with straight arms, torso leaning slightly forward. Lower until the shoulder is level with the elbow and push back up. | Sujeta las barras con los brazos estirados, tronco un poco inclinado hacia delante. Baja hasta que el hombro quede a la altura del codo y empuja de vuelta.
Descer muito fundo com dor no ombro, deixar os ombros subirem para a orelha e balançar as pernas. | Going too deep with shoulder pain, shrugging the shoulders and swinging the legs. | Bajar demasiado con dolor de hombro, subir los hombros hacia las orejas y balancear las piernas.
Prenda a anilha ou o halter num cinto. Aumente a carga só quando fizer 10 repetições sem perder a técnica. | Hang the plate or dumbbell from a belt. Add load only once you can do 10 clean reps. | Cuelga el disco o la mancuerna de un cinturón. Sube la carga solo cuando hagas 10 repeticiones con buena técnica.
Quanto mais peso na máquina, mais fácil. Vá tirando peso ao longo das semanas. | The more weight on the machine, the easier it gets. Take weight off over the weeks. | Cuanto más peso en la máquina, más fácil. Ve quitando peso con las semanas.
Mãos um pouco mais abertas que os ombros, corpo reto da cabeça ao pé e abdômen firme. Desça até o peito quase encostar e empurre. | Hands slightly wider than your shoulders, body straight from head to heels and abs tight. Lower until the chest almost touches and push. | Manos un poco más abiertas que los hombros, cuerpo recto de la cabeza a los pies y abdomen firme. Baja hasta que el pecho casi toque y empuja.
Deixar o quadril cair ou subir, abrir os cotovelos a 90° do corpo e fazer meia repetição. | Letting the hips sag or rise, flaring the elbows to 90° and doing half reps. | Dejar caer o subir la cadera, abrir los codos a 90° del cuerpo y hacer media repetición.
Se ainda não consegue com o corpo reto, apoie os joelhos. | If you can't do it with a straight body yet, rest on your knees. | Si aún no puedes con el cuerpo recto, apoya las rodillas.
Mãos num banco: mais fácil, bom para começar. | Hands on a bench: easier, good for starting out. | Manos en un banco: más fácil, bueno para empezar.
Pés num banco: mais difícil e foca a parte de cima do peito. | Feet on a bench: harder, and targets the upper chest. | Pies en un banco: más difícil y enfoca la parte alta del pecho.
Deitado, segure os halteres encostados um no outro sobre o peito, palmas viradas uma para a outra. Aperte um contra o outro o tempo todo enquanto sobe e desce. | Lying down, hold the dumbbells pressed together over your chest, palms facing each other. Squeeze them together the whole time as you go up and down. | Tumbado, sujeta las mancuernas juntas sobre el pecho, palmas enfrentadas. Aprieta una contra otra todo el tiempo mientras subes y bajas.
Deixar os halteres se separarem, descer rápido e usar carga alta demais: aqui vale a contração, não o peso. | Letting the dumbbells come apart, lowering fast and going too heavy: here the squeeze matters, not the weight. | Dejar que las mancuernas se separen, bajar rápido y usar demasiada carga: aquí vale la contracción, no el peso.
Sente com as coxas presas no apoio e o tronco levemente inclinado para trás. Puxe a barra até a parte de cima do peito levando os cotovelos para baixo e volte até esticar os braços. | Sit with your thighs under the pad, leaning back slightly. Pull the bar to the upper chest driving the elbows down and return until the arms are straight. | Siéntate con los muslos bajo el apoyo y el tronco ligeramente hacia atrás. Lleva la barra a la parte alta del pecho bajando los codos y vuelve hasta estirar los brazos.
Balançar o tronco para trás para ajudar, puxar a barra atrás da nuca e encolher os ombros no fim. | Swinging the torso back for help, pulling the bar behind the neck and shrugging at the end. | Balancear el tronco hacia atrás para ayudarte, llevar la barra tras la nuca y encoger los hombros al final.
Pegada pronada, um palmo mais aberta que os ombros: foca a largura das costas. | Overhand grip, a hand wider than your shoulders: targets back width. | Agarre prono, un palmo más ancho que los hombros: enfoca la anchura de la espalda.
Pegada neutra fechada: deixa puxar mais carga e alcança mais amplitude. | Close neutral grip: lets you pull more load through a longer range. | Agarre neutro cerrado: permite tirar más carga y con más recorrido.
Palmas para você, na largura dos ombros: trabalha mais o bíceps junto. | Palms facing you, shoulder width: works the biceps more. | Palmas hacia ti, al ancho de los hombros: trabaja más el bíceps.
Pegador de palmas frente a frente, mãos próximas. | Handle with palms facing each other, hands close together. | Agarre con palmas enfrentadas, manos próximas.
Um braço por vez, girando levemente o tronco para alongar no alto. | One arm at a time, turning the torso slightly to stretch at the top. | Un brazo a la vez, girando un poco el tronco para estirar arriba.
Abra a corda no fim, levando as mãos para os lados do peito. | Spread the rope at the end, bringing your hands to the sides of the chest. | Abre la cuerda al final, llevando las manos a los lados del pecho.
Ajuste o assento para as alças ficarem ao alcance com os braços esticados. | Adjust the seat so you can reach the handles with straight arms. | Ajusta el asiento para alcanzar las asas con los brazos estirados.
Pendure com os braços esticados, abdômen firme. Puxe até o queixo passar da barra levando o peito em direção a ela e desça devagar até esticar. | Hang with straight arms, abs tight. Pull until your chin clears the bar, bringing the chest toward it, and lower slowly until straight. | Cuélgate con los brazos estirados, abdomen firme. Sube hasta que el mentón pase la barra llevando el pecho hacia ella y baja lento hasta estirar.
Balançar as pernas para dar impulso, fazer meia repetição e soltar o corpo na descida. | Swinging the legs for momentum, doing half reps and dropping on the way down. | Balancear las piernas para impulsarte, hacer media repetición y dejarte caer al bajar.
Palmas para a frente, um pouco mais abertas que os ombros. | Palms facing away, slightly wider than your shoulders. | Palmas al frente, un poco más abiertas que los hombros.
Palmas para você, na largura dos ombros: mais fácil, usa mais bíceps. | Palms facing you, shoulder width: easier, uses more biceps. | Palmas hacia ti, al ancho de los hombros: más fácil, usa más bíceps.
Palmas frente a frente: costuma ser a mais confortável para o ombro. | Palms facing each other: usually the most comfortable for the shoulders. | Palmas enfrentadas: suele ser lo más cómodo para el hombro.
Prenda a carga num cinto só quando fizer 8 repetições limpas sem ela. | Hang the load from a belt only once you can do 8 clean reps without it. | Cuelga la carga de un cinturón solo cuando hagas 8 repeticiones limpias sin ella.
Quanto mais peso na máquina, mais fácil. Tire peso aos poucos. | The more weight on the machine, the easier it gets. Take weight off little by little. | Cuanto más peso en la máquina, más fácil. Quita peso poco a poco.
Sente com os joelhos levemente dobrados e coluna reta. Puxe a pegada até a barriga levando os cotovelos para trás e juntando as escápulas. Volte até esticar os braços sem curvar as costas. | Sit with knees slightly bent and back straight. Pull the handle to your belly driving the elbows back and squeezing the shoulder blades. Return until the arms are straight without rounding your back. | Siéntate con las rodillas ligeramente dobladas y la espalda recta. Lleva el agarre al abdomen con los codos hacia atrás y juntando las escápulas. Vuelve hasta estirar los brazos sin curvar la espalda.
Balançar o tronco para frente e para trás, curvar a lombar ao voltar e encolher os ombros. | Rocking the torso back and forth, rounding the lower back on the return and shrugging. | Balancear el tronco adelante y atrás, curvar la zona lumbar al volver y encoger los hombros.
Pegada neutra fechada, puxando até o umbigo. | Close neutral grip, pulling to the navel. | Agarre neutro cerrado, tirando hasta el ombligo.
Barra larga e pronada, puxando na altura do peito: foca a parte de cima das costas. | Wide overhand bar, pulling to chest height: targets the upper back. | Barra ancha con agarre prono, tirando a la altura del pecho: enfoca la parte alta de la espalda.
Pegada na largura dos ombros, puxando até a parte de baixo do peito. | Shoulder-width grip, pulling to the lower chest. | Agarre al ancho de los hombros, tirando hasta la parte baja del pecho.
Abra a corda no fim, cotovelos para os lados. | Spread the rope at the end, elbows to the sides. | Abre la cuerda al final, codos hacia los lados.
Um braço por vez, sem girar o tronco para alcançar mais. | One arm at a time, without turning the torso to reach further. | Un brazo a la vez, sin girar el tronco para alcanzar más.
Joelhos levemente dobrados, quadril para trás e tronco inclinado com coluna reta. Puxe a carga até a barriga levando os cotovelos para trás e desça controlando. | Knees slightly bent, hips back and torso leaning with a straight back. Pull the load to your belly driving the elbows back and lower under control. | Rodillas ligeramente dobladas, cadera atrás y tronco inclinado con la espalda recta. Lleva la carga al abdomen con los codos hacia atrás y baja con control.
Arredondar a lombar, levantar o tronco a cada repetição para ajudar e puxar só com os braços. | Rounding the lower back, raising the torso on each rep to help and pulling only with the arms. | Redondear la zona lumbar, levantar el tronco en cada repetición para ayudarte y tirar solo con los brazos.
Palmas para baixo, na largura dos ombros, puxando até a parte de baixo do peito. | Palms down, shoulder width, pulling to the lower chest. | Palmas hacia abajo, al ancho de los hombros, tirando hasta la parte baja del pecho.
Palmas para cima, puxando até o umbigo, cotovelos perto do corpo. | Palms up, pulling to the navel, elbows close to the body. | Palmas hacia arriba, tirando hasta el ombligo, codos cerca del cuerpo.
Palmas viradas uma para a outra, cotovelos rentes ao corpo. | Palms facing each other, elbows close to the body. | Palmas enfrentadas, codos pegados al cuerpo.
A barra volta ao chão em toda repetição, tronco quase paralelo ao chão, puxada explosiva. | The bar returns to the floor on every rep, torso almost parallel to the floor, explosive pull. | La barra vuelve al suelo en cada repetición, tronco casi paralelo al suelo, tirón explosivo.
Peito apoiado no banco inclinado: tira a carga da lombar. | Chest on the incline bench: takes the load off the lower back. | Pecho apoyado en el banco inclinado: quita carga a la zona lumbar.
Apoie a mão e o joelho do mesmo lado no banco, coluna reta. Puxe a carga até o quadril com o cotovelo rente ao corpo e desça até alongar. | Rest the hand and knee of the same side on the bench, back straight. Pull the load to your hip with the elbow close to the body and lower until you feel a stretch. | Apoya la mano y la rodilla del mismo lado en el banco, espalda recta. Lleva la carga a la cadera con el codo pegado al cuerpo y baja hasta estirar.
Girar o tronco para levantar mais peso, puxar só com o braço e curvar as costas. | Twisting the torso to lift more, pulling only with the arm and rounding the back. | Girar el tronco para levantar más peso, tirar solo con el brazo y curvar la espalda.
Leve o halter em direção ao quadril, não ao ombro. | Bring the dumbbell toward your hip, not your shoulder. | Lleva la mancuerna hacia la cadera, no hacia el hombro.
Em pé ou sentado, puxe a alça da polia média até a cintura. | Standing or seated, pull the mid-pulley handle to your waist. | De pie o sentado, lleva el asa de la polea media hasta la cintura.
Pés firmes, joelhos dobrados e tronco inclinado com coluna reta. Puxe a pegada até o peito juntando as escápulas e desça controlando. | Feet flat, knees bent and torso leaning with a straight back. Pull the handle to your chest squeezing the shoulder blades and lower under control. | Pies firmes, rodillas dobladas y tronco inclinado con la espalda recta. Lleva el agarre al pecho juntando las escápulas y baja con control.
Arredondar a lombar, levantar o tronco para ajudar e usar o quadril para dar impulso. | Rounding the lower back, raising the torso to help and using the hips for momentum. | Redondear la zona lumbar, levantar el tronco para ayudarte e impulsarte con la cadera.
Peito no apoio: protege a lombar e isola as costas. | Chest on the pad: protects the lower back and isolates the back muscles. | Pecho en el apoyo: protege la zona lumbar y aísla la espalda.
Ajuste o assento para as pegadas ficarem na altura do peito, com o peito no apoio. Puxe levando os cotovelos para trás, junte as escápulas e volte até alongar. | Adjust the seat so the handles are at chest height, chest on the pad. Pull driving the elbows back, squeeze the shoulder blades and return until you feel a stretch. | Ajusta el asiento para que los agarres queden a la altura del pecho, con el pecho en el apoyo. Tira llevando los codos hacia atrás, junta las escápulas y vuelve hasta estirar.
Tirar o peito do apoio, encolher os ombros e voltar a carga de uma vez. | Taking your chest off the pad, shrugging and letting the load return all at once. | Despegar el pecho del apoyo, encoger los hombros y soltar la carga de golpe.
Palmas para baixo e cotovelos abertos: foca a parte de cima das costas. | Palms down and elbows out: targets the upper back. | Palmas hacia abajo y codos abiertos: enfoca la parte alta de la espalda.
Palmas frente a frente e cotovelos perto do corpo: foca o meio das costas. | Palms facing each other and elbows close: targets the mid-back. | Palmas enfrentadas y codos cerca del cuerpo: enfoca la parte media de la espalda.
Cada lado se move sozinho: o lado mais fraco não se esconde. | Each side moves on its own: the weaker side can't hide. | Cada lado se mueve solo: el lado más débil no se esconde.
Em pé, de frente para a polia alta, quadril um pouco para trás. Com os braços quase retos, leve a pegada até as coxas usando as costas e volte até a altura da cabeça. | Standing, facing the high pulley, hips slightly back. With arms almost straight, bring the handle to your thighs using your back and return to head height. | De pie, frente a la polea alta, cadera un poco atrás. Con los brazos casi rectos, lleva el agarre a los muslos usando la espalda y vuelve a la altura de la cabeza.
Dobrar os cotovelos (vira tríceps), balançar o tronco e subir a pegada além da cabeça. | Bending the elbows (it becomes triceps), swinging the torso and raising the handle above the head. | Doblar los codos (se vuelve tríceps), balancear el tronco y subir el agarre por encima de la cabeza.
Mãos na largura dos ombros. | Hands shoulder-width apart. | Manos al ancho de los hombros.
Abra a corda no fim, levando as mãos para os lados das coxas. | Spread the rope at the end, bringing your hands to the sides of the thighs. | Abre la cuerda al final, llevando las manos a los lados de los muslos.
Pés na largura do quadril, barra sobre o meio do pé. Segure, empurre o chão com as pernas mantendo coluna reta e barra colada ao corpo, e trave em pé com glúteo contraído. Desça pelo mesmo caminho. | Feet hip-width apart, bar over mid-foot. Grip it, push the floor with your legs keeping the back straight and the bar close, and lock out standing with glutes squeezed. Lower along the same path. | Pies al ancho de la cadera, barra sobre la mitad del pie. Agarra, empuja el suelo con las piernas con la espalda recta y la barra pegada al cuerpo, y termina de pie con los glúteos contraídos. Baja por el mismo camino.
Arredondar a lombar, afastar a barra do corpo, puxar com os braços e inclinar para trás no topo. | Rounding the lower back, letting the bar drift away, pulling with the arms and leaning back at the top. | Redondear la zona lumbar, alejar la barra del cuerpo, tirar con los brazos e inclinarte hacia atrás arriba.
Mãos por fora das pernas. | Hands outside your legs. | Manos por fuera de las piernas.
Pés bem abertos e pontas para fora, mãos por dentro das pernas: tronco mais em pé. | Feet wide and toes out, hands inside your legs: torso more upright. | Pies bien abiertos y puntas hacia fuera, manos por dentro de las piernas: tronco más erguido.
Fique no centro da barra hexagonal com pegada neutra: mais fácil de manter a postura. | Stand in the center of the hex bar with a neutral grip: easier to keep good posture. | Colócate en el centro de la barra hexagonal con agarre neutro: más fácil mantener la postura.
Barra apoiada no rack na altura do joelho: começa do meio do movimento e permite mais carga. | Bar on the rack at knee height: starts mid-movement and allows more load. | Barra apoyada en el rack a la altura de la rodilla: empieza a mitad del movimiento y permite más carga.
Apoie o quadril no banco e cruze os braços no peito. Desça o tronco com coluna reta dobrando no quadril e suba até alinhar com as pernas. | Rest your hips on the pad and cross your arms on your chest. Lower the torso with a straight back, bending at the hips, and rise until in line with your legs. | Apoya la cadera en el banco y cruza los brazos en el pecho. Baja el tronco con la espalda recta doblando en la cadera y sube hasta alinearte con las piernas.
Subir além da linha do corpo arqueando a lombar, fazer rápido e arredondar as costas na descida. | Rising past body line by arching the lower back, going fast and rounding the back on the way down. | Subir más allá de la línea del cuerpo arqueando la zona lumbar, hacerlo rápido y redondear la espalda al bajar.
Comece só com o peso do corpo. | Start with bodyweight only. | Empieza solo con el peso del cuerpo.
Abrace uma anilha ou um halter junto ao peito. | Hug a plate or dumbbell to your chest. | Abraza un disco o una mancuerna junto al pecho.
Abdômen firme e costas apoiadas ou retas. Empurre a carga da altura do queixo até em cima, sem travar os cotovelos, e desça controlando. | Abs tight and back supported or straight. Press from chin height to overhead without locking the elbows, and lower under control. | Abdomen firme y espalda apoyada o recta. Empuja la carga desde la altura del mentón hasta arriba, sin bloquear los codos, y baja con control.
Arquear a lombar para empurrar, descer muito abaixo do queixo com dor no ombro e jogar a carga com impulso das pernas. | Arching the lower back to press, lowering far below the chin with shoulder pain and using leg drive. | Arquear la zona lumbar para empujar, bajar muy por debajo del mentón con dolor de hombro e impulsarte con las piernas.
Comece com os halteres na altura das orelhas, palmas para a frente ou levemente viradas. | Start with the dumbbells at ear height, palms forward or slightly turned. | Empieza con las mancuernas a la altura de las orejas, palmas al frente o ligeramente giradas.
Comece com as palmas para você e gire até ficarem para a frente enquanto sobe. | Start with palms facing you and rotate until they face forward as you press. | Empieza con las palmas hacia ti y gira hasta que miren al frente mientras subes.
Ajuste o assento para as pegadas ficarem na altura do ombro. | Adjust the seat so the handles are at shoulder height. | Ajusta el asiento para que los agarres queden a la altura del hombro.
Banco posicionado para a barra descer à frente do rosto. | Bench placed so the bar comes down in front of your face. | Banco colocado para que la barra baje por delante de la cara.
Um braço por vez, de costas para a polia baixa. | One arm at a time, facing away from the low pulley. | Un brazo a la vez, de espaldas a la polea baja.
Empurre a ponta da barra para a frente e para cima, um braço por vez: amigável para o ombro. | Press the end of the bar forward and up, one arm at a time: shoulder-friendly. | Empuja la punta de la barra hacia delante y arriba, un brazo a la vez: amable con el hombro.
Braços ao lado do corpo, cotovelos levemente dobrados. Suba os braços para os lados até a altura do ombro, guiando pelos cotovelos, e desça devagar. | Arms at your sides, elbows slightly bent. Raise your arms to the sides to shoulder height, leading with the elbows, and lower slowly. | Brazos a los lados, codos ligeramente doblados. Sube los brazos a los lados hasta la altura del hombro, guiando con los codos, y baja lento.
Balançar o corpo, subir acima do ombro encolhendo o trapézio e usar carga que não deixa descer controlando. | Swinging the body, going above the shoulders by shrugging and using a load you can't lower under control. | Balancear el cuerpo, subir por encima del hombro encogiendo el trapecio y usar una carga que no puedes bajar con control.
Em pé, tronco levemente à frente. | Standing, torso slightly forward. | De pie, tronco ligeramente adelante.
Sentado, sem ajuda do corpo: mais isolado. | Seated, no help from the body: more isolated. | Sentado, sin ayuda del cuerpo: más aislado.
O cabo passa por trás das pernas: começa com o ombro mais alongado. | The cable runs behind your legs: starts with the shoulder more stretched. | El cable pasa por detrás de las piernas: empieza con el hombro más estirado.
Ajuste o assento para o ombro ficar alinhado ao eixo. | Adjust the seat so your shoulder lines up with the pivot. | Ajusta el asiento para que el hombro quede alineado con el eje.
Deitado de lado no banco inclinado, um braço por vez: mais tensão no começo do movimento. | Lying on your side on an incline bench, one arm at a time: more tension at the start of the movement. | Tumbado de lado en el banco inclinado, un brazo a la vez: más tensión al inicio del movimiento.
Em pé, abdômen firme. Suba a carga à frente do corpo até a altura dos olhos com cotovelos levemente dobrados e desça devagar. | Standing, abs tight. Raise the load in front of you to eye level with elbows slightly bent and lower slowly. | De pie, abdomen firme. Sube la carga al frente hasta la altura de los ojos con los codos ligeramente doblados y baja lento.
Balançar o tronco, subir muito acima da cabeça e usar carga alta: é um exercício leve. | Swinging the torso, going far above the head and going heavy: this is a light exercise. | Balancear el tronco, subir muy por encima de la cabeza y usar mucha carga: es un ejercicio ligero.
Alternado ou os dois juntos. | Alternating or both together. | Alternado o los dos juntos.
Pegada na largura dos ombros. | Shoulder-width grip. | Agarre al ancho de los hombros.
Segure a anilha pelas laterais. | Hold the plate by its sides. | Sujeta el disco por los lados.
De costas para a polia baixa, com a corda entre as pernas. | Facing away from the low pulley, rope between your legs. | De espaldas a la polea baja, con la cuerda entre las piernas.
Tronco inclinado ou peito apoiado, braços levemente dobrados. Abra os braços para os lados até a linha do corpo, apertando a parte de trás do ombro, e volte devagar. | Torso leaning or chest supported, arms slightly bent. Open your arms to body line squeezing the rear shoulders and return slowly. | Tronco inclinado o pecho apoyado, brazos ligeramente doblados. Abre los brazos hasta la línea del cuerpo, apretando la parte posterior del hombro, y vuelve lento.
Juntar as escápulas e puxar com as costas, subir o tronco para ajudar e usar carga pesada. | Squeezing the shoulder blades and pulling with the back, raising the torso to help and going heavy. | Juntar las escápulas y tirar con la espalda, levantar el tronco para ayudarte y usar mucha carga.
Em pé, tronco inclinado à frente com coluna reta. | Standing, torso leaning forward with a straight back. | De pie, tronco inclinado hacia delante con la espalda recta.
Peito no encosto, pegadas na altura dos ombros. | Chest on the pad, handles at shoulder height. | Pecho en el respaldo, agarres a la altura de los hombros.
Peito apoiado no banco inclinado: tira o balanço. | Chest on the incline bench: removes the swing. | Pecho apoyado en el banco inclinado: quita el balanceo.
Corda na polia alta, na altura do rosto. Puxe em direção à testa abrindo a corda e levando as mãos para trás das orelhas, cotovelos altos. Volte devagar. | Rope on the high pulley, at face height. Pull toward your forehead spreading the rope and bringing your hands past your ears, elbows high. Return slowly. | Cuerda en la polea alta, a la altura de la cara. Tira hacia la frente abriendo la cuerda y llevando las manos detrás de las orejas, codos altos. Vuelve lento.
Puxar até o peito com os cotovelos baixos, inclinar o corpo para trás e usar carga pesada. | Pulling to the chest with low elbows, leaning back and going heavy. | Tirar hasta el pecho con los codos bajos, inclinar el cuerpo hacia atrás y usar mucha carga.
Pegada um pouco mais aberta que os ombros. Puxe a carga rente ao corpo até a parte de baixo do peito, cotovelos guiando para os lados, e desça devagar. | Grip slightly wider than your shoulders. Pull the load close to the body up to the lower chest, elbows leading out to the sides, and lower slowly. | Agarre un poco más ancho que los hombros. Sube la carga pegada al cuerpo hasta la parte baja del pecho, con los codos guiando hacia los lados, y baja lento.
Pegada muito fechada, subir acima do peito com dor no ombro e balançar o tronco. | Gripping too narrow, going above the chest with shoulder pain and swinging the torso. | Agarre muy cerrado, subir por encima del pecho con dolor de hombro y balancear el tronco.
Pegada na largura dos ombros ou um pouco mais. | Shoulder-width grip or slightly wider. | Agarre al ancho de los hombros o un poco más.
Cada braço livre: costuma ser mais confortável. | Each arm moves freely: usually more comfortable. | Cada brazo libre: suele ser más cómodo.
Barra na polia baixa: tensão constante. | Bar on the low pulley: constant tension. | Barra en la polea baja: tensión constante.
Em pé, braços esticados segurando a carga. Suba os ombros em direção às orelhas, segure um instante e desça devagar. | Standing, arms straight holding the load. Raise your shoulders toward your ears, hold a moment and lower slowly. | De pie, brazos estirados sujetando la carga. Sube los hombros hacia las orejas, sostén un instante y baja lento.
Girar os ombros, dobrar os cotovelos e mexer a cabeça para ajudar. | Rolling the shoulders, bending the elbows and moving the head to help. | Girar los hombros, doblar los codos y mover la cabeza para ayudarte.
Barra à frente das coxas. | Bar in front of your thighs. | Barra delante de los muslos.
Halteres ao lado do corpo. | Dumbbells at your sides. | Mancuernas a los lados del cuerpo.
Ajuste a altura das alças. | Adjust the handle height. | Ajusta la altura de las asas.
Barra guiada à frente do corpo. | Guided bar in front of the body. | Barra guiada delante del cuerpo.
Em pé, cotovelos colados ao corpo. Suba a carga dobrando só o cotovelo até o bíceps contrair e desça até quase esticar o braço. | Standing, elbows close to your body. Raise the load bending only the elbows until the biceps contract and lower until the arms are almost straight. | De pie, codos pegados al cuerpo. Sube la carga doblando solo el codo hasta contraer el bíceps y baja hasta casi estirar el brazo.
Balançar o tronco, levar o cotovelo para a frente e descer rápido sem controlar. | Swinging the torso, moving the elbows forward and lowering fast without control. | Balancear el tronco, llevar el codo hacia delante y bajar rápido sin control.
Pegada nas curvas da barra: mais confortável para o punho. | Grip on the bar's curves: more comfortable for the wrists. | Agarre en las curvas de la barra: más cómodo para la muñeca.
Um braço por vez, girando a palma para cima enquanto sobe. | One arm at a time, turning the palm up as you lift. | Un brazo a la vez, girando la palma hacia arriba al subir.
Os dois braços juntos, sem balançar. | Both arms together, no swinging. | Los dos brazos juntos, sin balanceo.
Barra na polia baixa: tensão em todo o movimento. | Bar on the low pulley: tension throughout the movement. | Barra en la polea baja: tensión en todo el movimiento.
Ajuste o assento para o cotovelo ficar alinhado ao eixo. | Adjust the seat so your elbow lines up with the pivot. | Ajusta el asiento para que el codo quede alineado con el eje.
Balançar o corpo, girar o punho e levar o cotovelo para a frente. | Swinging the body, turning the wrists and moving the elbows forward. | Balancear el cuerpo, girar la muñeca y llevar el codo hacia delante.
Corda na polia baixa, palmas frente a frente. | Rope on the low pulley, palms facing each other. | Cuerda en la polea baja, palmas enfrentadas.
Leve o halter em direção ao ombro oposto. | Bring the dumbbell toward the opposite shoulder. | Lleva la mancuerna hacia el hombro opuesto.
Sentado no banco inclinado, braços pendurados para trás: mais alongamento. | Seated on an incline bench, arms hanging back: more stretch. | Sentado en el banco inclinado, brazos colgando hacia atrás: más estiramiento.
Axilas encostadas no topo do banco Scott, braços apoiados. Suba até o bíceps contrair e desça devagar até quase esticar. | Armpits on top of the preacher bench, arms supported. Lift until the biceps contract and lower slowly until almost straight. | Axilas en el borde del banco Scott, brazos apoyados. Sube hasta contraer el bíceps y baja lento hasta casi estirar.
Esticar o braço de uma vez embaixo (força o cotovelo), tirar o braço do apoio e levantar o quadril. | Straightening the arms suddenly at the bottom (strains the elbow), lifting the arms off the pad and raising the hips. | Estirar el brazo de golpe abajo (fuerza el codo), despegar el brazo del apoyo y levantar la cadera.
Pegada nas curvas da barra. | Grip on the bar's curves. | Agarre en las curvas de la barra.
Um braço por vez, com o outro segurando o banco. | One arm at a time, holding the bench with the other. | Un brazo a la vez, con el otro sujetando el banco.
Ajuste o assento para o cotovelo ficar no eixo. | Adjust the seat so the elbow is on the pivot. | Ajusta el asiento para que el codo quede en el eje.
Banco Scott de frente para a polia baixa. | Preacher bench facing the low pulley. | Banco Scott frente a la polea baja.
Sentado no banco a 45°–60°, braços pendurados ao lado do corpo. Suba sem levar o cotovelo à frente e desça até alongar bem o bíceps. | Seated on a 45°–60° bench, arms hanging at your sides. Lift without moving the elbows forward and lower until the biceps stretch well. | Sentado en el banco a 45°–60°, brazos colgando a los lados. Sube sin llevar el codo hacia delante y baja hasta estirar bien el bíceps.
Tirar as costas do banco, levar o cotovelo à frente e usar carga alta: o alongamento já deixa difícil. | Taking your back off the bench, moving the elbows forward and going heavy: the stretch already makes it hard. | Despegar la espalda del banco, llevar el codo hacia delante y usar mucha carga: el estiramiento ya lo hace difícil.
Os dois braços juntos ou alternados. | Both arms together or alternating. | Los dos brazos juntos o alternados.
Um braço por vez, com mais atenção à descida. | One arm at a time, paying more attention to the lowering. | Un brazo a la vez, con más atención a la bajada.
Sentado, cotovelo apoiado na parte de dentro da coxa. Suba até contrair bem o bíceps e desça devagar. | Seated, elbow on your inner thigh. Lift until the biceps contract fully and lower slowly. | Sentado, codo apoyado en la parte interna del muslo. Sube hasta contraer bien el bíceps y baja lento.
Usar o ombro ou o tronco para subir e tirar o cotovelo do apoio. | Using the shoulder or torso to lift and taking the elbow off its support. | Usar el hombro o el tronco para subir y despegar el codo del apoyo.
Um halter por vez. | One dumbbell at a time. | Una mancuerna a la vez.
Alça na polia baixa: tensão constante. | Handle on the low pulley: constant tension. | Asa en la polea baja: tensión constante.
De costas para a polia baixa, um passo à frente, braço levemente atrás do corpo. Suba dobrando o cotovelo sem levar o braço à frente e desça até alongar. | Facing away from the low pulley, one step forward, arm slightly behind the body. Curl without moving the arm forward and lower until you feel a stretch. | De espaldas a la polea baja, un paso adelante, brazo ligeramente detrás del cuerpo. Sube doblando el codo sin llevar el brazo hacia delante y baja hasta estirar.
Deixar o cotovelo ir para a frente, girar o tronco e voltar de uma vez. | Letting the elbow move forward, twisting the torso and returning all at once. | Dejar que el codo vaya hacia delante, girar el tronco y volver de golpe.
Deite de bruços no banco inclinado, braços pendurados na vertical. Suba dobrando só o cotovelo e desça até quase esticar. | Lie face down on an incline bench, arms hanging straight down. Lift bending only the elbows and lower until almost straight. | Túmbate boca abajo en el banco inclinado, brazos colgando en vertical. Sube doblando solo el codo y baja hasta casi estirar.
Levar o cotovelo para trás para ajudar e tirar o peito do banco. | Pulling the elbows back to help and lifting your chest off the bench. | Llevar el codo hacia atrás para ayudarte y despegar el pecho del banco.
Palmas para cima, os dois juntos. | Palms up, both together. | Palmas hacia arriba, los dos juntos.
Faça 7 repetições da metade de baixo até a metade, 7 da metade até em cima e 7 completas, sem descanso. | Do 7 reps from the bottom to halfway, 7 from halfway to the top and 7 full reps, without rest. | Haz 7 repeticiones de abajo a la mitad, 7 de la mitad hasta arriba y 7 completas, sin descanso.
Usar carga alta (são 21 repetições seguidas) e balançar o corpo nas últimas. | Going heavy (it's 21 reps in a row) and swinging the body on the last ones. | Usar mucha carga (son 21 repeticiones seguidas) y balancear el cuerpo en las últimas.
Palmas para baixo, cotovelos colados ao corpo. Suba dobrando o cotovelo com o punho reto e desça devagar. | Palms down, elbows close to your body. Lift bending the elbows with straight wrists and lower slowly. | Palmas hacia abajo, codos pegados al cuerpo. Sube doblando el codo con la muñeca recta y baja lento.
Dobrar o punho, balançar o corpo e usar carga alta: é um exercício de antebraço. | Bending the wrists, swinging the body and going heavy: this is a forearm exercise. | Doblar la muñeca, balancear el cuerpo y usar mucha carga: es un ejercicio de antebrazo.
Barra na polia baixa. | Bar on the low pulley. | Barra en la polea baja.
Sentado, antebraços apoiados nas coxas ou num banco, palmas para cima. Deixe a carga rolar até os dedos e suba dobrando só o punho. | Seated, forearms on your thighs or a bench, palms up. Let the load roll to your fingers and lift bending only the wrists. | Sentado, antebrazos apoyados en los muslos o en un banco, palmas hacia arriba. Deja rodar la carga hasta los dedos y sube doblando solo la muñeca.
Levantar o antebraço do apoio e fazer rápido. | Lifting the forearm off its support and going fast. | Levantar el antebrazo del apoyo y hacerlo rápido.
Os dois punhos juntos. | Both wrists together. | Las dos muñecas juntas.
Um punho por vez ou os dois. | One wrist at a time or both. | Una muñeca a la vez o las dos.
Antebraços apoiados, palmas para baixo. Suba o dorso da mão dobrando só o punho e desça devagar. | Forearms supported, palms down. Raise the back of the hand bending only the wrist and lower slowly. | Antebrazos apoyados, palmas hacia abajo. Sube el dorso de la mano doblando solo la muñeca y baja lento.
Usar carga alta e tirar o antebraço do apoio. | Going heavy and taking the forearm off its support. | Usar mucha carga y despegar el antebrazo del apoyo.
Barra leve, pegada na largura dos ombros. | Light bar, shoulder-width grip. | Barra ligera, agarre al ancho de los hombros.
Um punho por vez. | One wrist at a time. | Una muñeca a la vez.
Segure dois halteres pesados ao lado do corpo, ombros para trás e abdômen firme. Caminhe com passos curtos por 20 a 40 metros ou segundos. | Hold two heavy dumbbells at your sides, shoulders back and abs tight. Walk with short steps for 20 to 40 meters or seconds. | Sujeta dos mancuernas pesadas a los lados, hombros atrás y abdomen firme. Camina con pasos cortos de 20 a 40 metros o segundos.
Inclinar o tronco, encolher os ombros e soltar a carga no chão de qualquer jeito. | Leaning the torso, shrugging and dropping the load carelessly. | Inclinar el tronco, encoger los hombros y soltar la carga de cualquier manera.
Em pé, cotovelos colados ao corpo. Empurre a pegada para baixo até esticar os braços e volte até o cotovelo dobrar a 90°, sem mexer os ombros. | Standing, elbows close to your body. Push the handle down until your arms are straight and return until the elbows bend to 90°, without moving the shoulders. | De pie, codos pegados al cuerpo. Empuja el agarre hacia abajo hasta estirar los brazos y vuelve hasta doblar el codo a 90°, sin mover los hombros.
Abrir os cotovelos, inclinar o tronco sobre a carga e deixar o cotovelo subir na volta. | Flaring the elbows, leaning over the load and letting the elbows rise on the way back. | Abrir los codos, inclinar el tronco sobre la carga y dejar subir el codo al volver.
Abra a corda no fim, mãos para os lados das coxas. | Spread the rope at the end, hands to the sides of the thighs. | Abre la cuerda al final, manos a los lados de los muslos.
Palmas para baixo, mãos na largura dos ombros. | Palms down, hands shoulder-width apart. | Palmas hacia abajo, manos al ancho de los hombros.
Pegada em V: costuma ser confortável para o punho. | V grip: usually comfortable for the wrists. | Agarre en V: suele ser cómodo para la muñeca.
Palmas para cima: carga mais leve. | Palms up: lighter load. | Palmas hacia arriba: carga más ligera.
Um braço por vez com a alça. | One arm at a time with the handle. | Un brazo a la vez con el asa.
Braços acima da cabeça, cotovelos apontando para a frente. Desça a carga atrás da cabeça dobrando só o cotovelo e estique de volta. | Arms overhead, elbows pointing forward. Lower the load behind your head bending only the elbows and straighten back up. | Brazos por encima de la cabeza, codos apuntando al frente. Baja la carga detrás de la cabeza doblando solo el codo y vuelve a estirar.
Abrir os cotovelos, arquear a lombar e descer rápido atrás da cabeça. | Flaring the elbows, arching the lower back and lowering fast behind the head. | Abrir los codos, arquear la zona lumbar y bajar rápido detrás de la cabeza.
De costas para a polia, um pé à frente, estique a corda para a frente e para cima. | Facing away from the pulley, one foot forward, extend the rope forward and up. | De espaldas a la polea, un pie delante, estira la cuerda hacia delante y arriba.
Segure um halter pela parte de cima, sentado com encosto. | Hold one dumbbell by its top end, seated with back support. | Sujeta una mancuerna por la parte de arriba, sentado con respaldo.
Um braço por vez, a outra mão segurando o cotovelo. | One arm at a time, the other hand holding the elbow. | Un brazo a la vez, con la otra mano sujetando el codo.
Sentado, pegada fechada nas curvas. | Seated, narrow grip on the curves. | Sentado, agarre cerrado en las curvas.
Deitado, braços apontados para o teto. Desça a carga em direção à testa dobrando só o cotovelo e estique de volta. | Lying down, arms pointing at the ceiling. Lower the load toward your forehead bending only the elbows and straighten back up. | Tumbado, brazos apuntando al techo. Baja la carga hacia la frente doblando solo el codo y vuelve a estirar.
Abrir os cotovelos, mexer o ombro junto e descer rápido em direção ao rosto. | Flaring the elbows, moving the shoulders too and lowering fast toward the face. | Abrir los codos, mover también el hombro y bajar rápido hacia la cara.
Pegada fechada nas curvas. | Narrow grip on the curves. | Agarre cerrado en las curvas.
Palmas viradas uma para a outra. | Palms facing each other. | Palmas enfrentadas.
Deitado de frente para a polia baixa: tensão constante. | Lying down at the low pulley: constant tension. | Tumbado frente a la polea baja: tensión constante.
Tronco inclinado e braço colado ao corpo, paralelo ao chão. Estique o cotovelo levando a carga para trás e volte até 90°. | Torso leaning and upper arm close to the body, parallel to the floor. Straighten the elbow taking the load back and return to 90°. | Tronco inclinado y brazo pegado al cuerpo, paralelo al suelo. Estira el codo llevando la carga hacia atrás y vuelve a 90°.
Deixar o braço cair, balançar a carga e usar peso alto. | Letting the upper arm drop, swinging the load and going heavy. | Dejar caer el brazo, balancear la carga y usar mucho peso.
Mão livre apoiada num banco. | Free hand resting on a bench. | Mano libre apoyada en un banco.
Ajuste o assento para o cotovelo ficar alinhado ao eixo. Empurre até esticar e volte devagar. | Adjust the seat so the elbow lines up with the pivot. Push until straight and return slowly. | Ajusta el asiento para que el codo quede alineado con el eje. Empuja hasta estirar y vuelve lento.
Tirar as costas do encosto e mexer os ombros para empurrar. | Taking your back off the pad and moving the shoulders to push. | Despegar la espalda del respaldo y mover los hombros para empujar.
Tronco o mais reto possível e cotovelos para trás. Desça até o cotovelo ficar a 90° e empurre até esticar. | Torso as upright as possible and elbows back. Lower until the elbows reach 90° and push until straight. | Tronco lo más recto posible y codos hacia atrás. Baja hasta que el codo quede a 90° y empuja hasta estirar.
Descer muito fundo com dor no ombro e abrir os cotovelos. | Going too deep with shoulder pain and flaring the elbows. | Bajar demasiado con dolor de hombro y abrir los codos.
Tronco em pé: foca o tríceps. | Torso upright: targets the triceps. | Tronco erguido: enfoca el tríceps.
Quanto mais peso na máquina, mais fácil. | The more weight on the machine, the easier it gets. | Cuanto más peso en la máquina, más fácil.
Pegada na largura dos ombros, cotovelos perto do corpo. Desça até a parte de baixo do peito e empurre esticando os braços. | Shoulder-width grip, elbows close to the body. Lower to the lower chest and press until the arms are straight. | Agarre al ancho de los hombros, codos cerca del cuerpo. Baja hasta la parte baja del pecho y empuja estirando los brazos.
Pegada fechada demais (machuca o punho), abrir os cotovelos e quicar no peito. | Gripping too narrow (hurts the wrists), flaring the elbows and bouncing off the chest. | Agarre demasiado cerrado (daña la muñeca), abrir los codos y rebotar en el pecho.
Tenha ajuda ou travas para cargas altas. | Have a spotter or safeties for heavy loads. | Ten ayuda o seguros para cargas altas.
Trajetória fixa: ajuste o banco antes. | Fixed path: set the bench first. | Trayectoria fija: ajusta el banco antes.
Pés na largura dos ombros, pontas levemente para fora. Desça levando o quadril para trás e para baixo, joelhos seguindo a linha dos pés, até onde mantiver a coluna reta, e suba empurrando o chão. | Feet shoulder-width apart, toes slightly out. Lower by sending the hips back and down, knees tracking over the feet, as far as you can keep the back straight, then push the floor to stand. | Pies al ancho de los hombros, puntas ligeramente hacia fuera. Baja llevando la cadera atrás y abajo, rodillas siguiendo la línea de los pies, hasta donde mantengas la espalda recta, y sube empujando el suelo.
Joelhos entrando para dentro, calcanhar saindo do chão, arredondar a lombar no fundo e jogar o tronco à frente na subida. | Knees caving in, heels lifting, rounding the lower back at the bottom and pitching the torso forward on the way up. | Rodillas hacia dentro, talón levantándose, redondear la zona lumbar abajo y echar el tronco adelante al subir.
Barra apoiada no trapézio, não no pescoço. Use as travas de segurança do rack. | Bar resting on the traps, not the neck. Use the rack safeties. | Barra apoyada en el trapecio, no en el cuello. Usa los seguros del rack.
Barra apoiada na frente dos ombros, cotovelos altos: tronco mais em pé. | Bar resting on the front of the shoulders, elbows high: torso more upright. | Barra apoyada en la parte frontal de los hombros, codos altos: tronco más erguido.
Pare 2 segundos no fundo sem relaxar e suba. | Pause 2 seconds at the bottom without relaxing, then stand up. | Para 2 segundos abajo sin relajarte y sube.
Segure um halter junto ao peito: ótimo para aprender. | Hold a dumbbell against your chest: great for learning. | Sujeta una mancuerna junto al pecho: ideal para aprender.
Pés bem abertos, pontas para fora, halter pendurado entre as pernas. | Feet wide, toes out, dumbbell hanging between your legs. | Pies bien abiertos, puntas hacia fuera, mancuerna colgando entre las piernas.
Ajuste a altura das travas e a posição dos pés antes. Desça controlando até onde mantiver a coluna reta e suba empurrando o chão. | Set the safety height and foot position first. Lower under control as far as you can keep the back straight, then push the floor to stand. | Ajusta antes la altura de los seguros y la posición de los pies. Baja con control hasta donde mantengas la espalda recta y sube empujando el suelo.
Pés na posição errada para a trajetória fixa, joelhos entrando e tirar o calcanhar do chão. | Feet in the wrong place for the fixed path, knees caving in and heels lifting. | Pies en mala posición para la trayectoria fija, rodillas hacia dentro y levantar el talón del suelo.
Pés logo abaixo da barra. | Feet right under the bar. | Pies justo debajo de la barra.
Pés um passo à frente: foca mais o quadríceps e alivia a lombar. | Feet one step forward: targets the quads more and eases the lower back. | Pies un paso adelante: enfoca más el cuádriceps y alivia la zona lumbar.
Pés bem abertos, pontas para fora: foca adutores e glúteos. | Feet wide, toes out: targets adductors and glutes. | Pies bien abiertos, puntas hacia fuera: enfoca aductores y glúteos.
Barra na frente dos ombros, cotovelos altos. | Bar on the front of the shoulders, elbows high. | Barra en la parte frontal de los hombros, codos altos.
Costas e ombros no encosto, pés no meio da plataforma. Destrave, desça até as coxas passarem de 90° se o joelho permitir e suba sem travar os joelhos. | Back and shoulders on the pad, feet mid-platform. Unlock, lower until the thighs pass 90° if your knees allow and push up without locking the knees. | Espalda y hombros en el respaldo, pies en medio de la plataforma. Quita el seguro, baja hasta que los muslos pasen de 90° si la rodilla lo permite y sube sin bloquear las rodillas.
Tirar o quadril do encosto, calcanhar saindo da plataforma e travar os joelhos no topo. | Taking the hips off the pad, heels leaving the platform and locking the knees at the top. | Despegar la cadera del respaldo, levantar el talón de la plataforma y bloquear las rodillas arriba.
Pés na largura dos ombros. | Feet shoulder-width apart. | Pies al ancho de los hombros.
Pés próximos e mais baixos: foca o quadríceps. | Feet close and lower: targets the quads. | Pies juntos y más bajos: enfoca el cuádriceps.
Pés abertos e pontas para fora: foca adutores e glúteos. | Feet wide and toes out: targets adductors and glutes. | Pies abiertos y puntas hacia fuera: enfoca aductores y glúteos.
Uma perna por vez, com carga mais leve. | One leg at a time, with a lighter load. | Una pierna a la vez, con carga más ligera.
Costas no apoio e pés no meio da plataforma. Desça fundo controlando, joelhos seguindo os pés, e suba empurrando. | Back on the pad and feet mid-platform. Go deep under control, knees tracking the feet, and push up. | Espalda en el apoyo y pies en medio de la plataforma. Baja profundo con control, rodillas siguiendo los pies, y sube empujando.
Tirar o calcanhar da plataforma, voltar de uma vez e travar os joelhos. | Heels leaving the platform, coming back all at once and locking the knees. | Levantar el talón de la plataforma, volver de golpe y bloquear las rodillas.
Prenda o cinto no quadril, pés na plataforma. Agache mantendo o tronco em pé e suba empurrando o chão. A coluna fica sem carga. | Fasten the belt at your hips, feet on the platform. Squat with an upright torso and push the floor to stand. The spine stays unloaded. | Sujeta el cinturón en la cadera, pies en la plataforma. Agáchate con el tronco erguido y sube empujando el suelo. La columna queda sin carga.
Deixar os joelhos entrarem e inclinar o tronco à frente. | Letting the knees cave in and leaning the torso forward. | Dejar que las rodillas entren e inclinar el tronco hacia delante.
Costas e quadril colados no encosto, pés na plataforma. Desça até onde o quadril não sair do encosto e empurre sem travar os joelhos. | Back and hips flat on the pad, feet on the platform. Lower as far as your hips stay down and push without locking the knees. | Espalda y cadera pegadas al respaldo, pies en la plataforma. Baja hasta donde la cadera no se despegue y empuja sin bloquear las rodillas.
Descer tanto que o quadril sai do encosto (força a lombar), travar os joelhos no topo e empurrar com as mãos nos joelhos. | Going so deep that the hips lift (strains the lower back), locking the knees at the top and pushing with hands on the knees. | Bajar tanto que la cadera se despega (fuerza la zona lumbar), bloquear las rodillas arriba y empujar con las manos en las rodillas.
Pés na largura dos ombros, no meio da plataforma. | Feet shoulder-width apart, mid-platform. | Pies al ancho de los hombros, en medio de la plataforma.
Pés próximos: foca o quadríceps. | Feet close together: targets the quads. | Pies juntos: enfoca el cuádriceps.
Pés no alto da plataforma: foca glúteos e posterior. | Feet high on the platform: targets glutes and hamstrings. | Pies en lo alto de la plataforma: enfoca glúteos e isquiotibiales.
Sentado: ajuste o encosto para descer bem. | Seated: adjust the backrest to get good depth. | Sentado: ajusta el respaldo para bajar bien.
Uma perna por vez, carga mais leve. | One leg at a time, lighter load. | Una pierna a la vez, carga más ligera.
Deitado, empurrando para cima: comece leve. | Lying down, pushing up: start light. | Tumbado, empujando hacia arriba: empieza ligero.
Ajuste o encosto para o joelho ficar alinhado ao eixo e o rolo acima do tornozelo. Estique as pernas até em cima, segure um instante e desça devagar. | Adjust the backrest so your knees line up with the pivot and the roller sits above the ankles. Straighten your legs fully, hold a moment and lower slowly. | Ajusta el respaldo para que la rodilla quede alineada con el eje y el rodillo encima del tobillo. Estira las piernas hasta arriba, sostén un instante y baja lento.
Chutar a carga, tirar o quadril do assento e descer rápido. | Kicking the load, lifting your hips off the seat and lowering fast. | Patear la carga, levantar la cadera del asiento y bajar rápido.
As duas pernas juntas. | Both legs together. | Las dos piernas juntas.
Uma perna por vez: o lado mais fraco não se esconde. | One leg at a time: the weaker side can't hide. | Una pierna a la vez: el lado más débil no se esconde.
Segure 2 a 3 segundos no topo em cada repetição. | Hold 2 to 3 seconds at the top of each rep. | Sostén 2 a 3 segundos arriba en cada repetición.
Dê um passo largo e desça o joelho de trás em direção ao chão, tronco em pé e joelho da frente seguindo a linha do pé. Suba empurrando com a perna da frente. | Take a long step and lower the back knee toward the floor, torso upright and front knee tracking over the foot. Push up with the front leg. | Da un paso largo y baja la rodilla de atrás hacia el suelo, tronco erguido y rodilla delantera siguiendo la línea del pie. Sube empujando con la pierna delantera.
Passo curto demais, joelho da frente entrando para dentro e bater o joelho de trás no chão. | Stepping too short, front knee caving in and banging the back knee on the floor. | Paso demasiado corto, rodilla delantera hacia dentro y golpear la rodilla de atrás en el suelo.
Halteres ao lado do corpo, parado no lugar ou alternando. | Dumbbells at your sides, staying in place or alternating. | Mancuernas a los lados del cuerpo, en el sitio o alternando.
Barra no trapézio: só com bom equilíbrio. | Bar on the traps: only with good balance. | Barra en el trapecio: solo con buen equilibrio.
Barra guiada: mais estável. | Guided bar: more stable. | Barra guiada: más estable.
Dê o passo para trás: mais fácil para o joelho. | Step backward: easier on the knees. | Da el paso hacia atrás: más fácil para la rodilla.
Avance alternando as pernas pelo espaço. | Move forward alternating legs. | Avanza alternando las piernas por el espacio.
Pé de trás apoiado num banco, pé da frente um passo grande à frente. Desça na vertical até a coxa da frente ficar paralela ao chão e suba. | Back foot on a bench, front foot a big step ahead. Lower straight down until the front thigh is parallel to the floor and stand up. | Pie de atrás apoyado en un banco, pie delantero un paso grande adelante. Baja en vertical hasta que el muslo delantero quede paralelo al suelo y sube.
Pé da frente perto demais do banco, joelho entrando e perder o equilíbrio por pressa. | Front foot too close to the bench, knee caving in and losing balance by rushing. | Pie delantero demasiado cerca del banco, rodilla hacia dentro y perder el equilibrio por prisa.
Barra no trapézio: exige bom equilíbrio. | Bar on the traps: requires good balance. | Barra en el trapecio: exige buen equilibrio.
Pé inteiro no banco ou caixa. Suba empurrando com a perna de cima, sem impulso da de baixo, e desça devagar. | Whole foot on the bench or box. Push up with the top leg, without a boost from the bottom one, and lower slowly. | Pie entero en el banco o cajón. Sube empujando con la pierna de arriba, sin impulso de la de abajo, y baja lento.
Dar impulso com a perna de baixo, banco alto demais e joelho entrando. | Pushing off with the bottom leg, bench too high and knee caving in. | Impulsarte con la pierna de abajo, banco demasiado alto y rodilla hacia dentro.
Barra guiada nos ombros. | Guided bar on your shoulders. | Barra guiada en los hombros.
Calcanhares presos ou elevados, joelhos indo para a frente e corpo reto dos joelhos à cabeça. Desça devagar e suba. | Heels secured or raised, knees moving forward and body straight from knees to head. Lower slowly and come up. | Talones sujetos o elevados, rodillas hacia delante y cuerpo recto de las rodillas a la cabeza. Baja lento y sube.
Dobrar o quadril, ir rápido e forçar com dor no joelho. | Bending at the hips, rushing and forcing through knee pain. | Doblar la cadera, ir rápido y forzar con dolor de rodilla.
Prenda as pernas no apoio. | Lock your legs into the support. | Sujeta las piernas en el apoyo.
Segure em algo firme para o equilíbrio. | Hold on to something firm for balance. | Agárrate a algo firme para el equilibrio.
Deitado de bruços, joelho na beira do banco e rolo acima do calcanhar. Dobre as pernas trazendo o rolo até o glúteo e desça devagar. | Lying face down, knees at the edge of the bench and roller above the heels. Bend your legs bringing the roller to your glutes and lower slowly. | Tumbado boca abajo, rodilla en el borde del banco y rodillo encima del talón. Dobla las piernas llevando el rodillo al glúteo y baja lento.
Tirar o quadril do banco, chutar a carga e descer rápido. | Lifting your hips off the bench, kicking the load and lowering fast. | Despegar la cadera del banco, patear la carga y bajar rápido.
Uma perna por vez. | One leg at a time. | Una pierna a la vez.
Sentado, joelho alinhado ao eixo, coxa presa pelo apoio. Dobre as pernas puxando o rolo para baixo e volte devagar. | Seated, knees lined up with the pivot, thighs held by the pad. Bend your legs pulling the roller down and return slowly. | Sentado, rodilla alineada con el eje, muslo sujeto por el apoyo. Dobla las piernas tirando del rodillo hacia abajo y vuelve lento.
Tirar o quadril do assento e voltar de uma vez. | Lifting your hips off the seat and returning all at once. | Despegar la cadera del asiento y volver de golpe.
Joelho apoiado na almofada e rolo atrás do tornozelo. Dobre a perna trazendo o calcanhar ao glúteo, segure um instante e volte devagar. Uma perna por vez. | Knee on the pad and roller behind the ankle. Bend the leg bringing the heel to your glute, hold a moment and return slowly. One leg at a time. | Rodilla apoyada en la almohadilla y rodillo detrás del tobillo. Dobla la pierna llevando el talón al glúteo, sostén un instante y vuelve lento. Una pierna a la vez.
Mexer o quadril para ajudar, tirar o joelho do apoio e voltar de uma vez. | Moving the hips to help, taking the knee off the pad and returning all at once. | Mover la cadera para ayudarte, despegar la rodilla del apoyo y volver de golpe.
Joelhos quase retos. Leve o quadril para trás descendo a carga rente às pernas com a coluna reta, até sentir o posterior alongar, e suba contraindo o glúteo. | Knees almost straight. Send your hips back lowering the load close to your legs with a straight back until you feel the hamstrings stretch, and rise squeezing the glutes. | Rodillas casi rectas. Lleva la cadera atrás bajando la carga pegada a las piernas con la espalda recta, hasta sentir el estiramiento de los isquiotibiales, y sube contrayendo el glúteo.
Arredondar a lombar, afastar a carga das pernas e descer além do que a flexibilidade deixa. | Rounding the lower back, letting the load drift from the legs and going lower than your flexibility allows. | Redondear la zona lumbar, alejar la carga de las piernas y bajar más de lo que permite tu flexibilidad.
Halteres à frente das coxas. | Dumbbells in front of your thighs. | Mancuernas delante de los muslos.
Uma perna no chão, a outra vai para trás: exige equilíbrio. | One leg on the floor, the other goes back: requires balance. | Una pierna en el suelo, la otra va hacia atrás: exige equilibrio.
Joelhos levemente dobrados e fixos. Desça a carga rente às coxas levando o quadril para trás, coluna reta, até abaixo dos joelhos, e suba empurrando o quadril para a frente. | Knees slightly bent and fixed. Lower the load close to your thighs sending the hips back, back straight, to below the knees, and rise driving the hips forward. | Rodillas ligeramente dobladas y fijas. Baja la carga pegada a los muslos llevando la cadera atrás, espalda recta, hasta debajo de las rodillas, y sube empujando la cadera hacia delante.
Arredondar a lombar, dobrar mais os joelhos (vira agachamento) e afastar a carga do corpo. | Rounding the lower back, bending the knees more (it becomes a squat) and letting the load drift away. | Redondear la zona lumbar, doblar más las rodillas (se vuelve sentadilla) y alejar la carga del cuerpo.
Barra no trapézio, joelhos levemente dobrados. Leve o quadril para trás inclinando o tronco com coluna reta até quase paralelo ao chão e suba. | Bar on the traps, knees slightly bent. Send your hips back leaning the torso with a straight back until almost parallel to the floor and rise. | Barra en el trapecio, rodillas ligeramente dobladas. Lleva la cadera atrás inclinando el tronco con la espalda recta hasta casi paralelo al suelo y sube.
Arredondar as costas, usar carga alta e dobrar muito os joelhos. | Rounding the back, going heavy and bending the knees too much. | Redondear la espalda, usar mucha carga y doblar mucho las rodillas.
Comece bem leve. | Start very light. | Empieza muy ligero.
Ajoelhado com os tornozelos presos. Desça o corpo reto para a frente o mais devagar possível, usando o posterior, apoie as mãos no chão e volte. | Kneeling with your ankles secured. Lower your straight body forward as slowly as possible using the hamstrings, catch yourself with your hands and return. | De rodillas con los tobillos sujetos. Baja el cuerpo recto hacia delante lo más lento posible usando los isquiotibiales, apoya las manos en el suelo y vuelve.
Dobrar o quadril e cair rápido. Comece com poucas repetições: é muito intenso. | Bending at the hips and falling fast. Start with few reps: it's very intense. | Doblar la cadera y caer rápido. Empieza con pocas repeticiones: es muy intenso.
Costas apoiadas no banco na altura das escápulas, pés firmes e carga sobre o quadril. Suba o quadril até alinhar com o tronco, aperte o glúteo e desça. | Back on the bench at shoulder-blade height, feet flat and load over the hips. Raise your hips until in line with the torso, squeeze the glutes and lower. | Espalda apoyada en el banco a la altura de las escápulas, pies firmes y carga sobre la cadera. Sube la cadera hasta alinearla con el tronco, aprieta el glúteo y baja.
Arquear a lombar no topo, pés longe ou perto demais e subir empurrando com as costas. | Arching the lower back at the top, feet too far or too close and pushing up with the back. | Arquear la zona lumbar arriba, pies demasiado lejos o cerca y subir empujando con la espalda.
Use uma proteção na barra. | Use a pad on the bar. | Usa una protección en la barra.
Ajuste o cinto ou o apoio no quadril. | Adjust the belt or pad on your hips. | Ajusta el cinturón o el apoyo en la cadera.
Halter apoiado no quadril. | Dumbbell resting on your hips. | Mancuerna apoyada en la cadera.
Tornozeleira na polia baixa, de frente para a máquina e segurando nela. Leve a perna para trás contraindo o glúteo, sem arquear a lombar, e volte devagar. | Ankle strap on the low pulley, facing the machine and holding on. Take the leg back squeezing the glute, without arching the lower back, and return slowly. | Tobillera en la polea baja, frente a la máquina y sujetándote. Lleva la pierna atrás contrayendo el glúteo, sin arquear la zona lumbar, y vuelve lento.
Arquear a lombar para subir mais, balançar a perna e girar o quadril. | Arching the lower back to go higher, swinging the leg and rotating the hips. | Arquear la zona lumbar para subir más, balancear la pierna y girar la cadera.
Joelho dobrado a 90°, empurrando o calcanhar para o teto. | Knee bent at 90°, pushing the heel toward the ceiling. | Rodilla doblada a 90°, empujando el talón hacia el techo.
Perna esticada, levando-a para trás e para cima. | Straight leg, moving back and up. | Pierna estirada, llevándola hacia atrás y arriba.
Ajuste a máquina, apoie o peito ou os braços e empurre a plataforma para trás com o pé, contraindo o glúteo. Volte devagar. | Adjust the machine, rest your chest or arms and push the platform back with your foot, squeezing the glute. Return slowly. | Ajusta la máquina, apoya el pecho o los brazos y empuja la plataforma hacia atrás con el pie, contrayendo el glúteo. Vuelve lento.
Arquear a lombar e voltar a carga de uma vez. | Arching the lower back and letting the load return all at once. | Arquear la zona lumbar y soltar la carga de golpe.
De costas para a polia baixa, corda entre as pernas. Leve o quadril para trás com coluna reta e suba empurrando o quadril para a frente, contraindo o glúteo. | Facing away from the low pulley, rope between your legs. Send your hips back with a straight back and rise driving the hips forward, squeezing the glutes. | De espaldas a la polea baja, cuerda entre las piernas. Lleva la cadera atrás con la espalda recta y sube empujando la cadera hacia delante, contrayendo el glúteo.
Puxar com os braços, agachar em vez de levar o quadril para trás e arquear a lombar no topo. | Pulling with the arms, squatting instead of sending the hips back and arching the lower back at the top. | Tirar con los brazos, agacharte en vez de llevar la cadera atrás y arquear la zona lumbar arriba.
Costas no encosto, apoios por fora dos joelhos. Abra as pernas o máximo que controlar, segure um instante e feche devagar. | Back on the pad, pads on the outside of the knees. Open your legs as far as you can control, hold a moment and close slowly. | Espalda en el respaldo, apoyos por fuera de las rodillas. Abre las piernas lo máximo que controles, sostén un instante y cierra lento.
Voltar de uma vez batendo os pesos e mexer o tronco para abrir. | Returning all at once slamming the weights and moving the torso to open. | Volver de golpe chocando los pesos y mover el tronco para abrir.
Costas apoiadas. | Back supported. | Espalda apoyada.
Tronco inclinado à frente: foca mais o glúteo. | Torso leaning forward: targets the glutes more. | Tronco inclinado hacia delante: enfoca más el glúteo.
Tornozeleira na polia baixa, de lado para a máquina. Leve a perna de fora para o lado, sem inclinar o tronco, e volte devagar. | Ankle strap on the low pulley, side-on to the machine. Take the outer leg out to the side without leaning the torso and return slowly. | Tobillera en la polea baja, de lado a la máquina. Lleva la pierna de fuera hacia el lado, sin inclinar el tronco, y vuelve lento.
Inclinar o tronco, girar o pé para cima e balançar. | Leaning the torso, turning the foot up and swinging. | Inclinar el tronco, girar el pie hacia arriba y balancear.
Costas no encosto, apoios por dentro dos joelhos. Feche as pernas apertando, segure um instante e abra devagar até onde for confortável. | Back on the pad, pads on the inside of the knees. Squeeze your legs together, hold a moment and open slowly as far as comfortable. | Espalda en el respaldo, apoyos por dentro de las rodillas. Cierra las piernas apretando, sostén un instante y abre lento hasta donde sea cómodo.
Abrir demais com dor na virilha e soltar a carga na volta. | Opening too far with groin pain and dropping the load on the return. | Abrir demasiado con dolor en la ingle y soltar la carga al volver.
Tornozeleira na polia baixa, de lado para a máquina com a perna de dentro presa. Traga a perna para dentro cruzando à frente da outra e volte devagar. | Ankle strap on the low pulley, side-on to the machine with the inner leg attached. Bring the leg in crossing in front of the other and return slowly. | Tobillera en la polea baja, de lado a la máquina con la pierna de dentro sujeta. Lleva la pierna hacia dentro cruzando delante de la otra y vuelve lento.
Inclinar o tronco e balançar a perna. | Leaning the torso and swinging the leg. | Inclinar el tronco y balancear la pierna.
Ponta dos pés no degrau, joelhos esticados mas não travados. Desça o calcanhar até alongar bem, pare um instante e suba o máximo possível. | Balls of your feet on the step, knees straight but not locked. Lower the heels until the calves stretch well, pause and rise as high as possible. | Puntas de los pies en el escalón, rodillas estiradas pero sin bloquear. Baja el talón hasta estirar bien, para un instante y sube lo máximo posible.
Fazer rápido quicando embaixo, dobrar os joelhos para ajudar e fazer meia repetição. | Going fast and bouncing at the bottom, bending the knees to help and doing half reps. | Hacerlo rápido rebotando abajo, doblar las rodillas para ayudarte y hacer media repetición.
Ombros sob o apoio. | Shoulders under the pads. | Hombros bajo el apoyo.
Barra nos ombros e um degrau sob os pés. | Bar on your shoulders and a step under your feet. | Barra en los hombros y un escalón bajo los pies.
Um pé por vez, segurando o halter do mesmo lado. | One foot at a time, holding the dumbbell on the same side. | Un pie a la vez, sujetando la mancuerna del mismo lado.
Tronco inclinado à frente, quadril sob o apoio: mais alongamento. | Torso leaning forward, hips under the pad: more stretch. | Tronco inclinado hacia delante, cadera bajo el apoyo: más estiramiento.
Sentado, apoio sobre as coxas perto dos joelhos e ponta dos pés no degrau. Desça o calcanhar até alongar e suba o máximo possível. | Seated, pad on the thighs near the knees and balls of your feet on the step. Lower the heels until you feel a stretch and rise as high as possible. | Sentado, apoyo sobre los muslos cerca de las rodillas y puntas de los pies en el escalón. Baja el talón hasta estirar y sube lo máximo posible.
Quicar embaixo e fazer meia repetição. | Bouncing at the bottom and doing half reps. | Rebotar abajo y hacer media repetición.
Ajuste o apoio para encaixar firme nas coxas. | Adjust the pad to fit firmly on your thighs. | Ajusta el apoyo para que encaje firme en los muslos.
Halter ou anilha sobre os joelhos, pés num degrau. | Dumbbell or plate on your knees, feet on a step. | Mancuerna o disco sobre las rodillas, pies en un escalón.
Só a ponta dos pés na borda da plataforma, joelhos quase esticados. Empurre com a ponta dos pés e volte até alongar. Mantenha a trava de segurança perto. | Only the balls of your feet on the edge of the platform, knees almost straight. Push with the balls of your feet and return until you feel a stretch. Keep the safety lock close. | Solo las puntas de los pies en el borde de la plataforma, rodillas casi estiradas. Empuja con las puntas y vuelve hasta estirar. Mantén el seguro cerca.
Deixar os pés escorregarem, dobrar os joelhos e fazer rápido. | Letting your feet slip, bending the knees and going fast. | Dejar que los pies resbalen, doblar las rodillas y hacerlo rápido.
No leg press 45°. | On the 45° leg press. | En la prensa de 45°.
No leg press sentado. | On the seated leg press. | En la prensa sentada.
Um pé por vez, carga mais leve. | One foot at a time, lighter load. | Un pie a la vez, carga más ligera.
De frente para o encosto do hack, ponta dos pés na borda da plataforma. Desça o calcanhar até alongar e suba o máximo possível. | Facing the hack pad, balls of your feet on the edge of the platform. Lower the heels until you feel a stretch and rise as high as possible. | De cara al respaldo del hack, puntas de los pies en el borde de la plataforma. Baja el talón hasta estirar y sube lo máximo posible.
Dobrar os joelhos e quicar embaixo. | Bending the knees and bouncing at the bottom. | Doblar las rodillas y rebotar abajo.
Corda na polia alta, mãos junto à cabeça. Enrole o tronco levando os cotovelos em direção às coxas, contraindo o abdômen, e volte devagar. | Rope on the high pulley, hands by your head. Curl the torso bringing the elbows toward your thighs, squeezing the abs, and return slowly. | Cuerda en la polea alta, manos junto a la cabeza. Enrolla el tronco llevando los codos hacia los muslos, contrayendo el abdomen, y vuelve lento.
Puxar com os braços, sentar sobre os calcanhares para descer e não enrolar a coluna. | Pulling with the arms, sitting back on your heels to go down and not curling the spine. | Tirar con los brazos, sentarte sobre los talones para bajar y no enrollar la columna.
Ajoelhado de frente para a polia. | Kneeling, facing the pulley. | De rodillas frente a la polea.
Em pé de costas para a polia, joelhos levemente dobrados. | Standing with your back to the pulley, knees slightly bent. | De pie de espaldas a la polea, rodillas ligeramente dobladas.
Ajuste o assento e enrole o tronco contraindo o abdômen. Volte devagar. | Adjust the seat and curl the torso squeezing the abs. Return slowly. | Ajusta el asiento y enrolla el tronco contrayendo el abdomen. Vuelve lento.
Puxar com os braços e voltar a carga de uma vez. | Pulling with the arms and letting the load return all at once. | Tirar con los brazos y soltar la carga de golpe.
Flexão do tronco para a frente. | Bending the torso forward. | Flexión del tronco hacia delante.
Gire o tronco para um lado e depois para o outro: foca os oblíquos. | Rotate the torso to one side and then the other: targets the obliques. | Gira el tronco a un lado y luego al otro: enfoca los oblicuos.
Deitado, joelhos dobrados. Enrole o tronco tirando as escápulas do chão, contraindo o abdômen, e desça devagar. | Lying down, knees bent. Curl the torso lifting the shoulder blades off the floor, squeezing the abs, and lower slowly. | Tumbado, rodillas dobladas. Enrolla el tronco despegando las escápulas del suelo, contrayendo el abdomen, y baja lento.
Puxar a cabeça com as mãos, subir com impulso e soltar o corpo na descida. | Pulling your head with your hands, using momentum and dropping on the way down. | Tirar de la cabeza con las manos, subir con impulso y dejarte caer al bajar.
Pés no chão. | Feet on the floor. | Pies en el suelo.
Pés presos no banco declinado: mais difícil. | Feet secured on a decline bench: harder. | Pies sujetos en el banco declinado: más difícil.
Segure uma anilha no peito. | Hold a plate on your chest. | Sujeta un disco en el pecho.
Suba as pernas levando o quadril para cima no fim e desça devagar, sem balançar. | Raise your legs lifting the hips at the end and lower slowly, without swinging. | Sube las piernas elevando la cadera al final y baja lento, sin balancearte.
Usar impulso, arquear a lombar na descida e fazer só com o quadril parado. | Using momentum, arching the lower back on the way down and keeping the hips still. | Usar impulso, arquear la zona lumbar al bajar y hacerlo con la cadera quieta.
Antebraços apoiados e costas no encosto. | Forearms supported and back on the pad. | Antebrazos apoyados y espalda en el respaldo.
Deitado, mãos sob o quadril e lombar no chão. | Lying down, hands under your hips and lower back on the floor. | Tumbado, manos bajo la cadera y zona lumbar en el suelo.
Antebraços no chão sob os ombros, corpo reto da cabeça ao pé, abdômen e glúteos contraídos. Segure o tempo combinado respirando. | Forearms on the floor under your shoulders, body straight from head to heels, abs and glutes tight. Hold for the set time while breathing. | Antebrazos en el suelo bajo los hombros, cuerpo recto de la cabeza a los pies, abdomen y glúteos contraídos. Sostén el tiempo acordado respirando.
Deixar o quadril cair ou subir e prender a respiração. | Letting the hips sag or rise and holding your breath. | Dejar caer o subir la cadera y contener la respiración.
De frente para o chão. | Facing the floor. | De cara al suelo.
De lado, apoiado num antebraço, quadril alto. | On your side, resting on one forearm, hips high. | De lado, apoyado en un antebrazo, cadera alta.
Alguém coloca uma anilha nas suas costas. | Someone places a plate on your back. | Alguien coloca un disco en tu espalda.
Ajoelhado, segure a roda e role para a frente com abdômen firme até onde não arquear a lombar. Volte puxando com o abdômen. | Kneeling, hold the wheel and roll forward with tight abs as far as you can without arching the lower back. Pull back with your abs. | De rodillas, sujeta la rueda y rueda hacia delante con el abdomen firme hasta donde no arquees la zona lumbar. Vuelve tirando con el abdomen.
Arquear a lombar, ir longe demais no começo e voltar com o quadril primeiro. | Arching the lower back, going too far too soon and returning hips first. | Arquear la zona lumbar, ir demasiado lejos al principio y volver con la cadera primero.
De lado para a polia, braços quase retos. Gire o tronco levando a pegada na diagonal, com o quadril acompanhando, e volte devagar. | Side-on to the pulley, arms almost straight. Rotate the torso taking the handle diagonally, hips following, and return slowly. | De lado a la polea, brazos casi rectos. Gira el tronco llevando el agarre en diagonal, con la cadera acompañando, y vuelve lento.
Puxar só com os braços, girar só a lombar e usar carga alta. | Pulling only with the arms, rotating only the lower back and going heavy. | Tirar solo con los brazos, girar solo la zona lumbar y usar mucha carga.
De cima para baixo, da polia até o lado do joelho oposto. | From high to low, from the pulley to beside the opposite knee. | De arriba abajo, de la polea hasta el lado de la rodilla opuesta.
De baixo para cima, até acima do ombro oposto. | From low to high, to above the opposite shoulder. | De abajo arriba, hasta por encima del hombro opuesto.
De lado para a polia na altura do peito, pegada junto ao peito. Estique os braços à frente sem deixar o tronco girar, segure um instante e volte. | Side-on to the pulley at chest height, handle at your chest. Extend your arms forward without letting the torso rotate, hold a moment and return. | De lado a la polea a la altura del pecho, agarre junto al pecho. Estira los brazos al frente sin dejar que el tronco gire, sostén un instante y vuelve.
Deixar o tronco girar e afastar demais da polia. | Letting the torso rotate and standing too far from the pulley. | Dejar que el tronco gire y alejarte demasiado de la polea.
Sentado, tronco inclinado para trás com coluna reta e pés no chão ou elevados. Gire o tronco levando a carga de um lado ao outro. | Seated, torso leaning back with a straight back and feet on the floor or raised. Rotate the torso taking the load from side to side. | Sentado, tronco inclinado hacia atrás con la espalda recta y pies en el suelo o elevados. Gira el tronco llevando la carga de un lado a otro.
Arredondar a coluna e mexer só os braços. | Rounding the spine and moving only the arms. | Redondear la columna y mover solo los brazos.
Halter seguro pelas pontas. | Dumbbell held by its ends. | Mancuerna sujeta por los extremos.
Anilha segura com as duas mãos. | Plate held with both hands. | Disco sujeto con las dos manos.
Apoie escápulas no banco, mantenha os pés firmes e desça a carga até uma posição confortável no peito. Empurre sem perder a retração dos ombros. | Keep your shoulder blades on the bench and feet flat, and lower the load to a comfortable position on the chest. Press without losing the shoulder position. | Apoya las escápulas en el banco, mantén los pies firmes y baja la carga hasta una posición cómoda en el pecho. Empuja sin perder la retracción de los hombros.
Cotovelo excessivamente aberto, quadril saindo do banco, barra quicando no peito e ombros projetados à frente. | Elbows flared too much, hips off the bench, bouncing the bar on the chest and shoulders rolled forward. | Codos demasiado abiertos, cadera despegada del banco, barra rebotando en el pecho y hombros hacia delante.
Mantenha o pé inteiro apoiado, joelhos acompanhando a linha dos pés e tronco firme. Desça somente até onde mantém coluna neutra e controle. | Keep the whole foot planted, knees tracking over the feet and torso firm. Lower only as far as you keep a neutral spine and control. | Mantén todo el pie apoyado, rodillas siguiendo la línea de los pies y tronco firme. Baja solo hasta donde mantengas la columna neutra y el control.
Joelhos cedendo para dentro, calcanhar levantando, encurtar amplitude por carga alta e perder a lombar no fundo. | Knees caving in, heels lifting, cutting the range because of heavy load and losing the lower back at the bottom. | Rodillas hacia dentro, talón levantándose, acortar el recorrido por exceso de carga y perder la zona lumbar abajo.
Ajuste o eixo da máquina ao joelho, mantenha quadril no encosto e estenda com controle. Pause brevemente no topo sem chutar a carga. | Line up the machine's pivot with your knees, keep your hips on the pad and extend under control. Pause briefly at the top without kicking the load. | Alinea el eje de la máquina con la rodilla, mantén la cadera en el respaldo y extiende con control. Haz una pausa breve arriba sin patear la carga.
Tirar o quadril do banco, usar impulso, travar o joelho com força e deixar a carga despencar. | Lifting the hips off the seat, using momentum, locking the knees hard and letting the load drop. | Despegar la cadera, usar impulso, bloquear la rodilla con fuerza y dejar caer la carga.
Inicie pelo quadril: mantenha a coluna neutra, leve o quadril para trás e sinta alongar o posterior. Suba contraindo glúteos, sem hiperestender a lombar. | Start from the hips: keep a neutral spine, send the hips back and feel the hamstrings stretch. Rise squeezing the glutes without overextending the lower back. | Empieza por la cadera: mantén la columna neutra, lleva la cadera atrás y siente el estiramiento de los isquiotibiales. Sube contrayendo los glúteos, sin hiperextender la zona lumbar.
Arredondar a lombar, dobrar demais o joelho no stiff, transformar o movimento em agachamento e usar balanço. | Rounding the lower back, bending the knees too much, turning the movement into a squat and swinging. | Redondear la zona lumbar, doblar demasiado la rodilla, convertir el movimiento en sentadilla y balancearte.
Mantenha costelas baixas, queixo levemente recolhido e empurre o chão pelos calcanhares. Termine com quadril neutro e glúteos contraídos. | Keep your ribs down, chin slightly tucked and push the floor through your heels. Finish with neutral hips and glutes squeezed. | Mantén las costillas bajas, el mentón ligeramente recogido y empuja el suelo con los talones. Termina con la cadera neutra y los glúteos contraídos.
Hiperestender a lombar no topo, abrir os joelhos sem controle, pés muito distantes e descer rápido demais. | Overextending the lower back at the top, letting the knees open without control, feet too far away and lowering too fast. | Hiperextender la zona lumbar arriba, abrir las rodillas sin control, pies muy lejos y bajar demasiado rápido.
Comece deprimindo as escápulas e puxe os cotovelos em direção às costelas. Mantenha peito alto sem jogar o tronco para trás. | Start by bringing the shoulder blades down and pull the elbows toward your ribs. Keep the chest high without throwing the torso back. | Empieza bajando las escápulas y lleva los codos hacia las costillas. Mantén el pecho alto sin echar el tronco hacia atrás.
Puxar só com bíceps, elevar ombros, usar balanço do corpo e encurtar a volta da carga. | Pulling only with the biceps, raising the shoulders, swinging the body and cutting the return short. | Tirar solo con el bíceps, elevar los hombros, balancear el cuerpo y acortar la vuelta de la carga.
Trave o tronco, inicie o movimento pelas escápulas e leve os cotovelos para trás. Pause perto do fim da puxada e retorne devagar. | Brace the torso, start the movement with the shoulder blades and drive the elbows back. Pause near the end of the pull and return slowly. | Fija el tronco, inicia el movimiento con las escápulas y lleva los codos hacia atrás. Haz una pausa cerca del final y vuelve despacio.
Balançar o tronco, encolher os ombros, puxar para o pescoço e perder a posição lombar. | Swinging the torso, shrugging, pulling to the neck and losing the lower back position. | Balancear el tronco, encoger los hombros, tirar hacia el cuello y perder la posición lumbar.
Mantenha costelas controladas e suba a carga no plano da escápula. Use amplitude confortável e cadência constante. | Keep your ribs under control and raise the load in line with the shoulder blades. Use a comfortable range and a steady pace. | Mantén las costillas controladas y sube la carga en el plano de la escápula. Usa un recorrido cómodo y un ritmo constante.
Roubar com lombar, encolher trapézio, usar impulso e descer sem controle. | Cheating with the lower back, shrugging, using momentum and lowering without control. | Hacer trampa con la zona lumbar, encoger el trapecio, usar impulso y bajar sin control.
Mantenha cotovelos estáveis e punhos neutros. Suba contraindo bíceps e desça em dois a três segundos. | Keep your elbows still and wrists neutral. Lift squeezing the biceps and lower in two to three seconds. | Mantén los codos estables y las muñecas neutras. Sube contrayendo el bíceps y baja en dos o tres segundos.
Balançar o tronco, levar cotovelos à frente demais, dobrar punhos e encurtar a descida. | Swinging the torso, moving the elbows too far forward, bending the wrists and cutting the lowering short. | Balancear el tronco, llevar los codos demasiado adelante, doblar las muñecas y acortar la bajada.
Abrir cotovelos, usar ombro para empurrar, compensar com lombar e travar articulações com força. | Flaring the elbows, using the shoulders to push, compensating with the lower back and locking the joints hard. | Abrir los codos, usar el hombro para empujar, compensar con la zona lumbar y bloquear las articulaciones con fuerza.
Mantenha um leve dobra no cotovelo durante todo o movimento e abra os braços controlando até sentir alongar o peito. Feche trazendo as mãos uma em direção à outra. | Keep a slight bend in the elbows throughout and open your arms under control until the chest stretches. Close by bringing the hands toward each other. | Mantén una ligera flexión del codo durante todo el movimiento y abre los brazos con control hasta estirar el pecho. Cierra llevando las manos una hacia la otra.
Dobrar e esticar o cotovelo como se fosse um supino, descer além do conforto do ombro e usar impulso pra fechar os braços. | Bending and straightening the elbows as in a press, going past shoulder comfort and using momentum to close the arms. | Doblar y estirar el codo como en un press, bajar más allá de la comodidad del hombro y usar impulso para cerrar los brazos.
Mantenha corpo alinhado da cabeça aos pés (prancha), desça com cotovelos a cerca de 45° do tronco até quase tocar o chão e empurre de volta. | Keep your body in line from head to feet (plank), lower with elbows about 45° from the torso until almost touching the floor and push back up. | Mantén el cuerpo alineado de la cabeza a los pies (plancha), baja con los codos a unos 45° del tronco hasta casi tocar el suelo y empuja de vuelta.
Quadril caindo ou subindo demais, cotovelos totalmente abertos a 90°, amplitude curta e cabeça projetada à frente. | Hips sagging or rising too much, elbows fully flared at 90°, short range and head pushed forward. | Cadera cayendo o subiendo demasiado, codos abiertos a 90°, recorrido corto y cabeza hacia delante.
Deitado, mantenha a lombar levemente apoiada e leve o peso num arco por trás da cabeça, sentindo alongar o peito e o dorsal. Retorne pelo mesmo arco. | Lying down, keep the lower back lightly supported and take the weight in an arc behind your head, feeling the chest and lats stretch. Return along the same arc. | Tumbado, mantén la zona lumbar ligeramente apoyada y lleva el peso en arco detrás de la cabeza, sintiendo el estiramiento del pecho y el dorsal. Vuelve por el mismo arco.
Dobrar demais o cotovelo (vira tríceps francês), arquear a lombar e usar impulso do tronco. | Bending the elbows too much (it becomes a triceps extension), arching the lower back and using momentum. | Doblar demasiado el codo (se vuelve tríceps francés), arquear la zona lumbar y usar impulso del tronco.
Desça com o tronco levemente inclinado à frente até um ângulo confortável no ombro e empurre de volta sem travar o cotovelo com força no topo. | Lower with the torso leaning slightly forward to a comfortable shoulder angle and push back without locking the elbows hard at the top. | Baja con el tronco ligeramente inclinado hasta un ángulo cómodo en el hombro y empuja de vuelta sin bloquear el codo con fuerza arriba.
Descer além do conforto do ombro, deixar os ombros subirem até o pescoço e usar balanço das pernas. | Going past shoulder comfort, letting the shoulders rise to the neck and swinging the legs. | Bajar más allá de la comodidad del hombro, dejar subir los hombros hasta el cuello y balancear las piernas.
Inicie com a barra próxima ao corpo, quadril para trás e coluna neutra. Suba estendendo quadril e joelho juntos, terminando em pé sem hiperestender. | Start with the bar close to the body, hips back and neutral spine. Rise extending hips and knees together, finishing upright without overextending. | Empieza con la barra cerca del cuerpo, cadera atrás y columna neutra. Sube extendiendo cadera y rodillas a la vez, terminando de pie sin hiperextender.
Arredondar a lombar, a barra se afastar do corpo, puxar só com os braços e hiperestender no topo. | Rounding the lower back, letting the bar drift away, pulling only with the arms and overextending at the top. | Redondear la zona lumbar, alejar la barra del cuerpo, tirar solo con los brazos e hiperextender arriba.
Suba na ponta dos pés com amplitude completa, pause no topo e desça controlando até alongar bem a panturrilha. | Rise onto your toes through the full range, pause at the top and lower under control until the calves stretch well. | Sube de puntillas con recorrido completo, haz una pausa arriba y baja con control hasta estirar bien los gemelos.
Fazer repetições curtas e rápidas, usar impulso do quadril e nunca descer abaixo do apoio. | Doing short fast reps, using hip momentum and never lowering below the step. | Hacer repeticiones cortas y rápidas, usar impulso de la cadera y no bajar nunca del apoyo.
Ative o abdômen antes de mover, curve ou estabilize a coluna com controle e evite puxar o pescoço com as mãos. | Brace your abs before moving, curl or stabilize the spine under control and avoid pulling your neck with your hands. | Activa el abdomen antes de moverte, enrolla o estabiliza la columna con control y evita tirar del cuello con las manos.
Puxar o pescoço, usar impulso das pernas ou braços e prender a respiração o treino inteiro. | Pulling the neck, using leg or arm momentum and holding your breath the whole time. | Tirar del cuello, usar impulso de piernas o brazos y contener la respiración todo el tiempo.
Apoie o antebraço estável e mova só o punho ou os dedos, com amplitude completa e controle na volta. | Support your forearm firmly and move only the wrist or fingers, through the full range and with control on the way back. | Apoya el antebrazo estable y mueve solo la muñeca o los dedos, con recorrido completo y control al volver.
Balançar o antebraço inteiro, usar carga alta demais e encurtar a amplitude do punho. | Swinging the whole forearm, going too heavy and cutting the wrist range short. | Balancear todo el antebrazo, usar demasiada carga y acortar el recorrido de la muñeca.
Mantenha o tronco estável e mova só o quadril, contraindo no ponto de maior abertura ou fechamento antes de voltar devagar. | Keep the torso stable and move only the hip, squeezing at the widest or most closed point before returning slowly. | Mantén el tronco estable y mueve solo la cadera, contrayendo en el punto de mayor apertura o cierre antes de volver despacio.
Balançar o tronco, usar impulso e deixar a carga jogar a perna de volta sem controle. | Swinging the torso, using momentum and letting the load throw the leg back without control. | Balancear el tronco, usar impulso y dejar que la carga devuelva la pierna sin control.
Dê o passo mantendo o tronco ereto, desça até o joelho de trás quase tocar o chão e empurre pelo calcanhar da frente pra voltar. | Step with an upright torso, lower until the back knee almost touches the floor and push through the front heel to return. | Da el paso con el tronco erguido, baja hasta que la rodilla de atrás casi toque el suelo y empuja con el talón delantero para volver.
Joelho da frente ultrapassar muito a ponta do pé, perder o equilíbrio lateral e apoiar peso no joelho de trás. | Front knee going far past the toes, losing side balance and resting weight on the back knee. | Rodilla delantera muy por delante de la punta del pie, perder el equilibrio lateral y apoyar peso en la rodilla de atrás.
Mantenha a coluna neutra e o tronco estável, estenda o quadril contraindo o glúteo sem compensar com a lombar. | Keep a neutral spine and stable torso, extend the hip squeezing the glute without compensating with the lower back. | Mantén la columna neutra y el tronco estable, extiende la cadera contrayendo el glúteo sin compensar con la zona lumbar.
Arquear a lombar pra ganhar amplitude, balançar o tronco e usar carga que impede o controle no retorno. | Arching the lower back for more range, swinging the torso and using a load you can't control on the return. | Arquear la zona lumbar para ganar recorrido, balancear el tronco y usar una carga que impide controlar la vuelta.
Ajuste o equipamento ao seu corpo, faça repetições lentas e mantenha amplitude que permita controle e postura estável. | Adjust the equipment to your body, do slow reps and keep a range that allows control and a stable posture. | Ajusta el equipo a tu cuerpo, haz repeticiones lentas y mantén un recorrido que permita control y postura estable.
Aumentar a carga antes de dominar a técnica, usar impulso, encurtar a fase de retorno e ignorar desconforto articular. | Adding load before mastering the technique, using momentum, cutting the return short and ignoring joint discomfort. | Aumentar la carga antes de dominar la técnica, usar impulso, acortar la fase de vuelta e ignorar molestias articulares.
1. Aceitação | 1. Acceptance | 1. Aceptación
Ao entrar ou usar o Mol, você aceita estes termos. Se não concordar, não utilize o aplicativo. | By signing in to or using Mol, you accept these terms. If you do not agree, do not use the app. | Al entrar o usar Mol, aceptas estos términos. Si no estás de acuerdo, no uses la aplicación.
2. Finalidade do serviço | 2. Purpose of the service | 2. Finalidad del servicio
O Mol permite organizar treinos, alimentação, medidas e evolução pessoal. Os recursos são informativos e de organização. | Mol lets you organize workouts, nutrition, measurements and personal progress. Its features are for information and organization. | Mol permite organizar entrenamientos, alimentación, medidas y evolución personal. Las funciones son informativas y de organización.
3. Saúde e segurança | 3. Health and safety | 3. Salud y seguridad
O Mol não substitui diagnóstico, prescrição ou acompanhamento médico, nutricional ou de educação física. Interrompa atividades que causem dor, tontura ou mal-estar e procure um profissional qualificado. | Mol does not replace medical, nutritional or fitness diagnosis, prescription or supervision. Stop any activity that causes pain, dizziness or discomfort and see a qualified professional. | Mol no sustituye el diagnóstico, la prescripción ni el seguimiento médico, nutricional o de educación física. Interrumpe las actividades que causen dolor, mareo o malestar y busca a un profesional cualificado.
4. Sua conta | 4. Your account | 4. Tu cuenta
Você é responsável pela conta Google utilizada, pela exatidão dos dados registrados e por impedir acesso não autorizado ao seu dispositivo. | You are responsible for the Google account you use, for the accuracy of the data you record and for preventing unauthorized access to your device. | Eres responsable de la cuenta de Google utilizada, de la exactitud de los datos registrados y de impedir el acceso no autorizado a tu dispositivo.
5. Uso permitido | 5. Permitted use | 5. Uso permitido
Não use o serviço para violar leis, prejudicar terceiros, tentar acessar contas alheias ou interferir na segurança e disponibilidade do aplicativo. | Do not use the service to break the law, harm others, try to access other people's accounts or interfere with the app's security and availability. | No uses el servicio para violar leyes, perjudicar a terceros, intentar acceder a cuentas ajenas o interferir en la seguridad y disponibilidad de la aplicación.
6. Seus dados e conteúdo | 6. Your data and content | 6. Tus datos y contenido
Os registros inseridos continuam associados à sua conta. Você pode exportá-los ou solicitar a exclusão da conta em Configurações. | The records you enter stay linked to your account. You can export them or request account deletion in Settings. | Los registros introducidos siguen asociados a tu cuenta. Puedes exportarlos o solicitar la eliminación de la cuenta en Ajustes.
7. Disponibilidade | 7. Availability | 7. Disponibilidad
O serviço pode sofrer manutenção, indisponibilidade de rede ou alterações. Recursos podem evoluir sem garantia de funcionamento ininterrupto. | The service may undergo maintenance, network outages or changes. Features may evolve with no guarantee of uninterrupted operation. | El servicio puede sufrir mantenimiento, falta de red o cambios. Las funciones pueden evolucionar sin garantía de funcionamiento ininterrumpido.
8. Responsabilidade | 8. Liability | 8. Responsabilidad
Você decide como aplicar as informações do aplicativo e deve respeitar seus limites e orientações profissionais. Nada nestes termos exclui direitos garantidos pela legislação brasileira. | You decide how to apply the information in the app and must respect your limits and professional advice. Nothing in these terms excludes rights guaranteed by Brazilian law. | Tú decides cómo aplicar la información de la aplicación y debes respetar tus límites y las orientaciones profesionales. Nada en estos términos excluye derechos garantizados por la legislación brasileña.
9. Planos pagos e reembolso | 9. Paid plans and refunds | 9. Planes de pago y reembolso
Hoje o Mol não cobra pelo uso. Se houver planos pagos, valores, renovação e cancelamento serão informados antes da contratação. Em compras feitas pela internet, você pode desistir em até 7 dias a contar da contratação e receber o valor pago de volta (Código de Defesa do Consumidor, art. 49), sem prejuízo de outras condições mais favoráveis informadas na oferta. | Mol is currently free to use. If paid plans are offered, prices, renewal and cancellation will be shown before you sign up. For purchases made online, you may withdraw within 7 days of signing up and get your money back (Brazilian Consumer Protection Code, art. 49), without prejudice to more favorable conditions stated in the offer. | Hoy Mol no cobra por su uso. Si hay planes de pago, los precios, la renovación y la cancelación se informarán antes de la contratación. En compras hechas por internet, puedes desistir en hasta 7 días desde la contratación y recibir la devolución del importe pagado (Código de Defensa del Consumidor de Brasil, art. 49), sin perjuicio de otras condiciones más favorables informadas en la oferta.
10. Inteligência artificial | 10. Artificial intelligence | 10. Inteligencia artificial
As respostas do assistente são geradas por IA, podem conter erros e não são orientação médica, nutricional ou esportiva. | The assistant's answers are generated by AI, may contain errors and are not medical, nutritional or sports advice. | Las respuestas del asistente son generadas por IA, pueden contener errores y no son orientación médica, nutricional ni deportiva.
11. Créditos e licenças | 11. Credits and licenses | 11. Créditos y licencias
Dados de alimentos: Open Food Facts (licença ODbL). Textos de consulta: Wikipédia (CC BY-SA). Ícones: Lucide (licença ISC). Ilustrações do Mol e dos mascotes: obra própria, todos os direitos reservados. | Food data: Open Food Facts (ODbL license). Reference texts: Wikipedia (CC BY-SA). Icons: Lucide (ISC license). Mol and mascot illustrations: original work, all rights reserved. | Datos de alimentos: Open Food Facts (licencia ODbL). Textos de consulta: Wikipedia (CC BY-SA). Iconos: Lucide (licencia ISC). Ilustraciones de Mol y de las mascotas: obra propia, todos los derechos reservados.
12. Lei aplicável e foro | 12. Governing law and venue | 12. Ley aplicable y jurisdicción
Estes termos seguem a lei brasileira. Fica eleito o foro do domicílio do consumidor para resolver conflitos. | These terms are governed by Brazilian law. Disputes will be settled in the courts of the consumer's place of residence. | Estos términos se rigen por la ley brasileña. Los conflictos se resolverán en los tribunales del domicilio del consumidor.
13. Alterações e contato | 13. Changes and contact | 13. Cambios y contacto
Mudanças relevantes serão apresentadas com nova data de atualização. Dúvidas podem ser encaminhadas pelo e-mail {}. | Relevant changes will be shown with a new update date. Questions can be sent to {}. | Los cambios relevantes se presentarán con nueva fecha de actualización. Las dudas pueden enviarse a {}.
Mudanças relevantes serão apresentadas com nova data de atualização. Dúvidas podem ser encaminhadas pelo canal de suporte informado no aplicativo. | Relevant changes will be shown with a new update date. Questions can be sent through the support channel shown in the app. | Los cambios relevantes se presentarán con nueva fecha de actualización. Las dudas pueden enviarse por el canal de soporte indicado en la aplicación.
1. Dados tratados | 1. Data we process | 1. Datos tratados
Tratamos identificação da conta Google, e-mail, foto, preferências, treinos, alimentação, medidas, fotos corporais e demais informações que você decide registrar. | We process your Google account identification, email, photo, preferences, workouts, nutrition, measurements, body photos and other information you choose to record. | Tratamos la identificación de la cuenta de Google, correo, foto, preferencias, entrenamientos, alimentación, medidas, fotos corporales y demás información que decidas registrar.
2. Finalidades | 2. Purposes | 2. Finalidades
Usamos os dados para autenticar sua conta, salvar e sincronizar registros, personalizar metas, produzir resumos de evolução, manter segurança e atender solicitações do usuário. | We use the data to authenticate your account, save and sync records, personalize goals, produce progress summaries, maintain security and handle user requests. | Usamos los datos para autenticar tu cuenta, guardar y sincronizar registros, personalizar metas, producir resúmenes de evolución, mantener la seguridad y atender solicitudes del usuario.
3. Dados de saúde | 3. Health data | 3. Datos de salud
Medidas, alimentação, fotos e atividade física podem revelar informações sensíveis. O tratamento ocorre para fornecer as funcionalidades solicitadas por você e deve ser interrompido pela exclusão desses registros ou da conta quando você não desejar mantê-los. | Measurements, nutrition, photos and physical activity may reveal sensitive information. It is processed to provide the features you request, and processing must stop when you delete those records or your account if you no longer want to keep them. | Las medidas, la alimentación, las fotos y la actividad física pueden revelar información sensible. El tratamiento se realiza para ofrecer las funciones que solicitas y debe interrumpirse con la eliminación de esos registros o de la cuenta cuando no quieras mantenerlos.
4. Consentimento | 4. Consent | 4. Consentimiento
Para os dados de saúde e para o envio ao assistente, pedimos sua concordância com uma caixa de seleção na entrada. Você pode revogá-la a qualquer momento excluindo os registros ou a conta em Configurações. | For health data and for sending data to the assistant, we ask for your agreement with a checkbox when you sign in. You can withdraw it at any time by deleting the records or the account in Settings. | Para los datos de salud y para el envío al asistente, pedimos tu consentimiento con una casilla al entrar. Puedes revocarlo en cualquier momento eliminando los registros o la cuenta en Ajustes.
5. Serviços utilizados | 5. Services used | 5. Servicios utilizados
Autenticação e armazenamento utilizam serviços Google Firebase. O assistente envia suas mensagens, arquivos anexados e o contexto necessário ao Google Gemini para gerar as respostas. A busca de alimentos passa pelo Cloudflare e consulta o Open Food Facts, e consultas de conhecimento podem usar a Wikipédia. Com os lembretes ligados, os horários, os dias e nomes das suas rotinas e o endereço de aviso do aparelho ficam no Cloudflare para avisar com o app fechado, e o aviso passa pelo serviço de notificações do seu navegador (Google, Apple, Mozilla ou Microsoft); desligar os lembretes ou excluir a conta apaga esses dados. Esses fornecedores podem processar dados técnicos de conexão conforme seus próprios termos e medidas de segurança. | Authentication and storage use Google Firebase services. The assistant sends your messages, attached files and the necessary context to Google Gemini to generate answers. Food search goes through Cloudflare and queries Open Food Facts, and knowledge lookups may use Wikipedia. With reminders on, the times, the days and names of your routines and the device's notification address are stored on Cloudflare to notify you with the app closed, and the notification goes through your browser's push service (Google, Apple, Mozilla or Microsoft); turning reminders off or deleting your account erases this data. These providers may process technical connection data under their own terms and security measures. | La autenticación y el almacenamiento utilizan servicios de Google Firebase. El asistente envía tus mensajes, archivos adjuntos y el contexto necesario a Google Gemini para generar las respuestas. La búsqueda de alimentos pasa por Cloudflare y consulta Open Food Facts, y las consultas de conocimiento pueden usar Wikipedia. Con los recordatorios activados, los horarios, los días y nombres de tus rutinas y la dirección de aviso del dispositivo quedan en Cloudflare para avisar con la aplicación cerrada, y el aviso pasa por el servicio de notificaciones de tu navegador (Google, Apple, Mozilla o Microsoft); desactivar los recordatorios o eliminar la cuenta borra esos datos. Estos proveedores pueden procesar datos técnicos de conexión según sus propios términos y medidas de seguridad.
6. Dados técnicos | 6. Technical data | 6. Datos técnicos
Para suporte e correção de falhas guardamos seu e-mail, nome, página em uso, aparelho/navegador e mensagens de erro. Os registros de erro são apagados em 90 dias. | For support and bug fixing we store your email, name, page in use, device/browser and error messages. Error records are deleted within 90 days. | Para soporte y corrección de fallos guardamos tu correo, nombre, página en uso, dispositivo/navegador y mensajes de error. Los registros de error se eliminan en 90 días.
7. Transferência internacional | 7. International transfer | 7. Transferencia internacional
Google (Firebase, Gemini) e Cloudflare podem tratar dados fora do Brasil, com as garantias previstas na LGPD (art. 33). | Google (Firebase, Gemini) and Cloudflare may process data outside Brazil, with the safeguards set out in the LGPD (art. 33). | Google (Firebase, Gemini) y Cloudflare pueden tratar datos fuera de Brasil, con las garantías previstas en la LGPD (art. 33).
8. Compartilhamento | 8. Sharing | 8. Cesión de datos
Não vendemos seus dados. Eles podem ser compartilhados com prestadores necessários à operação, por obrigação legal ou para proteger direitos e segurança. | We do not sell your data. It may be shared with providers needed to run the service, due to a legal obligation or to protect rights and security. | No vendemos tus datos. Pueden compartirse con proveedores necesarios para la operación, por obligación legal o para proteger derechos y seguridad.
9. Armazenamento e retenção | 9. Storage and retention | 9. Almacenamiento y conservación
Os dados permanecem vinculados à conta enquanto ela estiver ativa ou pelo período necessário ao serviço e às obrigações legais. Registros excluídos podem permanecer temporariamente em cópias de segurança. | Data stays linked to your account while it is active or for the period needed by the service and legal obligations. Deleted records may remain temporarily in backups. | Los datos permanecen vinculados a la cuenta mientras esté activa o durante el período necesario para el servicio y las obligaciones legales. Los registros eliminados pueden permanecer temporalmente en copias de seguridad.
10. Segurança | 10. Security | 10. Seguridad
Aplicamos autenticação e regras de acesso por usuário, mas nenhum sistema conectado à internet elimina todos os riscos. Proteja sua conta Google e seu dispositivo. | We apply authentication and per-user access rules, but no internet-connected system removes every risk. Protect your Google account and your device. | Aplicamos autenticación y reglas de acceso por usuario, pero ningún sistema conectado a internet elimina todos los riesgos. Protege tu cuenta de Google y tu dispositivo.
11. Seus direitos | 11. Your rights | 11. Tus derechos
Você pode acessar, corrigir, exportar e excluir dados pelas telas do aplicativo. Também pode solicitar informações sobre tratamento, revogar consentimentos aplicáveis e exercer direitos previstos na LGPD. | You can access, correct, export and delete data on the app's screens. You can also request information about processing, withdraw applicable consents and exercise the rights set out in the LGPD. | Puedes acceder, corregir, exportar y eliminar datos desde las pantallas de la aplicación. También puedes solicitar información sobre el tratamiento, revocar consentimientos aplicables y ejercer los derechos previstos en la LGPD.
12. Crianças e adolescentes | 12. Children and teenagers | 12. Niños y adolescentes
O Mol não é direcionado a crianças. Menores de idade devem utilizar o serviço somente com participação e autorização do responsável legal. | Mol is not aimed at children. Minors should use the service only with the participation and permission of their legal guardian. | Mol no está dirigido a niños. Los menores de edad deben usar el servicio solo con la participación y autorización de su responsable legal.
13. Controlador e encarregado | 13. Controller and data protection officer | 13. Responsable y delegado de protección de datos
O controlador é o responsável pelo Mol/marca que oferece o serviço; o encarregado (DPO) atende pelo e-mail de contato abaixo. | The controller is the party responsible for Mol or the brand offering the service; the data protection officer (DPO) can be reached at the contact email below. | El responsable es quien responde por Mol o la marca que ofrece el servicio; el delegado de protección de datos (DPO) atiende en el correo de contacto indicado abajo.
14. Contato e alterações | 14. Contact and changes | 14. Contacto y cambios
Solicitações de privacidade devem usar o e-mail {}. Alterações relevantes terão nova data e serão comunicadas de forma adequada. | Privacy requests must use the email {}. Relevant changes will have a new date and will be properly announced. | Las solicitudes de privacidad deben usar el correo {}. Los cambios relevantes tendrán nueva fecha y se comunicarán de forma adecuada.
Solicitações de privacidade devem usar o canal de suporte informado no aplicativo. Alterações relevantes terão nova data e serão comunicadas de forma adequada. | Privacy requests must use the support channel shown in the app. Relevant changes will have a new date and will be properly announced. | Las solicitudes de privacidad deben usar el canal de soporte indicado en la aplicación. Los cambios relevantes tendrán nueva fecha y se comunicarán de forma adecuada.
`;
export const CONTENT_ROWS = TEXT.trim().split('\n').map(line => line.split(' | '));

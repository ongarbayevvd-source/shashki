// Үш тіл: кілт — қазақша мәтін. Жол: қазақша | орысша | ағылшынша
const RAW = `
Шашки|Шашки|Shashki
Көліктердің арасынан тиіп кетпей өт: неғұрлым жақын өтсең, соғұрлым көп ұпай.|Проскакивай между машинами, не задевая их: чем ближе проход, тем больше очков.|Weave through traffic without touching it: the closer the pass, the bigger the score.
Айдау|Поехали|Drive
Баптау|Настройки|Settings
Қалай ойнау|Как играть|How to play
Жетістіктер|Достижения|Goals
Толық экран|Во весь экран|Full screen
Режим: мәреге дейін|Режим: до финиша|Mode: to the finish
Режим: шексіз|Режим: бесконечный|Mode: endless
Дос қосу|Добавить друга|Add a friend
Досты алып тастау|Убрать друга|Remove friend
Сигнал|Сигнал|Horn
Камера|Камера|Camera
Кідірту|Пауза|Pause
Кідіріс|Пауза|Paused
Жалғастыру|Продолжить|Resume
Қайта бастау|Заново|Restart
Мәзір|Меню|Menu
Қайтадан|Ещё раз|Again
Келесі трасса|Следующая трасса|Next route
Дайын|Готово|Done
Солға|Влево|Left
Оңға|Вправо|Right
Беріліс жоғары|Передача вверх|Gear up
Беріліс төмен|Передача вниз|Gear down
Тежеу|Тормоз|Brake
Газ|Газ|Gas
Турбо|Турбо|Turbo
Руль|Руль|Steering wheel
Алдыңғы көлік|Предыдущая машина|Previous car
Келесі көлік|Следующая машина|Next car
Тіл|Язык|Language
км/сағ|км/ч|km/h
км|км|km
м|м|m
с|с|s
айн ×1000|об ×1000|rpm ×1000
турбо|турбо|turbo
Дос|Друг|Friend
ұпай|очков|pts
Жусан жазығы|Полынная равнина|Wormwood Plain
Кең дала, сирек көш|Широкая степь, мало машин|Open steppe, light traffic
Тұзды көл|Солёное озеро|Salt Lake
Қызғылт су, ақ кристалдар|Розовая вода, белые кристаллы|Pink water, white crystals
Алмалы баурай|Яблоневые склоны|Apple Slopes
Қарсы ағын бар|Есть встречный поток|Oncoming traffic
Тас орман|Каменный лес|Stone Forest
Тас мұнаралар, тығыз көш|Каменные башни, плотный поток|Rock towers, heavy traffic
Шұғыла асуы|Перевал сияния|Aurora Pass
Түн, ең жоғары жылдамдық|Ночь, самая высокая скорость|Night, highest speed
Аязды жота|Морозный хребет|Frost Ridge
Қыс, жол тайғақ|Зима, скользкая дорога|Winter, slippery road
Жорға|Жорга|Zhorga
Қыран|Кыран|Kyran
Нар|Нар|Nar
Қосулы|Вкл|On
Өшірулі|Выкл|Off
Жоқ|Нет|None
Қалыпты|Обычно|Normal
Жүргізу|Управление|Driving
Беріліс қорабы|Коробка передач|Gearbox
Автомат|Автомат|Automatic
Механика|Механика|Manual
Авто газ|Автогаз|Auto gas
Телефондағы басқару|Управление на телефоне|Phone steering
Батырма|Кнопки|Buttons
Наклон|Наклон|Tilt
Наклон сезімталдығы|Чувствительность наклона|Tilt sensitivity
Руль сезімталдығы|Чувствительность руля|Steering sensitivity
Баяу|Медленно|Slow
Жылдам|Быстро|Fast
Жолға түзелуге көмек|Помощь в выравнивании|Straightening assist
Салон|Салон|Cockpit
Капот|Капот|Hood
Сырттан|Снаружи|Chase
Үстінен|Сверху|Top
Менің көлігім|Моя машина|My car
Көлік|Машина|Car
Машина түсі|Цвет машины|Car colour
Көгілдір|Бирюзовый|Teal
Қызыл|Красный|Red
Ақ|Белый|White
Күлгін|Фиолетовый|Purple
Қара|Чёрный|Black
Көк|Синий|Blue
Сары|Жёлтый|Yellow
Ең жоғары жылдамдық|Максимальная скорость|Top speed
Үдеу күші|Разгон|Acceleration
Ракета|Ракета|Rocket
Турбо күші|Сила турбо|Turbo power
Әлсіз|Слабо|Weak
Күшті|Сильно|Strong
Тежегіш|Тормоза|Brakes
Жұмсақ|Мягко|Soft
Қатты|Жёстко|Hard
Жолға жабысу|Сцепление|Grip
Тайғақ|Скользко|Slippery
Мықты|Цепко|Sticky
Фара|Фары|Headlights
Жақын|Ближний|Low beam
Алыс|Дальний|High beam
Басқа көліктер|Другие машины|Traffic
Саны|Количество|Amount
Аз|Мало|Few
Көп|Много|Many
Жылдамдығы|Скорость|Speed
Құтырыншақтар|Лихачи|Reckless drivers
Озу мен жолақ ауыстыру|Обгоны и перестроения|Overtaking and lane changes
Қарсы ағын|Встречный поток|Oncoming lanes
Трассанікі|Как на трассе|Route default
Бар|Есть|Yes
Қасымда жарысатын дос|Друг едет рядом|Friend races beside me
Достың шашкасы|Друг играет в шашки|Friend weaving
Камера сезімі|Ощущение камеры|Camera feel
Бас қозғалысы|Движение головы|Head motion
Толық|Полностью|Full
Газ басқанда көрініс|Вид при разгоне|View when accelerating
Кеңейеді|Расширяется|Widens
Жақындайды|Приближается|Zooms in
Өзгермейді|Не меняется|Unchanged
Жол|Дорога|Road
Мезгіл|Сезон|Season
Жаз|Лето|Summer
Күз|Осень|Autumn
Қыс|Зима|Winter
Уақыт|Время|Time
Күндіз|День|Day
Кеш|Вечер|Dusk
Түн|Ночь|Night
Ауа райы|Погода|Weather
Мезгілге сай|По сезону|By season
Ашық|Ясно|Clear
Жаңбыр|Дождь|Rain
Қар|Снег|Snow
Түн қараңғылығы|Темнота ночи|Night darkness
Жарықтау|Светлее|Lighter
Қараңғы|Темно|Dark
Өте қараңғы|Очень темно|Very dark
Соққы|Авария|Crashes
Өлмейтін режим|Бессмертный режим|Immortal mode
200+ км/сағ соққанда ұшу|Вылет при ударе 200+ км/ч|Ejection at 200+ km/h
Телефон дірілі|Вибрация телефона|Phone vibration
Көрініс|Изображение|Display
Айналар|Зеркала|Mirrors
Үшеуі|Все три|All three
Тек ортаңғы|Только среднее|Centre only
Экран жарықтығы|Яркость экрана|Screen brightness
Көзге жұмсақ|Мягкая для глаз|Easy on the eyes
Жарығырақ|Ярче|Brighter
FPS көрсеткіші|Счётчик FPS|FPS counter
Графика|Графика|Graphics
Төмен|Низкая|Low
Авто|Авто|Auto
Жоғары|Высокая|High
Дыбыс|Звук|Sound
Жалпы дыбыс|Общая громкость|Volume
Ақырын|Тихо|Quiet
Толық дауыс|Громко|Loud
Қозғалтқыш|Двигатель|Engine
Глушитель отстрелі|Отстрелы выхлопа|Exhaust pops
Әуен|Музыка|Music
Айналым тым жоғары|Слишком высокие обороты|Revs too high
Белдік тақпапты!|Ремень не пристёгнут!|No seat belt!
Дос қосылды|Друг рядом|Friend joined
Дос кетті|Друг уехал|Friend left
Наклон датчигі жауап бермеді, руль қосылды. Ойынды телефон браузерінде не орнатылған қолданбада аш.|Датчик наклона не ответил, включён руль. Открой игру в браузере телефона или как приложение.|The tilt sensor did not respond, so the wheel is on. Open the game in the phone browser or as an installed app.
Телефонды руль сияқты бұр|Поворачивай телефон как руль|Turn the phone like a wheel
Көлік жөнделді|Машина починена|Car repaired
{0} метр ұштың|Полёт: {0} м|You flew {0} metres
Соққан жылдамдық|Скорость удара|Impact speed
Ұшу рекорды|Рекорд полёта|Flight record
Жаңа рекорд!|Новый рекорд!|New record!
Сапар бітті|Поездка окончена|Run over
Үздік жол|Лучшая дистанция|Best distance
Қашықтық|Дистанция|Distance
{0} (мақсат {1})|{0} (цель {1})|{0} (target {1})
Үздік|Лучшее|Best
Соғылу|Столкновения|Collisions
{0} рет|{0}|{0}
жоқ, таза өттің|нет, чистый проезд|none, clean run
Машина сынды|Машина разбита|Car wrecked
Мәреге жеттің!|Финиш!|Finished!
Доспен жарыс|Гонка с другом|Race with friend
дос бірінші келді|друг был первым|your friend won
сен бірінші келдің|победа за тобой|you won
0–100 км/сағ|0–100 км/ч|0–100 km/h
Ұпай|Очки|Score
Үздік ұпай|Лучшие очки|Best score
Өлмейтін режим: рекорд сақталмайды|Бессмертный режим: рекорды не сохраняются|Immortal mode: records are not saved
Жетістік:|Достижение:|Goal reached:
Алғашқы мәре|Первый финиш|First finish
Кез келген трассаны бітір|Пройди любую трассу|Finish any route
Мінсіз|Безупречно|Spotless
Бірде-бір рет соғылмай мәреге жет|Дойди до финиша без столкновений|Finish without a single collision
Жылдамдық шегі|Предел скорости|Speed limit
300 км/сағ-қа жет|Разгонись до 300 км/ч|Reach 300 km/h
Шашкист|Шашист|Weaver
Жүз озу|Сотня обгонов|Hundred passes
Барлығы 100 көліктен оз|Обгони всего 100 машин|Overtake 100 cars in total
Достан озық|Быстрее друга|Faster than a friend
Доспен жарысып, бірінші кел|Приди на финиш раньше друга|Reach the finish before your friend
Ұзақ сапар|Долгая дорога|Long haul
Шексіз режимде 10 км жүр|Проедь 10 км в бесконечном режиме|Drive 10 km in endless mode
Космонавт|Космонавт|Astronaut
Соғысқанда 150 метр ұш|Улети на 150 метров при аварии|Fly 150 metres in a crash
Жүз шақырым|Сто километров|Hundred kilometres
Барлығы 100 км жүр|Проедь всего 100 км|Drive 100 km in total
Орындалды|Выполнено|Reached
Компьютер|Компьютер|Computer
Газ, тежеу, руль|Газ, тормоз, руль|Gas, brake, steering
Беріліс ауыстыру (механика)|Переключение передач (механика)|Shift gears (manual)
Қол тежегіші|Ручной тормоз|Handbrake
Бос орын|Пробел|Space
Сигнал: алдағы көлік жол береді|Сигнал: машина впереди уступит|Horn: the car ahead gives way
Фараны ауыстыру|Ближний / дальний свет|Low / high beam
Досты қосу, алып тастау|Добавить / убрать друга|Add / remove friend
Камераны ауыстыру|Сменить камеру|Change camera
Телефон|Телефон|Phone
Газ, тежеу, турбо, сигнал батырмалары экранның астында. Баптаудан рульдің орнына батырманы не наклонды таңдауға болады.|Кнопки газа, тормоза, турбо и сигнала внизу экрана. В настройках вместо руля можно выбрать кнопки или наклон.|Gas, brake, turbo and horn buttons are at the bottom of the screen. In settings you can swap the wheel for buttons or tilt.
Наклон: телефонды екі қолмен ұстап, руль сияқты бұр. Түзу ұстасаң, көлік түзу жүреді.|Наклон: держи телефон двумя руками и поворачивай как руль. Держишь ровно, машина едет прямо.|Tilt: hold the phone with both hands and turn it like a wheel. Keep it level and the car goes straight.
Джойстик|Геймпад|Gamepad
Сол стик: руль, RT: газ, LT: тежеу, A: турбо, B: қол тежегіші, X: сигнал, Y: камера, LB / RB: беріліс.|Левый стик: руль, RT: газ, LT: тормоз, A: турбо, B: ручник, X: сигнал, Y: камера, LB / RB: передачи.|Left stick: steer, RT: gas, LT: brake, A: turbo, B: handbrake, X: horn, Y: camera, LB / RB: gears.
Ұпай мен комбо|Очки и комбо|Score and combo
200 км/сағ-тан асқанда соқсаң, ойын бітеді. Баптаудағы «Өлмейтін режим» қосулы болса, бітпейді.|Удар на скорости выше 200 км/ч заканчивает заезд. С «Бессмертным режимом» в настройках не заканчивает.|A crash above 200 km/h ends the run, unless Immortal mode is on in settings.
Телефонға орнату|Установка на телефон|Install on a phone
Android: Chrome мәзірі → «Басты экранға қосу». iPhone: Safari-де «Бөлісу» → «Басты экранға қосу». Содан кейін интернетсіз де ашылады.|Android: меню Chrome → «Добавить на главный экран». iPhone: в Safari «Поделиться» → «На экран „Домой“». После этого игра работает и без интернета.|Android: Chrome menu → Add to Home screen. iPhone: in Safari, Share → Add to Home Screen. After that it also works offline.
Мотор дыбысы|Звук мотора|Engine sound
Полиция|Полиция|Police
Картаның ауысуы|Смена карты|Map change
1 минут сайын|Каждую минуту|Every minute
2 минут сайын|Каждые 2 минуты|Every 2 minutes
Ауыспайды|Не меняется|Off
{0} рет жақын өт|Пройди близко {0} раз|Pass close {0} times
250 км/сағ-тан асырып {0} секунд жүр|Держи больше 250 км/ч {0} секунд|Stay above 250 km/h for {0} seconds
Комбоны ×{0} қыл|Доведи комбо до ×{0}|Reach combo ×{0}
{0} көліктен оз|Обгони {0} машин|Overtake {0} cars
{0} км соғылмай жүр|Проедь {0} км без удара|Drive {0} km without a crash
Қарсы жақтағы {0} көліктің жанынан өт|Пройди мимо {0} встречных машин|Pass {0} oncoming cars
Тапсырма орындалды|Задание выполнено|Task done
Жаңадан бастаған|Новичок|Beginner
Жүргізуші|Водитель|Driver
Жүйрік|Гонщик|Racer
Лихач|Лихач|Daredevil
Трасса аңызы|Легенда трассы|Road legend
Жаңа деңгей:|Новый уровень:|New rank:
Жаңа карта:|Новая карта:|New map:
Полиция! Алыстап кет немесе жарты минут ұстатпа|Полиция! Оторвись или продержись полминуты|Police! Pull away or hold out for half a minute
Полиция ұстады: ұпайдың жартысы кетті|Полиция поймала: половина очков сгорела|Caught: half of your points are gone
Полициядан құтылдың|Ты ушёл от полиции|You lost the police
Комбоны ×5-ке жеткіз|Доведи комбо до ×5|Reach combo ×5
Барлық жол|Все дороги|Every road
Барлық трассаны бітір|Пройди все трассы|Finish every route
Көліктің жанынан 1 метрден жақын өтсең, бір нүкте жанады. Үш нүкте сайын ұпай көбейткіші бір саты өседі: ×2, ×3, ×10-ға дейін. 6 секунд жақын өтпесең не соғылсаң, комбо басынан басталады.|Пройди ближе 1 метра от машины, и загорится точка. Каждые три точки поднимают множитель очков на ступень: ×2, ×3 и так до ×10. Если 6 секунд не проходить близко или врезаться, комбо начинается заново.|Pass within 1 metre of a car and a dot lights up. Every three dots raise the score multiplier one step: ×2, ×3, up to ×10. Go 6 seconds without a close pass, or crash, and the combo starts over.
Әр минут сайын туннельден өтесің, арғы жағында жаңа карта. Комбо ×4-ке жеткенде полиция қууы мүмкін: 130 метр алыстап кетсең немесе жарты минут ұстатпасаң, бонус аласың.|Каждую минуту ты проезжаешь туннель, а за ним новая карта. При комбо ×4 может погнаться полиция: оторвись на 130 метров или продержись полминуты и получишь бонус.|Every minute you drive through a tunnel and come out on a new map. At combo ×4 the police may chase you: get 130 metres away or hold out for half a minute to earn a bonus.
Көліктің қасынан 1 метрден жақын өт: нүкте жанады|Пройди ближе 1 метра от машины: загорится точка|Pass within 1 metre of a car to light a dot
Үлкен қала|Большой город|Big City
Көшелер, парктер, көпірлер|Улицы, парки, мосты|Streets, parks, bridges
Теңіз жағасы|Берег моря|Sea Coast
Жартас, толқын, пальмалар|Скалы, волны, пальмы|Cliffs, waves, palms
Қуатты бизнес-седан, V8|Мощный бизнес-седан, V8|Powerful business saloon, V8
Керуен|Керуен|Keruen
Жүйрік универсал, V8|Быстрый универсал, V8|Fast estate, V8
Трек спорткары, 9000 айналым|Трековый спорткар, 9000 оборотов|Track sports car, 9000 rpm
Төртбұрыш внедорожник, V8|Квадратный внедорожник, V8|Boxy off-roader, V8
өңделген|обработан|edited`;
const LANGS = ['kk', 'ru', 'en'], D = new Map(RAW.trim().split('\n').map(l => { const a = l.split('|'); return [a[0], a]; }));
let n = 0; export const miss = new Set(), dict = D;
export const tt = (s, ...a) => { const r = D.get(s); if (!r) miss.add(s); return a.reduce((q, v, i) => q.replace(`{${i}}`, v), r ? r[n] : s); };
const nodes = [], attrs = [];
export function scan(root) { // беттегі тұрақты мәтіндерді бір рет жинап алады
  const w = document.createTreeWalker(root, 4); while (w.nextNode()) { const q = w.currentNode, k = q.nodeValue.trim(); if (k && q.parentElement.tagName !== 'SCRIPT' && D.has(k)) nodes.push([q, k]); }
  for (const e of root.querySelectorAll('[aria-label],[title]')) for (const a of ['aria-label', 'title']) { const k = e.getAttribute(a); if (k && D.has(k)) attrs.push([e, a, k]); }
}
export function setLang(l) { n = Math.max(0, LANGS.indexOf(l)); document.documentElement.lang = LANGS[n]; document.title = tt('Шашки'); for (const [q, k] of nodes) q.nodeValue = tt(k); for (const [e, a, k] of attrs) e.setAttribute(a, tt(k)); }

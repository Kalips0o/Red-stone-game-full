import type { GameLanguage } from '@/store/settings/settings.store'

interface LocalizedCardText {
  /** Clean display label for the ribbon (keeps proper technology names). */
  label: string
  ru: string
  en: string
}

const CARD_TEXT: Record<string, LocalizedCardText> = {
  HTML: {
    label: 'HTML',
    ru: 'Архитектор веба, возводящий каркас миров пиксель за пикселем!',
    en: 'Architect of the web, building the framework of worlds pixel by pixel!',
  },
  CSS: {
    label: 'CSS',
    ru: 'Повелевает стилями веба, создавая безупречную вёрстку и чарующие анимации.',
    en: 'Bends the rules of the web, crafting flawless layouts and mesmerizing animations.',
  },
  'Tailwind CSS': {
    label: 'Tailwind',
    ru: 'Укрощает утилитарные классы, создавая яркий дизайн в мгновение ока.',
    en: 'Harnesses utility classes to create stunning designs in the blink of an eye.',
  },
  Webpack: {
    label: 'Webpack',
    ru: 'Мастер сборки и оптимизации. Превращает хаос кода в порядок и скорость.',
    en: 'Master of bundling and optimization. Turns chaos into order and speed.',
  },
  JavaScript: {
    label: 'JavaScript',
    ru: 'Владеет силой живого кода, творя интерактивную магию и дерзкие задумки.',
    en: 'Harnesses dynamic code to conjure interactive magic and whimsical creations.',
  },
  'Vs Code': {
    label: 'VS Code',
    ru: 'Мастер кода и творчества. Раскрывает силу разработчика острыми инструментами.',
    en: 'Master of code and creativity. Unlocks every developer’s power with sharp tools.',
  },
  Webstorm: {
    label: 'WebStorm',
    ru: 'Хранитель кода и ясности. Уверенно ведёт сквозь самые сложные проекты.',
    en: 'Guardian of code and clarity. Navigates complex projects with precision.',
  },
  'Node.js': {
    label: 'Node.js',
    ru: 'Мастер серверной магии. Питает приложения скоростью и безотказной мощью.',
    en: 'Master of server-side magic. Powers apps with speed and smooth precision.',
  },
  Redux: {
    label: 'Redux',
    ru: 'Мастер управления состоянием. Выстраивает потоки данных в чёткий порядок.',
    en: 'Master of state management. Organizes complex data flows with iron order.',
  },
  Svelte: {
    label: 'Svelte',
    ru: 'Мастер реактивного дизайна. Легко создаёт плавные и живые интерфейсы.',
    en: 'Master of reactive design. Crafts smooth, dynamic interfaces with ease.',
  },
  Vue: {
    label: 'Vue',
    ru: 'Мастер простоты и изящества. Творит реактивные интерфейсы с ясностью.',
    en: 'Master of simplicity and elegance. Crafts reactive UIs with clarity.',
  },
  React: {
    label: 'React',
    ru: 'Архитектор будущего веба. Собирает живые компоненты с гибкостью.',
    en: 'Architect of the web’s future. Builds dynamic components with unmatched flexibility.',
  },
  Nginx: {
    label: 'Nginx',
    ru: 'Защитник веба. Гарантирует скорость, устойчивость и защиту в любой сети.',
    en: 'Protector of the web. Ensures speed, stability, and security across networks.',
  },
  Gatsby: {
    label: 'Gatsby',
    ru: 'Первопроходец веба. Собирает молниеносные сайты на передовых технологиях.',
    en: 'Pioneer of the modern web. Crafts blazing-fast sites with sharp technology.',
  },
  Astro: {
    label: 'Astro',
    ru: 'Навигатор космического веба. Создаёт сверхлёгкие страницы со звёздной точностью.',
    en: 'Navigator of the cosmic web. Crafts ultra-light pages with stellar precision.',
  },
  'Nuxt.js': {
    label: 'Nuxt.js',
    ru: 'Мастер универсального рендера. Превращает идеи в быстрые приложения.',
    en: 'Master of universal rendering. Turns ideas into fast apps with smooth routes.',
  },
  TypeScript: {
    label: 'TypeScript',
    ru: 'Мастер строгих типов. Превращает код в надёжные системы с точностью.',
    en: 'Master of type safety. Transforms code into robust apps with clarity.',
  },
  'Next.js': {
    label: 'Next.js',
    ru: 'Первопроходец рубежей веба. Покоряет цифровой мир скоростью и точностью.',
    en: 'Pioneer of the web frontier. Navigates the digital realm with speed and precision.',
  },
  Prisma: {
    label: 'Prisma',
    ru: 'Хранитель гармонии данных. Сплетает прочные связи и озаряет пути.',
    en: 'Guardian of data harmony. Weaves seamless connections and illuminates paths.',
  },
  'Nest.js': {
    label: 'Nest.js',
    ru: 'Защитник модульности. Строит мощные приложения с изяществом и структурой.',
    en: 'Protector of modularity. Builds robust apps with structure and elegance.',
  },
  'Three js': {
    label: 'Three.js',
    ru: 'Мастер 3D-чар. Превращает воображение в живые миры из света и геометрии.',
    en: 'Master of 3D enchantments. Crafts immersive worlds of light and geometry.',
  },
  Bootstrap: {
    label: 'Bootstrap',
    ru: 'Зодчий адаптивного дизайна. Превращает эскизы в стройные интерфейсы.',
    en: 'Master builder of responsive designs. Turns visions into sleek interfaces.',
  },
  SCSS: {
    label: 'SCSS',
    ru: 'Ткач изящных стилей. Превращает обычный CSS в мощную магию.',
    en: 'Weaver of elegant styles. Turns plain CSS into maintainable magic.',
  },
  Gulp: {
    label: 'Gulp',
    ru: 'Мастер автоматизации. Ускоряет сборку неудержимым потоком задач.',
    en: 'Master of automation. Speeds up builds with relentless flow and ease.',
  },
  'Backbone.js': {
    label: 'Backbone.js',
    ru: 'Страж структуры и простоты. Даёт прочную опору там, где она нужнее всего.',
    en: 'Protector of structure and simplicity. Gives strength where it matters most.',
  },
  Foundation: {
    label: 'Foundation',
    ru: 'Архитектор адаптивных сеток. Закладывает незыблемую основу интерфейсов.',
    en: 'Architect of responsive frameworks. Lays mobile-first ground with stability.',
  },
  'Ember.js': {
    label: 'Ember.js',
    ru: 'Хранитель строгих соглашений. Куёт мощные и устойчивые приложения.',
    en: 'Guardian of structured frameworks. Forges stable apps by proven conventions.',
  },
  'Alpine.js': {
    label: 'Alpine.js',
    ru: 'Мастер лаконичной магии. Стремительно собирает реактивные блоки без лишнего.',
    en: 'Master of minimal magic. Moves swiftly, building reactive parts with ease.',
  },
  'D3.js': {
    label: 'D3.js',
    ru: 'Ткач визуальных чудес. Превращает сухие данные в живые графики.',
    en: 'Weaver of data into visual wonders. Turns raw numbers into living charts.',
  },
  Preact: {
    label: 'Preact',
    ru: 'Мастер скорости и точности. Создаёт сверхлёгкие и быстрые приложения.',
    en: 'Master of speed and precision. Builds featherweight, fast apps effortlessly.',
  },
  Electron: {
    label: 'Electron',
    ru: 'Мастер кроссплатформенной магии. Объединяет веб и десктоп силой JavaScript.',
    en: 'Master of cross-platform magic. Unites web and desktop through JavaScript.',
  },
  Lit: {
    label: 'Lit',
    ru: 'Мастер лёгкой мощи. Создаёт быстрые веб-компоненты с безупречной точностью.',
    en: 'Master of minimal power. Crafts fast, lightweight web components with ease.',
  },
  Vite: {
    label: 'Vite',
    ru: 'Воплощение скорости. Дарит мгновенные сборки и молниеносное обновление.',
    en: 'Speed incarnate. Delivers blazing-fast builds and instant hot reloads.',
  },
  Stencil: {
    label: 'Stencil',
    ru: 'Архитектор универсальности. Создаёт компоненты для любого фреймворка.',
    en: 'Architect of versatility. Crafts reusable components for any framework.',
  },
  Storybook: {
    label: 'Storybook',
    ru: 'Мастер визуальных историй. Раскрывает потенциал UI-компонентов во всей красе.',
    en: 'Master of visual stories. Showcases UI components in all their glory.',
  },
  Grunt: {
    label: 'Grunt',
    ru: 'Неутомимый исполнитель. Автоматизирует любой процесс с механической чёткостью.',
    en: 'Relentless executor. Automates any workflow with mechanical efficiency.',
  },
  Handlebars: {
    label: 'Handlebars',
    ru: 'Архитектор шаблонов. Превращает сложный код в стройную и чистую разметку.',
    en: 'Architect of the digital realm. Turns complex code into crisp templates.',
  },
  Firebase: {
    label: 'Firebase',
    ru: 'Мастер живой связи. Мгновенно синхронизирует данные в реальном времени.',
    en: 'Master of real-time links. Unleashes instant data sync across worlds.',
  },
  GraphQL: {
    label: 'GraphQL',
    ru: 'Ткач магии данных. Добывает нужные сведения, открывая любые пути!',
    en: 'Weaver of data magic. Fetches exact data, unlocking endless possibilities!',
  },
  Zustand: {
    label: 'Zustand',
    ru: 'Хранитель равновесия. Поддерживает гармонию состояния одним касанием.',
    en: 'Guardian of balance. Keeps state in harmony with a single light touch.',
  },
  WordPress: {
    label: 'WordPress',
    ru: 'С лёгкостью возводит сайты, превращая идеи в живые и самобытные миры!',
    en: 'Crafts sites with ease, turning ideas into lively, customized realms!',
  },
  MobX: {
    label: 'MobX',
    ru: 'Управляет потоком состояния, сплетая данные в идеальном ритме с миром!',
    en: 'Harnesses the flow of state, weaving data in perfect sync with the world!',
  },
  PHP: {
    label: 'PHP',
    ru: 'Мастер гибкости, творящий заклинания кода под любую задачу веба!',
    en: 'Master of adaptability, conjuring spells of code to fit every web need!',
  },
  ChatGPT: {
    label: 'ChatGPT',
    ru: 'Оракул бескрайних знаний. Рождает ответы, код и идеи быстрее мысли.',
    en: 'Oracle of boundless knowledge. Conjures answers, code, and ideas faster than thought.',
  },
  Claude: {
    label: 'Claude',
    ru: 'Мудрец вдумчивого разума. Распутывает сложный код с безупречной логикой.',
    en: 'Sage of thoughtful reason. Untangles the hardest code with calm, flawless logic.',
  },
  Midjourney: {
    label: 'Midjourney',
    ru: 'Творец невозможных миров. Из пары слов соткает полотно, достойное легенды.',
    en: 'Weaver of impossible worlds. Turns a handful of words into visions of legend.',
  },
  Gemini: {
    label: 'Gemini',
    ru: 'Страж двойной звезды. Видит текст, образы и код единым взором.',
    en: 'Sentinel of the twin star. Reads text, visions, and code in one sweeping gaze.',
  },
  DeepSeek: {
    label: 'DeepSeek',
    ru: 'Ныряльщик в бездну смыслов. Находит скрытую суть там, где пасуют гиганты.',
    en: 'Diver into abyssal thought. Uncovers deep truth where lumbering giants falter.',
  },
  Docker: {
    label: 'Docker',
    ru: 'Титан контейнеров. Запечатает окружение так, что оно заработает везде.',
    en: 'Titan of containers. Seals every environment so it runs smoothly anywhere.',
  },
  Python: {
    label: 'Python',
    ru: 'Заклинатель двух змей. Повелевает данными, скриптами и нейросетями.',
    en: 'Charmer of twin serpents. Commands data, scripts, and neural magic with grace.',
  },
  Git: {
    label: 'Git',
    ru: 'Хранитель ветвей времени. Запомнит каждый шаг и откатит роковую ошибку.',
    en: 'Keeper of branching timelines. Remembers every step and rewinds any fatal slip.',
  },
}

export function getCardLabel(name: string): string {
  return CARD_TEXT[name]?.label ?? name
}

export function getCardDescription(name: string, language: GameLanguage): string {
  const entry = CARD_TEXT[name]
  if (!entry) return ''
  return entry[language] ?? entry.en
}

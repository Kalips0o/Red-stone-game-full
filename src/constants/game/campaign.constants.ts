import type { BoardAtmosphereTheme } from '@/components/board/BoardAtmosphere'

export type AiDifficulty = 'easy' | 'normal' | 'smart' | 'expert'

export interface CampaignStage {
  id: number
  title: string
  role: string
  opponentName: string
  avatarUrl: string
  avatarLoseUrl: string
  avatarWinUrl: string
  boardBackground: string
  atmosphere: BoardAtmosphereTheme
  description: string
  opponentHealth: number
  opponentMaxMana: number
  playerHealth: number
  playerMaxMana: number
  aiDifficulty: AiDifficulty
  opponentMaxCardMana: number | null
}

export const CAMPAIGN_STAGES: CampaignStage[] = [
  {
    id: 1,
    title: 'Intern',
    role: 'Пакость',
    opponentName: 'Шкода Баговна',
    avatarUrl: '/assets/opponents/opponent-intern.png?v=15',
    avatarLoseUrl: '/assets/opponents/opponent-intern-lose.png?v=15',
    avatarWinUrl: '/assets/opponents/opponent-intern-win.png?v=15',
    boardBackground: '/assets/boards/intern.png',
    atmosphere: 'cave',
    description: 'Весёлый и туповатый гоблин-стажёр. Улыбается шире, чем понимает правила, путает кнопки с конфетами и всё равно уверен, что уже почти выиграл.',
    opponentHealth: 18,
    opponentMaxMana: 4,
    playerHealth: 25,
    playerMaxMana: 6,
    aiDifficulty: 'easy',
    opponentMaxCardMana: 2,
  },
  {
    id: 2,
    title: 'DevOps',
    role: 'Пайплайн',
    opponentName: 'Деплой Рогатый',
    avatarUrl: '/assets/opponents/opponent-devops.png?v=15',
    avatarLoseUrl: '/assets/opponents/opponent-devops-lose.png?v=15',
    avatarWinUrl: '/assets/opponents/opponent-devops-win.png?v=15',
    boardBackground: '/assets/boards/devops.png',
    atmosphere: 'pipeline',
    description: 'Рогатый гоблин из серверной пещеры. Уже не такой простодушный, как стажёр: крутит пайплайн, роняет чужой прод и скалится, когда горит твоя самооценка.',
    opponentHealth: 20,
    opponentMaxMana: 5,
    playerHealth: 25,
    playerMaxMana: 6,
    aiDifficulty: 'easy',
    opponentMaxCardMana: 3,
  },
  {
    id: 3,
    title: 'Junior',
    role: 'Кража',
    opponentName: 'Лакки Шипов',
    avatarUrl: '/assets/opponents/opponent-junior.png?v=15',
    avatarLoseUrl: '/assets/opponents/opponent-junior-lose.png?v=15',
    avatarWinUrl: '/assets/opponents/opponent-junior-win.png?v=15',
    boardBackground: '/assets/boards/junior.png',
    atmosphere: 'grove',
    description: 'Мелкий пакостник-эльф с волшебной кистью. Сначала подмигнёт, потом утащит темп, ману и хорошее настроение. Шипы на рамке не для красоты.',
    opponentHealth: 22,
    opponentMaxMana: 5,
    playerHealth: 25,
    playerMaxMana: 6,
    aiDifficulty: 'easy',
    opponentMaxCardMana: 3,
  },
  {
    id: 4,
    title: 'Middle',
    role: 'Молния',
    opponentName: 'Искромёт Ухмылкин',
    avatarUrl: '/assets/opponents/opponent-middle.png?v=15',
    avatarLoseUrl: '/assets/opponents/opponent-middle-lose.png?v=15',
    avatarWinUrl: '/assets/opponents/opponent-middle-win.png?v=15',
    boardBackground: '/assets/boards/middle.png',
    atmosphere: 'storm',
    description: 'Грозовой гремлин среднего ранга. Уже не мелкий пакостник: бьёт исподтишка, хохочет над пустой маной и называет это мастер-классом для особо медленных.',
    opponentHealth: 25,
    opponentMaxMana: 6,
    playerHealth: 25,
    playerMaxMana: 6,
    aiDifficulty: 'normal',
    opponentMaxCardMana: null,
  },
  {
    id: 5,
    title: 'Project',
    role: 'Срок',
    opponentName: 'Дедлайн Упырев',
    avatarUrl: '/assets/opponents/opponent-pm.png?v=16',
    avatarLoseUrl: '/assets/opponents/opponent-pm-lose.png?v=16',
    avatarWinUrl: '/assets/opponents/opponent-pm-win.png?v=16',
    boardBackground: '/assets/boards/pm.png',
    atmosphere: 'deadline',
    description: 'Упырь-проджект со свитком и песочными часами. Считает твои ходы дедлайном и улыбается шире, когда срок уже сорван, а ты ещё веришь в чудо.',
    opponentHealth: 28,
    opponentMaxMana: 6,
    playerHealth: 25,
    playerMaxMana: 6,
    aiDifficulty: 'smart',
    opponentMaxCardMana: null,
  },
  {
    id: 6,
    title: 'Senior',
    role: 'Высокомерие',
    opponentName: 'Снисходиус Визоров',
    avatarUrl: '/assets/opponents/opponent-senior.png?v=15',
    avatarLoseUrl: '/assets/opponents/opponent-senior-lose.png?v=15',
    avatarWinUrl: '/assets/opponents/opponent-senior-win.png?v=15',
    boardBackground: '/assets/boards/senior.png',
    atmosphere: 'palace',
    description: 'Ледяной эльф-лорд в сияющих доспехах. Говорит тихо, смотрит сверху вниз и добивает стол так вежливо, будто делает тебе одолжение.',
    opponentHealth: 30,
    opponentMaxMana: 6,
    playerHealth: 25,
    playerMaxMana: 6,
    aiDifficulty: 'smart',
    opponentMaxCardMana: null,
  },
  {
    id: 7,
    title: 'Lead',
    role: 'Шипы',
    opponentName: 'Цветочек Пайплайнов',
    avatarUrl: '/assets/opponents/opponent-lead.png?v=17',
    avatarLoseUrl: '/assets/opponents/opponent-lead-lose.png?v=17',
    avatarWinUrl: '/assets/opponents/opponent-lead-win.png?v=17',
    boardBackground: '/assets/boards/lead.png',
    atmosphere: 'roses',
    description: 'Очки, бархат и безупречные манеры. Вампир-лид с улыбкой приглашает к столу, но не путай гостеприимство с пощадой.',
    opponentHealth: 34,
    opponentMaxMana: 7,
    playerHealth: 25,
    playerMaxMana: 6,
    aiDifficulty: 'smart',
    opponentMaxCardMana: null,
  },
  {
    id: 8,
    title: 'Architect',
    role: 'Крепость',
    opponentName: 'Камнезуб Красный',
    avatarUrl: '/assets/opponents/opponent-architect.png?v=15',
    avatarLoseUrl: '/assets/opponents/opponent-architect-lose.png?v=15',
    avatarWinUrl: '/assets/opponents/opponent-architect-win.png?v=15',
    boardBackground: '/assets/boards/architect.png',
    atmosphere: 'lava',
    description: 'Драконий зодчий лавовых крепостей. Самый солидный из нечисти: лепит башни из твоих ошибок и радостно ждёт, когда вся эта красота упадёт тебе на голову.',
    opponentHealth: 40,
    opponentMaxMana: 8,
    playerHealth: 25,
    playerMaxMana: 6,
    aiDifficulty: 'expert',
    opponentMaxCardMana: null,
  },
  {
    id: 9,
    title: 'Support',
    role: 'Заявка',
    opponentName: 'Тикет Хныков',
    avatarUrl: '/assets/opponents/opponent-support.png?v=15',
    avatarLoseUrl: '/assets/opponents/opponent-support-lose.png?v=15',
    avatarWinUrl: '/assets/opponents/opponent-support-win.png?v=15',
    boardBackground: '/assets/boards/support.png',
    atmosphere: 'tickets',
    description: 'Зомби техподдержки с холодным кофе и горящими глазами. Уже открыл заявку на твоё поражение и закрывает чужие баги твоими же картами.',
    opponentHealth: 36,
    opponentMaxMana: 7,
    playerHealth: 25,
    playerMaxMana: 6,
    aiDifficulty: 'expert',
    opponentMaxCardMana: null,
  },
  {
    id: 10,
    title: 'Director',
    role: 'Релиз',
    opponentName: 'Хряк Борзой',
    avatarUrl: '/assets/opponents/opponent-boss.png?v=4',
    avatarLoseUrl: '/assets/opponents/opponent-boss-lose.png?v=4',
    avatarWinUrl: '/assets/opponents/opponent-boss-win.png?v=4',
    boardBackground: '/assets/boards/boss.png?v=5',
    atmosphere: 'trough',
    description: 'Огромный борзый кабан, директор Красного Камня. Сидит выше всех рангов, подписывает чужие релизы своим рылом и считает спринт кормушкой. Самый злой за столом: шутит так, будто прод уже его, и бьёт так, будто ты ему должен.',
    opponentHealth: 46,
    opponentMaxMana: 8,
    playerHealth: 25,
    playerMaxMana: 6,
    aiDifficulty: 'expert',
    opponentMaxCardMana: null,
  },
]

export const TRAINING_STAGE: CampaignStage = {
  id: 0,
  title: 'Training',
  role: 'Манекен',
  opponentName: 'Гвоздодёр Петрович',
  avatarUrl: '/assets/opponents/opponent-training.png?v=18',
  avatarLoseUrl: '/assets/opponents/opponent-training-lose.png?v=18',
  avatarWinUrl: '/assets/opponents/opponent-training-win.png?v=18',
  boardBackground: '/assets/boards/training.png',
  atmosphere: 'swamp',
  description: 'Болотный манекен, в которого вбили столько гвоздей, что он обиделся сразу на всех новичков и теперь тренирует их с удовольствием.',
  opponentHealth: 25,
  opponentMaxMana: 6,
  playerHealth: 25,
  playerMaxMana: 6,
  aiDifficulty: 'normal',
  opponentMaxCardMana: null,
}

export const ONLINE_BOARD_BACKGROUND = '/assets/boards/online.png'
export const ONLINE_OPPONENT_AVATAR = '/assets/opponents/opponent-online.png?v=15'
export const ONLINE_OPPONENT_AVATAR_LOSE = '/assets/opponents/opponent-online-lose.png?v=15'
export const ONLINE_OPPONENT_AVATAR_WIN = '/assets/opponents/opponent-online-win.png?v=15'
export const RESULT_PORTRAIT_MS = 2800

export type HeroMood = 'idle' | 'win' | 'lose'

export function getCampaignStage(stageId?: number) {
  if (!stageId) {
    return TRAINING_STAGE
  }
  return CAMPAIGN_STAGES.find((stage) => stage.id === stageId) ?? TRAINING_STAGE
}

export function getBoardBackground(stageId?: number, isOnline = false) {
  if (isOnline) {
    return ONLINE_BOARD_BACKGROUND
  }
  return getCampaignStage(stageId).boardBackground
}

export function getBoardAtmosphere(stageId?: number, isOnline = false): BoardAtmosphereTheme {
  if (isOnline) {
    return 'online'
  }
  return getCampaignStage(stageId).atmosphere
}

export function getOpponentAvatar(stageId?: number, isOnline = false, mood: HeroMood = 'idle') {
  if (isOnline) {
    if (mood === 'lose') {
      return ONLINE_OPPONENT_AVATAR_LOSE
    }
    if (mood === 'win') {
      return ONLINE_OPPONENT_AVATAR_WIN
    }
    return ONLINE_OPPONENT_AVATAR
  }
  const stage = getCampaignStage(stageId)
  if (mood === 'lose') {
    return stage.avatarLoseUrl
  }
  if (mood === 'win') {
    return stage.avatarWinUrl
  }
  return stage.avatarUrl
}

const CARD_BACKS: Record<number, string> = {
  0: '/assets/cards/backs/training.png',
  1: '/assets/cards/backs/intern.png',
  2: '/assets/cards/backs/devops.png',
  3: '/assets/cards/backs/junior.png',
  4: '/assets/cards/backs/middle.png',
  5: '/assets/cards/backs/pm.png',
  6: '/assets/cards/backs/senior.png',
  7: '/assets/cards/backs/lead.png',
  8: '/assets/cards/backs/architect.png',
  9: '/assets/cards/backs/support.png',
  10: '/assets/cards/backs/boss.png?v=2',
}

export function getCardBack(stageId?: number, isOnline = false) {
  if (isOnline) {
    return '/assets/cards/backs/online.png'
  }
  return CARD_BACKS[stageId ?? 0] ?? CARD_BACKS[0]
}

export function getPlayerAvatar(mood: HeroMood = 'idle', heroId?: string | null) {
  const id = heroId || 'astra'
  if (mood === 'lose') {
    return `/assets/heroes/hero-${id}-lose.png`
  }
  if (mood === 'win') {
    return `/assets/heroes/hero-${id}-win.png`
  }
  return `/assets/heroes/hero-${id}.png`
}

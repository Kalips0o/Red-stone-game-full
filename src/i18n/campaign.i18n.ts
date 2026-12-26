import type { GameLanguage } from '@/store/settings/settings.store'
import type { CampaignStage } from '@/constants/game/campaign.constants'

const RU_TITLES: Record<number, string> = {
  0: 'Тренировка',
  1: 'Стажёр',
  2: 'DevOps',
  3: 'Джуниор',
  4: 'Мидл',
  5: 'Проект',
  6: 'Сеньор',
  7: 'Лид',
  8: 'Архитектор',
  9: 'Поддержка',
  10: 'Директор',
}

const EN: Record<number, Pick<CampaignStage, 'title' | 'role' | 'opponentName' | 'description'>> = {
  0: {
    title: 'Training',
    role: 'Dummy',
    opponentName: 'Nailpuller Petrovich',
    description: 'A swamp dummy stuffed with so many nails that he resents every novice at once, then trains them with relish.',
  },
  1: {
    title: 'Intern',
    role: 'Mischief',
    opponentName: 'Shkoda Bagovna',
    description: 'A cheerful, dim-witted intern goblin. She smiles wider than she understands the rules, mixes buttons with sweets, and is still sure she has almost won.',
  },
  2: {
    title: 'DevOps',
    role: 'Pipeline',
    opponentName: 'Deploy Horned',
    description: 'A horned goblin from a server cave. Meaner than the intern: he spins the pipeline, drops someone else’s production, and grins when your pride burns.',
  },
  3: {
    title: 'Junior',
    role: 'Theft',
    opponentName: 'Lucky Thorn',
    description: 'A small mischievous elf pest with a magic brush. He winks first, then steals tempo, mana, and good mood. The thorns on the frame are not for beauty.',
  },
  4: {
    title: 'Middle',
    role: 'Lightning',
    opponentName: 'Spark Grin',
    description: 'A middle-rank storm gremlin. No longer a petty pest: he strikes from the side, laughs at empty mana, and calls it a masterclass for the especially slow.',
  },
  5: {
    title: 'Project',
    role: 'Deadline',
    opponentName: 'Deadline Ghoul',
    description: 'A project ghoul with a scroll and an hourglass. He counts your turns as a deadline and smiles wider when the date is already broken and you still hope.',
  },
  6: {
    title: 'Senior',
    role: 'Arrogance',
    opponentName: 'Condescend Visor',
    description: 'An ice-elf lord in shining armor. He speaks softly, looks down, and finishes the board as politely as if he were doing you a favor.',
  },
  7: {
    title: 'Lead',
    role: 'Thorns',
    opponentName: 'Flower Pipeline',
    description: 'Glasses, velvet, and impeccable manners. The vampire lead welcomes you to the table with a smile, but don’t mistake hospitality for mercy.',
  },
  8: {
    title: 'Architect',
    role: 'Fortress',
    opponentName: 'Stonefang Red',
    description: 'A dragon architect of lava fortresses. The most imposing of the unclean: he builds towers from your mistakes and gladly waits for the whole pretty thing to fall on your head.',
  },
  9: {
    title: 'Support',
    role: 'Ticket',
    opponentName: 'Ticket Whiner',
    description: 'A support zombie with cold coffee and burning eyes. He has already opened a ticket for your defeat and closes other people’s bugs with your own cards.',
  },
  10: {
    title: 'Director',
    role: 'Release',
    opponentName: 'Brash Hog',
    description: 'A huge insolent boar, director of the Red Stone. He sits above every rank, signs other people’s releases with his snout, and treats the sprint as a trough. The meanest at the table: he jokes as if production is already his, and hits as if you owe him.',
  },
}

export function localizeStage(stage: CampaignStage, language: GameLanguage): CampaignStage {
  if (language === 'en') {
    const translated = EN[stage.id]
    return translated ? { ...stage, ...translated } : stage
  }
  return { ...stage, title: RU_TITLES[stage.id] ?? stage.title }
}

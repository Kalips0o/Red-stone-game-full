import { IsIn } from 'class-validator'

export const ACCOUNT_HERO_IDS = ['astra', 'mira', 'kai', 'bran'] as const

export class SetHeroDto {
  @IsIn(ACCOUNT_HERO_IDS)
  heroId!: (typeof ACCOUNT_HERO_IDS)[number]
}

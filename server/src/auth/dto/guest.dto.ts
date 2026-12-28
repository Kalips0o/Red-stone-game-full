import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator'
import { ACCOUNT_HERO_IDS } from './hero.dto'

export class GuestDto {
  @IsString()
  @MinLength(2)
  @MaxLength(20)
  username!: string

  @IsOptional()
  @IsIn(ACCOUNT_HERO_IDS)
  heroId?: (typeof ACCOUNT_HERO_IDS)[number]
}

import { IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator'
import { ACCOUNT_HERO_IDS } from './hero.dto'

export class RegisterDto {
  @IsEmail()
  email!: string

  @IsString()
  @MinLength(3)
  @MaxLength(20)
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'Username can contain only letters, numbers and underscore',
  })
  username!: string

  @IsString()
  @MinLength(6)
  @MaxLength(72)
  password!: string

  @IsOptional()
  @IsIn(ACCOUNT_HERO_IDS)
  heroId?: (typeof ACCOUNT_HERO_IDS)[number]
}

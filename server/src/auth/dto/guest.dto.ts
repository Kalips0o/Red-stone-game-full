import { IsString, MaxLength, MinLength } from 'class-validator'

export class GuestDto {
  @IsString()
  @MinLength(2)
  @MaxLength(20)
  username!: string
}

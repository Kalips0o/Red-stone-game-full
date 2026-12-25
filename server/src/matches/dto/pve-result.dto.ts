import { IsBoolean, IsInt, IsOptional, Max, Min } from 'class-validator'

export class PveResultDto {
  @IsBoolean()
  won!: boolean

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(9)
  stageId?: number
}

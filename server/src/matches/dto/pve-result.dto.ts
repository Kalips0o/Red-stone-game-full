import { IsBoolean, IsInt, IsOptional, Max, Min } from 'class-validator'
import { MAX_CAMPAIGN_STAGE } from '../../campaign/campaign.stages'

export class PveResultDto {
  @IsBoolean()
  won!: boolean

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_CAMPAIGN_STAGE)
  stageId?: number
}

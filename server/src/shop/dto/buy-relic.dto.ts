import { IsIn } from 'class-validator'
import { RELIC_IDS, type RelicId } from '../relics'

export class BuyRelicDto {
  @IsIn(RELIC_IDS)
  relicId!: RelicId
}

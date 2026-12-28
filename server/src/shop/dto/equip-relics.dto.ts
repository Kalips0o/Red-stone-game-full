import { ArrayMaxSize, ArrayUnique, IsArray, IsIn } from 'class-validator'
import { RELIC_IDS, RELIC_SLOT_LEVELS, type RelicId } from '../relics'

export class EquipRelicsDto {
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(RELIC_SLOT_LEVELS.length)
  @IsIn(RELIC_IDS, { each: true })
  relicIds!: RelicId[]
}

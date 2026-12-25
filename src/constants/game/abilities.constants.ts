import { Gem, HeartPulse, Shield, Skull, Zap, type LucideIcon } from 'lucide-react'
import { EnumTypeCard, type CardAbility, type ICard } from '@/card.types'
import type { MessageKey } from '@/i18n/messages'

export type AbilityId = CardAbility | 'taunt'

interface Ability {
  Icon: LucideIcon
  color: string
  name: MessageKey
  text: MessageKey
}

export const ABILITIES: Record<AbilityId, Ability> = {
  taunt: { Icon: Shield, color: '#f3cf8b', name: 'abilityTaunt', text: 'abilityTauntText' },
  charge: { Icon: Zap, color: '#ffe45c', name: 'abilityCharge', text: 'abilityChargeText' },
  ward: { Icon: Gem, color: '#8be4ff', name: 'abilityWard', text: 'abilityWardText' },
  lifesteal: { Icon: HeartPulse, color: '#ff8fa3', name: 'abilityLifesteal', text: 'abilityLifestealText' },
  venom: { Icon: Skull, color: '#a6f06b', name: 'abilityVenom', text: 'abilityVenomText' },
}

export function getAbility(card: Pick<ICard, 'type' | 'ability'>): AbilityId | null {
  if (card.type === EnumTypeCard.taunt) return 'taunt'
  return card.ability ?? null
}

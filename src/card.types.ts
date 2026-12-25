export enum EnumTypeCard {
	taunt,
}

export type CardAbility = 'charge' | 'ward' | 'lifesteal' | 'venom'

export interface ICard {
	name: string
	mana: number
	health: number
	attack: number
	type?: EnumTypeCard
	ability?: CardAbility
	imageUrl: string
}

import { create } from "zustand";

export interface DamageEntry {
  id: string
  amount: number
  kind: 'damage' | 'block' | 'heal'
}

interface IDamageStore {
  damages: Record<string, DamageEntry[]>;
  /** Zero damage means a ward took the hit. */
  addDamage: (targetId: string, damage: number) => void;
  addHeal: (targetId: string, amount: number) => void;
}

const POP_LIFETIME_MS = 2000
let counter = 0

export const useDamageStore = create<IDamageStore>((set) => {
  const push = (targetId: string, entry: Omit<DamageEntry, 'id'>) => {
    counter += 1
    const id = `${targetId}-${counter}`

    set(({ damages }) => ({
      damages: { ...damages, [targetId]: [...(damages[targetId] ?? []), { ...entry, id }] },
    }))

    setTimeout(() => {
      set(({ damages }) => ({
        damages: { ...damages, [targetId]: (damages[targetId] ?? []).filter((item) => item.id !== id) },
      }))
    }, POP_LIFETIME_MS)
  }

  return {
    damages: {},
    addDamage: (targetId, damage) => push(targetId, { amount: damage, kind: damage > 0 ? 'damage' : 'block' }),
    addHeal: (targetId, amount) => {
      if (amount > 0) push(targetId, { amount, kind: 'heal' })
    },
  }
})

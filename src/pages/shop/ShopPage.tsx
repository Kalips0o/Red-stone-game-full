import { useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { RelicGem } from '@/components/relics/RelicGem'
import { Shards } from '@/components/relics/Shards'
import { Button } from '@/components/ui/button/Button'
import { getOpponentAvatar, type HeroMood } from '@/constants/game/campaign.constants'
import { RELIC_SLOT_LEVELS, RELICS, relicSlots, relicText, toRelics, type Relic } from '@/constants/game/relics.constants'
import type { MessageKey } from '@/i18n/messages'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'
import './shop.scss'

interface Quip {
  text: MessageKey
  mood: HeroMood
}

export function ShopPage() {
  const navigate = useNavigate()
  const { language, t } = useI18n()
  const { user, buyRelic, equipRelics } = useAuthStore()
  const [quip, setQuip] = useState<Quip>({ text: user ? 'shopHello' : 'shopGuest', mood: 'idle' })
  const [busyId, setBusyId] = useState<string | null>(null)

  const level = user?.level ?? 1
  const shards = user?.shards ?? 0
  const equipped = toRelics(user?.equippedRelics)
  const slots = user ? relicSlots(level) : 0

  const run = async (relic: Relic, action: () => Promise<void>, done: Quip) => {
    setBusyId(relic.id)
    try {
      await action()
      setQuip(done)
    } catch {
      setQuip({ text: 'shopError', mood: 'lose' })
    } finally {
      setBusyId(null)
    }
  }

  const equip = (relic: Relic) => equipRelics([...equipped.map(({ id }) => id), relic.id])

  const pick = (relic: Relic) => {
    if (!user) {
      navigate('/register', { state: { from: '/shop' } })
      return
    }
    if (equipped.includes(relic)) {
      const rest = equipped.filter((item) => item !== relic).map(({ id }) => id)
      void run(relic, () => equipRelics(rest), { text: 'shopRemoved', mood: 'idle' })
      return
    }
    if (user.relics.includes(relic.id)) {
      if (equipped.length >= slots) {
        setQuip({ text: 'shopNoSlot', mood: 'lose' })
        return
      }
      void run(relic, () => equip(relic), { text: 'shopEquipped', mood: 'idle' })
      return
    }
    if (level < relic.level) {
      setQuip({ text: 'shopLowLevel', mood: 'win' })
      return
    }
    if (shards < relic.price) {
      setQuip({ text: 'shopPoor', mood: 'win' })
      return
    }
    void run(
      relic,
      async () => {
        await buyRelic(relic.id)
        if (equipped.length < slots) await equip(relic)
      },
      { text: 'shopBought', mood: 'win' },
    )
  }

  const actionLabel = (relic: Relic) => {
    if (!user) return t('shopSignIn')
    if (equipped.includes(relic)) return t('relicRemove')
    if (user.relics.includes(relic.id)) return t('relicEquip')
    if (level < relic.level) return t('relicNeedLevel', { level: relic.level })
    if (shards < relic.price) return t('relicNeedShards', { count: relic.price - shards })
    return t('relicBuy')
  }

  return (
    <div className="shop-screen">
      <header className="shop-top">
        <button type="button" className="shop-back" onClick={() => navigate('/lobby')}>
          <ArrowLeft size={18} aria-hidden="true" />
          {t('toLobby')}
        </button>
        <h1>{t('shopTitle')}</h1>
        {user && <Shards className="shop-balance" amount={shards} />}
      </header>

      <main className="shop-stage">
        <aside className="shop-keeper">
          <AnimatePresence mode="wait">
            <motion.p
              key={quip.text}
              className="shop-quip"
              role="status"
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {t(quip.text)}
            </motion.p>
          </AnimatePresence>
          <img src={getOpponentAvatar(0, false, quip.mood)} alt={t('shopKeeper')} />
          <div className="shop-slots">
            <h2>{t('relicSlots')}</h2>
            <ul>
              {RELIC_SLOT_LEVELS.map((required, index) => {
                const relic = equipped[index]
                const isLocked = index >= slots
                return (
                  <li key={required}>
                    <RelicGem relic={relic} isLocked={isLocked} />
                    <span>
                      {relic ? relicText(relic, language).name : t(isLocked ? 'level' : 'slotFree', { level: required })}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </aside>

        <section className="shop-shelf" aria-label={t('shopTitle')}>
          {RELICS.map((relic) => {
            const text = relicText(relic, language)
            const isOwned = Boolean(user?.relics.includes(relic.id))
            const isEquipped = equipped.includes(relic)
            const isClosed = Boolean(user) && !isOwned && level < relic.level
            const canBuy = Boolean(user) && !isOwned && !isClosed && shards >= relic.price
            const state = isEquipped ? 'equipped' : isOwned ? 'owned' : isClosed ? 'closed' : 'sale'
            return (
              <article
                key={relic.id}
                className={`relic-card relic-card--${state}`}
                style={{ '--relic': relic.color } as CSSProperties}
              >
                <RelicGem relic={relic} />
                <h2>{text.name}</h2>
                <small>{t(relic.kind === 'active' ? 'relicActive' : 'relicPassive')}</small>
                <p>{text.effect}</p>
                <q>{text.lore}</q>
                <footer>
                  {isOwned ? (
                    <span className="relic-card__owned">{t(isEquipped ? 'relicInBattle' : 'relicOwned')}</span>
                  ) : (
                    <Shards amount={relic.price} />
                  )}
                  <Button
                    variant={canBuy ? 'primary' : 'secondary'}
                    disabled={busyId !== null}
                    onClick={() => pick(relic)}
                  >
                    {actionLabel(relic)}
                  </Button>
                </footer>
              </article>
            )
          })}
        </section>
      </main>
      <p className="shop-note">{t('shopNote')}</p>
    </div>
  )
}

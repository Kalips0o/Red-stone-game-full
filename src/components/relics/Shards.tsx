import cn from 'clsx'
import { useI18n } from '@/i18n/use-i18n'
import './relics.scss'

interface Props {
  amount: number | string
  className?: string
}

/** Shards of the Red Stone: the currency of the relic shop. */
export function Shards({ amount, className }: Props) {
  const { t } = useI18n()
  return (
    <span className={cn('shards', className)} title={t('shards')}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 1 20 8 16 22H8L4 8Z" fill="#b8141c" />
        <path d="M12 1 20 8 12 11Z" fill="#ff8a63" />
        <path d="M12 1 4 8 12 11Z" fill="#ffc79a" />
        <path d="M4 8 12 11 8 22Z" fill="#f0412f" />
        <path d="M20 8 12 11 16 22Z" fill="#8c0d18" />
      </svg>
      {amount}
      <span className="sr-only">{t('shards')}</span>
    </span>
  )
}

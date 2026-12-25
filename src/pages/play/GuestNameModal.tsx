import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button/Button'
import { Heading } from '@/components/ui/heading/Heading'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { useI18n } from '@/i18n/use-i18n'
import '../auth/auth.scss'

interface Props {
  initialName?: string
  onSubmit: (name: string) => void
  onCancel?: () => void
}

export function GuestNameModal({ initialName = '', onSubmit, onCancel }: Props) {
  const [name, setName] = useState(initialName)
  const [error, setError] = useState('')
  const { t } = useI18n()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const nextName = name.trim()
    if (nextName.length < 2) {
      setError(t('nameShort'))
      return
    }
    if (nextName.length > 20) {
      setError(t('nameLong'))
      return
    }
    onSubmit(nextName)
  }

  return (
    <div className="queue-screen guest-name-screen">
      <form className="queue-card guest-name-card" onSubmit={handleSubmit}>
        <div className="friends-head">
          <div>
            <p className="auth-kicker">RED STONE</p>
            <Heading>{t('nameTitle')}</Heading>
          </div>
          <LanguageSwitcher />
        </div>
        <p className="lobby-meta">{t('nameLead')}</p>
        <label className="guest-name-label">
          {t('nickname')}
          <input
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setError('')
            }}
            minLength={2}
            maxLength={20}
            autoFocus
            placeholder={t('nicknamePlaceholder')}
          />
        </label>
        {error && <p className="auth-error">{error}</p>}
        <Button type="submit">{t('next')}</Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t('back')}
          </Button>
        )}
      </form>
    </div>
  )
}

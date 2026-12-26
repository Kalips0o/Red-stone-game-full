import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button/Button'
import { Heading } from '@/components/ui/heading/Heading'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { useI18n } from '@/i18n/use-i18n'
import './small-screen.scss'

const SmallScreenWarning = () => {
  const navigate = useNavigate()
  const { t } = useI18n()

  return (
    <div className="small-screen-warning">
      <div className="small-screen-card">
        <div className="small-screen-card__bar">
          <p className="small-screen-kicker">{t('lobbyKicker')}</p>
          <LanguageSwitcher />
        </div>
        <Heading>{t('screenTooSmall')}</Heading>
        <p className="small-screen-lead">{t('screenTooSmallHint')}</p>
        <img src="/assets/small-screen.png?v=2" alt="" className="small-screen-art" />
        <Button onClick={() => navigate('/lobby')}>{t('toLobby')}</Button>
      </div>
    </div>
  )
}

export default SmallScreenWarning

import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button/Button'
import { Heading } from '@/components/ui/heading/Heading'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'
import { useHeroStore } from '@/store/hero/hero.store'
import { getDestination } from '../setup/use-onboarding'
import './auth.scss'

interface Props {
  mode: 'login' | 'register'
}

export function AuthForm({ mode }: Props) {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const { login, register } = useAuthStore()
  const heroId = useHeroStore((state) => state.heroId)
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      if (mode === 'login') {
        await login(email, password)
      } else {
        await register(email, username, password)
      }
      if (from) {
        navigate(getDestination(from))
        return
      }
      navigate(useHeroStore.getState().heroId || heroId ? '/lobby' : '/setup/hero')
    } catch (err) {
      setError(err instanceof Error ? err.message : t('genericError'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-layout">
        <section className="auth-lore">
          <div className="auth-lang">
            <LanguageSwitcher />
          </div>
          <p className="auth-kicker">{t('authKicker')}</p>
          <Heading>RED STONE</Heading>
          <p>{mode === 'login' ? t('loginLore') : t('registerLore')}</p>
          <ul>
            <li>{t('loreCampaign')}</li>
            <li>{t('loreBoards')}</li>
            <li>{t('loreOnline')}</li>
          </ul>
        </section>

        <form className="auth-card" onSubmit={onSubmit}>
          <div className="auth-tabs">
            <Link className={mode === 'login' ? 'active' : ''} to="/login" state={location.state}>
              {t('loginTab')}
            </Link>
            <Link className={mode === 'register' ? 'active' : ''} to="/register" state={location.state}>
              {t('register')}
            </Link>
          </div>
          <p className="auth-kicker">{mode === 'login' ? t('loginTab') : t('register')}</p>
          <Heading>{mode === 'login' ? t('loginTitle') : t('registerTitle')}</Heading>
          <label>
            {t('email')}
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          {mode === 'register' && (
            <label>
              {t('heroName')}
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                minLength={3}
                maxLength={20}
                required
              />
            </label>
          )}
          <label>
            {t('password')}
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={6}
              required
            />
          </label>
          {error && <p className="auth-error">{error}</p>}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? t('wait') : mode === 'login' ? t('login') : t('createAccount')}
          </Button>
          <p className="auth-switch">
            {mode === 'login' ? (
              <>
                {t('noAccount')} <Link to="/register" state={location.state}>{t('signUp')}</Link>
              </>
            ) : (
              <>
                {t('hasAccount')} <Link to="/login" state={location.state}>{t('login')}</Link>
              </>
            )}
          </p>
          <Link className="auth-back" to="/">
            {t('toHome')}
          </Link>
        </form>
      </div>
    </div>
  )
}

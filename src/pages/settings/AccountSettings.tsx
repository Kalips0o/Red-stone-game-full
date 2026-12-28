import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button/Button'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'
import { isGuestAccount } from '@/store/auth/is-guest'

function accountError(message: string, t: (key: 'emailTaken' | 'invalidPassword' | 'useRealEmail' | 'genericError') => string) {
  const text = message.toLowerCase()
  if (text.includes('already registered')) {
    return t('emailTaken')
  }
  if (text.includes('invalid password')) {
    return t('invalidPassword')
  }
  if (text.includes('real email')) {
    return t('useRealEmail')
  }
  return t('genericError')
}

export function AccountSettings() {
  const user = useAuthStore((state) => state.user)
  const changeEmail = useAuthStore((state) => state.changeEmail)
  const changePassword = useAuthStore((state) => state.changePassword)
  const claimAccount = useAuthStore((state) => state.claimAccount)
  const { t } = useI18n()

  const [email, setEmail] = useState(user && !isGuestAccount(user.email) ? user.email : '')
  const [emailPassword, setEmailPassword] = useState('')
  const [emailError, setEmailError] = useState('')
  const [emailSaved, setEmailSaved] = useState(false)
  const [isSavingEmail, setIsSavingEmail] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [isSavingPassword, setIsSavingPassword] = useState(false)

  const [claimPassword, setClaimPassword] = useState('')
  const [claimConfirm, setClaimConfirm] = useState('')
  const [claimError, setClaimError] = useState('')
  const [claimSaved, setClaimSaved] = useState(false)
  const [isClaiming, setIsClaiming] = useState(false)

  const isGuest = Boolean(user && isGuestAccount(user.email))
  const currentEmail = user && !isGuestAccount(user.email) ? user.email : ''

  useEffect(() => {
    setEmail(currentEmail)
  }, [currentEmail])

  const saveEmail = async (event: FormEvent) => {
    event.preventDefault()
    setEmailSaved(false)
    setIsSavingEmail(true)
    setEmailError('')
    try {
      await changeEmail(email.trim(), emailPassword)
      setEmailPassword('')
      setEmailSaved(true)
    } catch (error) {
      const message = error instanceof Error ? error.message : t('genericError')
      setEmailError(accountError(message, t))
    } finally {
      setIsSavingEmail(false)
    }
  }

  const savePassword = async (event: FormEvent) => {
    event.preventDefault()
    setPasswordSaved(false)
    if (newPassword.length < 6) {
      setPasswordError(t('passwordShort'))
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t('passwordMismatch'))
      return
    }
    setIsSavingPassword(true)
    setPasswordError('')
    try {
      await changePassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordSaved(true)
    } catch (error) {
      const message = error instanceof Error ? error.message : t('genericError')
      setPasswordError(accountError(message, t))
    } finally {
      setIsSavingPassword(false)
    }
  }

  const saveClaim = async (event: FormEvent) => {
    event.preventDefault()
    setClaimSaved(false)
    if (claimPassword.length < 6) {
      setClaimError(t('passwordShort'))
      return
    }
    if (claimPassword !== claimConfirm) {
      setClaimError(t('passwordMismatch'))
      return
    }
    setIsClaiming(true)
    setClaimError('')
    try {
      await claimAccount(email.trim(), claimPassword)
      setClaimPassword('')
      setClaimConfirm('')
      setClaimSaved(true)
    } catch (error) {
      const message = error instanceof Error ? error.message : t('genericError')
      setClaimError(accountError(message, t))
    } finally {
      setIsClaiming(false)
    }
  }

  return (
    <section className="settings-block">
      <h2>{t('settingsAccount')}</h2>
      {!user && (
        <>
          <p className="settings-lead">{t('settingsNeedLogin')}</p>
          <div className="settings-account-links">
            <Link to="/login">{t('login')}</Link>
            <Link to="/register">{t('signUp')}</Link>
          </div>
        </>
      )}

      {isGuest && (
        <>
          <p className="settings-lead">{t('settingsGuestHint')}</p>
          <form className="settings-form" onSubmit={(event) => void saveClaim(event)}>
            <label>
              {t('email')}
              <input
                type="email"
                value={email}
                autoComplete="email"
                required
                onChange={(event) => {
                  setEmail(event.target.value)
                  setClaimError('')
                  setClaimSaved(false)
                }}
              />
            </label>
            <label>
              {t('password')}
              <input
                type="password"
                value={claimPassword}
                minLength={6}
                autoComplete="new-password"
                required
                onChange={(event) => {
                  setClaimPassword(event.target.value)
                  setClaimError('')
                  setClaimSaved(false)
                }}
              />
            </label>
            <label>
              {t('confirmPassword')}
              <input
                type="password"
                value={claimConfirm}
                minLength={6}
                autoComplete="new-password"
                required
                onChange={(event) => {
                  setClaimConfirm(event.target.value)
                  setClaimError('')
                  setClaimSaved(false)
                }}
              />
            </label>
            {claimError && <p className="settings-form-error" role="alert">{claimError}</p>}
            {claimSaved && !claimError && <p className="settings-form-ok" role="status">{t('accountClaimed')}</p>}
            <Button type="submit" disabled={isClaiming}>
              {isClaiming ? t('wait') : t('claimAccount')}
            </Button>
          </form>
        </>
      )}

      {user && !isGuest && (
        <>
          <p className="settings-lead">{t('settingsEmailHint')}</p>
          <form className="settings-form" onSubmit={(event) => void saveEmail(event)}>
            <label>
              {t('email')}
              <input
                type="email"
                value={email}
                autoComplete="email"
                required
                onChange={(event) => {
                  setEmail(event.target.value)
                  setEmailError('')
                  setEmailSaved(false)
                }}
              />
            </label>
            <label>
              {t('currentPassword')}
              <input
                type="password"
                value={emailPassword}
                minLength={6}
                autoComplete="current-password"
                required
                onChange={(event) => {
                  setEmailPassword(event.target.value)
                  setEmailError('')
                  setEmailSaved(false)
                }}
              />
            </label>
            {emailError && <p className="settings-form-error" role="alert">{emailError}</p>}
            {emailSaved && !emailError && <p className="settings-form-ok" role="status">{t('emailSaved')}</p>}
            <Button
              type="submit"
              disabled={isSavingEmail || email.trim().toLowerCase() === currentEmail.toLowerCase() || !emailPassword}
            >
              {isSavingEmail ? t('wait') : t('saveEmail')}
            </Button>
          </form>

          <form className="settings-form" onSubmit={(event) => void savePassword(event)}>
            <label>
              {t('currentPassword')}
              <input
                type="password"
                value={currentPassword}
                minLength={6}
                autoComplete="current-password"
                required
                onChange={(event) => {
                  setCurrentPassword(event.target.value)
                  setPasswordError('')
                  setPasswordSaved(false)
                }}
              />
            </label>
            <label>
              {t('newPassword')}
              <input
                type="password"
                value={newPassword}
                minLength={6}
                autoComplete="new-password"
                required
                onChange={(event) => {
                  setNewPassword(event.target.value)
                  setPasswordError('')
                  setPasswordSaved(false)
                }}
              />
            </label>
            <label>
              {t('confirmPassword')}
              <input
                type="password"
                value={confirmPassword}
                minLength={6}
                autoComplete="new-password"
                required
                onChange={(event) => {
                  setConfirmPassword(event.target.value)
                  setPasswordError('')
                  setPasswordSaved(false)
                }}
              />
            </label>
            {passwordError && <p className="settings-form-error" role="alert">{passwordError}</p>}
            {passwordSaved && !passwordError && <p className="settings-form-ok" role="status">{t('passwordSaved')}</p>}
            <Button type="submit" disabled={isSavingPassword || !currentPassword || !newPassword}>
              {isSavingPassword ? t('wait') : t('savePassword')}
            </Button>
          </form>
        </>
      )}
    </section>
  )
}

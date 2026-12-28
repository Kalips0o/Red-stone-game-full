import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button/Button'
import { useI18n } from '@/i18n/use-i18n'
import { parseRoomCode, ROOM_CODE_LENGTH } from './room-code'

export function JoinByCode() {
  const navigate = useNavigate()
  const { t } = useI18n()
  const [code, setCode] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (code.length === ROOM_CODE_LENGTH) navigate(`/invite?room=${code}`)
  }

  return (
    <form className="join-code" onSubmit={submit}>
      <label htmlFor="join-code">{t('joinByCode')}</label>
      <div>
        <input
          id="join-code"
          value={code}
          placeholder="ABC234"
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => setCode(parseRoomCode(event.target.value))}
        />
        <Button type="submit" variant="secondary" disabled={code.length !== ROOM_CODE_LENGTH}>
          {t('joinTable')}
        </Button>
      </div>
    </form>
  )
}

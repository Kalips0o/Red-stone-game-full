export const ROOM_CODE_LENGTH = 6

const STORAGE_KEY = 'redstone_room'

/** Accepts a typed code as well as a pasted invite link. */
export function parseRoomCode(value: string) {
  const fromLink = /[?&]room=([^&#\s]+)/i.exec(value)?.[1]
  return (fromLink ?? value).replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, ROOM_CODE_LENGTH)
}

export function inviteLink(code: string) {
  return `${window.location.origin}/invite?room=${code}`
}

export function roomPath(code: string, isHost: boolean) {
  return `/online?party=friends&room=${code}${isHost ? '&seat=host' : ''}`
}

/** The table survives a page reload, so an invite that was already sent keeps working. */
export function readOwnRoom() {
  try {
    return sessionStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function saveOwnRoom(code: string | null) {
  try {
    if (code) {
      sessionStorage.setItem(STORAGE_KEY, code)
    } else {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // Private mode: the table simply will not survive a reload.
  }
}

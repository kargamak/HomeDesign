import { create } from 'zustand'
import type { PlayerPresence } from '../../shared/types'

export type CoopConnectionStatus =
  | 'offline'
  | 'connecting'
  | 'connected'
  | 'reconnecting'

export const COOP_PLAYER_COLORS = [
  '#E11D48',
  '#2563EB',
  '#059669',
  '#D97706',
  '#7C3AED',
  '#0891B2',
  '#DB2777',
  '#4F46E5',
] as const

const PLAYER_NAME_KEY = 'ev-tasarim-player-name'
const PLAYER_COLOR_KEY = 'ev-tasarim-player-color'
const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function normalizeRoomCode(raw: string | null | undefined): string | null {
  if (!raw) return null
  const clean = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
  return /^[A-Z0-9]{4,12}$/.test(clean) ? clean : null
}

/**
 * Reads and normalizes the optional `?room=` invite query parameter from URL.
 */
export function readRoomCodeFromUrl(): string | null {
  if (typeof window === 'undefined') return null
  const params = new URLSearchParams(window.location.search)
  return normalizeRoomCode(params.get('room'))
}

/**
 * Generates an unambiguous 6-character co-op room invite code.
 */
export function generateRoomCode(): string {
  let code = ''
  for (let i = 0; i < 6; i++) {
    const idx = Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)
    code += ROOM_CODE_ALPHABET[idx]
  }
  return code
}

/**
 * Synchronizes the URL `?room=` query parameter without reloading the page.
 */
export function syncUrlRoomParam(code: string | null): void {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  if (code) {
    url.searchParams.set('room', code)
  } else {
    url.searchParams.delete('room')
  }
  window.history.replaceState(null, '', url.toString())
}

/**
 * Resolves the PartyKit server host from environment variable or localhost dev default.
 */
export function resolvePartyHost(): { host: string | null; missingHost: boolean } {
  const configured = (
    import.meta as ImportMeta & { env?: Record<string, string | undefined> }
  ).env?.VITE_PARTYKIT_HOST?.trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^wss?:\/\//i, '')
    .replace(/\/+$/, '')
  if (configured) {
    return { host: configured, missingHost: false }
  }
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1')
  ) {
    return { host: '127.0.0.1:1999', missingHost: false }
  }
  return { host: null, missingHost: true }
}

function loadInitialPlayerName(): string {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(PLAYER_NAME_KEY)?.trim()
    if (saved) return saved.slice(0, 24)
  }
  const suffix = 10 + Math.floor(Math.random() * 90)
  return `Mimar ${suffix}`
}

function loadInitialPlayerColor(): string {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(PLAYER_COLOR_KEY)
    if (saved && /^#[0-9a-fA-F]{6}$/.test(saved)) return saved
  }
  const idx = Math.floor(Math.random() * COOP_PLAYER_COLORS.length)
  return COOP_PLAYER_COLORS[idx]
}

interface CoopState {
  roomCode: string | null
  status: CoopConnectionStatus
  missingHost: boolean
  selfId: string | null
  selfName: string
  selfColor: string
  remotePlayers: PlayerPresence[]
  revision: number
  localCursorSender: ((cursor: { x: number; z: number } | null) => void) | null

  createRoom: () => string
  joinRoom: (code: string) => boolean
  leaveRoom: () => void
  setSelfName: (name: string) => void
  setSelfColor: (color: string) => void
  setConnectionState: (partial: {
    status?: CoopConnectionStatus
    missingHost?: boolean
    selfId?: string | null
  }) => void
  setRemotePlayers: (players: PlayerPresence[]) => void
  setRevision: (revision: number) => void
  setLocalCursorSender: (
    sender: ((cursor: { x: number; z: number } | null) => void) | null,
  ) => void
}

const initialRoomCode = readRoomCodeFromUrl()

export const useCoopStore = create<CoopState>((set) => ({
  roomCode: initialRoomCode,
  status: initialRoomCode ? 'connecting' : 'offline',
  missingHost: false,
  selfId: null,
  selfName: loadInitialPlayerName(),
  selfColor: loadInitialPlayerColor(),
  remotePlayers: [],
  revision: 0,
  localCursorSender: null,

  createRoom: () => {
    const code = generateRoomCode()
    syncUrlRoomParam(code)
    set({
      roomCode: code,
      status: 'connecting',
      missingHost: false,
      selfId: null,
      remotePlayers: [],
      revision: 0,
    })
    return code
  },

  joinRoom: (rawCode) => {
    const code = normalizeRoomCode(rawCode)
    if (!code) return false
    syncUrlRoomParam(code)
    set({
      roomCode: code,
      status: 'connecting',
      missingHost: false,
      selfId: null,
      remotePlayers: [],
      revision: 0,
    })
    return true
  },

  leaveRoom: () => {
    syncUrlRoomParam(null)
    set({
      roomCode: null,
      status: 'offline',
      missingHost: false,
      selfId: null,
      remotePlayers: [],
      revision: 0,
      localCursorSender: null,
    })
  },

  setSelfName: (rawName) => {
    const clean = rawName.slice(0, 24)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(PLAYER_NAME_KEY, clean.trim() || 'Misafir')
    }
    set({ selfName: clean })
  },

  setSelfColor: (color) => {
    if (!/^#[0-9a-fA-F]{6}$/.test(color)) return
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(PLAYER_COLOR_KEY, color)
    }
    set({ selfColor: color })
  },

  setConnectionState: (partial) => set((state) => ({ ...state, ...partial })),
  setRemotePlayers: (players) => set({ remotePlayers: players }),
  setRevision: (revision) => set({ revision }),
  setLocalCursorSender: (sender) => set({ localCursorSender: sender }),
}))

/**
 * Returns the remote player currently holding a soft-lock on the given item, if any.
 */
export function getItemLockOwner(itemId: string): PlayerPresence | null {
  return (
    useCoopStore
      .getState()
      .remotePlayers.find((player) => player.selectedItemId === itemId) ?? null
  )
}

/**
 * Checks whether a placed item is currently soft-locked by another co-op partner.
 */
export function isItemLockedByPartner(itemId: string): boolean {
  return getItemLockOwner(itemId) !== null
}

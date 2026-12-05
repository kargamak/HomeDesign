import {
  type Connection,
  routePartykitRequest,
  Server,
  type WSMessage,
} from 'partyserver'
import type {
  ClientToServerMessage,
  CoopRoomState,
  PlacedItem,
  PlayerPresence,
  ServerToClientMessage,
  TimeOfDay,
} from '../shared/types'

type Env = {
  RoomServer: DurableObjectNamespace<RoomServer>
}

const VALID_TIMES = new Set<TimeOfDay>(['day', 'sunset', 'night'])

function sanitizeName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Misafir'
  const trimmed = raw.trim().slice(0, 24)
  return trimmed || 'Misafir'
}

function sanitizeColor(raw: unknown): string {
  if (typeof raw === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw)) {
    return raw
  }
  return '#E11D48'
}

function stripItemLocks(items: PlacedItem[]): PlacedItem[] {
  return items.map(({ lockedBy: _ignored, ...rest }) => rest)
}

function isValidTimeOfDay(val: unknown): val is TimeOfDay {
  return typeof val === 'string' && VALID_TIMES.has(val as TimeOfDay)
}

export class RoomServer extends Server<Env> {
  static options = { hibernate: true }
  private state: CoopRoomState | null = null

  private listPlayers(): PlayerPresence[] {
    const players: PlayerPresence[] = []
    for (const conn of this.getConnections<PlayerPresence>()) {
      if (conn.state) {
        players.push(conn.state)
      }
    }
    return players
  }

  async onStart() {
    this.state =
      (await this.ctx.storage.get<CoopRoomState>('state')) ?? null
  }

  onConnect(connection: Connection) {
    const welcome: ServerToClientMessage = {
      type: 'welcome',
      selfId: connection.id,
      state: this.state,
      players: this.listPlayers(),
    }
    connection.send(JSON.stringify(welcome))
  }

  async onMessage(connection: Connection, message: WSMessage) {
    if (typeof message !== 'string') return

    let msg: ClientToServerMessage
    try {
      msg = JSON.parse(message) as ClientToServerMessage
    } catch {
      return
    }
    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') {
      return
    }

    if (msg.type === 'join') {
      const player: PlayerPresence = {
        id: connection.id,
        name: sanitizeName(msg.name),
        color: sanitizeColor(msg.color),
        cursor: null,
        selectedItemId: null,
      }
      connection.setState(player)

      if (
        this.state === null &&
        msg.initialState &&
        typeof msg.initialState.room === 'object' &&
        Array.isArray(msg.initialState.items)
      ) {
        const timeOfDay = isValidTimeOfDay(msg.initialState.timeOfDay)
          ? msg.initialState.timeOfDay
          : 'day'
        this.state = {
          room: msg.initialState.room,
          items: stripItemLocks(msg.initialState.items),
          timeOfDay,
          revision: 1,
        }
        await this.ctx.storage.put('state', this.state)

        const stateMsg: ServerToClientMessage = {
          type: 'state_broadcast',
          senderId: connection.id,
          state: this.state,
        }
        this.broadcast(JSON.stringify(stateMsg))
      }

      const presenceMsg: ServerToClientMessage = {
        type: 'presence_broadcast',
        players: this.listPlayers(),
      }
      this.broadcast(JSON.stringify(presenceMsg))
      return
    }

    if (msg.type === 'state_sync') {
      if (!msg.room || !Array.isArray(msg.items)) return
      const timeOfDay = isValidTimeOfDay(msg.timeOfDay)
        ? msg.timeOfDay
        : this.state?.timeOfDay ?? 'day'
      const nextRevision = (this.state?.revision ?? 0) + 1
      this.state = {
        room: msg.room,
        items: stripItemLocks(msg.items),
        timeOfDay,
        revision: nextRevision,
      }
      await this.ctx.storage.put('state', this.state)

      const broadcastMsg: ServerToClientMessage = {
        type: 'state_broadcast',
        senderId: connection.id,
        state: this.state,
      }
      this.broadcast(JSON.stringify(broadcastMsg), [connection.id])
      return
    }

    if (msg.type === 'presence_update') {
      const current = connection.state as PlayerPresence | null
      if (!current) return

      const nextName =
        msg.name !== undefined ? sanitizeName(msg.name) : current.name
      const nextColor =
        msg.color !== undefined ? sanitizeColor(msg.color) : current.color
      const identityChanged =
        nextName !== current.name || nextColor !== current.color

      const nextCursor =
        msg.cursor &&
        typeof msg.cursor.x === 'number' &&
        typeof msg.cursor.z === 'number' &&
        Number.isFinite(msg.cursor.x) &&
        Number.isFinite(msg.cursor.z)
          ? { x: msg.cursor.x, z: msg.cursor.z }
          : null

      const nextSelected =
        typeof msg.selectedItemId === 'string' ? msg.selectedItemId : null

      connection.setState({
        ...current,
        name: nextName,
        color: nextColor,
        cursor: nextCursor,
        selectedItemId: nextSelected,
      })

      const presenceMsg: ServerToClientMessage = {
        type: 'presence_broadcast',
        players: this.listPlayers(),
      }
      if (identityChanged) {
        this.broadcast(JSON.stringify(presenceMsg))
      } else {
        this.broadcast(JSON.stringify(presenceMsg), [connection.id])
      }
    }
  }

  onClose(connection: Connection) {
    connection.setState(null)
    const presenceMsg: ServerToClientMessage = {
      type: 'presence_broadcast',
      players: this.listPlayers().filter((p) => p.id !== connection.id),
    }
    this.broadcast(JSON.stringify(presenceMsg), [connection.id])
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return (
      (await routePartykitRequest(request, env, { cors: true })) ||
      new Response('Ev Tasarım Co-op Sunucusu aktif.', { status: 200 })
    )
  },
} satisfies ExportedHandler<Env>

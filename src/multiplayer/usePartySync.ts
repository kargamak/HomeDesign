import PartySocket from 'partysocket'
import { useEffect, useRef } from 'react'
import type {
  ClientToServerMessage,
  ServerToClientMessage,
} from '../../shared/types'
import {
  isItemLockedByPartner,
  resolvePartyHost,
  useCoopStore,
} from '../store/useCoopStore'
import { useRoomStore } from '../store/useRoomStore'

/**
 * Synchronizes room layout, placed items, time of day, live cursors, and
 * soft-locks with the PartyKit WebSocket room when Co-op mode is active.
 */
export function usePartySync(): void {
  const roomCode = useCoopStore((s) => s.roomCode)
  const selfName = useCoopStore((s) => s.selfName)
  const selfColor = useCoopStore((s) => s.selfColor)

  const socketRef = useRef<PartySocket | null>(null)
  const selfIdRef = useRef<string | null>(null)
  const isApplyingRemoteRef = useRef(false)
  const hasReceivedWelcomeRef = useRef(false)
  const lastCursorRef = useRef<{ x: number; z: number } | null>(null)
  const latestIdentityRef = useRef({ name: selfName, color: selfColor })
  latestIdentityRef.current = { name: selfName, color: selfColor }

  useEffect(() => {
    const {
      setConnectionState,
      setRemotePlayers,
      setRevision,
      setLocalCursorSender,
    } = useCoopStore.getState()

    if (!roomCode) {
      setConnectionState({ status: 'offline', missingHost: false, selfId: null })
      setRemotePlayers([])
      setLocalCursorSender(null)
      return
    }

    const { host, missingHost } = resolvePartyHost()
    if (missingHost || !host) {
      setConnectionState({ status: 'offline', missingHost: true, selfId: null })
      setLocalCursorSender(null)
      return
    }

    setConnectionState({ status: 'connecting', missingHost: false, selfId: null })

    let syncTimer: number | null = null
    let cursorTimer: number | null = null
    let pendingCursor: { x: number; z: number } | null = null
    let hasPendingCursor = false
    let lastSentCursor: { x: number; z: number } | null = null
    let lastRoomState = useRoomStore.getState()

    const socket = new PartySocket({
      host,
      party: 'room-server',
      room: roomCode,
    })
    socketRef.current = socket

    const sendPresence = (
      cursor: { x: number; z: number } | null,
      desiredSelectedId: string | null,
    ) => {
      if (socket.readyState !== WebSocket.OPEN) return
      const safeSelectedId =
        desiredSelectedId && isItemLockedByPartner(desiredSelectedId)
          ? null
          : desiredSelectedId
      const msg: ClientToServerMessage = {
        type: 'presence_update',
        cursor,
        selectedItemId: safeSelectedId,
      }
      socket.send(JSON.stringify(msg))
    }

    const handleOpen = () => {
      hasReceivedWelcomeRef.current = false
      setConnectionState({ status: 'connected', missingHost: false })
      const rs = useRoomStore.getState()
      const joinMsg: ClientToServerMessage = {
        type: 'join',
        name: latestIdentityRef.current.name.trim() || 'Misafir',
        color: latestIdentityRef.current.color,
        initialState: {
          room: rs.room,
          items: rs.items,
          timeOfDay: rs.timeOfDay,
        },
      }
      socket.send(JSON.stringify(joinMsg))
    }

    const handleClose = () => {
      hasReceivedWelcomeRef.current = false
      setConnectionState({ status: 'reconnecting' })
    }

    const handleMessage = (event: MessageEvent) => {
      if (typeof event.data !== 'string') return
      let msg: ServerToClientMessage
      try {
        msg = JSON.parse(event.data) as ServerToClientMessage
      } catch {
        return
      }
      if (!msg || typeof msg !== 'object') return

      if (msg.type === 'welcome') {
        selfIdRef.current = msg.selfId
        hasReceivedWelcomeRef.current = true
        setConnectionState({ selfId: msg.selfId, status: 'connected' })
        setRemotePlayers(msg.players.filter((p) => p.id !== msg.selfId))

        if (msg.state !== null) {
          if (syncTimer !== null) {
            window.clearTimeout(syncTimer)
            syncTimer = null
          }
          isApplyingRemoteRef.current = true
          useRoomStore
            .getState()
            .applyRemoteSnapshot(
              msg.state.room,
              msg.state.items,
              msg.state.timeOfDay,
            )
          setRevision(msg.state.revision)
          lastRoomState = useRoomStore.getState()
          isApplyingRemoteRef.current = false
        }

        const currentRs = useRoomStore.getState()
        const initialSelected =
          currentRs.movingItemId ?? currentRs.selectedItemId
        if (initialSelected || lastCursorRef.current) {
          sendPresence(lastCursorRef.current, initialSelected)
        }
        return
      }

      if (msg.type === 'state_broadcast') {
        if (msg.senderId === selfIdRef.current) {
          setRevision(msg.state.revision)
          return
        }
        if (syncTimer !== null) {
          window.clearTimeout(syncTimer)
          syncTimer = null
        }
        isApplyingRemoteRef.current = true
        useRoomStore
          .getState()
          .applyRemoteSnapshot(
            msg.state.room,
            msg.state.items,
            msg.state.timeOfDay,
          )
        setRevision(msg.state.revision)
        lastRoomState = useRoomStore.getState()
        isApplyingRemoteRef.current = false
        return
      }

      if (msg.type === 'presence_broadcast') {
        setRemotePlayers(
          msg.players.filter((player) => player.id !== selfIdRef.current),
        )
      }
    }

    socket.addEventListener('open', handleOpen)
    socket.addEventListener('close', handleClose)
    socket.addEventListener('message', handleMessage)

    const unsubscribeRoom = useRoomStore.subscribe((state) => {
      const stateChanged =
        state.room !== lastRoomState.room ||
        state.items !== lastRoomState.items ||
        state.timeOfDay !== lastRoomState.timeOfDay

      const selectionChanged =
        state.selectedItemId !== lastRoomState.selectedItemId ||
        state.movingItemId !== lastRoomState.movingItemId

      lastRoomState = state

      if (
        stateChanged &&
        !isApplyingRemoteRef.current &&
        hasReceivedWelcomeRef.current &&
        socket.readyState === WebSocket.OPEN
      ) {
        if (syncTimer !== null) window.clearTimeout(syncTimer)
        syncTimer = window.setTimeout(() => {
          syncTimer = null
          if (
            socket.readyState !== WebSocket.OPEN ||
            !hasReceivedWelcomeRef.current
          ) {
            return
          }
          const current = useRoomStore.getState()
          const syncMsg: ClientToServerMessage = {
            type: 'state_sync',
            room: current.room,
            items: current.items,
            timeOfDay: current.timeOfDay,
            baseRevision: useCoopStore.getState().revision,
          }
          socket.send(JSON.stringify(syncMsg))
        }, 40)
      }

      if (selectionChanged && hasReceivedWelcomeRef.current) {
        const desiredLockId = state.movingItemId ?? state.selectedItemId
        sendPresence(lastCursorRef.current, desiredLockId)
      }
    })

    setLocalCursorSender((cursor) => {
      const unchanged =
        cursor === null && lastSentCursor === null
          ? true
          : cursor !== null &&
            lastSentCursor !== null &&
            Math.hypot(cursor.x - lastSentCursor.x, cursor.z - lastSentCursor.z) <=
              0.05
      if (unchanged && !hasPendingCursor) return

      lastCursorRef.current = cursor
      pendingCursor = cursor
      hasPendingCursor = true

      if (cursorTimer !== null) return
      cursorTimer = window.setTimeout(() => {
        cursorTimer = null
        if (!hasPendingCursor) return
        hasPendingCursor = false
        lastSentCursor = pendingCursor
        const rs = useRoomStore.getState()
        sendPresence(pendingCursor, rs.movingItemId ?? rs.selectedItemId)
      }, 50)
    })

    return () => {
      if (syncTimer !== null) window.clearTimeout(syncTimer)
      if (cursorTimer !== null) window.clearTimeout(cursorTimer)
      unsubscribeRoom()
      setLocalCursorSender(null)
      socket.removeEventListener('open', handleOpen)
      socket.removeEventListener('close', handleClose)
      socket.removeEventListener('message', handleMessage)
      socket.close()
      if (socketRef.current === socket) {
        socketRef.current = null
      }
      selfIdRef.current = null
      hasReceivedWelcomeRef.current = false
    }
  }, [roomCode])

  useEffect(() => {
    const socket = socketRef.current
    if (
      !socket ||
      socket.readyState !== WebSocket.OPEN ||
      !hasReceivedWelcomeRef.current
    ) {
      return
    }
    const rs = useRoomStore.getState()
    const desiredLockId = rs.movingItemId ?? rs.selectedItemId
    const safeLockId =
      desiredLockId && isItemLockedByPartner(desiredLockId)
        ? null
        : desiredLockId

    const msg: ClientToServerMessage = {
      type: 'presence_update',
      cursor: lastCursorRef.current,
      selectedItemId: safeLockId,
      name: selfName.trim() || 'Misafir',
      color: selfColor,
    }
    socket.send(JSON.stringify(msg))
  }, [selfName, selfColor])
}

import { useEffect } from 'react'
import { usePartySync } from './multiplayer/usePartySync'
import { SceneCanvas } from './scene/SceneCanvas'
import { ThumbnailStudio } from './scene/ThumbnailStudio'
import { useRoomStore } from './store/useRoomStore'
import { CatalogDrawer } from './ui/CatalogDrawer'
import { InspectorPanel } from './ui/InspectorPanel'
import { TopBar } from './ui/TopBar'

export function App() {
  usePartySync()
  const photoMode = useRoomStore((s) => s.photoMode)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const isEditingText = Boolean(
        target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable),
      )

      const key = event.key.toLowerCase()
      const state = useRoomStore.getState()

      if (key === 'escape') {
        if (isEditingText && target) {
          target.blur()
          return
        }
        if (state.photoMode) state.setPhotoMode(false)
        else if (state.buildTool) state.setBuildTool(null)
        else if (state.placingCatalogId) state.cancelPlacing()
        else if (state.movingItemId) state.cancelMoving()
        else if (state.selectedItemId) state.selectItem(null)
        return
      }

      if (isEditingText) return

      if (event.ctrlKey || event.metaKey) {
        if (state.photoMode) return
        if (key === 'z' && !event.shiftKey) {
          event.preventDefault()
          state.undo()
        } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
          event.preventDefault()
          state.redo()
        }
        return
      }

      if (event.altKey) return

      if (key === 'p') {
        state.togglePhotoMode()
      } else if (key === 'v') {
        state.toggleViewMode()
      } else if (key === 'g' && !state.photoMode) {
        state.toggleGrid()
      } else if (key === 'q' && state.viewMode === 'iso') {
        state.rotateIsoLeft()
      } else if (key === 'e' && state.viewMode === 'iso') {
        state.rotateIsoRight()
      } else if (key === 'r' && !state.photoMode) {
        if (state.placingCatalogId) state.rotatePlacing()
        else if (state.movingItemId) state.rotateMoving()
        else if (state.selectedItemId) state.rotateSelectedItem()
      } else if (key === 'm' && !state.photoMode) {
        if (
          state.selectedItemId &&
          !state.placingCatalogId &&
          !state.movingItemId
        ) {
          state.startMoving(state.selectedItemId)
        }
      } else if ((key === 'delete' || key === 'backspace') && !state.photoMode) {
        if (
          state.selectedItemId &&
          !state.placingCatalogId &&
          !state.movingItemId
        ) {
          event.preventDefault()
          state.deleteItem(state.selectedItemId)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <main className="relative h-screen w-screen overflow-hidden">
      <SceneCanvas />
      <ThumbnailStudio />
      <TopBar />
      {!photoMode && <CatalogDrawer />}
      {!photoMode && <InspectorPanel />}
    </main>
  )
}

export default App

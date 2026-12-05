import type { TimeOfDay } from '../../../shared/types'
import type { DesignStyle } from '../../data/catalog'

export interface FurnitureModelProps {
  catalogId: string
  color: string
  style: DesignStyle
  isGhost: boolean
  isValid: boolean
  timeOfDay: TimeOfDay
}

export interface MatExtra {
  roughness?: number
  metalness?: number
  emissive?: string
  emissiveIntensity?: number
  transparent?: boolean
  opacity?: number
}

export interface StyleTheme {
  woodDark: string
  woodLight: string
  cream: string
  brass: string
  chrome: string
  roughnessDelta: number
  metalnessDelta: number
  scale: [number, number, number]
  neonTrim?: boolean
}

export const STYLE_THEMES: Record<DesignStyle, StyleTheme> = {
  scandi: {
    woodDark: '#8E6B4E',
    woodLight: '#B9926E',
    cream: '#F5EFE6',
    brass: '#D4AF6A',
    chrome: '#CBD2D9',
    roughnessDelta: 0,
    metalnessDelta: 0,
    scale: [1, 1, 1],
  },
  modern: {
    woodDark: '#3E434C',
    woodLight: '#6B7280',
    cream: '#EAE8E4',
    brass: '#D0D6DE',
    chrome: '#DDE3EA',
    roughnessDelta: -0.15,
    metalnessDelta: 0.14,
    scale: [1, 0.94, 1],
  },
  vintage: {
    woodDark: '#6E4730',
    woodLight: '#9C6B49',
    cream: '#F3E5CE',
    brass: '#D8A94E',
    chrome: '#C8B9A6',
    roughnessDelta: -0.05,
    metalnessDelta: 0.05,
    scale: [1, 1.02, 1],
  },
  boho: {
    woodDark: '#A67C56',
    woodLight: '#D1A97E',
    cream: '#FAF1E4',
    brass: '#D9AE68',
    chrome: '#D4C7B8',
    roughnessDelta: 0.08,
    metalnessDelta: -0.02,
    scale: [1.03, 0.98, 1.02],
  },
  japandi: {
    woodDark: '#52453B',
    woodLight: '#7D6A5A',
    cream: '#EFEAE1',
    brass: '#B89B6E',
    chrome: '#B9B5AE',
    roughnessDelta: 0.06,
    metalnessDelta: 0,
    scale: [1.02, 0.88, 1.02],
  },
  classic: {
    woodDark: '#5C382E',
    woodLight: '#855343',
    cream: '#F6EFE4',
    brass: '#E0BA63',
    chrome: '#D9CBAE',
    roughnessDelta: -0.12,
    metalnessDelta: 0.08,
    scale: [1, 1.06, 1],
  },
  industrial: {
    woodDark: '#2F333A',
    woodLight: '#7B5E47',
    cream: '#D8D4CE',
    brass: '#8D7B68',
    chrome: '#8F98A3',
    roughnessDelta: -0.18,
    metalnessDelta: 0.28,
    scale: [1, 1, 1],
  },
  pastel: {
    woodDark: '#D7C4B8',
    woodLight: '#EFE4D8',
    cream: '#FFFBF5',
    brass: '#E5C687',
    chrome: '#EAE6EC',
    roughnessDelta: 0.04,
    metalnessDelta: 0,
    scale: [1, 1, 1],
  },
  coastal: {
    woodDark: '#A89F92',
    woodLight: '#DBD4C7',
    cream: '#F9F8F4',
    brass: '#BFCAD4',
    chrome: '#DCE4EB',
    roughnessDelta: 0.05,
    metalnessDelta: 0.02,
    scale: [1, 1, 1],
  },
  cyber: {
    woodDark: '#23262F',
    woodLight: '#3B4152',
    cream: '#DCE6F2',
    brass: '#78E2F0',
    chrome: '#B6C8DF',
    roughnessDelta: -0.22,
    metalnessDelta: 0.3,
    scale: [1, 0.96, 1],
    neonTrim: true,
  },
  rustic: {
    woodDark: '#664830',
    woodLight: '#966D4B',
    cream: '#EDE1CE',
    brass: '#9E7D56',
    chrome: '#8D8780',
    roughnessDelta: 0.12,
    metalnessDelta: -0.02,
    scale: [1.04, 1.02, 1.04],
  },
}

export function getStylePalette(style: DesignStyle): StyleTheme {
  return STYLE_THEMES[style] ?? STYLE_THEMES.scandi
}

export function createMaterialHelper(
  isGhost: boolean,
  isValid: boolean,
  style: DesignStyle = 'scandi',
) {
  const ghostColor = isValid ? '#34D399' : '#F87171'
  const theme = getStylePalette(style)

  return (baseColor: string, extra?: MatExtra) => {
    if (isGhost) {
      return {
        color: ghostColor,
        transparent: true,
        opacity: 0.55,
        roughness: 0.65,
        metalness: 0,
      }
    }
    const baseRough = extra?.roughness ?? 0.78
    const baseMetal = extra?.metalness ?? 0.04
    return {
      color: baseColor,
      roughness: Math.max(0.1, Math.min(0.98, baseRough + theme.roughnessDelta)),
      metalness: Math.max(0, Math.min(0.9, baseMetal + theme.metalnessDelta)),
      emissive: extra?.emissive ?? '#000000',
      emissiveIntensity: extra?.emissiveIntensity ?? 0,
      transparent: extra?.transparent ?? false,
      opacity: extra?.opacity ?? 1,
    }
  }
}

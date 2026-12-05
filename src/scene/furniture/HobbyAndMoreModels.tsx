import {
  type FurnitureModelProps,
  createMaterialHelper,
  getStylePalette,
} from './materials'

export function HobbyAndMoreModels({
  catalogId,
  color,
  style,
  isGhost,
  isValid,
  timeOfDay,
}: FurnitureModelProps) {
  const cast = !isGhost
  const receive = !isGhost
  const mat = createMaterialHelper(isGhost, isValid, style)
  const {
    woodDark: WOOD_DARK,
    woodLight: WOOD_LIGHT,
    cream: CREAM,
    brass: BRASS,
    chrome: CHROME,
  } = getStylePalette(style)
  const isNight = timeOfDay === 'night' && !isGhost
  const isSunset = timeOfDay === 'sunset' && !isGhost
  const lightActive = isNight || isSunset
  const lightScale = isNight ? 1 : isSunset ? 0.45 : 0

  switch (catalogId) {
    case 'piano':
      return (
        <group>
          <mesh position={[0, 0.65, -0.06]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.68, 1.3, 0.74]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.45 })} />
          </mesh>
          <mesh position={[0, 1.72, -0.18]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.68, 0.94, 0.48]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.45 })} />
          </mesh>
          <mesh position={[0, 1.24, 0.28]} castShadow={cast}>
            <boxGeometry args={[2.36, 0.1, 0.36]} />
            <meshStandardMaterial {...mat('#F8F7F4')} />
          </mesh>
          {[-0.9, -0.6, -0.2, 0.1, 0.4, 0.8].map((kx, i) => (
            <mesh key={i} position={[kx, 1.3, 0.22]} castShadow={cast}>
              <boxGeometry args={[0.1, 0.05, 0.22]} />
              <meshStandardMaterial {...mat('#22252A')} />
            </mesh>
          ))}
          <mesh position={[0, 1.68, 0.08]} rotation={[-0.16, 0, 0]} castShadow={cast}>
            <boxGeometry args={[0.76, 0.52, 0.03]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
        </group>
      )

    case 'easel':
      return (
        <group>
          <mesh position={[-0.22, 1.05, 0.08]} rotation={[0.12, 0, -0.14]} castShadow={cast}>
            <boxGeometry args={[0.07, 2.15, 0.07]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          <mesh position={[0.22, 1.05, 0.08]} rotation={[0.12, 0, 0.14]} castShadow={cast}>
            <boxGeometry args={[0.07, 2.15, 0.07]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          <mesh position={[0, 1.0, -0.24]} rotation={[-0.24, 0, 0]} castShadow={cast}>
            <boxGeometry args={[0.07, 2.08, 0.07]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          <group position={[0, 1.48, 0.08]} rotation={[-0.12, 0, 0]}>
            <mesh castShadow={cast}>
              <boxGeometry args={[0.76, 0.96, 0.05]} />
              <meshStandardMaterial {...mat('#F7F3EB')} />
            </mesh>
            <mesh position={[-0.1, 0.08, 0.03]}>
              <boxGeometry args={[0.36, 0.44, 0.015]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
            <mesh position={[0.16, -0.16, 0.035]}>
              <cylinderGeometry args={[0.14, 0.14, 0.015, 14]} />
              <meshStandardMaterial {...mat('#E8C680')} />
            </mesh>
          </group>
        </group>
      )

    case 'aquarium':
      return (
        <group>
          {/* Alt Dolap */}
          <mesh position={[0, 0.62, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.76, 1.24, 0.78]} />
            <meshStandardMaterial {...mat(WOOD_DARK)} />
          </mesh>
          {/* Su Tankı */}
          <mesh position={[0, 1.66, 0]}>
            <boxGeometry args={[1.66, 0.78, 0.68]} />
            <meshStandardMaterial
              {...mat(color, {
                roughness: 0.18,
                emissive: lightActive ? '#6AC4E6' : '#4BA6CC',
                emissiveIntensity: lightActive ? 0.75 * lightScale : 0.2,
              })}
            />
          </mesh>
          {/* Üst Kapak */}
          <mesh position={[0, 2.08, 0]} castShadow={cast}>
            <boxGeometry args={[1.74, 0.09, 0.74]} />
            <meshStandardMaterial {...mat('#343942')} />
          </mesh>
          {lightActive && (
            <pointLight
              position={[0, 1.7, 0.35]}
              color="#8CDDF7"
              intensity={4.2 * lightScale}
              distance={6}
              decay={2}
            />
          )}
        </group>
      )

    case 'guitar_stand':
      return (
        <group>
          <mesh position={[0, 0.05, 0]} castShadow={cast}>
            <boxGeometry args={[0.46, 0.08, 0.44]} />
            <meshStandardMaterial {...mat('#3B3E45')} />
          </mesh>
          <mesh position={[0, 0.56, 0.04]} rotation={[-0.18, 0, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.26, 0.3, 0.14, 14]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.78, -0.02]} rotation={[-0.18, 0, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.2, 0.22, 0.14, 14]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 1.18, -0.1]} rotation={[-0.18, 0, 0]} castShadow={cast}>
            <boxGeometry args={[0.08, 0.78, 0.05]} />
            <meshStandardMaterial {...mat(WOOD_DARK)} />
          </mesh>
        </group>
      )

    case 'treadmill':
      return (
        <group>
          <mesh position={[0, 0.12, 0.06]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.68, 0.18, 0.82]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.22, 0.06]}>
            <boxGeometry args={[1.48, 0.04, 0.62]} />
            <meshStandardMaterial {...mat('#2E3238')} />
          </mesh>
          {[-0.36, 0.36].map((hz, i) => (
            <mesh key={i} position={[-0.72, 0.86, hz]} rotation={[0, 0, -0.14]} castShadow={cast}>
              <boxGeometry args={[0.08, 1.38, 0.08]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          <mesh position={[-0.62, 1.54, 0]} rotation={[0, 0, -0.35]} castShadow={cast}>
            <boxGeometry args={[0.24, 0.1, 0.78]} />
            <meshStandardMaterial {...mat('#2D3139')} />
          </mesh>
        </group>
      )

    case 'yoga_mat':
      return (
        <group>
          <mesh position={[0, 0.02, 0]} receiveShadow={receive}>
            <boxGeometry args={[1.82, 0.035, 0.76]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.88 })} />
          </mesh>
          <mesh position={[-0.76, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.1, 0.1, 0.76, 12]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.85 })} />
          </mesh>
        </group>
      )

    case 'arcade_machine':
      return (
        <group>
          <mesh position={[0, 1.18, -0.04]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.82, 2.36, 0.76]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 1.08, 0.36]} castShadow={cast}>
            <boxGeometry args={[0.8, 0.14, 0.24]} />
            <meshStandardMaterial {...mat('#343840')} />
          </mesh>
          <mesh position={[0, 1.56, 0.34]}>
            <boxGeometry args={[0.64, 0.56, 0.04]} />
            <meshStandardMaterial
              {...mat('#5887B8', {
                emissive: lightActive ? '#6FAFF0' : '#3C6A99',
                emissiveIntensity: lightActive ? 0.85 * lightScale : 0.25,
              })}
            />
          </mesh>
          <mesh position={[0, 2.18, 0.34]}>
            <boxGeometry args={[0.72, 0.22, 0.05]} />
            <meshStandardMaterial
              {...mat('#FFE08A', {
                emissive: '#FFD05B',
                emissiveIntensity: lightActive ? 0.9 : 0.3,
              })}
            />
          </mesh>
        </group>
      )

    case 'dog_house':
      return (
        <group>
          <mesh position={[0, 0.52, 0]} castShadow={cast} receiveShadow={receive}>
            <coneGeometry args={[0.72, 1.04, 4]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.08, 0]} receiveShadow={receive}>
            <boxGeometry args={[1.18, 0.14, 0.82]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
        </group>
      )

    case 'cactus':
      return (
        <group>
          <mesh position={[0, 0.22, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.26, 0.2, 0.44, 12]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.95, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.14, 0.15, 1.15, 10]} />
            <meshStandardMaterial {...mat('#5E9468')} />
          </mesh>
          <mesh position={[-0.2, 0.98, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.08, 0.09, 0.46, 8]} />
            <meshStandardMaterial {...mat('#5E9468')} />
          </mesh>
          <mesh position={[0.2, 1.14, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.08, 0.09, 0.42, 8]} />
            <meshStandardMaterial {...mat('#5E9468')} />
          </mesh>
        </group>
      )

    case 'balcony_planter':
      return (
        <group>
          <mesh position={[0, 0.34, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.76, 0.68, 0.72]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.66, 0]}>
            <boxGeometry args={[1.64, 0.06, 0.6]} />
            <meshStandardMaterial {...mat('#5A4436')} />
          </mesh>
          {[-0.5, 0, 0.5].map((fx, i) => (
            <group key={i} position={[fx, 0.86, 0]}>
              <mesh castShadow={cast}>
                <dodecahedronGeometry args={[0.24, 0]} />
                <meshStandardMaterial {...mat('#679C72')} />
              </mesh>
              <mesh position={[0, 0.2, 0]} castShadow={cast}>
                <sphereGeometry args={[0.08, 8, 8]} />
                <meshStandardMaterial {...mat(i === 1 ? '#F2B5A8' : '#F4D58D')} />
              </mesh>
            </group>
          ))}
        </group>
      )

    case 'pool_table':
      return (
        <group>
          {[
            [-1.2, -0.7],
            [1.2, -0.7],
            [-1.2, 0.7],
            [1.2, 0.7],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.58, lz]} castShadow={cast}>
              <boxGeometry args={[0.16, 1.16, 0.16]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 1.24, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.76, 0.24, 1.72]} />
            <meshStandardMaterial {...mat(WOOD_DARK)} />
          </mesh>
          {/* Çuha Yüzey */}
          <mesh position={[0, 1.37, 0]} receiveShadow={receive}>
            <boxGeometry args={[2.48, 0.04, 1.44]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.92 })} />
          </mesh>
          {/* Bilardo Topları */}
          {[
            [-0.45, 0, '#F5F3EE'],
            [0.36, 0.08, '#E05B5B'],
            [0.48, -0.04, '#E8BE54'],
            [0.48, 0.14, '#5A89C4'],
          ].map(([bx, bz, bc], i) => (
            <mesh key={i} position={[bx as number, 1.43, bz as number]} castShadow={cast}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshStandardMaterial {...mat(bc as string, { roughness: 0.2 })} />
            </mesh>
          ))}
        </group>
      )

    case 'drum_kit':
      return (
        <group>
          {/* Kick Davul */}
          <mesh position={[0, 0.52, 0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.46, 0.46, 0.46, 18]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.52, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.41, 0.41, 0.03, 18]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
          {/* Tomlar & Trampet */}
          {[
            { pos: [-0.26, 1.06, 0.14], r: 0.18, h: 0.22 },
            { pos: [0.26, 1.06, 0.14], r: 0.18, h: 0.22 },
            { pos: [-0.52, 0.72, -0.14], r: 0.2, h: 0.18 },
            { pos: [0.54, 0.6, 0.02], r: 0.24, h: 0.36 },
          ].map((d, i) => (
            <mesh key={i} position={d.pos as [number, number, number]} castShadow={cast}>
              <cylinderGeometry args={[d.r, d.r, d.h, 14]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          {/* Ziller */}
          {[-0.64, 0.64].map((cx, i) => (
            <group key={i}>
              <mesh position={[cx, 0.74, 0.28]} castShadow={cast}>
                <cylinderGeometry args={[0.025, 0.025, 1.48, 6]} />
                <meshStandardMaterial {...mat(CHROME, { metalness: 0.6 })} />
              </mesh>
              <mesh position={[cx, 1.48, 0.28]} rotation={[0.15, 0, i === 0 ? 0.15 : -0.15]} castShadow={cast}>
                <cylinderGeometry args={[0.32, 0.34, 0.025, 16]} />
                <meshStandardMaterial {...mat(BRASS, { metalness: 0.65, roughness: 0.28 })} />
              </mesh>
            </group>
          ))}
        </group>
      )

    case 'home_gym':
      return (
        <group>
          <mesh position={[0, 0.04, 0]} receiveShadow={receive}>
            <boxGeometry args={[1.76, 0.07, 1.76]} />
            <meshStandardMaterial {...mat('#343942', { roughness: 0.9 })} />
          </mesh>
          {[-0.72, 0.72].map((px, i) => (
            <mesh key={i} position={[px, 1.42, -0.35]} castShadow={cast}>
              <boxGeometry args={[0.1, 2.8, 0.1]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          <mesh position={[0, 2.78, -0.35]} castShadow={cast}>
            <boxGeometry args={[1.56, 0.1, 0.1]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {/* Halter Barı & Plakalar */}
          <mesh position={[0, 1.64, -0.22]} rotation={[0, 0, Math.PI / 2]} castShadow={cast}>
            <cylinderGeometry args={[0.035, 0.035, 1.78, 8]} />
            <meshStandardMaterial {...mat(CHROME, { metalness: 0.6 })} />
          </mesh>
          {[-0.84, 0.84].map((wx, i) => (
            <mesh key={i} position={[wx, 1.64, -0.22]} rotation={[0, 0, Math.PI / 2]} castShadow={cast}>
              <cylinderGeometry args={[0.24, 0.24, 0.09, 14]} />
              <meshStandardMaterial {...mat('#2E323A')} />
            </mesh>
          ))}
          {/* Spor Sehpası */}
          <mesh position={[0, 0.42, 0.26]} castShadow={cast}>
            <boxGeometry args={[0.48, 0.14, 1.18]} />
            <meshStandardMaterial {...mat('#4A505A')} />
          </mesh>
        </group>
      )

    default:
      return null
  }
}

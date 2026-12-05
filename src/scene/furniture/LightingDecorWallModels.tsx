import {
  type FurnitureModelProps,
  createMaterialHelper,
  getStylePalette,
} from './materials'

export function LightingDecorWallModels({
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
  } = getStylePalette(style)
  const isNight = timeOfDay === 'night' && !isGhost
  const isSunset = timeOfDay === 'sunset' && !isGhost
  const lightActive = isNight || isSunset
  const lightScale = isNight ? 1 : isSunset ? 0.4 : 0

  switch (catalogId) {
    case 'floor_lamp':
      return (
        <group>
          <mesh position={[0, 0.04, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.26, 0.28, 0.08, 16]} />
            <meshStandardMaterial {...mat(WOOD_DARK)} />
          </mesh>
          <mesh position={[0, 1.24, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.04, 0.045, 2.36, 10]} />
            <meshStandardMaterial {...mat(BRASS, { metalness: 0.35, roughness: 0.4 })} />
          </mesh>
          <mesh position={[0, 2.55, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.24, 0.38, 0.56, 16]} />
            <meshStandardMaterial
              {...mat(color, {
                roughness: 0.65,
                emissive: lightActive ? '#FFDFB0' : '#000000',
                emissiveIntensity: lightActive ? 0.85 * lightScale : 0,
              })}
            />
          </mesh>
          {lightActive && (
            <pointLight
              position={[0, 2.45, 0]}
              color="#FFD199"
              intensity={6 * lightScale}
              distance={7}
              decay={2}
            />
          )}
        </group>
      )

    case 'table_lamp':
      return (
        <group>
          {[
            [-0.22, -0.2],
            [0.22, -0.2],
            [0, 0.24],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.34, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.035, 0.028, 0.68, 8]} />
              <meshStandardMaterial {...mat(WOOD_LIGHT)} />
            </mesh>
          ))}
          <mesh position={[0, 0.7, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.35, 0.35, 0.07, 16]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          <mesh position={[0, 0.88, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.1, 0.15, 0.3, 14]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 1.16, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.15, 0.25, 0.32, 16]} />
            <meshStandardMaterial
              {...mat(CREAM, {
                roughness: 0.65,
                emissive: lightActive ? '#FFDFB0' : '#000000',
                emissiveIntensity: lightActive ? 0.85 * lightScale : 0,
              })}
            />
          </mesh>
          {lightActive && (
            <pointLight
              position={[0, 1.18, 0]}
              color="#FFD199"
              intensity={4.5 * lightScale}
              distance={6}
              decay={2}
            />
          )}
        </group>
      )

    case 'fireplace':
      return (
        <group>
          {/* Şömine Gövdesi & Baca */}
          <mesh position={[0, 0.86, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.82, 1.72, 0.86]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 2.55, -0.1]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.06, 1.72, 0.62]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {/* Raf Şeridi */}
          <mesh position={[0, 1.74, 0.04]} castShadow={cast}>
            <boxGeometry args={[1.94, 0.12, 0.96]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          {/* Ocak İçi & Odunlar */}
          <mesh position={[0, 0.62, 0.18]}>
            <boxGeometry args={[1.08, 0.94, 0.56]} />
            <meshStandardMaterial {...mat('#2E2B2A')} />
          </mesh>
          {[-0.22, 0.22].map((lx, i) => (
            <mesh
              key={i}
              position={[lx, 0.28, 0.26]}
              rotation={[0, i === 0 ? 0.35 : -0.35, Math.PI / 2]}
              castShadow={cast}
            >
              <cylinderGeometry args={[0.08, 0.08, 0.54, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          {/* Alev */}
          <mesh position={[0, 0.52, 0.28]}>
            <coneGeometry args={[0.24, 0.44, 6]} />
            <meshStandardMaterial
              {...mat('#FF934F', {
                emissive: '#FF7B29',
                emissiveIntensity: lightActive ? 1.15 : 0.45,
              })}
            />
          </mesh>
          {lightActive && (
            <pointLight
              position={[0, 0.72, 0.65]}
              color="#FFA96B"
              intensity={6.5 * lightScale}
              distance={8}
              decay={2}
            />
          )}
        </group>
      )

    case 'paper_lantern':
      return (
        <group>
          {[0, 1, 2].map((i) => (
            <mesh
              key={i}
              position={[
                Math.sin((i * Math.PI * 2) / 3) * 0.2,
                0.24,
                Math.cos((i * Math.PI * 2) / 3) * 0.2,
              ]}
              castShadow={cast}
            >
              <cylinderGeometry args={[0.025, 0.025, 0.48, 6]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 0.76, 0]} scale={[1, 1.18, 1]} castShadow={cast}>
            <sphereGeometry args={[0.36, 16, 12]} />
            <meshStandardMaterial
              {...mat(color, {
                roughness: 0.7,
                emissive: lightActive ? '#FFE0B5' : '#000000',
                emissiveIntensity: lightActive ? 0.9 * lightScale : 0,
              })}
            />
          </mesh>
          {lightActive && (
            <pointLight
              position={[0, 0.8, 0]}
              color="#FFD59E"
              intensity={4.5 * lightScale}
              distance={6}
              decay={2}
            />
          )}
        </group>
      )

    case 'wall_sconce':
      return (
        <group position={[0, 2.55, -0.4]}>
          <mesh position={[0, 0, -0.04]} castShadow={cast}>
            <cylinderGeometry args={[0.14, 0.14, 0.06, 12]} />
            <meshStandardMaterial {...mat(BRASS, { metalness: 0.45 })} />
          </mesh>
          <mesh position={[0, 0.1, 0.1]} castShadow={cast}>
            <cylinderGeometry args={[0.12, 0.2, 0.28, 14]} />
            <meshStandardMaterial
              {...mat(color, {
                roughness: 0.65,
                emissive: lightActive ? '#FFDFB0' : '#000000',
                emissiveIntensity: lightActive ? 0.9 * lightScale : 0,
              })}
            />
          </mesh>
          {lightActive && (
            <pointLight
              position={[0, 0.05, 0.3]}
              color="#FFD29B"
              intensity={4 * lightScale}
              distance={5.5}
              decay={2}
            />
          )}
        </group>
      )

    case 'rug':
      return (
        <group>
          <mesh position={[0, 0.015, 0]} receiveShadow={receive}>
            <boxGeometry args={[3.82, 0.03, 2.82]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.95 })} />
          </mesh>
          <mesh position={[0, 0.02, 0]} receiveShadow={receive}>
            <boxGeometry args={[3.26, 0.026, 2.26]} />
            <meshStandardMaterial {...mat(CREAM, { roughness: 0.95 })} />
          </mesh>
          {[-1.94, 1.94].map((tx, i) => (
            <mesh key={i} position={[tx, 0.012, 0]} receiveShadow={receive}>
              <boxGeometry args={[0.08, 0.018, 2.66]} />
              <meshStandardMaterial {...mat('#DDD2C2', { roughness: 0.95 })} />
            </mesh>
          ))}
        </group>
      )

    case 'round_rug':
      return (
        <group>
          <mesh position={[0, 0.015, 0]} receiveShadow={receive}>
            <cylinderGeometry args={[1.42, 1.42, 0.03, 28]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.95 })} />
          </mesh>
          <mesh position={[0, 0.02, 0]} receiveShadow={receive}>
            <cylinderGeometry args={[1.14, 1.14, 0.028, 28]} />
            <meshStandardMaterial {...mat(CREAM, { roughness: 0.95 })} />
          </mesh>
        </group>
      )

    case 'plant':
      return (
        <group>
          <mesh position={[0, 0.23, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.26, 0.19, 0.46, 14]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.23, 0.23, 0.04, 14]} />
            <meshStandardMaterial {...mat('#5E483A')} />
          </mesh>
          <mesh position={[0, 0.72, 0]} castShadow={cast}>
            <dodecahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial {...mat('#6D9F78')} />
          </mesh>
          <mesh position={[-0.16, 0.86, 0.1]} castShadow={cast}>
            <dodecahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial {...mat('#80B38A')} />
          </mesh>
          <mesh position={[0.16, 0.9, -0.08]} castShadow={cast}>
            <dodecahedronGeometry args={[0.21, 0]} />
            <meshStandardMaterial {...mat('#5D8D69')} />
          </mesh>
        </group>
      )

    case 'tall_plant':
      return (
        <group>
          <mesh position={[0, 0.3, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.28, 0.22, 0.6, 14]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.04, 14]} />
            <meshStandardMaterial {...mat('#5E483A')} />
          </mesh>
          {[
            { pos: [0, 1.25, 0], r: [0.1, 0, 0], c: '#5B8E66', s: 0.34 },
            { pos: [-0.22, 1.48, 0.14], r: [0.25, 0.4, 0.25], c: '#6DA277', s: 0.28 },
            { pos: [0.22, 1.62, -0.12], r: [-0.2, -0.3, -0.25], c: '#7AB083', s: 0.3 },
            { pos: [0.06, 1.85, 0.1], r: [0.15, 0.2, -0.1], c: '#54845E', s: 0.26 },
          ].map((leaf, i) => (
            <group key={i}>
              <mesh position={[leaf.pos[0] * 0.5, leaf.pos[1] * 0.68, leaf.pos[2] * 0.5]} castShadow={cast}>
                <cylinderGeometry args={[0.025, 0.03, 0.8, 6]} />
                <meshStandardMaterial {...mat('#4A7252')} />
              </mesh>
              <mesh
                position={leaf.pos as [number, number, number]}
                rotation={leaf.r as [number, number, number]}
                scale={[1.1, 0.32, 0.85]}
                castShadow={cast}
              >
                <dodecahedronGeometry args={[leaf.s, 0]} />
                <meshStandardMaterial {...mat(leaf.c)} />
              </mesh>
            </group>
          ))}
        </group>
      )

    case 'cat_bed':
      return (
        <group>
          <mesh position={[0, 0.09, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.42, 0.44, 0.18, 16]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.92 })} />
          </mesh>
          <mesh position={[0, 0.13, 0]} receiveShadow={receive}>
            <cylinderGeometry args={[0.32, 0.32, 0.12, 16]} />
            <meshStandardMaterial {...mat(CREAM, { roughness: 0.95 })} />
          </mesh>
          <mesh position={[0.02, 0.24, 0.02]} scale={[1.15, 0.72, 0.92]} castShadow={cast}>
            <sphereGeometry args={[0.16, 12, 10]} />
            <meshStandardMaterial {...mat('#E4B489')} />
          </mesh>
          <mesh position={[-0.1, 0.3, 0.06]} castShadow={cast}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial {...mat('#E4B489')} />
          </mesh>
          {[-0.04, 0.06].map((ez, i) => (
            <mesh key={i} position={[-0.12, 0.39, ez + 0.05]} castShadow={cast}>
              <coneGeometry args={[0.032, 0.07, 4]} />
              <meshStandardMaterial {...mat('#E4B489')} />
            </mesh>
          ))}
        </group>
      )

    case 'wall_art':
      return (
        <group position={[0, 2.55, -0.44]}>
          <mesh castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.7, 1.24, 0.08]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[1.48, 1.02, 0.04]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
          <mesh position={[-0.22, 0.06, 0.055]}>
            <boxGeometry args={[0.68, 0.72, 0.02]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0.32, -0.14, 0.058]}>
            <cylinderGeometry args={[0.24, 0.24, 0.02, 16]} />
            <meshStandardMaterial {...mat('#E8D3B0')} />
          </mesh>
        </group>
      )

    case 'gallery_wall':
      return (
        <group position={[0, 2.55, -0.44]}>
          {[-0.9, 0, 0.9].map((gx, i) => (
            <group key={i} position={[gx, i === 1 ? 0.1 : -0.04, 0]}>
              <mesh castShadow={cast}>
                <boxGeometry args={[0.74, 0.96, 0.07]} />
                <meshStandardMaterial {...mat(WOOD_LIGHT)} />
              </mesh>
              <mesh position={[0, 0, 0.03]}>
                <boxGeometry args={[0.62, 0.82, 0.03]} />
                <meshStandardMaterial {...mat(CREAM)} />
              </mesh>
              <mesh position={[0, 0, 0.05]}>
                <boxGeometry args={[0.42, 0.56, 0.015]} />
                <meshStandardMaterial
                  {...mat(i === 1 ? color : i === 0 ? '#E4B8A8' : '#A9BDD1')}
                />
              </mesh>
            </group>
          ))}
        </group>
      )

    case 'wall_mirror':
      return (
        <group position={[0, 2.55, -0.44]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.42, 0.42, 0.07, 20]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, -0.22, 0]} castShadow={cast}>
            <boxGeometry args={[0.84, 0.44, 0.07]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.35, 0.35, 0.03, 20]} />
            <meshStandardMaterial {...mat('#DCEAF2', { roughness: 0.14, metalness: 0.55 })} />
          </mesh>
          <mesh position={[0, -0.2, 0.03]}>
            <boxGeometry args={[0.7, 0.4, 0.03]} />
            <meshStandardMaterial {...mat('#DCEAF2', { roughness: 0.14, metalness: 0.55 })} />
          </mesh>
        </group>
      )

    case 'wall_shelf':
      return (
        <group position={[0, 2.48, -0.32]}>
          <mesh castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.76, 0.09, 0.36]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[-0.48, 0.2, 0]} castShadow={cast}>
            <boxGeometry args={[0.12, 0.32, 0.24]} />
            <meshStandardMaterial {...mat('#D98B7C')} />
          </mesh>
          <mesh position={[-0.34, 0.22, 0]} castShadow={cast}>
            <boxGeometry args={[0.12, 0.36, 0.24]} />
            <meshStandardMaterial {...mat('#8BAEC2')} />
          </mesh>
          <mesh position={[0.45, 0.16, 0.02]} castShadow={cast}>
            <cylinderGeometry args={[0.11, 0.09, 0.22, 10]} />
            <meshStandardMaterial {...mat('#C97B5D')} />
          </mesh>
          <mesh position={[0.45, 0.32, 0.02]} castShadow={cast}>
            <dodecahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial {...mat('#6D9F78')} />
          </mesh>
        </group>
      )

    case 'wall_clock':
      return (
        <group position={[0, 2.75, -0.44]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.38, 0.38, 0.08, 20]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0, 0.035]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.31, 0.31, 0.03, 20]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
          <mesh position={[0, 0.09, 0.055]}>
            <boxGeometry args={[0.035, 0.18, 0.02]} />
            <meshStandardMaterial {...mat('#343840')} />
          </mesh>
          <mesh position={[0.08, 0, 0.055]}>
            <boxGeometry args={[0.16, 0.035, 0.02]} />
            <meshStandardMaterial {...mat('#343840')} />
          </mesh>
        </group>
      )

    case 'wall_tv':
      return (
        <group position={[0, 2.48, -0.42]}>
          <mesh castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.56, 1.46, 0.08]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.4, metalness: 0.25 })} />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <boxGeometry args={[2.42, 1.32, 0.02]} />
            <meshStandardMaterial
              {...mat('#3B4659', {
                roughness: 0.22,
                metalness: 0.3,
                emissive: isNight ? '#4E6B99' : '#000000',
                emissiveIntensity: isNight ? 0.35 : 0,
              })}
            />
          </mesh>
        </group>
      )

    case 'chandelier':
      return (
        <group position={[0, 4.15, 0]}>
          {/* Tavan Zinciri & Gövde */}
          <mesh position={[0, 0.45, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.04, 0.04, 0.9, 8]} />
            <meshStandardMaterial {...mat(BRASS, { metalness: 0.5 })} />
          </mesh>
          <mesh position={[0, 0, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.14, 0.14, 0.14, 12]} />
            <meshStandardMaterial {...mat(BRASS, { metalness: 0.5 })} />
          </mesh>
          {[0, 1, 2, 3].map((i) => {
            const ang = (i * Math.PI) / 2
            const ax = Math.cos(ang) * 0.54
            const az = Math.sin(ang) * 0.54
            return (
              <group key={i}>
                <mesh
                  position={[ax * 0.5, 0, az * 0.5]}
                  rotation={[0, -ang, Math.PI / 2]}
                  castShadow={cast}
                >
                  <cylinderGeometry args={[0.025, 0.025, 0.54, 6]} />
                  <meshStandardMaterial {...mat(BRASS, { metalness: 0.5 })} />
                </mesh>
                <mesh position={[ax, 0.12, az]} castShadow={cast}>
                  <cylinderGeometry args={[0.12, 0.18, 0.22, 12]} />
                  <meshStandardMaterial
                    {...mat(color, {
                      emissive: lightActive ? '#FFE0B2' : '#000000',
                      emissiveIntensity: lightActive ? 0.9 * lightScale : 0,
                    })}
                  />
                </mesh>
              </group>
            )
          })}
          {lightActive && (
            <pointLight
              position={[0, -0.25, 0]}
              color="#FFD69E"
              intensity={7 * lightScale}
              distance={9}
              decay={2}
            />
          )}
        </group>
      )

    case 'candle_cluster':
      return (
        <group>
          <mesh position={[0, 0.04, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.32, 0.34, 0.06, 16]} />
            <meshStandardMaterial {...mat(WOOD_DARK)} />
          </mesh>
          {[
            { pos: [-0.1, 0.24, -0.06], h: 0.36 },
            { pos: [0.12, 0.18, -0.02], h: 0.24 },
            { pos: [0, 0.15, 0.12], h: 0.18 },
          ].map((c, i) => (
            <group key={i}>
              <mesh position={c.pos as [number, number, number]} castShadow={cast}>
                <cylinderGeometry args={[0.07, 0.07, c.h, 10]} />
                <meshStandardMaterial {...mat(color)} />
              </mesh>
              <mesh position={[c.pos[0], c.pos[1] + c.h / 2 + 0.06, c.pos[2]]}>
                <coneGeometry args={[0.032, 0.1, 6]} />
                <meshStandardMaterial
                  {...mat('#FFAE52', {
                    emissive: '#FF9138',
                    emissiveIntensity: lightActive ? 1.2 : 0.45,
                  })}
                />
              </mesh>
            </group>
          ))}
          {lightActive && (
            <pointLight
              position={[0, 0.55, 0]}
              color="#FFC37B"
              intensity={3.5 * lightScale}
              distance={5}
              decay={2}
            />
          )}
        </group>
      )

    case 'neon_sign':
      return (
        <group position={[0, 2.7, -0.44]}>
          <mesh castShadow={cast}>
            <boxGeometry args={[1.56, 0.72, 0.05]} />
            <meshStandardMaterial {...mat('#2D313A', { roughness: 0.35 })} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[1.28, 0.14, 0.04]} />
            <meshStandardMaterial
              {...mat(color, {
                emissive: color,
                emissiveIntensity: lightActive ? 1.15 : 0.45,
              })}
            />
          </mesh>
          <mesh position={[-0.36, 0.14, 0.04]}>
            <boxGeometry args={[0.46, 0.1, 0.04]} />
            <meshStandardMaterial
              {...mat(color, {
                emissive: color,
                emissiveIntensity: lightActive ? 1.15 : 0.45,
              })}
            />
          </mesh>
          {lightActive && (
            <pointLight
              position={[0, 0, 0.35]}
              color={color}
              intensity={4 * lightScale}
              distance={6}
              decay={2}
            />
          )}
        </group>
      )

    case 'gazebo_swing':
      return (
        <group>
          {/* 4 Köşe Direği & Çatı */}
          {[
            [-1.32, -1.32],
            [1.32, -1.32],
            [-1.32, 1.32],
            [1.32, 1.32],
          ].map(([px, pz], i) => (
            <mesh key={i} position={[px, 1.65, pz]} castShadow={cast}>
              <boxGeometry args={[0.14, 3.3, 0.14]} />
              <meshStandardMaterial {...mat(WOOD_LIGHT)} />
            </mesh>
          ))}
          <mesh position={[0, 3.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow={cast}>
            <coneGeometry args={[2.12, 0.95, 4]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {/* İç Salıncak Bankı */}
          <mesh position={[0, 0.72, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.68, 0.2, 0.86]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
          <mesh position={[0, 1.1, -0.35]} castShadow={cast}>
            <boxGeometry args={[1.68, 0.62, 0.16]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {/* Asılı Fener */}
          <mesh position={[0, 2.86, 0]}>
            <sphereGeometry args={[0.18, 12, 10]} />
            <meshStandardMaterial
              {...mat('#FFE3B3', {
                emissive: lightActive ? '#FFD088' : '#000000',
                emissiveIntensity: lightActive ? 0.95 * lightScale : 0,
              })}
            />
          </mesh>
          {lightActive && (
            <pointLight
              position={[0, 2.6, 0]}
              color="#FFD29B"
              intensity={5.2 * lightScale}
              distance={7.5}
              decay={2}
            />
          )}
        </group>
      )

    default:
      return null
  }
}

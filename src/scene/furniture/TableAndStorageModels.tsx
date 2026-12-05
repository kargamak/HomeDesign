import {
  type FurnitureModelProps,
  createMaterialHelper,
  getStylePalette,
} from './materials'

export function TableAndStorageModels({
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
  const isNightOrSunset =
    (timeOfDay === 'night' || timeOfDay === 'sunset') && !isGhost

  switch (catalogId) {
    case 'desk':
      return (
        <group>
          {[
            [-1.28, -0.68],
            [-1.28, 0.68],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.66, lz]} castShadow={cast}>
              <boxGeometry args={[0.1, 1.32, 0.1]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0.96, 0.66, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.78, 1.32, 1.48]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[0.4, 0.76, 1.1].map((dy, i) => (
            <mesh key={i} position={[0.96, dy, 0.75]} castShadow={cast}>
              <boxGeometry args={[0.64, 0.24, 0.03]} />
              <meshStandardMaterial {...mat(CREAM)} />
            </mesh>
          ))}
          <mesh position={[0, 1.38, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.84, 0.12, 1.62]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[-0.3, 1.46, 0.05]} castShadow={cast}>
            <boxGeometry args={[0.68, 0.04, 0.48]} />
            <meshStandardMaterial {...mat('#CBD2D9', { metalness: 0.25, roughness: 0.4 })} />
          </mesh>
          <mesh position={[-0.3, 1.66, -0.18]} rotation={[-0.18, 0, 0]} castShadow={cast}>
            <boxGeometry args={[0.68, 0.44, 0.035]} />
            <meshStandardMaterial {...mat('#B8C2CC', { metalness: 0.2, roughness: 0.4 })} />
          </mesh>
          <mesh position={[-1.05, 1.54, -0.45]} castShadow={cast}>
            <cylinderGeometry args={[0.08, 0.075, 0.2, 10]} />
            <meshStandardMaterial {...mat('#E3A89A')} />
          </mesh>
        </group>
      )

    case 'gaming_desk':
      return (
        <group>
          {[-1.26, 1.26].map((lx, i) => (
            <mesh key={i} position={[lx, 0.68, 0]} castShadow={cast}>
              <boxGeometry args={[0.12, 1.36, 1.4]} />
              <meshStandardMaterial {...mat('#4A4E57')} />
            </mesh>
          ))}
          <mesh position={[0, 1.4, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.84, 0.12, 1.6]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {/* Çift Monitör */}
          {[
            { x: -0.58, ry: 0.16 },
            { x: 0.58, ry: -0.16 },
          ].map((m, i) => (
            <group key={i} position={[m.x, 1.88, -0.38]} rotation={[0, m.ry, 0]}>
              <mesh position={[0, -0.26, -0.05]} castShadow={cast}>
                <boxGeometry args={[0.12, 0.34, 0.08]} />
                <meshStandardMaterial {...mat('#383C44')} />
              </mesh>
              <mesh castShadow={cast}>
                <boxGeometry args={[1.08, 0.66, 0.06]} />
                <meshStandardMaterial {...mat('#2D3139')} />
              </mesh>
              <mesh position={[0, 0, 0.035]}>
                <boxGeometry args={[0.98, 0.56, 0.01]} />
                <meshStandardMaterial
                  {...mat('#587B9C', {
                    emissive: isNightOrSunset ? '#6FA6D6' : '#000000',
                    emissiveIntensity: isNightOrSunset ? 0.55 : 0,
                  })}
                />
              </mesh>
            </group>
          ))}
          {/* Klavye & Mousepad */}
          <mesh position={[-0.1, 1.47, 0.25]} castShadow={cast}>
            <boxGeometry args={[1.2, 0.02, 0.44]} />
            <meshStandardMaterial {...mat('#383C44')} />
          </mesh>
          <mesh position={[-0.22, 1.49, 0.26]} castShadow={cast}>
            <boxGeometry args={[0.72, 0.03, 0.24]} />
            <meshStandardMaterial
              {...mat('#EAE2D6', {
                emissive: isNightOrSunset ? '#A9C8E8' : '#000000',
                emissiveIntensity: isNightOrSunset ? 0.35 : 0,
              })}
            />
          </mesh>
        </group>
      )

    case 'coffee_table':
      return (
        <group>
          {[
            [-0.72, -0.66],
            [0.72, -0.66],
            [-0.72, 0.66],
            [0.72, 0.66],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.32, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.05, 0.04, 0.64, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 0.22, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.5, 0.06, 1.38]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.68, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.72, 0.1, 1.58]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0.28, 0.81, 0.16]} castShadow={cast}>
            <cylinderGeometry args={[0.08, 0.07, 0.16, 10]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
        </group>
      )

    case 'dining_table':
      return (
        <group>
          {[
            [-1.22, -0.7],
            [1.22, -0.7],
            [-1.22, 0.7],
            [1.22, 0.7],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.69, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.065, 0.045, 1.38, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 1.44, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.76, 0.12, 1.68]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
        </group>
      )

    case 'round_table':
      return (
        <group>
          <mesh position={[0, 0.06, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.42, 0.46, 0.1, 16]} />
            <meshStandardMaterial {...mat(WOOD_DARK)} />
          </mesh>
          <mesh position={[0, 0.72, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.1, 0.12, 1.28, 12]} />
            <meshStandardMaterial {...mat(WOOD_DARK)} />
          </mesh>
          <mesh position={[0, 1.4, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.88, 0.88, 0.1, 24]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 1.54, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.12, 0.09, 0.18, 12]} />
            <meshStandardMaterial {...mat('#E2C8B2')} />
          </mesh>
        </group>
      )

    case 'side_table':
      return (
        <group>
          {[
            [-0.24, -0.22],
            [0.24, -0.22],
            [0, 0.26],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.44, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.04, 0.03, 0.88, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 0.9, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.4, 0.4, 0.08, 18]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
        </group>
      )

    case 'bookshelf':
      return (
        <group>
          <mesh position={[0, 1.6, -0.34]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.84, 3.2, 0.08]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[-0.88, 0.88].map((sx, i) => (
            <mesh key={i} position={[sx, 1.6, 0]} castShadow={cast} receiveShadow={receive}>
              <boxGeometry args={[0.09, 3.2, 0.76]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          {[0.12, 0.9, 1.68, 2.46, 3.16].map((sy, i) => (
            <mesh key={i} position={[0, sy, 0]} castShadow={cast} receiveShadow={receive}>
              <boxGeometry args={[1.76, 0.08, 0.76]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          {[
            { pos: [-0.56, 1.15, 0.02], size: [0.14, 0.42, 0.42], c: '#D98B7C' },
            { pos: [-0.4, 1.18, 0.02], size: [0.13, 0.48, 0.42], c: '#8BAEC2' },
            { pos: [-0.25, 1.13, 0.02], size: [0.14, 0.38, 0.42], c: '#E0BE79' },
            { pos: [0.35, 1.94, 0.02], size: [0.15, 0.44, 0.42], c: '#8CB092' },
            { pos: [0.52, 1.91, 0.02], size: [0.14, 0.38, 0.42], c: '#B89EC4' },
            { pos: [-0.48, 2.71, 0.02], size: [0.16, 0.42, 0.42], c: '#DF9F8E' },
            { pos: [-0.3, 2.68, 0.02], size: [0.14, 0.36, 0.42], c: '#96B5C9' },
          ].map((b, i) => (
            <mesh key={i} position={b.pos as [number, number, number]} castShadow={cast}>
              <boxGeometry args={b.size as [number, number, number]} />
              <meshStandardMaterial {...mat(b.c)} />
            </mesh>
          ))}
        </group>
      )

    case 'tv_unit':
      return (
        <group>
          {[
            [-1.24, -0.3],
            [1.24, -0.3],
            [-1.24, 0.3],
            [1.24, 0.3],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.08, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.05, 0.04, 0.16, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 0.44, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.76, 0.56, 0.8]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[-0.86, 0.86].map((dx, i) => (
            <mesh key={i} position={[dx, 0.44, 0.41]} castShadow={cast}>
              <boxGeometry args={[0.88, 0.44, 0.03]} />
              <meshStandardMaterial {...mat(CREAM)} />
            </mesh>
          ))}
          <mesh position={[0, 0.84, -0.06]} castShadow={cast}>
            <boxGeometry args={[0.24, 0.24, 0.12]} />
            <meshStandardMaterial {...mat('#4A4E57')} />
          </mesh>
          <mesh position={[0, 1.48, -0.06]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.06, 1.18, 0.08]} />
            <meshStandardMaterial {...mat('#2E323A', { roughness: 0.4, metalness: 0.25 })} />
          </mesh>
          <mesh position={[0, 1.48, -0.01]}>
            <boxGeometry args={[1.92, 1.06, 0.02]} />
            <meshStandardMaterial
              {...mat('#3B4659', {
                roughness: 0.22,
                metalness: 0.3,
                emissive: isNightOrSunset ? '#4E6B99' : '#000000',
                emissiveIntensity: timeOfDay === 'night' && !isGhost ? 0.35 : 0,
              })}
            />
          </mesh>
        </group>
      )

    case 'wardrobe':
      return (
        <group>
          {[
            [-0.76, -0.32],
            [0.76, -0.32],
            [-0.76, 0.32],
            [0.76, 0.32],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.08, lz]} castShadow={cast}>
              <boxGeometry args={[0.09, 0.16, 0.09]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 1.82, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.82, 3.32, 0.86]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[-0.44, 0.44].map((dx, i) => (
            <mesh key={i} position={[dx, 1.82, 0.44]} castShadow={cast}>
              <boxGeometry args={[0.84, 3.12, 0.03]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          {[-0.08, 0.08].map((hx, i) => (
            <mesh key={i} position={[hx, 1.75, 0.47]} castShadow={cast}>
              <boxGeometry args={[0.04, 0.42, 0.04]} />
              <meshStandardMaterial {...mat(BRASS, { metalness: 0.45, roughness: 0.35 })} />
            </mesh>
          ))}
        </group>
      )

    case 'record_player':
      return (
        <group>
          {[
            [-0.74, -0.32],
            [0.74, -0.32],
            [-0.74, 0.32],
            [0.74, 0.32],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.22, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.045, 0.035, 0.44, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 0.82, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.76, 0.78, 0.82]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {/* Plak Bölmeleri */}
          {[
            [-0.58, '#D98B7C'],
            [-0.48, '#8BAEC2'],
            [-0.38, '#E0BE79'],
            [-0.28, '#8CB092'],
            [-0.18, '#B89EC4'],
          ].map(([rx, rc], i) => (
            <mesh key={i} position={[rx as number, 0.8, 0.04]} castShadow={cast}>
              <boxGeometry args={[0.05, 0.56, 0.68]} />
              <meshStandardMaterial {...mat(rc as string)} />
            </mesh>
          ))}
          {/* Pikap Gövde & Plak */}
          <mesh position={[0.1, 1.26, 0]} castShadow={cast}>
            <boxGeometry args={[0.92, 0.1, 0.68]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
          <mesh position={[0.02, 1.32, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.26, 0.26, 0.02, 18]} />
            <meshStandardMaterial {...mat('#2D3036')} />
          </mesh>
          <mesh position={[0.02, 1.335, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.015, 12]} />
            <meshStandardMaterial {...mat('#D98B7C')} />
          </mesh>
        </group>
      )

    case 'display_shelf':
      return (
        <group>
          {[-0.82, 0.82].map((sx, i) => (
            <mesh key={i} position={[sx, 1.48, 0]} rotation={[0.06, 0, 0]} castShadow={cast}>
              <boxGeometry args={[0.08, 2.96, 0.12]} />
              <meshStandardMaterial {...mat(WOOD_LIGHT)} />
            </mesh>
          ))}
          {[0.38, 1.18, 1.98, 2.68].map((sy, i) => (
            <mesh
              key={i}
              position={[0, sy, -0.02]}
              castShadow={cast}
              receiveShadow={receive}
            >
              <boxGeometry args={[1.76, 0.07, 0.72 - i * 0.09]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          {/* Dekor Objeler */}
          <mesh position={[-0.45, 0.56, 0.04]} castShadow={cast}>
            <cylinderGeometry args={[0.14, 0.1, 0.3, 10]} />
            <meshStandardMaterial {...mat('#A7BFC0')} />
          </mesh>
          <mesh position={[0.42, 1.36, 0]} castShadow={cast}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial {...mat('#E3A89A')} />
          </mesh>
          <mesh position={[-0.3, 2.14, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.12, 0.09, 0.24, 10]} />
            <meshStandardMaterial {...mat('#8CB092')} />
          </mesh>
        </group>
      )

    case 'l_desk':
      return (
        <group>
          {[
            [-1.32, -1.24],
            [1.32, -1.24],
            [-1.32, 1.24],
            [-0.46, 1.24],
            [1.32, -0.32],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.68, lz]} castShadow={cast}>
              <boxGeometry args={[0.1, 1.36, 0.1]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 1.4, -0.82]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.84, 0.12, 1.16]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[-0.86, 1.4, 0.42]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.12, 0.12, 1.84]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0.35, 1.86, -1.04]} castShadow={cast}>
            <boxGeometry args={[1.08, 0.64, 0.06]} />
            <meshStandardMaterial {...mat('#343942')} />
          </mesh>
          <mesh position={[0.35, 1.86, -1.0]}>
            <boxGeometry args={[0.98, 0.54, 0.02]} />
            <meshStandardMaterial
              {...mat('#6080A0', {
                emissive: isNightOrSunset ? '#74A8D8' : '#000000',
                emissiveIntensity: isNightOrSunset ? 0.5 : 0,
              })}
            />
          </mesh>
        </group>
      )

    case 'console_table':
      return (
        <group>
          {[
            [-0.78, -0.26],
            [0.78, -0.26],
            [-0.78, 0.26],
            [0.78, 0.26],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.72, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.04, 0.03, 1.44, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 1.46, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.78, 0.1, 0.72]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[-0.44, 1.66, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.12, 0.09, 0.3, 12]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
          <mesh position={[0.42, 1.56, 0]} castShadow={cast}>
            <boxGeometry args={[0.34, 0.08, 0.26]} />
            <meshStandardMaterial {...mat('#D98B7C')} />
          </mesh>
        </group>
      )

    case 'folding_table':
      return (
        <group>
          {[
            [-0.26, -0.26],
            [0.26, -0.26],
            [-0.26, 0.26],
            [0.26, 0.26],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.66, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.03, 0.025, 1.32, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 1.36, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.45, 0.45, 0.08, 16]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
        </group>
      )

    case 'shoe_rack':
      return (
        <group>
          {[-0.84, 0.84].map((sx, i) => (
            <mesh key={i} position={[sx, 0.48, 0]} castShadow={cast}>
              <boxGeometry args={[0.08, 0.96, 0.72]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          {[0.18, 0.56, 0.92].map((sy, i) => (
            <mesh key={i} position={[0, sy, 0]} castShadow={cast} receiveShadow={receive}>
              <boxGeometry args={[1.76, 0.07, 0.74]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          {/* Küçük Ayakkabı Çiftleri */}
          {[
            [-0.45, 0.27, '#D98B7C'],
            [0.35, 0.27, '#8BAEC2'],
            [-0.35, 0.65, '#E0BE79'],
            [0.42, 0.65, '#8CB092'],
          ].map(([px, py, pc], i) => (
            <mesh key={i} position={[px as number, py as number, 0.06]} castShadow={cast}>
              <boxGeometry args={[0.38, 0.14, 0.38]} />
              <meshStandardMaterial {...mat(pc as string)} />
            </mesh>
          ))}
        </group>
      )

    case 'coat_rack':
      return (
        <group>
          <mesh position={[0, 0.06, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.32, 0.36, 0.1, 14]} />
            <meshStandardMaterial {...mat(WOOD_DARK)} />
          </mesh>
          <mesh position={[0, 1.65, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.05, 0.065, 3.16, 10]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh
              key={i}
              position={[
                Math.sin((i * Math.PI) / 2) * 0.16,
                2.88,
                Math.cos((i * Math.PI) / 2) * 0.16,
              ]}
              rotation={[
                Math.cos((i * Math.PI) / 2) * 0.6,
                0,
                -Math.sin((i * Math.PI) / 2) * 0.6,
              ]}
              castShadow={cast}
            >
              <cylinderGeometry args={[0.025, 0.025, 0.34, 6]} />
              <meshStandardMaterial {...mat(BRASS, { metalness: 0.4 })} />
            </mesh>
          ))}
          {/* Şapka */}
          <mesh position={[0, 3.24, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.16, 0.24, 0.16, 12]} />
            <meshStandardMaterial {...mat('#DFB48C')} />
          </mesh>
        </group>
      )

    case 'chest':
      return (
        <group>
          <mesh position={[0, 0.46, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.76, 0.88, 0.82]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.92, 0]} castShadow={cast}>
            <boxGeometry args={[1.82, 0.14, 0.88]} />
            <meshStandardMaterial {...mat(WOOD_DARK)} />
          </mesh>
          <mesh position={[0, 0.82, 0.43]} castShadow={cast}>
            <boxGeometry args={[0.2, 0.18, 0.05]} />
            <meshStandardMaterial {...mat(BRASS, { metalness: 0.5 })} />
          </mesh>
        </group>
      )

    default:
      return null
  }
}

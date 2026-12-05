import {
  type FurnitureModelProps,
  createMaterialHelper,
  getStylePalette,
} from './materials'

export function SeatingAndBedModels({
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

  switch (catalogId) {
    case 'sofa':
      return (
        <group>
          {[
            [-1.24, -0.68],
            [1.24, -0.68],
            [-1.24, 0.68],
            [1.24, 0.68],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.09, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.055, 0.04, 0.18, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 0.3, 0.06]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.6, 0.24, 1.5]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[-0.64, 0.64].map((cx, i) => (
            <mesh key={i} position={[cx, 0.48, 0.12]} castShadow={cast} receiveShadow={receive}>
              <boxGeometry args={[1.22, 0.16, 1.32]} />
              <meshStandardMaterial {...mat(color, { roughness: 0.86 })} />
            </mesh>
          ))}
          <mesh position={[0, 0.72, -0.62]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.68, 0.76, 0.3]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[-1.24, 1.24].map((ax, i) => (
            <mesh key={i} position={[ax, 0.56, 0.04]} castShadow={cast} receiveShadow={receive}>
              <boxGeometry args={[0.26, 0.54, 1.62]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          <mesh position={[-0.86, 0.72, -0.32]} rotation={[-0.25, 0.18, 0.1]} castShadow={cast}>
            <boxGeometry args={[0.42, 0.38, 0.14]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
          <mesh position={[0.86, 0.72, -0.32]} rotation={[-0.25, -0.18, -0.1]} castShadow={cast}>
            <boxGeometry args={[0.42, 0.38, 0.14]} />
            <meshStandardMaterial {...mat('#EAD4B4')} />
          </mesh>
        </group>
      )

    case 'l_sofa':
      return (
        <group>
          {[
            [-1.72, -1.18],
            [1.72, -1.18],
            [-1.72, 1.18],
            [-0.65, 1.18],
            [1.72, 0.08],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.09, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.055, 0.04, 0.18, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          {/* Ana Gövde */}
          <mesh position={[0, 0.32, -0.58]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[3.68, 0.28, 1.48]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {/* Uzun Uzanma Kolu (Sol) */}
          <mesh position={[-1.16, 0.32, 0.52]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.36, 0.28, 1.62]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {/* Oturma Minderleri */}
          <mesh position={[0.58, 0.5, -0.52]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.32, 0.16, 1.32]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.88 })} />
          </mesh>
          <mesh position={[-1.16, 0.5, 0.02]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.22, 0.16, 2.46]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.88 })} />
          </mesh>
          {/* Sırtlık & Kolçaklar */}
          <mesh position={[0, 0.74, -1.18]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[3.68, 0.76, 0.28]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[-1.76, 0.58, -0.02]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.24, 0.54, 2.58]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[1.74, 0.58, -0.56]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.24, 0.54, 1.48]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {/* Kırlentler */}
          {[-1.15, 0.1, 1.15].map((kx, i) => (
            <mesh
              key={i}
              position={[kx, 0.74, -0.88]}
              rotation={[-0.24, i === 0 ? 0.2 : -0.1, 0]}
              castShadow={cast}
            >
              <boxGeometry args={[0.44, 0.4, 0.14]} />
              <meshStandardMaterial {...mat(i === 1 ? '#EAD4B4' : CREAM)} />
            </mesh>
          ))}
        </group>
      )

    case 'armchair':
      return (
        <group>
          {[
            [-0.62, -0.58],
            [0.62, -0.58],
            [-0.62, 0.58],
            [0.62, 0.58],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.09, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.05, 0.038, 0.18, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 0.34, 0.05]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.38, 0.32, 1.38]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.54, 0.1]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.1, 0.16, 1.15]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.88 })} />
          </mesh>
          <mesh position={[0, 0.74, -0.54]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.42, 0.76, 0.28]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[-0.66, 0.66].map((ax, i) => (
            <mesh key={i} position={[ax, 0.58, 0.02]} castShadow={cast}>
              <boxGeometry args={[0.24, 0.48, 1.42]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          <mesh position={[0, 0.74, -0.26]} rotation={[-0.22, 0, 0]} castShadow={cast}>
            <boxGeometry args={[0.56, 0.42, 0.14]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
        </group>
      )

    case 'beanbag':
      return (
        <group>
          <mesh position={[0, 0.34, 0]} scale={[1, 0.66, 1]} castShadow={cast} receiveShadow={receive}>
            <sphereGeometry args={[0.82, 16, 12]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.92 })} />
          </mesh>
          <mesh position={[0, 0.66, -0.22]} scale={[0.92, 0.8, 0.75]} castShadow={cast}>
            <sphereGeometry args={[0.48, 14, 10]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.92 })} />
          </mesh>
        </group>
      )

    case 'chair':
      return (
        <group>
          {[
            [-0.28, -0.28],
            [0.28, -0.28],
            [-0.28, 0.28],
            [0.28, 0.28],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.26, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.035, 0.028, 0.52, 8]} />
              <meshStandardMaterial {...mat(WOOD_LIGHT)} />
            </mesh>
          ))}
          <mesh position={[0, 0.54, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.72, 0.08, 0.72]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          <mesh position={[0, 0.6, 0.02]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.64, 0.08, 0.62]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[-0.28, 0.28].map((px, i) => (
            <mesh key={i} position={[px, 0.88, -0.31]} castShadow={cast}>
              <boxGeometry args={[0.07, 0.62, 0.07]} />
              <meshStandardMaterial {...mat(WOOD_LIGHT)} />
            </mesh>
          ))}
          <mesh position={[0, 1.04, -0.3]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.66, 0.34, 0.08]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
        </group>
      )

    case 'gaming_chair':
      return (
        <group>
          {/* Yıldız Taban */}
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh
              key={i}
              position={[0, 0.07, 0]}
              rotation={[0, (i * Math.PI * 2) / 5, 0]}
              castShadow={cast}
            >
              <boxGeometry args={[0.08, 0.06, 0.74]} />
              <meshStandardMaterial {...mat('#3E434C')} />
            </mesh>
          ))}
          <mesh position={[0, 0.28, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.055, 0.055, 0.42, 10]} />
            <meshStandardMaterial {...mat('#3E434C')} />
          </mesh>
          <mesh position={[0, 0.52, 0.02]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.74, 0.14, 0.72]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[-0.36, 0.36].map((ax, i) => (
            <mesh key={i} position={[ax, 0.72, 0.04]} castShadow={cast}>
              <boxGeometry args={[0.08, 0.34, 0.44]} />
              <meshStandardMaterial {...mat('#3E434C')} />
            </mesh>
          ))}
          <mesh position={[0, 1.06, -0.3]} rotation={[-0.08, 0, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.68, 1.02, 0.14]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 1.44, -0.22]} castShadow={cast}>
            <boxGeometry args={[0.42, 0.2, 0.1]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
        </group>
      )

    case 'pouf':
      return (
        <group>
          <mesh position={[0, 0.24, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.42, 0.39, 0.48, 16]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.9 })} />
          </mesh>
          <mesh position={[0, 0.5, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.37, 0.42, 0.06, 16]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.9 })} />
          </mesh>
          <mesh position={[0, 0.54, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.07, 0.07, 0.03, 12]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
        </group>
      )

    case 'bench':
      return (
        <group>
          {[
            [-0.74, -0.28],
            [0.74, -0.28],
            [-0.74, 0.28],
            [0.74, 0.28],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.22, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.045, 0.035, 0.44, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 0.46, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.76, 0.1, 0.76]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          <mesh position={[0, 0.58, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.68, 0.16, 0.7]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.9 })} />
          </mesh>
        </group>
      )

    case 'bed':
      return (
        <group>
          <mesh position={[0, 0.88, -1.78]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[3.76, 1.76, 0.18]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          <mesh position={[0, 0.22, 0.04]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[3.72, 0.44, 3.64]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          <mesh position={[0, 0.54, 0.02]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[3.52, 0.34, 3.46]} />
            <meshStandardMaterial {...mat('#FAF7F2')} />
          </mesh>
          <mesh position={[0, 0.59, 0.58]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[3.58, 0.36, 2.38]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.88 })} />
          </mesh>
          <mesh position={[0, 0.78, -0.54]} castShadow={cast}>
            <boxGeometry args={[3.58, 0.09, 0.3]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
          {[-0.86, 0.86].map((px, i) => (
            <mesh key={i} position={[px, 0.78, -1.25]} rotation={[0.16, 0, 0]} castShadow={cast}>
              <boxGeometry args={[1.38, 0.2, 0.74]} />
              <meshStandardMaterial {...mat(CREAM)} />
            </mesh>
          ))}
        </group>
      )

    case 'single_bed':
      return (
        <group>
          <mesh position={[0, 0.82, -1.78]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.82, 1.64, 0.16]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          <mesh position={[0, 0.22, 0.04]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.78, 0.44, 3.62]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          <mesh position={[0, 0.52, 0.02]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.64, 0.32, 3.44]} />
            <meshStandardMaterial {...mat('#FAF7F2')} />
          </mesh>
          <mesh position={[0, 0.57, 0.58]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.68, 0.34, 2.36]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.88 })} />
          </mesh>
          <mesh position={[0, 0.75, -1.26]} rotation={[0.16, 0, 0]} castShadow={cast}>
            <boxGeometry args={[1.18, 0.2, 0.68]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
        </group>
      )

    case 'nightstand':
      return (
        <group>
          {[
            [-0.32, -0.3],
            [0.32, -0.3],
            [-0.32, 0.3],
            [0.32, 0.3],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.07, lz]} castShadow={cast}>
              <boxGeometry args={[0.08, 0.14, 0.08]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 0.52, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.84, 0.78, 0.8]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[0.34, 0.68].map((dy, i) => (
            <group key={i}>
              <mesh position={[0, dy, 0.41]} castShadow={cast}>
                <boxGeometry args={[0.7, 0.26, 0.04]} />
                <meshStandardMaterial {...mat(CREAM)} />
              </mesh>
              <mesh position={[0, dy, 0.45]} castShadow={cast}>
                <sphereGeometry args={[0.04, 8, 8]} />
                <meshStandardMaterial {...mat(BRASS, { metalness: 0.45, roughness: 0.35 })} />
              </mesh>
            </group>
          ))}
        </group>
      )

    case 'vanity':
      return (
        <group>
          {[
            [-0.78, -0.3],
            [0.78, -0.3],
            [-0.78, 0.3],
            [0.78, 0.3],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.55, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.045, 0.035, 1.1, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 1.24, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.76, 0.28, 0.78]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[-0.44, 0.44].map((dx, i) => (
            <mesh key={i} position={[dx, 1.24, 0.4]} castShadow={cast}>
              <boxGeometry args={[0.76, 0.18, 0.03]} />
              <meshStandardMaterial {...mat(CREAM)} />
            </mesh>
          ))}
          {/* Yuvarlak Ayna */}
          <mesh position={[0, 1.98, -0.3]} rotation={[Math.PI / 2, 0, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.56, 0.56, 0.06, 20]} />
            <meshStandardMaterial {...mat(BRASS, { metalness: 0.4, roughness: 0.35 })} />
          </mesh>
          <mesh position={[0, 1.98, -0.26]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.48, 0.48, 0.03, 20]} />
            <meshStandardMaterial
              {...mat('#DCE9F2', {
                roughness: 0.15,
                metalness: 0.55,
                emissive: isNight ? '#FFE7C2' : '#000000',
                emissiveIntensity: isNight ? 0.25 : 0,
              })}
            />
          </mesh>
        </group>
      )

    case 'dresser':
      return (
        <group>
          {[
            [-0.78, -0.32],
            [0.78, -0.32],
            [-0.78, 0.32],
            [0.78, 0.32],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.08, lz]} castShadow={cast}>
              <boxGeometry args={[0.09, 0.16, 0.09]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 0.88, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.78, 1.48, 0.82]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[0.38, 0.86, 1.34].map((dy, i) => (
            <group key={i}>
              <mesh position={[0, dy, 0.42]} castShadow={cast}>
                <boxGeometry args={[1.56, 0.38, 0.03]} />
                <meshStandardMaterial {...mat(CREAM)} />
              </mesh>
              <mesh position={[-0.36, dy, 0.45]} castShadow={cast}>
                <sphereGeometry args={[0.04, 8, 8]} />
                <meshStandardMaterial {...mat(BRASS, { metalness: 0.45 })} />
              </mesh>
              <mesh position={[0.36, dy, 0.45]} castShadow={cast}>
                <sphereGeometry args={[0.04, 8, 8]} />
                <meshStandardMaterial {...mat(BRASS, { metalness: 0.45 })} />
              </mesh>
            </group>
          ))}
        </group>
      )

    case 'loveseat':
      return (
        <group>
          {[
            [-0.76, -0.68],
            [0.76, -0.68],
            [-0.76, 0.68],
            [0.76, 0.68],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.09, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.05, 0.038, 0.18, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 0.3, 0.05]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.72, 0.24, 1.48]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.48, 0.12]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.44, 0.16, 1.3]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.88 })} />
          </mesh>
          <mesh position={[0, 0.72, -0.62]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.76, 0.74, 0.28]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[-0.78, 0.78].map((ax, i) => (
            <mesh key={i} position={[ax, 0.56, 0.04]} castShadow={cast}>
              <boxGeometry args={[0.22, 0.52, 1.56]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          <mesh position={[0, 0.72, -0.34]} rotation={[-0.22, 0.12, 0]} castShadow={cast}>
            <boxGeometry args={[0.52, 0.36, 0.14]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
        </group>
      )

    case 'rocking_chair':
      return (
        <group>
          {[-0.3, 0.3].map((rx, i) => (
            <mesh key={i} position={[rx, 0.05, 0]} rotation={[0.05, 0, 0]} castShadow={cast}>
              <boxGeometry args={[0.07, 0.08, 0.88]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          {[
            [-0.28, -0.26],
            [0.28, -0.26],
            [-0.28, 0.24],
            [0.28, 0.24],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.28, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.032, 0.028, 0.44, 8]} />
              <meshStandardMaterial {...mat(WOOD_LIGHT)} />
            </mesh>
          ))}
          <mesh position={[0, 0.52, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.68, 0.09, 0.66]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.96, -0.28]} rotation={[-0.14, 0, 0]} castShadow={cast}>
            <boxGeometry args={[0.66, 0.78, 0.09]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
        </group>
      )

    case 'hanging_chair':
      return (
        <group>
          <mesh position={[0, 0.05, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.68, 0.72, 0.08, 20]} />
            <meshStandardMaterial {...mat(WOOD_DARK)} />
          </mesh>
          <mesh position={[0, 1.35, -0.58]} castShadow={cast}>
            <cylinderGeometry args={[0.05, 0.06, 2.6, 10]} />
            <meshStandardMaterial {...mat('#4A4E57')} />
          </mesh>
          <mesh position={[0, 2.62, -0.28]} rotation={[Math.PI / 2, 0, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.045, 0.045, 0.66, 10]} />
            <meshStandardMaterial {...mat('#4A4E57')} />
          </mesh>
          <mesh position={[0, 2.34, 0.02]} castShadow={cast}>
            <cylinderGeometry args={[0.02, 0.02, 0.56, 8]} />
            <meshStandardMaterial {...mat(BRASS)} />
          </mesh>
          <mesh position={[0, 1.34, 0.04]} scale={[0.95, 1.25, 0.85]} castShadow={cast}>
            <sphereGeometry args={[0.62, 16, 12]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 1.04, 0.16]} castShadow={cast}>
            <cylinderGeometry args={[0.42, 0.42, 0.14, 14]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
        </group>
      )

    case 'floor_cushion':
      return (
        <group>
          <mesh position={[0, 0.12, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.84, 0.22, 0.84]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.92 })} />
          </mesh>
          <mesh position={[0, 0.24, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.08, 0.08, 0.03, 10]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
        </group>
      )

    case 'bunk_bed':
      return (
        <group>
          {[
            [-0.84, -1.78],
            [0.84, -1.78],
            [-0.84, 1.78],
            [0.84, 1.78],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 1.5, lz]} castShadow={cast}>
              <boxGeometry args={[0.12, 3.0, 0.12]} />
              <meshStandardMaterial {...mat(WOOD_LIGHT)} />
            </mesh>
          ))}
          {[0.38, 1.98].map((by, idx) => (
            <group key={idx} position={[0, by, 0]}>
              <mesh castShadow={cast} receiveShadow={receive}>
                <boxGeometry args={[1.76, 0.22, 3.56]} />
                <meshStandardMaterial {...mat(WOOD_LIGHT)} />
              </mesh>
              <mesh position={[0, 0.2, 0]} castShadow={cast}>
                <boxGeometry args={[1.62, 0.24, 3.38]} />
                <meshStandardMaterial {...mat('#FAF7F2')} />
              </mesh>
              <mesh position={[0, 0.24, 0.56]} castShadow={cast}>
                <boxGeometry args={[1.64, 0.26, 2.26]} />
                <meshStandardMaterial {...mat(color)} />
              </mesh>
              <mesh position={[0, 0.38, -1.24]} castShadow={cast}>
                <boxGeometry args={[1.1, 0.16, 0.62]} />
                <meshStandardMaterial {...mat(CREAM)} />
              </mesh>
            </group>
          ))}
          {/* Merdiven */}
          {[-0.65, -0.35].map((lx, i) => (
            <mesh key={i} position={[lx, 1.24, 1.84]} castShadow={cast}>
              <boxGeometry args={[0.06, 2.4, 0.06]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          {[0.6, 1.1, 1.6, 2.1].map((sy, i) => (
            <mesh key={i} position={[-0.5, sy, 1.84]} castShadow={cast}>
              <boxGeometry args={[0.32, 0.06, 0.06]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
        </group>
      )

    case 'crib':
      return (
        <group>
          {[
            [-0.84, -0.38],
            [0.84, -0.38],
            [-0.84, 0.38],
            [0.84, 0.38],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.68, lz]} castShadow={cast}>
              <boxGeometry args={[0.08, 1.36, 0.08]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          <mesh position={[0, 0.34, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.7, 0.18, 0.78]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.5, 0]} castShadow={cast}>
            <boxGeometry args={[1.58, 0.18, 0.68]} />
            <meshStandardMaterial {...mat('#FAF7F2')} />
          </mesh>
          {[-0.6, -0.3, 0, 0.3, 0.6].map((rx, i) => (
            <group key={i}>
              <mesh position={[rx, 0.88, 0.38]} castShadow={cast}>
                <cylinderGeometry args={[0.022, 0.022, 0.84, 6]} />
                <meshStandardMaterial {...mat(color)} />
              </mesh>
              <mesh position={[rx, 0.88, -0.38]} castShadow={cast}>
                <cylinderGeometry args={[0.022, 0.022, 0.84, 6]} />
                <meshStandardMaterial {...mat(color)} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 1.32, 0]} castShadow={cast}>
            <boxGeometry args={[1.74, 0.07, 0.82]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
        </group>
      )

    case 'canopy_bed':
      return (
        <group>
          {/* 4 Uzun Direk ve Üst Çerçeve */}
          {[
            [-1.8, -1.78],
            [1.8, -1.78],
            [-1.8, 1.78],
            [1.8, 1.78],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 1.82, lz]} castShadow={cast}>
              <boxGeometry args={[0.1, 3.64, 0.1]} />
              <meshStandardMaterial {...mat(WOOD_LIGHT)} />
            </mesh>
          ))}
          {[
            { pos: [0, 3.6, -1.78], size: [3.68, 0.09, 0.09] },
            { pos: [0, 3.6, 1.78], size: [3.68, 0.09, 0.09] },
            { pos: [-1.8, 3.6, 0], size: [0.09, 0.09, 3.64] },
            { pos: [1.8, 3.6, 0], size: [0.09, 0.09, 3.64] },
          ].map((b, i) => (
            <mesh key={i} position={b.pos as [number, number, number]} castShadow={cast}>
              <boxGeometry args={b.size as [number, number, number]} />
              <meshStandardMaterial {...mat(WOOD_LIGHT)} />
            </mesh>
          ))}
          {/* Üst Tül Örtü */}
          <mesh position={[0, 3.66, 0]}>
            <boxGeometry args={[3.5, 0.05, 3.45]} />
            <meshStandardMaterial {...mat(CREAM, { roughness: 0.95 })} />
          </mesh>
          {/* Baza, Şilte, Yorgan */}
          <mesh position={[0, 0.22, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[3.68, 0.44, 3.62]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          <mesh position={[0, 0.54, 0]} castShadow={cast}>
            <boxGeometry args={[3.5, 0.34, 3.44]} />
            <meshStandardMaterial {...mat('#FAF7F2')} />
          </mesh>
          <mesh position={[0, 0.59, 0.58]} castShadow={cast}>
            <boxGeometry args={[3.54, 0.36, 2.34]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.88 })} />
          </mesh>
          {[-0.85, 0.85].map((px, i) => (
            <mesh key={i} position={[px, 0.78, -1.25]} rotation={[0.16, 0, 0]} castShadow={cast}>
              <boxGeometry args={[1.36, 0.2, 0.72]} />
              <meshStandardMaterial {...mat(CREAM)} />
            </mesh>
          ))}
        </group>
      )

    default:
      return null
  }
}

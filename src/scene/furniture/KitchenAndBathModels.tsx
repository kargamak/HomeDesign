import {
  type FurnitureModelProps,
  createMaterialHelper,
  getStylePalette,
} from './materials'

export function KitchenAndBathModels({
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
    case 'kitchen_counter':
      return (
        <group>
          <mesh position={[0, 0.8, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.84, 1.6, 0.86]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {/* Tezgah Üstü */}
          <mesh position={[0, 1.64, 0.02]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.9, 0.1, 0.92]} />
            <meshStandardMaterial {...mat('#F7F4EE')} />
          </mesh>
          {/* Dolap Kapakları */}
          {[-0.92, 0, 0.92].map((dx, i) => (
            <mesh key={i} position={[dx, 0.8, 0.44]} castShadow={cast}>
              <boxGeometry args={[0.82, 1.32, 0.03]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          {/* Evye & Musluk */}
          <mesh position={[0.56, 1.7, 0.02]}>
            <boxGeometry args={[0.92, 0.04, 0.62]} />
            <meshStandardMaterial {...mat(CHROME, { metalness: 0.55, roughness: 0.3 })} />
          </mesh>
          <mesh position={[0.56, 1.88, -0.24]} castShadow={cast}>
            <cylinderGeometry args={[0.04, 0.04, 0.34, 8]} />
            <meshStandardMaterial {...mat(CHROME, { metalness: 0.6, roughness: 0.25 })} />
          </mesh>
          <mesh position={[0.56, 2.02, -0.12]} rotation={[Math.PI / 2, 0, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.03, 0.03, 0.24, 8]} />
            <meshStandardMaterial {...mat(CHROME, { metalness: 0.6, roughness: 0.25 })} />
          </mesh>
          {/* Kesme Tahtası */}
          <mesh position={[-0.78, 1.71, 0.06]} castShadow={cast}>
            <boxGeometry args={[0.68, 0.04, 0.52]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
        </group>
      )

    case 'fridge':
      return (
        <group>
          <mesh position={[0, 1.66, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.68, 3.32, 0.86]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.42, metalness: 0.12 })} />
          </mesh>
          {/* Üst ve Alt Kapı */}
          <mesh position={[0, 2.52, 0.44]} castShadow={cast}>
            <boxGeometry args={[1.56, 1.44, 0.06]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.38, metalness: 0.12 })} />
          </mesh>
          <mesh position={[0, 0.92, 0.44]} castShadow={cast}>
            <boxGeometry args={[1.56, 1.62, 0.06]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.38, metalness: 0.12 })} />
          </mesh>
          {/* Krom Kulplar */}
          {[2.28, 1.28].map((hy, i) => (
            <mesh key={i} position={[-0.58, hy, 0.51]} castShadow={cast}>
              <boxGeometry args={[0.06, 0.46, 0.06]} />
              <meshStandardMaterial {...mat(CHROME, { metalness: 0.65, roughness: 0.25 })} />
            </mesh>
          ))}
        </group>
      )

    case 'stove':
      return (
        <group>
          <mesh position={[0, 0.82, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.76, 1.64, 0.86]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {/* Fırın Camı */}
          <mesh position={[0, 0.72, 0.44]} castShadow={cast}>
            <boxGeometry args={[1.42, 0.96, 0.04]} />
            <meshStandardMaterial {...mat('#343942', { roughness: 0.25 })} />
          </mesh>
          <mesh position={[0, 1.12, 0.49]} castShadow={cast}>
            <boxGeometry args={[1.28, 0.05, 0.05]} />
            <meshStandardMaterial {...mat(CHROME, { metalness: 0.6 })} />
          </mesh>
          {/* Ocak Gözleri */}
          {[
            [-0.42, -0.18],
            [0.42, -0.18],
            [-0.42, 0.18],
            [0.42, 0.18],
          ].map(([bx, bz], i) => (
            <mesh key={i} position={[bx, 1.66, bz]}>
              <cylinderGeometry args={[0.18, 0.18, 0.04, 14]} />
              <meshStandardMaterial {...mat('#383C44')} />
            </mesh>
          ))}
          {/* Demlik / Tencere */}
          <mesh position={[-0.42, 1.82, 0.18]} castShadow={cast}>
            <cylinderGeometry args={[0.18, 0.2, 0.28, 14]} />
            <meshStandardMaterial {...mat('#D98B7C', { roughness: 0.35 })} />
          </mesh>
        </group>
      )

    case 'coffee_bar':
      return (
        <group>
          <mesh position={[0, 0.78, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.78, 1.56, 0.82]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 1.6, 0.02]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.84, 0.09, 0.88]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          {/* Espresso Makinesi */}
          <mesh position={[-0.36, 1.94, -0.06]} castShadow={cast}>
            <boxGeometry args={[0.58, 0.6, 0.48]} />
            <meshStandardMaterial {...mat('#C86D5D', { roughness: 0.35, metalness: 0.2 })} />
          </mesh>
          <mesh position={[-0.36, 1.72, 0.16]} castShadow={cast}>
            <boxGeometry args={[0.52, 0.12, 0.2]} />
            <meshStandardMaterial {...mat(CHROME, { metalness: 0.6 })} />
          </mesh>
          {/* Fincanlar */}
          {[0.32, 0.56].map((cx, i) => (
            <mesh key={i} position={[cx, 1.74, 0.12]} castShadow={cast}>
              <cylinderGeometry args={[0.075, 0.06, 0.16, 10]} />
              <meshStandardMaterial {...mat(CREAM)} />
            </mesh>
          ))}
        </group>
      )

    case 'kitchen_island':
      return (
        <group>
          <mesh position={[0, 0.8, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.68, 1.6, 1.56]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 1.65, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.84, 0.12, 1.76]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          {/* Meyve Kasesi */}
          <mesh position={[0.45, 1.78, 0.1]} castShadow={cast}>
            <cylinderGeometry args={[0.28, 0.16, 0.14, 14]} />
            <meshStandardMaterial {...mat(CREAM)} />
          </mesh>
          <mesh position={[0.4, 1.88, 0.08]} castShadow={cast}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial {...mat('#E08A72')} />
          </mesh>
          <mesh position={[0.52, 1.88, 0.14]} castShadow={cast}>
            <sphereGeometry args={[0.085, 8, 8]} />
            <meshStandardMaterial {...mat('#E3B868')} />
          </mesh>
        </group>
      )

    case 'bar_stool':
      return (
        <group>
          {[
            [-0.22, -0.22],
            [0.22, -0.22],
            [-0.22, 0.22],
            [0.22, 0.22],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.58, lz]} castShadow={cast}>
              <cylinderGeometry args={[0.035, 0.028, 1.16, 8]} />
              <meshStandardMaterial {...mat(WOOD_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 0.42, 0]} castShadow={cast}>
            <boxGeometry args={[0.44, 0.05, 0.44]} />
            <meshStandardMaterial {...mat(WOOD_DARK)} />
          </mesh>
          <mesh position={[0, 1.2, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.32, 0.3, 0.12, 16]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
        </group>
      )

    case 'bathtub':
      return (
        <group>
          <mesh position={[0, 0.46, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.76, 0.92, 1.62]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.35 })} />
          </mesh>
          <mesh position={[0, 0.91, 0]}>
            <boxGeometry args={[2.42, 0.08, 1.28]} />
            <meshStandardMaterial {...mat('#B9DCE8', { roughness: 0.18 })} />
          </mesh>
          {/* Pirinç Musluk */}
          <mesh position={[1.24, 1.08, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.045, 0.045, 0.34, 8]} />
            <meshStandardMaterial {...mat(BRASS, { metalness: 0.55 })} />
          </mesh>
          {/* Ahşap Banyo Tepsisi */}
          <mesh position={[-0.15, 0.96, 0]} castShadow={cast}>
            <boxGeometry args={[0.46, 0.05, 1.66]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
        </group>
      )

    case 'bath_vanity':
      return (
        <group>
          <mesh position={[0, 0.76, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.76, 1.52, 0.82]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 1.56, 0.02]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.82, 0.09, 0.88]} />
            <meshStandardMaterial {...mat('#F5F3EE')} />
          </mesh>
          <mesh position={[0, 1.68, 0.04]} castShadow={cast}>
            <cylinderGeometry args={[0.34, 0.28, 0.16, 16]} />
            <meshStandardMaterial {...mat('#FFFFFF', { roughness: 0.25 })} />
          </mesh>
          <mesh position={[0, 1.76, -0.26]} castShadow={cast}>
            <cylinderGeometry args={[0.035, 0.035, 0.3, 8]} />
            <meshStandardMaterial {...mat(CHROME, { metalness: 0.6 })} />
          </mesh>
        </group>
      )

    case 'toilet':
      return (
        <group>
          <mesh position={[0, 0.26, 0.08]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.34, 0.26, 0.52, 16]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.3 })} />
          </mesh>
          <mesh position={[0, 0.78, -0.24]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.62, 0.86, 0.32]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.3 })} />
          </mesh>
          <mesh position={[0, 0.54, 0.08]} castShadow={cast}>
            <cylinderGeometry args={[0.34, 0.34, 0.06, 16]} />
            <meshStandardMaterial {...mat('#FFFFFF', { roughness: 0.3 })} />
          </mesh>
        </group>
      )

    case 'laundry_basket':
      return (
        <group>
          <mesh position={[0, 0.44, 0]} castShadow={cast} receiveShadow={receive}>
            <cylinderGeometry args={[0.36, 0.3, 0.88, 14]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.9 })} />
          </mesh>
          <mesh position={[0, 0.88, 0]} castShadow={cast}>
            <sphereGeometry args={[0.3, 10, 8]} />
            <meshStandardMaterial {...mat('#DCE5EC')} />
          </mesh>
        </group>
      )

    case 'dishwasher':
      return (
        <group>
          <mesh position={[0, 0.82, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.88, 1.64, 0.84]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 1.5, 0.43]} castShadow={cast}>
            <boxGeometry args={[0.78, 0.18, 0.04]} />
            <meshStandardMaterial {...mat(CHROME, { metalness: 0.4 })} />
          </mesh>
          <mesh position={[0, 0.72, 0.43]} castShadow={cast}>
            <boxGeometry args={[0.78, 1.26, 0.03]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
        </group>
      )

    case 'microwave_cart':
      return (
        <group>
          <mesh position={[0, 0.72, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.84, 1.44, 0.78]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 1.66, 0]} castShadow={cast}>
            <boxGeometry args={[0.74, 0.44, 0.56]} />
            <meshStandardMaterial {...mat('#E9E4DC')} />
          </mesh>
          <mesh position={[-0.08, 1.66, 0.29]}>
            <boxGeometry args={[0.42, 0.28, 0.02]} />
            <meshStandardMaterial {...mat('#323740')} />
          </mesh>
        </group>
      )

    case 'dining_booth':
      return (
        <group>
          <mesh position={[0, 0.3, -0.58]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.76, 0.58, 0.68]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.82, -0.82]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.76, 0.78, 0.22]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {/* Masa */}
          <mesh position={[0, 0.68, 0.36]} castShadow={cast}>
            <cylinderGeometry args={[0.08, 0.1, 1.28, 10]} />
            <meshStandardMaterial {...mat(WOOD_DARK)} />
          </mesh>
          <mesh position={[0, 1.34, 0.36]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.56, 0.1, 0.96]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
        </group>
      )

    case 'wine_rack':
      return (
        <group>
          <mesh position={[0, 0.86, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.84, 1.72, 0.78]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          {[0.45, 0.85, 1.25].map((ry, i) => (
            <group key={i} position={[0, ry, 0.12]}>
              {[-0.2, 0.2].map((rx, j) => (
                <mesh
                  key={j}
                  position={[rx, 0, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                  castShadow={cast}
                >
                  <cylinderGeometry args={[0.08, 0.08, 0.56, 10]} />
                  <meshStandardMaterial {...mat(j === 0 ? '#6C8B6E' : '#965D62')} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )

    case 'shower_cabin':
      return (
        <group>
          <mesh position={[0, 0.08, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.82, 0.16, 1.82]} />
            <meshStandardMaterial {...mat('#F5F3EE')} />
          </mesh>
          {/* Cam Paneller */}
          <mesh position={[0, 1.98, -0.84]} castShadow={cast}>
            <boxGeometry args={[1.76, 3.64, 0.06]} />
            <meshStandardMaterial {...mat(color, { transparent: true, opacity: 0.45, roughness: 0.15 })} />
          </mesh>
          <mesh position={[-0.84, 1.98, 0]} castShadow={cast}>
            <boxGeometry args={[0.06, 3.64, 1.76]} />
            <meshStandardMaterial {...mat(color, { transparent: true, opacity: 0.45, roughness: 0.15 })} />
          </mesh>
          <mesh position={[0.84, 1.98, 0]} castShadow={cast}>
            <boxGeometry args={[0.06, 3.64, 1.76]} />
            <meshStandardMaterial {...mat(color, { transparent: true, opacity: 0.45, roughness: 0.15 })} />
          </mesh>
          {/* Duş Başlığı */}
          <mesh position={[0, 2.75, -0.74]} castShadow={cast}>
            <cylinderGeometry args={[0.035, 0.035, 1.4, 8]} />
            <meshStandardMaterial {...mat(CHROME, { metalness: 0.65 })} />
          </mesh>
          <mesh position={[0, 3.45, -0.52]} castShadow={cast}>
            <cylinderGeometry args={[0.2, 0.24, 0.06, 14]} />
            <meshStandardMaterial {...mat(CHROME, { metalness: 0.65 })} />
          </mesh>
        </group>
      )

    case 'washing_machine':
      return (
        <group>
          <mesh position={[0, 0.82, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[0.86, 1.64, 0.84]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.78, 0.43]} rotation={[Math.PI / 2, 0, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.32, 0.32, 0.05, 18]} />
            <meshStandardMaterial {...mat(CHROME, { metalness: 0.5 })} />
          </mesh>
          <mesh position={[0, 0.78, 0.46]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.03, 18]} />
            <meshStandardMaterial {...mat('#6E8BA3', { roughness: 0.2 })} />
          </mesh>
          <mesh position={[0.24, 1.48, 0.43]}>
            <cylinderGeometry args={[0.06, 0.06, 0.03, 10]} />
            <meshStandardMaterial {...mat('#4A4E57')} />
          </mesh>
        </group>
      )

    case 'towel_rack':
      return (
        <group>
          {[-0.3, 0.3].map((rx, i) => (
            <mesh key={i} position={[rx, 0.9, 0]} castShadow={cast}>
              <cylinderGeometry args={[0.035, 0.04, 1.8, 8]} />
              <meshStandardMaterial {...mat(color)} />
            </mesh>
          ))}
          <mesh position={[0, 1.72, 0]} rotation={[0, 0, Math.PI / 2]} castShadow={cast}>
            <cylinderGeometry args={[0.03, 0.03, 0.68, 8]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 1.24, 0.04]} castShadow={cast}>
            <boxGeometry args={[0.52, 0.96, 0.1]} />
            <meshStandardMaterial {...mat('#EAE2D6', { roughness: 0.92 })} />
          </mesh>
        </group>
      )

    case 'bath_mat':
      return (
        <group>
          <mesh position={[0, 0.018, 0]} receiveShadow={receive}>
            <boxGeometry args={[1.76, 0.035, 0.84]} />
            <meshStandardMaterial {...mat(color, { roughness: 0.95 })} />
          </mesh>
          <mesh position={[0, 0.022, 0]} receiveShadow={receive}>
            <boxGeometry args={[1.52, 0.03, 0.62]} />
            <meshStandardMaterial {...mat(CREAM, { roughness: 0.95 })} />
          </mesh>
        </group>
      )

    case 'bar_counter':
      return (
        <group>
          <mesh position={[0, 0.92, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.76, 1.84, 0.8]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 1.88, 0.06]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.88, 0.12, 0.96]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          {/* Üst Asma Raf */}
          {[-1.1, 1.1].map((px, i) => (
            <mesh key={i} position={[px, 2.52, -0.18]} castShadow={cast}>
              <cylinderGeometry args={[0.04, 0.04, 1.2, 8]} />
              <meshStandardMaterial {...mat(BRASS, { metalness: 0.5 })} />
            </mesh>
          ))}
          <mesh position={[0, 3.1, -0.18]} castShadow={cast}>
            <boxGeometry args={[2.56, 0.09, 0.44]} />
            <meshStandardMaterial {...mat(WOOD_DARK)} />
          </mesh>
          {/* Şişeler */}
          {[-0.65, -0.25, 0.25, 0.65].map((bx, i) => (
            <mesh key={i} position={[bx, 3.3, -0.18]} castShadow={cast}>
              <cylinderGeometry args={[0.06, 0.07, 0.34, 8]} />
              <meshStandardMaterial {...mat(i % 2 === 0 ? '#78A682' : '#D99B78')} />
            </mesh>
          ))}
        </group>
      )

    case 'jacuzzi':
      return (
        <group>
          {/* Ahşap Basamak & Dış Kaplama */}
          <mesh position={[0, 0.52, 0]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[2.76, 1.04, 2.76]} />
            <meshStandardMaterial {...mat(color)} />
          </mesh>
          <mesh position={[0, 0.18, 1.48]} castShadow={cast} receiveShadow={receive}>
            <boxGeometry args={[1.6, 0.36, 0.32]} />
            <meshStandardMaterial {...mat(WOOD_LIGHT)} />
          </mesh>
          {/* Parlayan Spa Suyu */}
          <mesh position={[0, 1.02, 0]}>
            <boxGeometry args={[2.32, 0.08, 2.32]} />
            <meshStandardMaterial
              {...mat('#99DDF2', {
                roughness: 0.14,
                emissive: lightActive ? '#6BC8EB' : '#000000',
                emissiveIntensity: lightActive ? 0.65 * lightScale : 0,
              })}
            />
          </mesh>
          {lightActive && (
            <pointLight
              position={[0, 1.35, 0]}
              color="#7FD5F5"
              intensity={4.8 * lightScale}
              distance={6.5}
              decay={2}
            />
          )}
        </group>
      )

    default:
      return null
  }
}

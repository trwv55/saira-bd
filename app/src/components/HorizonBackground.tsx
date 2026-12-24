import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

// Космическая сцена в сине-фиолетовой гамме Horizon Hero.
// Камера и горы реагируют на прокрутку (параллакс, как в референсе):
// на странице входа прокрутки нет → фон статичен; на главной фон «летит» при скролле.
export default function HorizonBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x000000, 0.00025)
    scene.background = new THREE.Color(0x05060f)

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      2000
    )
    camera.position.set(0, 20, 110)
    camera.lookAt(0, 10, -600)

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.5

    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    composer.addPass(
      new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.8, 0.4, 0.85)
    )

    // --- Звёзды ---
    const starFields: THREE.Points[] = []
    const starCount = 4000
    for (let i = 0; i < 3; i++) {
      const geometry = new THREE.BufferGeometry()
      const positions = new Float32Array(starCount * 3)
      const colors = new Float32Array(starCount * 3)
      const sizes = new Float32Array(starCount)

      for (let j = 0; j < starCount; j++) {
        const radius = 200 + Math.random() * 800
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(Math.random() * 2 - 1)

        positions[j * 3] = radius * Math.sin(phi) * Math.cos(theta)
        positions[j * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
        positions[j * 3 + 2] = radius * Math.cos(phi)

        const color = new THREE.Color()
        const c = Math.random()
        if (c < 0.7) color.setHSL(0, 0, 0.8 + Math.random() * 0.2)
        else if (c < 0.9) color.setHSL(0.6, 0.5, 0.8)
        else color.setHSL(0.08, 0.5, 0.8)

        colors[j * 3] = color.r
        colors[j * 3 + 1] = color.g
        colors[j * 3 + 2] = color.b

        sizes[j] = Math.random() * 2 + 0.5
      }

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
      geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))

      const material = new THREE.ShaderMaterial({
        uniforms: { time: { value: 0 }, depth: { value: i } },
        vertexShader: `
          attribute float size;
          attribute vec3 color;
          varying vec3 vColor;
          uniform float time;
          uniform float depth;
          void main() {
            vColor = color;
            vec3 pos = position;
            float angle = time * 0.03 * (1.0 - depth * 0.3);
            mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
            pos.xy = rot * pos.xy;
            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = size * (300.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          void main() {
            float dist = length(gl_PointCoord - vec2(0.5));
            if (dist > 0.5) discard;
            float opacity = 1.0 - smoothstep(0.0, 0.5, dist);
            gl_FragColor = vec4(vColor, opacity);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })

      const stars = new THREE.Points(geometry, material)
      scene.add(stars)
      starFields.push(stars)
    }

    // --- Туманность (сине-фиолетовая) ---
    const nebulaGeometry = new THREE.PlaneGeometry(8000, 4000, 100, 100)
    const nebulaMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color1: { value: new THREE.Color(0x0033ff) },
        color2: { value: new THREE.Color(0xff0066) },
        opacity: { value: 0.3 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying float vElevation;
        uniform float time;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float elevation = sin(pos.x * 0.01 + time) * cos(pos.y * 0.01 + time) * 20.0;
          pos.z += elevation;
          vElevation = elevation;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 color1;
        uniform vec3 color2;
        uniform float opacity;
        uniform float time;
        varying vec2 vUv;
        varying float vElevation;
        void main() {
          float mixFactor = sin(vUv.x * 10.0 + time) * cos(vUv.y * 10.0 + time);
          vec3 color = mix(color1, color2, mixFactor * 0.5 + 0.5);
          float alpha = opacity * (1.0 - length(vUv - 0.5) * 2.0);
          alpha *= 1.0 + vElevation * 0.01;
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const nebula = new THREE.Mesh(nebulaGeometry, nebulaMaterial)
    nebula.position.z = -1050
    scene.add(nebula)

    // --- Горы (тёмные синие слои) ---
    const mountains: THREE.Mesh[] = []
    const layers = [
      { distance: -50, height: 60, color: 0x1a1a2e, opacity: 1 },
      { distance: -100, height: 80, color: 0x16213e, opacity: 0.82 },
      { distance: -150, height: 100, color: 0x0f3460, opacity: 0.64 },
      { distance: -200, height: 120, color: 0x0a4668, opacity: 0.46 },
    ]

    layers.forEach((layer) => {
      const points: THREE.Vector2[] = []
      const segments = 50
      for (let i = 0; i <= segments; i++) {
        const x = (i / segments - 0.5) * 1000
        const y =
          Math.sin(i * 0.1) * layer.height +
          Math.sin(i * 0.05) * layer.height * 0.5 +
          Math.random() * layer.height * 0.2 -
          100
        points.push(new THREE.Vector2(x, y))
      }
      points.push(new THREE.Vector2(5000, -300))
      points.push(new THREE.Vector2(-5000, -300))

      const shape = new THREE.Shape(points)
      const geometry = new THREE.ShapeGeometry(shape)
      const material = new THREE.MeshBasicMaterial({
        color: layer.color,
        transparent: true,
        opacity: layer.opacity,
        side: THREE.DoubleSide,
      })

      const mountain = new THREE.Mesh(geometry, material)
      mountain.position.z = layer.distance
      mountain.position.y = 30
      mountain.userData = { baseZ: layer.distance, index: mountains.length }
      scene.add(mountain)
      mountains.push(mountain)
    })

    // --- Атмосфера ---
    const atmosphereGeometry = new THREE.SphereGeometry(600, 32, 32)
    const atmosphereMaterial = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        uniform float time;
        void main() {
          float intensity = pow(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
          vec3 atmosphere = vec3(0.3, 0.6, 1.0) * intensity;
          float pulse = sin(time * 0.4) * 0.05 + 0.9;
          atmosphere *= pulse;
          gl_FragColor = vec4(atmosphere, intensity * 0.22);
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
    })
    scene.add(new THREE.Mesh(atmosphereGeometry, atmosphereMaterial))

    const startTime = performance.now()
    let raf = 0
    let scrollProgress = 0

    const handleScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      scrollProgress = maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0
    }

    const animate = () => {
      raf = requestAnimationFrame(animate)
      const t = (performance.now() - startTime) / 1000

      starFields.forEach((sf) => {
        ;(sf.material as THREE.ShaderMaterial).uniforms.time.value = t
      })
      ;(nebula.material as THREE.ShaderMaterial).uniforms.time.value = t * 0.35
      ;(atmosphereMaterial.uniforms.time as { value: number }).value = t

      // Камера: лёгкое плавание + параллакс от прокрутки
      camera.position.x = Math.sin(t * 0.03) * 3
      camera.position.y = 20 + scrollProgress * 20 + Math.cos(t * 0.04) * 1
      camera.position.z = 110 - scrollProgress * 90
      camera.lookAt(0, 10 + scrollProgress * 20, -600)

      // Горы: параллакс (слои едут с разной скоростью)
      mountains.forEach((m, i) => {
        const f = 1 + i * 0.5
        m.position.x = Math.sin(t * 0.025) * 1 * f
        m.position.y = 30 + Math.cos(t * 0.04) * 0.5 * f - scrollProgress * 20
        m.position.z = m.userData.baseZ - scrollProgress * (i + 1) * 30
      })

      composer.render()
    }
    animate()

    window.addEventListener('scroll', handleScroll)
    handleScroll()

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
      composer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', onResize)

      starFields.forEach((sf) => {
        sf.geometry.dispose()
        ;(sf.material as THREE.Material).dispose()
      })
      mountains.forEach((m) => {
        m.geometry.dispose()
        ;(m.material as THREE.Material).dispose()
      })
      nebula.geometry.dispose()
      ;(nebula.material as THREE.Material).dispose()
      atmosphereGeometry.dispose()
      atmosphereMaterial.dispose()
      renderer.dispose()
    }
  }, [])

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />
}

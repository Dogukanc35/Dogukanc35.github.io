import { useRef, useMemo, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Icosahedron, Box, Torus } from '@react-three/drei'
import * as THREE from 'three'
import { useApp } from '../context/AppContext'

// Dönen, yüzen geometrik şekiller
function FloatingShape({ Comp, position, scale, color, speed = 1, wireframe = false, args }) {
  const ref = useRef()
  useFrame((state, delta) => {
    if (!ref.current) return
    ref.current.rotation.x += delta * 0.25 * speed
    ref.current.rotation.y += delta * 0.35 * speed
  })
  return (
    <Float speed={speed * 1.5} rotationIntensity={0.6} floatIntensity={1.2}>
      <Comp ref={ref} position={position} scale={scale} args={args}>
        <meshStandardMaterial
          color={color}
          roughness={0.25}
          metalness={0.7}
          transparent
          opacity={wireframe ? 0.35 : 0.55}
          wireframe={wireframe}
          emissive={color}
          emissiveIntensity={0.35}
        />
      </Comp>
    </Float>
  )
}

// Sferik partikül bulutu
function Particles({ count = 900, color = '#667eea' }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      // küresel kabuk üzerinde dağıt
      const r = 6 + Math.random() * 8
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      arr[i * 3 + 2] = r * Math.cos(phi)
    }
    return arr
  }, [count])

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.04
      ref.current.rotation.x += delta * 0.015
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        color={color}
        transparent
        opacity={0.8}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

// Fareye / scroll'a göre hafif kamera hareketi (parallax)
function CameraParallax({ mouse }) {
  useFrame((state) => {
    const targetX = mouse.current.x * 1.5
    const targetY = mouse.current.y * 1.0 + mouse.current.scroll * -2.5
    state.camera.position.x += (targetX - state.camera.position.x) * 0.04
    state.camera.position.y += (targetY - state.camera.position.y) * 0.04
    state.camera.lookAt(0, 0, 0)
  })
  return null
}

function Scene({ light }) {
  const dark = !light
  const cubeColor = '#667eea'
  const torusColor = '#ff006e'
  const icoColor = '#764ba2'
  return (
    <>
      <ambientLight intensity={dark ? 0.4 : 0.8} />
      <pointLight position={[10, 10, 10]} intensity={dark ? 1.2 : 0.8} color="#667eea" />
      <pointLight position={[-10, -6, -8]} intensity={dark ? 1.0 : 0.6} color="#ff006e" />

      <Particles count={dark ? 900 : 500} color={dark ? '#8a9bff' : '#764ba2'} />

      <FloatingShape Comp={Box} position={[-4.5, 2, -2]} scale={1.1} color={cubeColor} speed={1} args={[1, 1, 1]} />
      <FloatingShape Comp={Box} position={[5, -2.5, -3]} scale={0.8} color={icoColor} speed={1.3} wireframe args={[1, 1, 1]} />
      <FloatingShape Comp={Torus} position={[4.2, 2.6, -2]} scale={1} color={torusColor} speed={0.8} args={[0.7, 0.25, 16, 48]} />
      <FloatingShape Comp={Icosahedron} position={[-4.8, -2.2, -2]} scale={1.2} color={torusColor} speed={1.1} wireframe args={[1, 0]} />
      <FloatingShape Comp={Icosahedron} position={[0, 3.4, -5]} scale={1.5} color={cubeColor} speed={0.6} wireframe args={[1, 0]} />
      <FloatingShape Comp={Box} position={[0.5, -3.4, -4]} scale={0.7} color={torusColor} speed={1.4} args={[1, 1, 1]} />
    </>
  )
}

export default function Background3D() {
  const { theme } = useApp()
  const light = theme === 'light'
  const mouse = useRef({ x: 0, y: 0, scroll: 0 })
  const [enabled, setEnabled] = useState(true)

  useEffect(() => {
    // Hareket azaltma tercihi varsa animasyonları sınırla
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mq.matches) setEnabled(false)

    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.current.y = -(e.clientY / window.innerHeight - 0.5) * 2
    }
    const onScroll = () => {
      const max = document.body.scrollHeight - window.innerHeight
      mouse.current.scroll = max > 0 ? window.scrollY / max : 0
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        background: light
          ? 'radial-gradient(circle at 30% 20%, #dfe4ff 0%, #eef1ff 50%, #f6f3ff 100%)'
          : 'radial-gradient(circle at 30% 20%, #141a3c 0%, #0a0e27 55%, #05060f 100%)',
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        dpr={[1, 1.8]}
        gl={{ antialias: true, alpha: true }}
        frameloop={enabled ? 'always' : 'demand'}
      >
        <Scene light={light} />
        {enabled && <CameraParallax mouse={mouse} />}
      </Canvas>
    </div>
  )
}

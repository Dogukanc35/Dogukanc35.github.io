import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { TorusKnot, Float, MeshDistortMaterial } from '@react-three/drei'
import { useApp } from '../context/AppContext'

function Knot() {
  const ref = useRef()
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * 0.4
      ref.current.rotation.y += delta * 0.55
    }
  })
  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={1.5}>
      <TorusKnot ref={ref} args={[1, 0.32, 160, 32]} scale={1.25}>
        <MeshDistortMaterial
          color="#ff006e"
          emissive="#667eea"
          emissiveIntensity={0.5}
          roughness={0.15}
          metalness={0.85}
          distort={0.32}
          speed={2.2}
        />
      </TorusKnot>
    </Float>
  )
}

export default function Hero3D() {
  const { data, today } = useApp()
  const todayProgram = data[today]

  return (
    <section className="glass-strong neon-border overflow-hidden relative">
      <div className="grid md:grid-cols-2 items-center">
        {/* Sol: metin */}
        <div className="p-8 sm:p-10 z-10">
          <p className="text-sm uppercase tracking-[0.3em] opacity-60 mb-2">FitTrack 3D</p>
          <h1 className="text-4xl sm:text-5xl font-black leading-tight">
            Gücünü <span className="neon-text">3 boyutta</span> takip et
          </h1>
          <p className="opacity-70 mt-4 max-w-md">
            Antrenmanlarını planla, ağırlık ilerlemeni grafiklerle gör, hedeflerine
            futuristik bir arayüzle ulaş.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="glass !rounded-xl px-4 py-3">
              <div className="text-xs opacity-60">Bugünün Programı</div>
              <div className="font-bold neon-text">
                {todayProgram ? todayProgram.program : 'Planlanmadı'}
              </div>
            </div>
            <div className="glass !rounded-xl px-4 py-3">
              <div className="text-xs opacity-60">Durum</div>
              <div className="font-bold" style={{ color: todayProgram?.completed ? '#27ae60' : '#667eea' }}>
                {todayProgram?.completed ? '✓ Tamamlandı' : todayProgram ? 'Bekliyor' : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Sağ: 3D obje */}
        <div className="h-56 md:h-72 w-full">
          <Canvas camera={{ position: [0, 0, 5], fov: 50 }} dpr={[1, 1.8]} gl={{ alpha: true }}>
            <ambientLight intensity={0.6} />
            <pointLight position={[5, 5, 5]} intensity={1.5} color="#667eea" />
            <pointLight position={[-5, -3, 2]} intensity={1.2} color="#ff006e" />
            <Knot />
          </Canvas>
        </div>
      </div>
    </section>
  )
}

import { useContext, useEffect, useRef, useState } from 'react'
import { BahasaCtx } from './bahasa.jsx'
import Huruf from './Huruf.jsx'
import './unggulan.css'

// Cangkang kerang: kipas bergaris dengan warna mutiara. "bawah" dibalik di dalam SVG, bukan lewat CSS.
const X = [20, 60, 120, 200, 280, 340, 380]
const Cangkang = ({ sisi }) => (
  <svg className={'cang ' + sisi} viewBox="0 0 400 110" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id={'nakar-' + sisi} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#6fe8d2" /><stop offset=".5" stopColor="#9b7fe0" /><stop offset="1" stopColor="#ff9fcf" />
    </linearGradient></defs>
    <g transform={sisi === 'bawah' ? 'translate(0 110) scale(1 -1)' : undefined}>
      <path fill={`url(#nakar-${sisi})`} stroke="#ffd98a" strokeWidth="2.5" d="M150 108 L8 74 Q-2 46 36 42 Q42 16 90 22 Q116 0 158 12 Q200 -8 242 12 Q284 0 310 22 Q358 16 364 42 Q402 46 392 74 L250 108Z" />
      {X.map((x) => <path key={x} fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="1.5" d={`M200 108 Q${(x + 200) / 2} 62 ${x} ${20 + Math.abs(x - 200) / 5}`} />)}
    </g>
  </svg>
)

export default function Unggulan({ daftar, buka }) {
  const { lang } = useContext(BahasaCtx)
  const en = lang === 'en'
  const [i, setI] = useState(0)
  const [terbuka, setTerbuka] = useState(false)
  const [terlihat, setTerlihat] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTerlihat(true); io.disconnect() } }, { threshold: 0.5 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [daftar.length])

  // Kerang membuka saat pertama terlihat, dan menutup-membuka lagi setiap ganti mutiara
  useEffect(() => {
    if (!terlihat) return
    const t = setTimeout(() => setTerbuka(true), 450)
    return () => clearTimeout(t)
  }, [terlihat, i])

  if (!daftar.length) return null
  const p = daftar[i] || daftar[0]
  const foto = p.foto?.[0]?.src || p.foto?.[0]
  const pilih = (n) => { if (n !== i) { setTerbuka(false); setI(n) } }

  return (
    <section id="unggulan" className="bagian unggulan">
      <Huruf tag="h2" teks={en ? 'Featured Projects' : 'Projek Unggulan'} muncul />
      <p className="isi-teks">{en ? 'The rarest pearls I brought up from the deep.' : 'Mutiara paling langka yang aku angkat dari dasar laut.'}</p>

      <div ref={ref} className={'tiram' + (terbuka ? ' terbuka' : '')}>
        <Cangkang sisi="atas" />
        <button className="isi" onClick={() => buka(p)} aria-label={(en ? 'View details of ' : 'Lihat detail ') + p.nama}>
          {foto ? <img src={foto} alt={p.nama} /> : <span>{p.nama}</span>}
        </button>
        <Cangkang sisi="bawah" />
      </div>

      {daftar.length > 1 && (
        <div className="untaian" role="group" aria-label={en ? 'Choose a pearl' : 'Pilih mutiara'}>
          {daftar.map((d, n) => (
            <button key={d.nama} aria-pressed={n === i} onClick={() => pilih(n)}>
              <i aria-hidden="true" />
              <span>{d.nama.split(/[:,]/)[0].trim()}</span>
            </button>
          ))}
        </div>
      )}

      <div className="cerita" aria-live="polite">
        <h3>{p.nama}</h3>
        <p>{p.ket}</p>
        <p className="tek">{p.tek}</p>
        <div className="tombol">
          <button onClick={() => buka(p)}>{en ? 'Explore this pearl' : 'Jelajahi mutiara ini'}</button>
          {p.demo && <a href={p.demo} target="_blank" rel="noreferrer">{en ? 'Live demo' : 'Lihat demo'}</a>}
          {p.kode && <a href={p.kode} target="_blank" rel="noreferrer">{en ? 'Source code' : 'Lihat kode'}</a>}
        </div>
      </div>
    </section>
  )
}

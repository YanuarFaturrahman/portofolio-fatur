import { useContext, useEffect, useRef, useState } from 'react'
import { BahasaCtx } from './bahasa.jsx'
import Huruf from './Huruf.jsx'
import './unggulan.css'

// Cangkang kerang (dipakai untuk belahan atas dan bawah)
const Cangkang = ({ sisi }) => (
  <svg className={'cang ' + sisi} viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
    <path className="badan" d="M0 100 Q-4 62 26 46 Q34 18 82 22 Q108 -4 154 10 Q200 -10 246 10 Q292 -4 318 22 Q366 18 374 46 Q404 62 400 100Z" />
    {[26, 82, 154, 246, 318, 374].map((x) => <path key={x} className="alur" d={`M200 100 Q${(x + 200) / 2} 50 ${x} ${x === 26 || x === 374 ? 46 : x === 82 || x === 318 ? 22 : 10}`} />)}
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
        <button className="isi" onClick={() => buka(p)} aria-label={(en ? 'View details of ' : 'Lihat detail ') + p.nama}>
          {foto ? <img src={foto} alt={p.nama} /> : <span>{p.nama}</span>}
        </button>
        <Cangkang sisi="atas" />
        <Cangkang sisi="bawah" />
      </div>

      {daftar.length > 1 && (
        <div className="untaian" role="group" aria-label={en ? 'Choose a pearl' : 'Pilih mutiara'}>
          {daftar.map((d, n) => (
            <button key={d.nama} aria-pressed={n === i} aria-label={d.nama} title={d.nama} onClick={() => pilih(n)} />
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

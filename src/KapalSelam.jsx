import { useB } from './bahasa.jsx'

// Kapal selam di hero: melayang, sorot lampunya mengikuti kursor, diklik untuk menyelam ke Proyek.
export default function KapalSelam({ sudut, geser }) {
  const { t } = useB()
  const selami = (e) => { e.stopPropagation(); document.getElementById('proyek')?.scrollIntoView({ behavior: 'smooth' }) }
  return (
    <div className="kasel" style={{ transform: `translate(${geser.x * 28}px, ${geser.y * 18}px)` }}>
      <div className="kasel-apung">
        <i className="kasel-sorot" aria-hidden="true" style={{ transform: `rotate(${sudut}deg)` }} />
        <button type="button" onClick={selami} aria-label={t.kapalTip} title={t.kapalTip}>
          <svg viewBox="0 0 260 160" aria-hidden="true">
            <path className="k-garis" d="M150 40V18h-20" />
            <rect className="k-lensa" x="120" y="12" width="14" height="12" rx="4" />
            <path className="k-menara" d="M108 70V46q0-10 10-10h50q10 0 10 10v24z" />
            <path className="k-sirip" d="M208 84l28-30v30zM208 108l28 30v-30z" />
            <g className="k-baling"><ellipse cx="246" cy="82" rx="6" ry="16" /><ellipse cx="246" cy="110" rx="6" ry="16" /></g>
            <rect className="k-badan" x="22" y="60" width="208" height="76" rx="38" />
            <path className="k-kilap" d="M54 72h130" />
            {[84, 130, 176].map((cx) => <g key={cx}><circle className="k-bingkai" cx={cx} cy="98" r="18" /><circle className="k-kaca" cx={cx} cy="98" r="12" /></g>)}
            <circle className="k-lampu" cx="28" cy="98" r="9" />
          </svg>
        </button>
        <span className="kasel-buih" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} style={{ animationDelay: i * -0.7 + 's' }} />)}</span>
      </div>
    </div>
  )
}

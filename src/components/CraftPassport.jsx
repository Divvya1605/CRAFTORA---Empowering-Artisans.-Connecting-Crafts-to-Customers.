import { ShieldCheck } from 'lucide-react'
import { craftProcesses } from '../data/craftProcesses'

export default function CraftPassport({ product }) {
  const steps = craftProcesses[product.craft] ?? []
  return (
    <section id="passport" className="passport" aria-labelledby="passport-title">
      <div className="passport__head">
        <ShieldCheck size={28} aria-hidden="true" />
        <div>
          <h2 id="passport-title" className="passport__title">Craft Passport — Provenance &amp; Making Story</h2>
          <p className="passport__sub">Digital authenticity certificate included with your parcel</p>
        </div>
        <span className="mono passport__id">ID: {product.passportId}</span>
      </div>
      <ol className="passport__steps">
        {steps.map((s, i) => (
          <li key={s.title} className="passport__step">
            <span className="mono passport__label">Step {i + 1} · {s.label}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

import Reveal from '../ui/Reveal.jsx'

export default function CineQuote({ text, label }) {
  if (!text) return null
  return (
    <section className="cine-dark cine-wrap py-28 md:py-40">
      <p className="cine-mono mb-8 opacity-60">( {label} )</p>
      <Reveal from="up">
        <p className="cine-quote cine-h">{text}</p>
      </Reveal>
    </section>
  )
}

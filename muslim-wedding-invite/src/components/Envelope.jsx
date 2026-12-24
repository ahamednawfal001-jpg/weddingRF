// The original envelope opening screen, kept for reference. It has been replaced by
// OpeningInvitation and is not imported anywhere; its styles are still in App.css.
import { useRef } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { wedding } from '../weddingData'

export default function Envelope({ onOpen, phase, reducedMotion }) {
  const isInteractive = phase === 'sealed'
  const initials = `${wedding.couple.groom[0]} & ${wedding.couple.bride[0]}`
  const envelopeRef = useRef(null)

  // Generate golden particles for opening animation
  const openingParticles = Array.from({ length: 30 }, (_, index) => ({
    id: index,
    left: `${(index * 37 + 15) % 70 + 15}%`,
    top: `${(index * 41 + 20) % 60 + 20}%`,
    delay: `${(index % 10) * 0.08}s`,
    size: `${(index % 4) + 2}px`,
    duration: `${1.5 + (index % 3) * 0.5}s`,
  }))

  return (
    <motion.main
      className={`invitation-cover cover-${phase}`}
      initial={reducedMotion ? false : { opacity: 0, scale: 1.015 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: reducedMotion ? 1 : 1.025, transition: { duration: reducedMotion ? 0.15 : 0.95, ease: [0.22, 1, 0.36, 1] } }}
      aria-label="Wedding invitation envelope"
      ref={envelopeRef}
    >
      {/* Background Islamic geometric pattern */}
      <div className="cover-pattern" aria-hidden="true" />
      
      {/* Floating golden dust particles - ambient */}
      <div className="cover-dust" aria-hidden="true">
        {Array.from({ length: 22 }, (_, index) => (
          <i
            key={index}
            style={{
              left: `${(index * 43 + 8) % 96}%`,
              top: `${(index * 61 + 5) % 92}%`,
              animationDelay: `${(index % 8) * -0.75}s`,
              '--dust-size': `${(index % 3) + 2}px`,
            }}
          />
        ))}
      </div>

      {/* Opening burst particles - only visible during opening */}
      {phase === 'opening' && (
        <div className="opening-particles" aria-hidden="true">
          {openingParticles.map((p) => (
            <i
              key={p.id}
              style={{
                left: p.left,
                top: p.top,
                animationDelay: p.delay,
                '--particle-size': p.size,
                '--particle-duration': p.duration,
              }}
            />
          ))}
        </div>
      )}

      <div className="cover-topline">
        <span className="cover-bismillah" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>
        <span className="cover-edition">A day to remember · {new Date(wedding.date.iso).getFullYear()}</span>
      </div>
      <div className="cover-center">
        <div
          className={`envelope-scene ${phase === 'opening' ? 'is-opening' : ''} ${phase === 'revealed' || phase === 'transitioning' ? 'is-revealed' : ''}`}
          role="button"
          tabIndex={isInteractive ? 0 : -1}
          aria-label={phase === 'sealed' ? 'Open the wedding invitation' : 'Invitation opening'}
          aria-disabled={!isInteractive}
          onClick={onOpen}
          onKeyDown={(event) => {
            if (isInteractive && (event.key === 'Enter' || event.key === ' ')) {
              event.preventDefault()
              onOpen()
            }
          }}
        >
          {/* Reveal card - the invitation inside */}
          <motion.div
            className="reveal-card"
            initial={false}
            animate={phase === 'sealed' ? { y: 0, opacity: 0.9 } : { y: '-79%', opacity: 1 }}
            transition={{ duration: reducedMotion ? 0.15 : 1.45, delay: reducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden={phase !== 'revealed'}
          >
            <div className="reveal-content">
              <span className="reveal-bismillah" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>
              <div className="reveal-divider-top" aria-hidden="true">
                <i /><span>✦</span><i />
              </div>
              <span className="reveal-family">Together with their families</span>
              <span className="reveal-monogram">{initials}</span>
              <span className="reveal-title">Wedding Invitation</span>
              <div className="reveal-divider-bottom" aria-hidden="true">
                <i /><span>✦</span><i />
              </div>
              <span className="reveal-couple">{wedding.couple.bride} & {wedding.couple.groom}</span>
              <span className="reveal-date">{wedding.date.label} · {new Date(wedding.date.iso).getFullYear()}</span>
            </div>
            
            {/* Decorative corner ornaments */}
            <div className="reveal-corner reveal-corner-tl" aria-hidden="true">✦</div>
            <div className="reveal-corner reveal-corner-tr" aria-hidden="true">✦</div>
            <div className="reveal-corner reveal-corner-bl" aria-hidden="true">✦</div>
            <div className="reveal-corner reveal-corner-br" aria-hidden="true">✦</div>
          </motion.div>

          {/* Envelope 3D structure */}
          <div className="envelope-3d">
            {/* Back of envelope */}
            <div className="envelope-back">
              <i className="envelope-lattice" />
              <div className="envelope-texture" aria-hidden="true" />
            </div>
            
            {/* Pocket (main body) */}
            <div className="envelope-pocket">
              <div className="pocket-inner">
                <div className="pocket-pattern" aria-hidden="true" />
              </div>
            </div>
            
            {/* Flap - the triangular top that opens */}
            <div className="envelope-flap">
              <i className="flap-lattice" />
              <div className="flap-inner">
                <div className="flap-pattern" aria-hidden="true" />
                <div className="wax-seal" aria-hidden="true">
                  <div className="seal-ring" />
                  <div className="seal-center">
                    <span className="seal-initials">{initials}</span>
                    <span className="seal-star">✦</span>
                  </div>
                  <div className="seal-ring-outer" />
                </div>
              </div>
            </div>
            
            {/* Side folds for 3D depth */}
            <div className="envelope-side envelope-side-left">
              <div className="side-fold" />
            </div>
            <div className="envelope-side envelope-side-right">
              <div className="side-fold" />
            </div>
            
            {/* Bottom fold */}
            <div className="envelope-bottom">
              <div className="bottom-fold" />
            </div>
            
            {/* Stamp on front */}
            <div className="envelope-stamp" aria-hidden="true">
              <span className="stamp-star">✦</span>
              <span>{initials}</span>
            </div>
            
            {/* Ground shadow */}
            <div className="envelope-shadow" />
          </div>
        </div>
        <div className="cover-copy">
          <span className="cover-kicker">AN INVITATION FROM OUR FAMILIES</span>
          <h1>{phase === 'revealed' ? 'A day made for' : 'A beautiful beginning'}<br /><i>{phase === 'revealed' ? `${wedding.couple.bride} & ${wedding.couple.groom}` : 'is waiting for you'}</i></h1>
          <button className="open-button" type="button" onClick={onOpen} disabled={!isInteractive}>
            <span>{phase === 'sealed' ? 'Open invitation' : phase === 'opening' ? 'Opening your invitation' : 'Your invitation awaits'}</span>
            <ArrowUpRight size={17} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <span className="cover-hint">{wedding.date.label} · {new Date(wedding.date.iso).getFullYear()}</span>
        </div>
      </div>
      <div className="cover-bottomline">
        <span>بِسْمِ اللَّهِ</span>
        <span>MADE WITH LOVE & GRATITUDE</span>
        <span>﷽</span>
      </div>
    </motion.main>
  )
}

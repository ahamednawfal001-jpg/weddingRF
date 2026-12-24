import { useEffect, useRef } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react'
import GoldDust from './GoldDust'
import sealImage from './assets/seal.webp'
import './OpeningInvitation.css'

const EASE_DOOR = [0.45, 0.02, 0.3, 1]
const EASE_CAMERA = [0.45, 0, 0.15, 1]
const EASE_SOFT = [0.22, 1, 0.36, 1]
const DOOR_ANGLE = 152

// Seconds after the click at which each beat begins
const BEAT = {
  crack: 0.95,
  doors: 1.25,
  bismillah: 2.9,
  settle: 4.6,
}

function Door({ side, rotateY, frontShade, backShade }) {
  return (
    <motion.div className={`oi-door oi-door-${side}`} style={{ rotateY }}>
      <div className="oi-face oi-front">
        <div className="oi-ornament">
          <i className="oi-rule" />
          <i className="oi-lattice" />
          <i className="oi-corner oi-corner-top" />
          <i className="oi-corner oi-corner-bottom" />
        </div>
        <img className="oi-seal" src={sealImage} alt="" draggable="false" />
        <motion.i className="oi-shade" style={{ opacity: frontShade }} />
      </div>
      <div className="oi-face oi-back">
        <div className="oi-ornament">
          <i className="oi-medallion" />
          <i className="oi-corner oi-corner-top" />
          <i className="oi-corner oi-corner-bottom" />
        </div>
        <motion.i className="oi-shade" style={{ opacity: backShade }} />
      </div>
    </motion.div>
  )
}

/**
 * Full-screen double-door invitation, used as the first section of the page.
 * It stays closed until the guest presses the button, then stays open. It never scrolls the
 * page: onAnimationComplete only tells the parent that the content below may be shown.
 */
export default function OpeningInvitation({
  initials,
  names,
  introduction,
  date,
  heading = 'Wedding Invitation',
  buttonLabel = 'OPEN INVITATION',
  scrollLabel = 'SCROLL TO EXPLORE',
  isOpened,
  isAnimationComplete,
  onOpen,
  onAnimationComplete,
}) {
  const reducedMotion = useReducedMotion()
  const startedRef = useRef(false)
  const cardRef = useRef(null)
  const dustRef = useRef(null)
  const cleanupRef = useRef([])

  const open = useMotionValue(0)
  const doorsOpacity = useMotionValue(1)
  const camera = useMotionValue(1)
  const tilt = useMotionValue(7)
  const sealWhole = useMotionValue(1)
  const sealGlow = useMotionValue(0)
  const seam = useMotionValue(0)
  const rays = useMotionValue(0)
  const sweep = useMotionValue(-1)
  const script = useMotionValue(0)
  const scriptLift = useMotionValue(1)
  const details = useMotionValue(0)

  const rotateLeft = useTransform(open, (value) => -DOOR_ANGLE * value)
  const rotateRight = useTransform(open, (value) => DOOR_ANGLE * value)
  const frontShade = useTransform(open, [0, 0.55], [0, 0.72])
  const backShade = useTransform(open, [0.55, 1], [0.78, 0.1])
  const innerShade = useTransform(open, [0, 0.75], [0.92, 0])
  const groundShadow = useTransform(open, [0, 1], [1, 0.55])
  const sealScale = useTransform(sealGlow, [0, 1], [0.7, 1.25])
  const sweepX = useTransform(sweep, (value) => `${value * 100}%`)
  const sweepOpacity = useTransform(sweep, [-1, -0.5, 0.5, 1], [0, 1, 1, 0])
  const scriptY = useTransform(scriptLift, (value) => `calc(var(--w) * ${0.4 * value})`)
  const scriptScale = useTransform(scriptLift, [0, 1], [1, 1.16])

  // Tied to the guest's own scrolling: the card sinks back a little as the next section rises
  const { scrollY } = useScroll()
  const driftY = useTransform(scrollY, (value) => (reducedMotion ? 0 : value * 0.22))
  const driftOpacity = useTransform(scrollY, (value) => 1 - 0.6 * Math.min(1, value / window.innerHeight))
  const hintOpacity = useTransform(scrollY, [0, 140], [1, 0])

  useEffect(() => () => {
    cleanupRef.current.forEach((stop) => stop())
    cleanupRef.current = []
  }, [])

  // Starting an animation cancels any other on the same value, so when one value moves
  // more than once, start each later move from at() instead of giving it a delay.
  function play(value, target, options) {
    const controls = animate(value, target, options)
    cleanupRef.current.push(() => controls.stop())
  }

  function at(seconds, callback) {
    const timer = window.setTimeout(callback, seconds * 1000)
    cleanupRef.current.push(() => window.clearTimeout(timer))
  }

  function burst(count, power, spread) {
    const box = cardRef.current?.getBoundingClientRect()
    if (!box) return
    dustRef.current?.burst({
      x: box.left + box.width / 2,
      y: box.top + box.height / 2,
      count,
      power: power * box.width,
      spread: spread * box.width,
    })
  }

  function openGently() {
    script.set(1)
    scriptLift.set(0)
    details.set(1)
    tilt.set(0)
    open.set(0)
    play(sealWhole, 0, { duration: 0.5 })
    play(doorsOpacity, 0, { duration: 0.5, onComplete: onAnimationComplete })
  }

  function handleOpen() {
    // The ref blocks a second tap that lands before React re-renders the disabled button
    if (startedRef.current) return
    startedRef.current = true
    onOpen?.()

    if (reducedMotion) {
      openGently()
      return
    }

    // How far the camera pulls back so both open doors fit on the screen
    const cardWidth = cardRef.current.offsetWidth
    const wide = Math.min(1, window.innerWidth / (cardWidth * 2.12))
    const stageHeight = cardRef.current.closest('.oi-scene').clientHeight
    const reading = Math.min(
      1.14,
      (window.innerWidth * 0.94) / cardWidth,
      (stageHeight * 0.97) / cardRef.current.offsetHeight,
    )

    // 1. Light gathers around the seal
    play(sealGlow, [0, 0.75, 0.6, 1, 0], { duration: 2.1, times: [0, 0.3, 0.4, 0.5, 1], ease: 'easeInOut' })
    at(0.35, () => burst(26, 0.35, 0.12))

    // 2. The seal splits along the seam
    play(seam, [0, 1, 0.9, 0], { duration: 1.7, delay: BEAT.crack - 0.3, times: [0, 0.25, 0.5, 1] })
    play(sealWhole, 0, { duration: 0.18, delay: BEAT.crack })
    at(BEAT.crack, () => burst(70, 1.25, 0.08))

    // 3. The doors unfold while the camera pulls back
    play(open, 1, { duration: 3.7, delay: BEAT.doors, ease: EASE_DOOR })
    play(tilt, 0, { duration: 3.4, delay: BEAT.doors, ease: EASE_CAMERA })
    play(camera, wide, { duration: 2.7, delay: BEAT.doors - 0.1, ease: EASE_CAMERA })

    // 4. The Bismillah lights up inside
    play(rays, [0, 1, 0.75, 0.16], { duration: 4.4, delay: BEAT.bismillah - 0.55, times: [0, 0.3, 0.5, 1] })
    play(script, 1, { duration: 1.3, delay: BEAT.bismillah, ease: 'easeOut' })
    play(sweep, 1, { duration: 1.5, delay: BEAT.bismillah + 0.45, ease: 'easeInOut' })
    at(BEAT.bismillah - 0.15, () => burst(90, 1.15, 0.3))
    at(BEAT.bismillah + 0.75, () => burst(50, 0.85, 0.4))

    // 5. It rises to its place and the wording follows. The wording is the last thing to
    // move, so when it lands the opening is over and the invitation simply stays open.
    play(scriptLift, 0, { duration: 1.5, delay: BEAT.settle, ease: EASE_CAMERA })
    at(BEAT.settle - 0.1, () => play(camera, reading, { duration: 1.9, ease: EASE_CAMERA }))
    play(details, 1, {
      duration: 2.1,
      delay: BEAT.settle + 0.55,
      ease: 'linear',
      onComplete: onAnimationComplete,
    })

  }

  return (
    <section
      className={`oi${isOpened ? ' is-opened' : ''}${isAnimationComplete ? ' is-complete' : ''}`}
      aria-label="Wedding invitation cover"
    >
      <p className="oi-sr">{`${heading}: ${names}`}</p>

      <motion.div className="oi-drift" style={{ y: driftY, opacity: driftOpacity }}>
        <motion.div
          className="oi-scene"
          initial={reducedMotion ? false : { opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, ease: EASE_SOFT }}
        >
          <motion.div className="oi-stage" style={{ scale: camera, rotateX: tilt }}>
            <motion.div className="oi-ground" style={{ opacity: groundShadow }} />

            <div className="oi-card" ref={cardRef} aria-hidden={!isOpened}>
              <i className="oi-frame" />
              <i className="oi-corner oi-corner-tl" />
              <i className="oi-corner oi-corner-tr" />
              <i className="oi-corner oi-corner-bl" />
              <i className="oi-corner oi-corner-br" />
              <motion.i className="oi-rays" style={{ opacity: rays }} />

              <div className="oi-words">
                <motion.p
                  className="oi-bismillah"
                  lang="ar"
                  dir="rtl"
                  style={{ opacity: script, y: scriptY, scale: scriptScale }}
                >
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  <motion.i className="oi-sweep" style={{ x: sweepX, opacity: sweepOpacity }} />
                </motion.p>
                <Line progress={details} from={0} className="oi-introduction">{introduction}</Line>
                <Line progress={details} from={0.16} className="oi-initials">{initials}</Line>
                <Line progress={details} from={0.32} className="oi-heading">{heading}</Line>
                <Line progress={details} from={0.44} className="oi-divider"><i />✦<i /></Line>
                <Line progress={details} from={0.5} className="oi-names">{names}</Line>
                <Line progress={details} from={0.62} className="oi-date">{date}</Line>
              </div>
              <motion.i className="oi-shade" style={{ opacity: reducedMotion ? 0 : innerShade }} />
            </div>

            <DoorPair fade={reducedMotion ? doorsOpacity : null}>
              <Door side="left" rotateY={rotateLeft} frontShade={frontShade} backShade={backShade} />
              <Door side="right" rotateY={rotateRight} frontShade={frontShade} backShade={backShade} />
            </DoorPair>

            <motion.img className="oi-seal oi-seal-whole" src={sealImage} alt="" draggable="false" style={{ opacity: sealWhole }} />
            <motion.i className="oi-seam" style={{ opacity: seam, z: 5 }} />
            <motion.i className="oi-seal-glow" style={{ opacity: sealGlow, scale: sealScale, z: 6 }} />
          </motion.div>
        </motion.div>
      </motion.div>

      <GoldDust ref={dustRef} still={Boolean(reducedMotion)} />

      <motion.div
        className="oi-action"
        initial={reducedMotion ? false : { opacity: 0, y: 14 }}
        animate={isOpened ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
        transition={{ duration: isOpened ? 0.45 : 1.1, delay: isOpened || reducedMotion ? 0 : 0.7, ease: EASE_SOFT }}
      >
        <button className="oi-button" type="button" onClick={handleOpen} disabled={isOpened}>
          <span>{buttonLabel}</span>
        </button>
      </motion.div>

      {isAnimationComplete && (
        <motion.div className="oi-hint" style={{ opacity: hintOpacity }}>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reducedMotion ? 0 : 1.2 }}
          >
            {scrollLabel}
            <span className="oi-hint-arrow" aria-hidden="true">↓</span>
          </motion.p>
        </motion.div>
      )}
    </section>
  )
}

// opacity on a parent flattens 3D children, so the wrapper only fades in reduced-motion mode
function DoorPair({ fade, children }) {
  return <motion.div className="oi-doors" style={fade ? { opacity: fade } : undefined}>{children}</motion.div>
}

function Line({ progress, from, className, children }) {
  const opacity = useTransform(progress, [from, from + 0.36], [0, 1])
  const y = useTransform(progress, [from, from + 0.36], [14, 0], { ease: (value) => 1 - (1 - value) ** 3 })
  return <motion.p className={className} style={{ opacity, y }}>{children}</motion.p>
}

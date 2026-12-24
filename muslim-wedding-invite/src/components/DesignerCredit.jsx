import { Heart } from 'lucide-react'
import './DesignerCredit.css'

const STUDIO_URL = 'https://flowgenlabs.net'

/** Small "made by" line at the very bottom of the footer. */
export default function DesignerCredit() {
  return (
    <div className="designer-credit">
      <a
        className="designer-credit-link"
        href={STUDIO_URL}
        target="_blank"
        rel="noopener"
        aria-label="Crafted with love by flowgen.labs (opens in a new tab)"
      >
        <img
          className="designer-credit-logo"
          src="/flowgen-logo.webp"
          alt=""
          width="174"
          height="56"
        />
        <span>
          Crafted with <Heart className="designer-credit-heart" size={11} fill="currentColor" aria-hidden="true" /> by{' '}
          <span className="designer-credit-name">flowgen.labs</span>
        </span>
      </a>
      <span className="designer-credit-tagline">Digital Invitations &amp; AI Experiences</span>
    </div>
  )
}

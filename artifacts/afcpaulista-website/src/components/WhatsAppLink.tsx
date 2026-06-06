import { useState } from 'react'
import { Phone, Copy, Check } from 'lucide-react'

const PHONE = '5511947408876'
const PHONE_DISPLAY = '(11) 94740-8876'

interface Props {
  text?: string
  children: React.ReactNode
  className?: string
  showCopy?: boolean
}

export function getWaUrl(text?: string): string {
  if (text) {
    return `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`
  }
  return `https://wa.me/${PHONE}`
}

export default function WhatsAppLink({ text, children, className, showCopy = true }: Props) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PHONE_DISPLAY)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
      const ta = document.createElement('textarea')
      ta.value = PHONE_DISPLAY
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <a href={getWaUrl(text)} target="_blank" rel="noopener noreferrer" className={className}>
        <Phone size={14} />
        {children}
      </a>
      {showCopy && (
        <button
          type="button"
          onClick={handleCopy}
          className="font-body text-[10px] uppercase tracking-[0.08em] text-white/30 hover:text-[#D4A017] transition-colors flex items-center gap-1"
        >
          {copied ? (
            <>
              <Check size={10} className="text-green-400" />{' '}
              <span className="text-green-400">Copiado!</span>
            </>
          ) : (
            <>
              <Copy size={10} /> Copiar número: {PHONE_DISPLAY}
            </>
          )}
        </button>
      )}
    </div>
  )
}

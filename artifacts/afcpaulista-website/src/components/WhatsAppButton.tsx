import { Phone } from 'lucide-react'

const PHONE = '5511947408876'

interface Props {
  text?: string
  children: React.ReactNode
  className?: string
  showIcon?: boolean
}

export function waUrl(text?: string): string {
  const base = `https://api.whatsapp.com/send?phone=${PHONE}`
  return text ? `${base}&text=${encodeURIComponent(text)}` : base
}

export default function WhatsAppButton({ text, children, className, showIcon = true }: Props) {
  return (
    <a
      href={waUrl(text)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {showIcon && <Phone size={14} />}
      {children}
    </a>
  )
}

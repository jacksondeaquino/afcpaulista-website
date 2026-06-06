interface Props {
  label: string
  title: React.ReactNode
  subtitle?: string
}

export default function PageHeader({ label, title, subtitle }: Props) {
  return (
    <div className="relative pt-14 pb-8 sm:pt-20 sm:pb-12 md:pt-24 md:pb-16 px-6 text-center overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle, #D4A017 1px, transparent 1px)`,
          backgroundSize: '30px 30px',
        }}
      />
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-72 h-72 bg-[#D4A017]/5 rounded-full blur-[100px]" />
      <div className="relative z-10 max-w-[800px] mx-auto">
        <span className="font-body text-xs uppercase tracking-[0.2em] text-[#D4A017]">{label}</span>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-white uppercase mt-4 leading-[1]">
          {title}
        </h1>
        {subtitle && (
          <p className="font-body text-base text-white/50 mt-4 max-w-xl mx-auto">{subtitle}</p>
        )}
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#D4A017]/30 to-transparent" />
    </div>
  )
}

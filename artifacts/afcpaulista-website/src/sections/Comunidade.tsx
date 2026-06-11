import { useTranslation } from 'react-i18next'
import { CalendarClock, Heart, Info, MapPin, ShieldCheck, Sparkles } from 'lucide-react'
import WaitlistForm from '../components/WaitlistForm'

const FEATURE_ICONS = [Sparkles, Heart, ShieldCheck, MapPin]

export default function Comunidade() {
  const { t } = useTranslation()
  const features = t('comunidade.features', { returnObjects: true }) as {
    title: string
    desc: string
  }[]

  return (
    <section className="relative w-full bg-[#0A0A0A] py-14 md:py-20">
      <div className="max-w-[1000px] mx-auto px-5 sm:px-6">
        {/* Age badge */}
        <div className="flex justify-center mb-10">
          <span className="font-body text-xs uppercase tracking-[0.12em] text-[#D4A017] px-4 py-2 rounded-full bg-[#D4A017]/10 border border-[#D4A017]/25">
            {t('comunidade.age_badge')}
          </span>
        </div>

        {/* Community disclaimer */}
        <div className="rounded-2xl bg-[#D4A017]/[0.04] border border-[#D4A017]/20 p-5 sm:p-6 flex gap-4 max-w-[760px] mx-auto">
          <Info className="text-[#D4A017] flex-shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="font-display text-sm uppercase tracking-[0.06em] text-[#D4A017] mb-1.5">
              {t('comunidade.disclaimer_title')}
            </h3>
            <p className="font-body text-sm text-white/60 leading-relaxed">
              {t('comunidade.disclaimer_text')}
            </p>
          </div>
        </div>

        {/* About */}
        <div className="mt-14 max-w-[760px] mx-auto text-center">
          <h2 className="font-display text-3xl sm:text-4xl uppercase text-white leading-[1.05]">
            {t('comunidade.about_title')}
          </h2>
          <p className="font-body text-base text-white/60 leading-relaxed mt-5">
            {t('comunidade.about_p1')}
          </p>
          <p className="font-body text-base text-white/60 leading-relaxed mt-4">
            {t('comunidade.about_p2')}
          </p>
        </div>

        {/* Features */}
        <div className="mt-16">
          <h3 className="font-display text-xl sm:text-2xl uppercase text-white text-center mb-9">
            {t('comunidade.features_title')}
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feature, i) => {
              const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length]
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl bg-white/[0.02] border border-white/[0.06] p-6 hover:border-[#D4A017]/30 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#D4A017]/10 flex items-center justify-center mb-4">
                    <Icon className="text-[#D4A017]" size={22} />
                  </div>
                  <h4 className="font-display text-base uppercase text-white mb-2">{feature.title}</h4>
                  <p className="font-body text-sm text-white/50 leading-relaxed">{feature.desc}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Schedule TBD */}
        <div className="mt-14 rounded-2xl bg-white/[0.02] border border-white/[0.06] p-5 sm:p-6 flex gap-4 max-w-[760px] mx-auto">
          <CalendarClock className="text-[#D4A017] flex-shrink-0 mt-0.5" size={20} />
          <p className="font-body text-sm text-white/60 leading-relaxed">
            {t('comunidade.schedule_note')}
          </p>
        </div>

        {/* Waitlist */}
        <div id="lista-espera" className="mt-16 max-w-[640px] mx-auto scroll-mt-24">
          <div className="text-center mb-8">
            <h2 className="font-display text-3xl sm:text-4xl uppercase text-white leading-[1.05]">
              {t('comunidade.form_title')}
            </h2>
            <p className="font-body text-base text-white/50 mt-3 max-w-md mx-auto">
              {t('comunidade.form_subtitle')}
            </p>
          </div>
          <WaitlistForm />
        </div>
      </div>
    </section>
  )
}

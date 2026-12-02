import { useLanguage } from '@/i18n/useLanguage'
import { cn } from '@/utils/cn'

type LanguageSwitchProps = {
  className?: string
}

export function LanguageSwitch({ className }: LanguageSwitchProps) {
  const { language, setLanguage, t } = useLanguage()

  return (
    <div role="group" aria-label={t('language.label')} className={cn('items-center gap-2 text-sm tracking-[0.12em]', className)}>
      <button
        type="button"
        aria-pressed={language === 'en'}
        aria-label={t('language.english')}
        onClick={() => setLanguage('en')}
        className={language === 'en' ? 'text-forest' : 'text-charcoal/65'}
      >
        EN
      </button>
      <span aria-hidden="true" className="text-gold">
        |
      </span>
      <button
        type="button"
        aria-pressed={language === 'es'}
        aria-label={t('language.spanish')}
        onClick={() => setLanguage('es')}
        className={language === 'es' ? 'text-forest' : 'text-charcoal/65'}
      >
        ES
      </button>
    </div>
  )
}

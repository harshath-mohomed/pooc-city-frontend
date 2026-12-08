import { useTranslation } from 'react-i18next';

export function LanguageSwitch() {
  const { i18n } = useTranslation();
  const choose = (lng: 'en' | 'si') => {
    void i18n.changeLanguage(lng);
    localStorage.setItem('lang', lng);
  };
  return (
    <div className="flex gap-1 text-sm">
      {(['en', 'si'] as const).map((lng) => (
        <button
          key={lng}
          onClick={() => choose(lng)}
          className={`rounded px-2 py-1 ${i18n.language === lng ? 'bg-blue-700 text-white' : 'bg-slate-200'}`}
        >
          {lng === 'en' ? 'EN' : 'සිං'}
        </button>
      ))}
    </div>
  );
}
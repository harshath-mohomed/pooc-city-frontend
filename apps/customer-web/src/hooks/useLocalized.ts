import { useTranslation } from 'react-i18next';

/** Picks the Sinhala text when the language is Sinhala and there is one, otherwise the English text. */
export function useLocalized() {
  const { i18n } = useTranslation();
  return (en: string, si: string | null | undefined): string =>
    i18n.language === 'si' && si ? si : en;
}

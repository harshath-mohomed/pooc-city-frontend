import { useTranslation } from 'react-i18next';

export function Page({ titleKey }: { titleKey: string }) {
  const { t } = useTranslation();
  return <h1 className="text-2xl font-bold">{t(titleKey)}</h1>;
}

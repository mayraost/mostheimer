import type { FrontendLocale } from '@/cms/cache/frontend/routes';

/**
 * Sprache einer Komposition aus dem Toolbar-Global `locale` — dieselbe Quelle
 * wie `withTranslations` (Context + `<html lang>`). Die Seiten wählen damit ihre
 * DE/EN-Fixture, statt je Sprache eine Story zu duplizieren.
 */
export function compositionLocale(globals: Record<string, unknown>): FrontendLocale {
  return globals.locale === 'en' ? 'en' : 'de';
}

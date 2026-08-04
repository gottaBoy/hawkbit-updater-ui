import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

// English translations
import enCommon from './locales/en/common.json';
import enTargets from './locales/en/targets.json';
import enAuth from './locales/en/auth.json';
import enDistributions from './locales/en/distributions.json';
import enRollouts from './locales/en/rollouts.json';
import enDashboard from './locales/en/dashboard.json';
import enSystem from './locales/en/system.json';
import enActions from './locales/en/actions.json';

// Chinese translations
import zhCommon from './locales/zh/common.json';
import zhTargets from './locales/zh/targets.json';
import zhAuth from './locales/zh/auth.json';
import zhDistributions from './locales/zh/distributions.json';
import zhRollouts from './locales/zh/rollouts.json';
import zhDashboard from './locales/zh/dashboard.json';
import zhSystem from './locales/zh/system.json';
import zhActions from './locales/zh/actions.json';

const resources = {
    en: {
        common: enCommon,
        targets: enTargets,
        auth: enAuth,
        distributions: enDistributions,
        rollouts: enRollouts,
        dashboard: enDashboard,
        system: enSystem,
        actions: enActions,
    },
    zh: {
        common: zhCommon,
        targets: zhTargets,
        auth: zhAuth,
        distributions: zhDistributions,
        rollouts: zhRollouts,
        dashboard: zhDashboard,
        system: zhSystem,
        actions: zhActions,
    },
};

// Sync dayjs locale with i18n language
const syncDayjsLocale = (lng: string) => {
    if (lng.toLowerCase().startsWith('zh')) {
        dayjs.locale('zh-cn');
    } else {
        dayjs.locale('en');
    }
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: 'en',
        supportedLngs: ['en', 'zh'],
        nonExplicitSupportedLngs: true,
        defaultNS: 'common',
        ns: ['common', 'targets', 'auth', 'distributions', 'rollouts', 'dashboard', 'system', 'actions'],
        interpolation: {
            escapeValue: false, // React already escapes values
        },
        detection: {
            order: ['localStorage', 'navigator', 'htmlTag'],
            caches: ['localStorage'],
            lookupLocalStorage: 'updater-language',
        },
    });

// Set initial dayjs locale
syncDayjsLocale(i18n.language);

// Listen for language changes
i18n.on('languageChanged', syncDayjsLocale);

export default i18n;

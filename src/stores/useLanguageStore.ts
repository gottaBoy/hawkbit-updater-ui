import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import i18n from '@/i18n';
import { STORAGE_KEYS } from '@/constants/config';

export type Language = 'en' | 'zh';

const normalizeLanguage = (language?: string): Language => language?.toLowerCase().startsWith('zh') ? 'zh' : 'en';

interface LanguageState {
    language: Language;
    setLanguage: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageState>()(
    persist(
        (set) => ({
            language: normalizeLanguage(i18n.language),
            setLanguage: (lang) => {
                i18n.changeLanguage(lang);
                set({ language: lang });
            },
        }),
        {
            name: STORAGE_KEYS.LANGUAGE,
            storage: createJSONStorage(() => localStorage),
            onRehydrateStorage: () => (state) => {
                // Sync i18n with persisted language on rehydration
                if (state) {
                    const language = normalizeLanguage(state.language);
                    state.setLanguage(language);
                }
            },
        }
    )
);

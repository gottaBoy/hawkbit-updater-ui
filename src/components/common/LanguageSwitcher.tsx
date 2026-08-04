import React from 'react';
import { Select } from 'antd';
import { GlobalOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useLanguageStore } from '@/stores/useLanguageStore';
import type { Language } from '@/stores/useLanguageStore';
import styled from 'styled-components';

const LanguageSelect = styled(Select)<{ $compact: boolean }>`
    && {
        width: ${({ $compact }) => ($compact ? '96px' : '130px')};
        .ant-select-selector {
            padding-left: 4px !important;
        }

        @media (max-width: 640px) {
            width: ${({ $compact }) => ($compact ? '96px' : '108px')};
        }
    }
`;

const FlagIcon = styled.span<{ $compact?: boolean }>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 15px;
    margin-right: ${({ $compact }) => ($compact ? '5px' : '8px')};
    border-radius: 2px;
    overflow: hidden;
    
    img, svg {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    @media (max-width: 640px) {
        margin-right: 4px;
    }
`;

// Simple SVG Flags
const Flags = {
    en: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 7410 3900">
            <rect width="7410" height="3900" fill="#b22234" />
            <path d="M0,450H7410M0,1650H7410M0,2850H7410M0,3900H7410M0,1050H7410M0,2250H7410M0,3450H7410" stroke="#fff" strokeWidth="300" />
            <rect width="2964" height="2100" fill="#3c3b6e" />
            <g fill="#fff">
                <g id="s18">
                    <g id="s9">
                        <g id="s5">
                            <g id="s4">
                                <path id="s" d="M247,90 317.534230,307.082039 132.873218,172.917961H361.126782L176.465770,307.082039z" />
                                <use xlinkHref="#s" y="420" />
                                <use xlinkHref="#s" y="840" />
                                <use xlinkHref="#s" y="1260" />
                            </g>
                            <use xlinkHref="#s" y="1680" />
                        </g>
                        <use xlinkHref="#s4" x="247" y="210" />
                    </g>
                    <use xlinkHref="#s9" x="494" />
                </g>
                <use xlinkHref="#s18" x="988" />
                <use xlinkHref="#s9" x="1976" />
                <use xlinkHref="#s5" x="2470" />
            </g>
        </svg>
    ),
    zh: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600">
            <rect fill="#de2910" width="900" height="600" />
            <path fill="#ffde00" d="M165.7 179l36.1 11.2-12.4 34 26.3-24.8 35.1 8.2-27.1-23.9 15.6-32.9-33.1 13.5-25.2-25.9-1.9 36z" />
            <path fill="#ffde00" d="M312.3 90.3l5.5 16.9-14.4-11.2 17.6-3.8-15.1-9.9 17.9 1.1-6.8-16.5 11.2 14.4 16.9-5.5-11.3 14.2zM362.4 148.6l10.8 14-17.8-1.5 13.9 11.4-13.7 11.6 15.8-9.1 2.2 17.8 8-15.9 17.5 4-15-10.2zM362.4 271.4l15-10.2-17.5 4-8-15.9-2.2 17.8-15.8-9.1 13.7 11.6-13.9 11.4 17.8-1.5zM312.3 329.7l11.3 14.2-16.9-5.5-11.2 14.4 6.8-16.5-17.9 1.1 15.1-9.9-17.6-3.8 14.4-11.2z" />
        </svg>
    )
};

interface LanguageSwitcherProps {
    className?: string;
    compact?: boolean;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ className, compact = false }) => {
    const { t } = useTranslation('common');
    const { language, setLanguage } = useLanguageStore();

    const languageOptions = [
        {
            value: 'en',
            label: <><FlagIcon>{Flags.en}</FlagIcon>{t('languages.en')}</>,
            compactLabel: <><FlagIcon $compact>{Flags.en}</FlagIcon>EN</>,
        },
        {
            value: 'zh',
            label: <><FlagIcon>{Flags.zh}</FlagIcon>{t('languages.zh')}</>,
            compactLabel: <><FlagIcon $compact>{Flags.zh}</FlagIcon>中文</>,
        },
    ];

    return (
        <LanguageSelect
            $compact={compact}
            aria-label={t('settings.language')}
            value={language}
            onChange={(value) => setLanguage(value as Language)}
            options={languageOptions}
            suffixIcon={<GlobalOutlined />}
            variant="borderless"
            className={className}
            optionLabelProp={compact ? 'compactLabel' : 'label'}
        />
    );
};

export default LanguageSwitcher;

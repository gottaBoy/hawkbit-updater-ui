import type { ThemeConfig } from 'antd';
import { lightColors } from './constants';

/**
 * Light Theme: Fresh & Clean (프레시 & 클린)
 * 가볍고 산뜻한 느낌의 모던 라이트 테마
 * - 밝고 깨끗한 화이트 배경
 * - 시원한 블루 계열 악센트
 * - 부드러운 그림자와 둥근 모서리
 * - 공기처럼 가벼운 느낌
 */
export const lightTheme: ThemeConfig = {
    token: {
        // 산뜻한 컬러 팔레트
        colorPrimary: lightColors.colorPrimary,
        colorSuccess: lightColors.colorSuccess,
        colorWarning: lightColors.colorWarning,
        colorError: lightColors.colorError,
        colorInfo: lightColors.colorInfo,

        // 깨끗한 화이트 배경 - 약간의 푸른기 추가로 더 세련되게
        colorBgContainer: '#ffffff',
        colorBgLayout: '#f8fafc',      // Slate-50
        colorBgBase: '#ffffff',
        colorBgElevated: '#ffffff',
        colorBgSpotlight: '#1e293b',

        // 타이포그래피 - 선명하고 현대적인 콘트라스트
        colorText: '#0f172a',           // Slate-900
        colorTextSecondary: '#475569',  // Slate-600
        colorTextTertiary: '#94a3b8',   // Slate-400
        colorTextQuaternary: '#cbd5e1', // Slate-300

        // 보더 - 은은하고 깔끔하게
        colorBorder: '#e2e8f0',         // Slate-200
        colorBorderSecondary: '#f1f5f9', // Slate-100

        // 디자인 토큰 - 더 둥글고 부드러운 느낌
        borderRadius: 6,
        borderRadiusLG: 8,
        borderRadiusSM: 4,
        borderRadiusXS: 4,

        // 타이포그래피
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', 'Helvetica Neue', Arial, sans-serif",
        fontSize: 14,
        fontSizeSM: 13,
        fontSizeLG: 16,
        fontSizeXL: 18,
        fontSizeHeading1: 26,
        fontSizeHeading2: 22,
        fontSizeHeading3: 18,
        fontSizeHeading4: 16,
        fontSizeHeading5: 14,
        fontWeightStrong: 600,
        lineHeight: 1.5715,
        controlHeight: 32,
        controlHeightSM: 28,
        controlHeightLG: 40,

        // 간격 - 더 여유로운 레이아웃
        marginXS: 8,
        marginSM: 12,
        margin: 16,
        marginMD: 16,
        marginLG: 24,
        marginXL: 32,

        // 모션
        motionDurationFast: '0.12s',
        motionDurationMid: '0.16s',
        motionDurationSlow: '0.24s',

        // 그림자 - 레이어드 디자인 (더 넓고 부드럽게)
        boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06)',
        boxShadowSecondary: '0 4px 12px rgba(15, 23, 42, 0.08)',
        boxShadowTertiary: '0 8px 24px rgba(15, 23, 42, 0.08)',
    },
    components: {
        Layout: {
            siderBg: '#ffffff',       // 라이트 사이드바 (깔끔하게)
            headerBg: 'rgba(255, 255, 255, 0.8)', // 글래스모피즘 기반
            bodyBg: '#f8fafc',
            headerPadding: '0 24px',
        },
        Menu: {
            itemBg: 'transparent',
            itemSelectedBg: '#eff6ff', // Blue-50
            itemHoverBg: '#f1f5f9',    // Slate-100
            itemBorderRadius: 6,
            itemMarginInline: 8,
            itemPaddingInline: 16,
            iconSize: 18,
            collapsedIconSize: 20,
            itemSelectedColor: lightColors.colorPrimary,
        },
        Card: {
            colorBgContainer: '#ffffff',
            borderRadiusLG: 8,
            boxShadowTertiary: '0 1px 2px rgba(15, 23, 42, 0.06)',
            paddingLG: 16,
            headerFontSize: 14,
            fontWeightStrong: 600,
        },
        Table: {
            headerBg: '#f8fafc',
            headerColor: '#475569',
            rowHoverBg: '#f1f5f9',
            borderColor: '#f1f5f9',
            headerBorderRadius: 8,
            cellPaddingBlock: 8,
            cellPaddingInline: 12,
        },
        Button: {
            borderRadius: 6,
            borderRadiusLG: 8,
            borderRadiusSM: 4,
            paddingInline: 12,
            paddingInlineLG: 16,
            fontWeight: 500,
            primaryShadow: 'none',
            defaultShadow: 'none',
            controlHeight: 32,
        },
        Input: {
            borderRadius: 6,
            paddingInline: 12,
            activeShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)',
            hoverBorderColor: lightColors.colorPrimary,
            controlHeight: 32,
        },
        Select: {
            borderRadius: 6,
            optionSelectedBg: '#eff6ff',
            controlHeight: 32,
        },
        Tag: {
            borderRadiusSM: 6,
            fontWeightStrong: 600,
        },
        Badge: {
            dotSize: 8,
        },
        Breadcrumb: {
            separatorMargin: 12,
            fontSize: 13,
        },
        Descriptions: {
            itemPaddingBottom: 8,
            labelBg: '#f8fafc',
        },
        Tabs: {
            cardBg: '#f8fafc',
            itemActiveColor: lightColors.colorPrimary,
            itemHoverColor: lightColors.colorPrimary,
            inkBarColor: lightColors.colorPrimary,
            horizontalItemPadding: '12px 16px',
        },
        Modal: {
            borderRadiusLG: 8,
            titleFontSize: 16,
            paddingContentHorizontalLG: 24,
        },
        Drawer: {
            borderRadiusLG: 8,
        },
        Message: {
            borderRadiusLG: 8,
        },
        Notification: {
            borderRadiusLG: 8,
        },
        Statistic: {
            contentFontSize: 24,
            titleFontSize: 13,
        },
        Spin: {
            colorPrimary: lightColors.colorPrimary,
        },
    },
};

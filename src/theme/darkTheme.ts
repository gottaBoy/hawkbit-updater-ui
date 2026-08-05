import { theme } from 'antd';
import type { ThemeConfig } from 'antd';
import { darkColors } from './constants';

/**
 * Dark Theme: Deep Dark Industrial (딥 다크 인더스트리얼)
 * 차분하고 고급스러운 다크 테마
 * - 깊은 순수 다크 배경
 * - 은은한 블루/그레이 악센트
 * - 네온 효과 없이 세련된 그림자만 사용
 * - 미니멀하고 프로페셔널한 느낌
 */
export const darkTheme: ThemeConfig = {
    token: {
        // 딥 다크 컬러 팔레트 - 현대적이고 세련된 블루톤 베이스
        colorPrimary: darkColors.colorPrimary,
        colorSuccess: darkColors.colorSuccess,
        colorWarning: darkColors.colorWarning,
        colorError: darkColors.colorError,
        colorInfo: darkColors.colorInfo,
        colorTextHeading: '#f3f4f6',

        // Neutral charcoal surfaces reduce blue cast and clarify elevation.
        colorBgBase: '#11171e',
        colorBgLayout: '#0b0f14',
        colorBgContainer: '#141a21',
        colorBgElevated: '#1b232d',
        colorBgSpotlight: '#29323d',

        // Clear text hierarchy with accessible dark-mode contrast.
        colorText: '#f3f4f6',
        colorTextSecondary: '#a8b3c1',
        colorTextTertiary: '#7c8999',
        colorTextQuaternary: '#566273',

        colorBorder: '#29323d',
        colorBorderSecondary: '#202833',

        // 디자인 토큰 - 정밀 기기 스타일 + 모던한 라운딩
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

        // 간격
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

        // 그림자 - 깊이감 있고 세련된 (약간의 네이비 틴트)
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.32)',
        boxShadowSecondary: '0 4px 14px rgba(0, 0, 0, 0.32)',
    },
    algorithm: theme.darkAlgorithm,
    components: {
        Layout: {
            siderBg: '#0b0f14',
            headerBg: 'rgba(20, 26, 33, 0.92)',
            bodyBg: '#0b0f14',
            headerPadding: '0 24px',
        },
        Menu: {
            darkItemBg: 'transparent',
            darkSubMenuItemBg: 'transparent',
            darkItemSelectedBg: 'rgba(59, 130, 246, 0.15)',
            darkItemHoverBg: 'rgba(255, 255, 255, 0.05)',
            itemBorderRadius: 6,
            itemMarginInline: 8,
            itemPaddingInline: 16,
            iconSize: 18,
            collapsedIconSize: 20,
            itemSelectedColor: '#60a5fa',
        },
        Card: {
            colorBgContainer: '#141a21',
            borderRadiusLG: 8,
            boxShadowTertiary: '0 2px 8px rgba(0, 0, 0, 0.28)',
            paddingLG: 16,
            headerFontSize: 14,
            fontWeightStrong: 600,
            actionsBg: '#1b232d',
        },
        Table: {
            headerBg: '#1b232d',
            headerColor: '#a8b3c1',
            rowHoverBg: 'rgba(255, 255, 255, 0.02)',
            borderColor: '#29323d',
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
            activeShadow: '0 0 0 3px rgba(59, 130, 246, 0.18)',
            colorBgContainer: '#11171e',
            colorBorder: '#29323d',
            hoverBorderColor: '#3b82f6',
            controlHeight: 32,
        },
        Select: {
            borderRadius: 6,
            optionSelectedBg: 'rgba(59, 130, 246, 0.15)',
            controlHeight: 32,
        },
        Tag: {
            borderRadiusSM: 6,
            fontWeightStrong: 600,
        },
        Badge: {
            dotSize: 8,
        },
        Descriptions: {
            itemPaddingBottom: 8,
            labelBg: '#1b232d',
        },
        Tabs: {
            cardBg: '#141a21',
            itemActiveColor: '#60a5fa',
            itemHoverColor: '#93c5fd',
            inkBarColor: '#3b82f6',
            horizontalItemPadding: '12px 16px',
        },
        Modal: {
            contentBg: '#141a21',
            headerBg: '#141a21',
            borderRadiusLG: 8,
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
        },
        Drawer: {
            colorBgElevated: '#141a21',
            borderRadiusLG: 8,
        },
        Statistic: {
            contentFontSize: 24,
            titleFontSize: 13,
        },
        Tooltip: {
            colorBgSpotlight: '#29323d',
            borderRadius: 8,
        },
        Alert: {
            borderRadiusLG: 8,
        },
        Progress: {
            defaultColor: '#3b82f6',
        },
        Spin: {
            colorPrimary: '#3b82f6',
        },
    },
};

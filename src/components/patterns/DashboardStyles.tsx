/* eslint-disable react-refresh/only-export-components */
import styled from 'styled-components';
import {
    fadeInUp,
    pulse,
    shimmer,
    OverviewPageContainer as PageContainer,
    OverviewScrollContent as BaseScrollContent,
    KPIGridContainer,
    OverviewStatsCard as StatsCard,
    OverviewChartCard as ChartCard,
    OverviewListCard as ListCard,
    IconBadge,
    BigNumber,
    LiveIndicator,
    ChartLegendItem,
    ProgressBar,
    COLORS,
    OVERVIEW_THEMES as CHART_THEMES
} from '@/components/shared/OverviewStyles';

export {
    fadeInUp,
    pulse,
    shimmer,
    PageContainer,
    KPIGridContainer,
    StatsCard,
    ChartCard,
    ListCard,
    IconBadge,
    BigNumber,
    LiveIndicator,
    ChartLegendItem,
    ProgressBar,
    COLORS,
    CHART_THEMES
};

export const DashboardSurface = styled.div`
    --dashboard-page-bg: transparent;
    --dashboard-surface: var(--ant-color-bg-container);
    --dashboard-surface-raised: var(--ant-color-fill-quaternary);
    --dashboard-surface-inset: var(--ant-color-fill-quaternary);
    --dashboard-surface-hover: var(--ant-color-fill-tertiary);
    --dashboard-border: var(--ant-color-border);
    --dashboard-border-subtle: var(--ant-color-border-secondary);
    --dashboard-shadow: var(--shadow-sm);
    --dashboard-shadow-raised: var(--shadow-md);

    position: relative;
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 100%;
    flex: 1;
    isolation: isolate;
    background: var(--dashboard-page-bg);

    [data-theme='dark'] & {
        --dashboard-page-bg: #0d1218;
        --dashboard-surface: #161d25;
        --dashboard-surface-raised: #1b242e;
        --dashboard-surface-inset: #111820;
        --dashboard-surface-hover: #202b36;
        --dashboard-border: #344150;
        --dashboard-border-subtle: #283440;
        --dashboard-shadow: 0 1px 2px rgba(0, 0, 0, 0.24);
        --dashboard-shadow-raised: 0 6px 18px rgba(0, 0, 0, 0.22);
    }

    /* Modern card styles */
    .ant-card {
        background: var(--dashboard-surface);
        border: 1px solid var(--dashboard-border-subtle);
        box-shadow: var(--dashboard-shadow);
        border-radius: 8px;
        display: flex;
        flex-direction: column;
        min-height: 0;
        transition: border-color var(--transition-normal) ease,
            background-color var(--transition-normal) ease;
        overflow: hidden;
    }

    .ant-card:hover {
        border-color: var(--dashboard-border);
        box-shadow: var(--dashboard-shadow-raised);
    }

    .ant-card-head {
        background: var(--dashboard-surface);
        border-bottom: 1px solid var(--dashboard-border-subtle);
        padding: 12px 16px;
        min-height: auto;
    }

    .ant-card-head-title {
        padding: 0;
    }

    .ant-card-body {
        min-height: 0;
        overflow: visible;
        padding: 16px;
    }

    .dashboard-clickable {
        cursor: pointer;
        transition: color var(--transition-normal) ease,
            background-color var(--transition-normal) ease,
            border-color var(--transition-normal) ease;
    }

    .dashboard-clickable:focus-visible {
        outline: 2px solid var(--ant-color-primary);
        outline-offset: 3px;
        border-radius: 8px;
    }

    .dashboard-clickable[data-disabled='true'] {
        cursor: default;
        opacity: 0.6;
    }

`;

export const DashboardScrollContent = styled(BaseScrollContent)`
    gap: 12px;
    padding: 0 0 16px;
`;

// Dashboard Specific Layouts
export const IntegratedKPIGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-template-rows: repeat(1, minmax(88px, 1fr));
    gap: 12px;
    width: 100%;
    align-content: stretch;
`;

export const IntegratedKPIColumn = styled.div`
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    flex: 1;
`;

export const IntegratedTopRow = styled.div`
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: 16px;
    flex: 0 0 auto;
    align-items: stretch;
    min-height: 400px;
`;

export const IntegratedChartsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-template-rows: repeat(2, minmax(180px, 1fr));
    gap: 12px;
    flex: 1;
    min-width: 0;
    width: 100%;

    @media (max-width: 1400px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (max-width: 992px) {
        grid-template-columns: 1fr;
    }
`;

export const IntegratedBottomRow = styled.div`
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: 16px;
    flex: 0 0 auto;
    min-height: 240px;

    @media (max-width: 1200px) {
        grid-template-columns: 1fr;
        grid-template-rows: repeat(2, 280px);
        height: auto;
    }
`;

export const ChartsContainer = styled.div`
    display: flex;
    gap: 16px;
    flex: 1;
    min-width: 0;
`;

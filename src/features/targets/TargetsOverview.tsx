import React, { useMemo } from 'react';
import { Button, Card, Flex, Grid, Skeleton, Typography } from 'antd';
import {
    ApiOutlined,
    AppstoreOutlined,
    ArrowRightOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    DisconnectOutlined,
    ExclamationCircleOutlined,
    ReloadOutlined,
    SyncOutlined,
    TagsOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import styled, { css } from 'styled-components';

import { useGetActions } from '@/api/generated/actions/actions';
import { useGetTargets } from '@/api/generated/targets/targets';
import { useGetTargetTypes } from '@/api/generated/target-types/target-types';
import type { FilterValue } from '@/components/patterns';
import DeviceCardGrid from '@/components/patterns/DeviceCardGrid';
import { PageHeader, PageLayout } from '@/components/patterns';
import { isTargetOnline } from '@/entities';
import { useListFilterStore } from '@/stores/useListFilterStore';

dayjs.extend(relativeTime);

const { Text } = Typography;

type TargetQuickFilter = 'all' | 'online' | 'error' | 'pending' | 'offline' | 'inSync';
type Tone = 'neutral' | 'success' | 'info' | 'warning' | 'error';

const TONE_COLORS: Record<Tone, string> = {
    neutral: 'var(--ant-color-text-secondary)',
    success: 'var(--ant-color-success)',
    info: 'var(--ant-color-info)',
    warning: 'var(--ant-color-warning)',
    error: 'var(--ant-color-error)',
};

const TONE_SURFACES: Record<Tone, string> = {
    neutral: 'var(--ant-color-fill-quaternary)',
    success: 'var(--ant-color-success-bg)',
    info: 'var(--ant-color-info-bg)',
    warning: 'var(--ant-color-warning-bg)',
    error: 'var(--ant-color-error-bg)',
};

const CHART_COLORS = {
    online: 'var(--ant-color-success)',
    offline: 'var(--ant-color-warning)',
    pending: 'var(--ant-color-info)',
    error: 'var(--ant-color-error)',
    inSync: 'var(--ant-color-success)',
    unknown: 'var(--ant-color-text-quaternary)',
};

const ScrollContent = styled.div`
    flex: 1;
    min-height: 0;
    overflow: auto;
    display: flex;
    flex-direction: column;
    gap: var(--ant-margin-sm, 12px);
    padding: 0 2px var(--ant-padding-sm, 12px) 0;
`;

const MetricGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--ant-margin-sm, 12px);

    @media (max-width: 900px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
`;

const MetricCard = styled(Card)<{ $tone: Tone; $interactive?: boolean; $emphasized?: boolean }>`
    border-radius: var(--ant-border-radius-lg, 8px);
    border-color: ${props => props.$emphasized ? 'var(--ant-color-error-border)' : 'var(--ant-color-border-secondary)'};
    background: var(--ant-color-bg-container);
    box-shadow: none;
    transition: border-color var(--transition-normal) ease,
        background-color var(--transition-normal) ease;

    ${props => props.$interactive && css`
        cursor: pointer;

        &:hover {
            border-color: var(--ant-color-primary-border-hover);
            background: var(--ant-color-fill-quaternary);
        }

        &:focus-visible {
            outline: 2px solid var(--ant-color-primary);
            outline-offset: 2px;
        }
    `}

    .ant-card-body {
        padding: 12px 14px;
    }
`;

const MetricIcon = styled.span<{ $tone: Tone }>`
    width: 32px;
    height: 32px;
    flex: 0 0 32px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: ${props => TONE_SURFACES[props.$tone]};
    color: ${props => TONE_COLORS[props.$tone]};
    font-size: 16px;
`;

const MetricValue = styled.div`
    font-size: 1.5rem;
    line-height: 1.2;
    font-weight: 600;
    color: var(--ant-color-text);
    font-variant-numeric: tabular-nums;
`;

const Section = styled.section`
    display: flex;
    flex-direction: column;
    gap: 8px;
`;

const SectionTitle = styled.h3`
    margin: 0;
    color: var(--ant-color-text);
    font-size: var(--font-size-lg);
    font-weight: 600;
    line-height: var(--line-height-snug);
`;

const SectionHeading = styled(Flex)`
    min-width: 0;
`;

const AttentionPanel = styled.div`
    border: 1px solid var(--ant-color-border-secondary);
    border-radius: var(--ant-border-radius, 8px);
    background: var(--ant-color-bg-container);
    overflow: hidden;
`;

const AttentionRow = styled.div<{ $tone: Tone }>`
    width: 100%;
    min-height: 64px;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--ant-margin-sm, 12px);
    padding: 10px 14px;
    color: inherit;
    font: inherit;
    text-align: left;
    border: 0;
    border-bottom: 1px solid var(--ant-color-border-secondary);
    background: transparent;
    cursor: pointer;

    &:last-child {
        border-bottom: 0;
    }

    &:hover,
    &:focus-visible {
        background: var(--ant-color-fill-quaternary);
    }

    &:focus-visible {
        outline: 2px solid var(--ant-color-primary);
        outline-offset: -2px;
    }

    .attention-icon {
        color: ${props => TONE_COLORS[props.$tone]};
        font-size: 18px;
    }

    @media (max-width: 560px) {
        grid-template-columns: auto minmax(0, 1fr);

        .attention-action {
            grid-column: 2;
            justify-self: start;
        }
    }
`;

const AttentionAction = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--ant-color-link);
    font-size: var(--font-size-sm);
    font-weight: 500;
`;

const AttentionCount = styled.span`
    min-width: 3ch;
    color: var(--ant-color-text);
    font-size: var(--font-size-xl);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
`;

const HealthyPanel = styled.div`
    display: flex;
    align-items: center;
    gap: var(--ant-margin-sm, 12px);
    padding: var(--ant-padding, 16px);
    border: 1px solid var(--ant-color-border-secondary);
    border-radius: var(--ant-border-radius, 8px);
    background: var(--ant-color-bg-container);
    color: var(--ant-color-text);

    > .anticon {
        color: var(--ant-color-success);
    }
`;

const ChartGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--ant-margin-sm, 12px);

    @media (max-width: 1000px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (max-width: 640px) {
        grid-template-columns: 1fr;
    }
`;

const ChartCard = styled(Card)`
    min-width: 0;
    border-radius: var(--ant-border-radius, 8px);
    border-color: var(--ant-color-border-secondary);
    box-shadow: none;

    .ant-card-head {
        min-height: 44px;
        padding: 0 14px;
    }

    .ant-card-body {
        height: 160px;
        padding: 10px 14px;
        display: grid;
        grid-template-columns: minmax(128px, 1fr) minmax(104px, 0.8fr);
        gap: 10px;
        align-items: center;

        @media (max-width: 1000px) {
            height: auto;
            grid-template-columns: 1fr;
            grid-template-rows: 128px auto;
            gap: 8px;
        }

        @media (max-width: 640px) {
            height: auto;
            grid-template-columns: 1fr;
            grid-template-rows: 128px auto;
        }
    }
`;

const ChartViewport = styled.div`
    width: 100%;
    height: 128px;

    @media (max-width: 1000px) {
        height: 128px;
    }
`;

const Legend = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
`;

const LegendItem = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
`;

const LegendSwatch = styled.span<{ $color: string }>`
    width: 8px;
    height: 8px;
    flex: 0 0 8px;
    border-radius: 2px;
    background: ${props => props.$color};
`;

const ChartTitle = styled.span`
    font-size: var(--font-size-base);
    font-weight: 600;
`;

const HeaderMeta = styled(Text)`
    && {
        font-size: var(--ant-font-size-sm);
    }
`;

interface TargetsOverviewProps {
    standalone?: boolean;
}

interface ChartDatum {
    name: string;
    value: number;
    color: string;
}

const TargetsOverview: React.FC<TargetsOverviewProps> = ({ standalone = true }) => {
    const { t } = useTranslation(['targets', 'common']);
    const navigate = useNavigate();
    const setTargetFilters = useListFilterStore(state => state.setTargets);
    const screens = Grid.useBreakpoint();
    const deviceGridColumns = screens.xl ? 5 : screens.lg ? 3 : screens.sm ? 2 : 1;
    const deviceGridRows = screens.md ? 4 : 3;

    const { data: allTargets, isLoading: targetsLoading, refetch: refetchTargets, dataUpdatedAt } = useGetTargets(
        { limit: 500 },
        {
            query: {
                staleTime: 10000,
                refetchInterval: 10000,
                refetchOnWindowFocus: false,
                refetchOnReconnect: false,
            },
        }
    );
    const { data: actionsData, isLoading: actionsLoading, refetch: refetchActions } = useGetActions(
        { limit: 100 },
        {
            query: {
                staleTime: 10000,
                refetchInterval: 10000,
                refetchOnWindowFocus: false,
                refetchOnReconnect: false,
            },
        }
    );
    const { data: targetTypesData } = useGetTargetTypes(
        { limit: 100 },
        { query: { staleTime: 30000 } }
    );

    const targets = useMemo(() => allTargets?.content || [], [allTargets?.content]);
    const actions = useMemo(() => actionsData?.content || [], [actionsData?.content]);
    const totalDevices = allTargets?.total ?? 0;
    const isLoading = targetsLoading || actionsLoading;
    const lastUpdated = dataUpdatedAt ? dayjs(dataUpdatedAt).fromNow() : '-';

    const targetTypeColorMap = useMemo(() => {
        const map = new Map<string, string>();
        targetTypesData?.content?.forEach(targetType => {
            if (targetType.name && targetType.colour) {
                map.set(targetType.name, targetType.colour);
            }
        });
        return map;
    }, [targetTypesData]);

    const gridTargets = useMemo(() => [...targets]
        .sort((a, b) => (b.pollStatus?.lastRequestAt || 0) - (a.pollStatus?.lastRequestAt || 0))
        .slice(0, 60), [targets]);

    const inSyncCount = targets.filter(target => target.updateStatus === 'in_sync').length;
    const pendingCount = targets.filter(target => target.updateStatus === 'pending').length;
    const errorCount = targets.filter(target => target.updateStatus === 'error').length;
    const unknownCount = targets.filter(target => !target.updateStatus || ['unknown', 'registered'].includes(target.updateStatus)).length;
    const onlineCount = targets.filter(target => isTargetOnline(target)).length;
    const offlineCount = targets.filter(target => target.pollStatus?.lastRequestAt !== undefined && !isTargetOnline(target)).length;
    const neverConnectedCount = targets.filter(target => target.pollStatus?.lastRequestAt === undefined).length;
    const disconnectedCount = offlineCount + neverConnectedCount;
    const attentionCount = errorCount + pendingCount + disconnectedCount;
    const onlinePercent = targets.length > 0 ? Math.round((onlineCount / targets.length) * 100) : 0;

    const connectivityData: ChartDatum[] = [
        { name: t('targets:status.online'), value: onlineCount, color: CHART_COLORS.online },
        { name: t('targets:status.offline'), value: offlineCount, color: CHART_COLORS.offline },
        { name: t('targets:status.neverConnected'), value: neverConnectedCount, color: CHART_COLORS.unknown },
    ].filter(item => item.value > 0);

    const updateData: ChartDatum[] = [
        { name: t('targets:status.inSync'), value: inSyncCount, color: CHART_COLORS.inSync },
        { name: t('targets:status.pending'), value: pendingCount, color: CHART_COLORS.pending },
        { name: t('targets:status.error'), value: errorCount, color: CHART_COLORS.error },
        { name: t('targets:status.unknown'), value: unknownCount, color: CHART_COLORS.unknown },
    ].filter(item => item.value > 0);

    const targetTypeData = useMemo<ChartDatum[]>(() => {
        const counts = new Map<string, { value: number; color: string }>();
        targets.forEach(target => {
            const name = target.targetTypeName || t('targets:status.unknown');
            const current = counts.get(name);
            if (current) {
                current.value += 1;
                return;
            }
            counts.set(name, {
                value: 1,
                color: targetTypeColorMap.get(target.targetTypeName || '') || CHART_COLORS.unknown,
            });
        });
        return Array.from(counts, ([name, value]) => ({ name, ...value }));
    }, [targetTypeColorMap, targets, t]);

    const openTargetList = (filter: TargetQuickFilter) => {
        let filters: FilterValue[] = [];
        if (filter === 'online' || filter === 'offline') {
            filters = [{
                id: `status-${Date.now()}`,
                field: 'status',
                fieldLabel: t('targets:table.status'),
                operator: 'equals',
                operatorLabel: '=',
                value: filter,
                displayValue: t(`targets:status.${filter}`),
            }];
        } else if (filter !== 'all') {
            const updateStatus = filter === 'inSync' ? 'in_sync' : filter;
            filters = [{
                id: `updateStatus-${Date.now()}`,
                field: 'updateStatus',
                fieldLabel: t('targets:table.updateStatus'),
                operator: 'equals',
                operatorLabel: '=',
                value: updateStatus,
                displayValue: t(`targets:status.${filter}`),
            }];
        }
        setTargetFilters({ filters, quickFilter: filter });
        navigate('/targets/list');
    };

    const handleAttentionKeyDown = (event: React.KeyboardEvent, filter: TargetQuickFilter) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openTargetList(filter);
        }
    };

    const handleMetricKeyDown = (event: React.KeyboardEvent, filter: TargetQuickFilter) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openTargetList(filter);
        }
    };

    const renderChart = (data: ChartDatum[]) => {
        if (isLoading) {
            return <Skeleton active paragraph={{ rows: 3 }} title={false} />;
        }
        if (data.length === 0) {
            return <Text type="secondary">{t('common:messages.noData')}</Text>;
        }
        return (
            <>
                <ChartViewport>
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                            <Pie data={data} innerRadius={36} outerRadius={56} paddingAngle={2} dataKey="value" strokeWidth={0}>
                                {data.map(item => <Cell key={item.name} fill={item.color} />)}
                            </Pie>
                            <RechartsTooltip
                                contentStyle={{
                                    borderRadius: 8,
                                    borderColor: 'var(--ant-color-border-secondary)',
                                    background: 'var(--ant-color-bg-elevated)',
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </ChartViewport>
                <Legend>
                    {data.map(item => (
                        <LegendItem key={item.name}>
                            <Flex align="center" gap={8} style={{ minWidth: 0 }}>
                                <LegendSwatch $color={item.color} />
                                <Text ellipsis>{item.name}</Text>
                            </Flex>
                            <Text strong>{item.value}</Text>
                        </LegendItem>
                    ))}
                </Legend>
            </>
        );
    };

    const content = (
        <ScrollContent>
            <MetricGrid aria-label={t('targets:overview.healthSummary')}>
                <MetricCard
                    $tone="neutral"
                    $interactive
                    onClick={() => openTargetList('all')}
                    onKeyDown={event => handleMetricKeyDown(event, 'all')}
                    role="button"
                    tabIndex={0}
                >
                    <Flex align="center" justify="space-between" gap={12}>
                        <div>
                            <Text type="secondary">{t('targets:overview.totalDevices')}</Text>
                            <MetricValue>{isLoading ? '-' : totalDevices}</MetricValue>
                        </div>
                        <MetricIcon $tone="neutral"><AppstoreOutlined /></MetricIcon>
                    </Flex>
                </MetricCard>
                <MetricCard
                    $tone="success"
                    $interactive
                    onClick={() => openTargetList('online')}
                    onKeyDown={event => handleMetricKeyDown(event, 'online')}
                    role="button"
                    tabIndex={0}
                >
                    <Flex align="center" justify="space-between" gap={12}>
                        <div>
                            <Text type="secondary">{t('targets:status.online')}</Text>
                            <MetricValue>{isLoading ? '-' : onlineCount}</MetricValue>
                        </div>
                        <MetricIcon $tone="success"><CheckCircleOutlined /></MetricIcon>
                    </Flex>
                </MetricCard>
                <MetricCard
                    $tone="info"
                    $interactive
                    onClick={() => openTargetList('pending')}
                    onKeyDown={event => handleMetricKeyDown(event, 'pending')}
                    role="button"
                    tabIndex={0}
                >
                    <Flex align="center" justify="space-between" gap={12}>
                        <div>
                            <Text type="secondary">{t('targets:status.pending')}</Text>
                            <MetricValue>{isLoading ? '-' : pendingCount}</MetricValue>
                        </div>
                        <MetricIcon $tone="info"><ClockCircleOutlined /></MetricIcon>
                    </Flex>
                </MetricCard>
                <MetricCard
                    $tone="error"
                    $interactive
                    $emphasized={!isLoading && errorCount > 0}
                    onClick={() => openTargetList('error')}
                    onKeyDown={event => handleMetricKeyDown(event, 'error')}
                    role="button"
                    tabIndex={0}
                >
                    <Flex align="center" justify="space-between" gap={12}>
                        <div>
                            <Text type="secondary">{t('targets:status.error')}</Text>
                            <MetricValue>{isLoading ? '-' : errorCount}</MetricValue>
                        </div>
                        <MetricIcon $tone="error"><ExclamationCircleOutlined /></MetricIcon>
                    </Flex>
                </MetricCard>
            </MetricGrid>

            <Section>
                <SectionHeading align="flex-start" justify="space-between" gap={16} wrap>
                    <div>
                        <SectionTitle>{t('targets:overview.needsAttention')}</SectionTitle>
                        <Text type="secondary">{t('targets:overview.needsAttentionDescription')}</Text>
                    </div>
                    {!isLoading && attentionCount > 0 && (
                        <Text type="secondary">{t('targets:overview.attentionCount', { count: attentionCount })}</Text>
                    )}
                </SectionHeading>

                {!isLoading && attentionCount === 0 ? (
                    <HealthyPanel>
                        <CheckCircleOutlined />
                        <Text>{t('targets:overview.noAttentionRequired')}</Text>
                    </HealthyPanel>
                ) : (
                    <AttentionPanel>
                        <AttentionRow
                            $tone="error"
                            role="button"
                            tabIndex={0}
                            onClick={() => openTargetList('error')}
                            onKeyDown={event => handleAttentionKeyDown(event, 'error')}
                        >
                            <ExclamationCircleOutlined className="attention-icon" />
                            <Flex vertical gap={2}>
                                <Flex align="baseline" gap={8} wrap>
                                    <AttentionCount>{isLoading ? '-' : errorCount}</AttentionCount>
                                    <Text strong>{t('targets:overview.failedUpdates')}</Text>
                                </Flex>
                                <Text type="secondary">{t('targets:overview.failedUpdatesDescription')}</Text>
                            </Flex>
                            <AttentionAction className="attention-action">
                                {t('targets:overview.reviewTargets')}
                                <ArrowRightOutlined />
                            </AttentionAction>
                        </AttentionRow>
                        <AttentionRow
                            $tone="info"
                            role="button"
                            tabIndex={0}
                            onClick={() => openTargetList('pending')}
                            onKeyDown={event => handleAttentionKeyDown(event, 'pending')}
                        >
                            <ClockCircleOutlined className="attention-icon" />
                            <Flex vertical gap={2}>
                                <Flex align="baseline" gap={8} wrap>
                                    <AttentionCount>{isLoading ? '-' : pendingCount}</AttentionCount>
                                    <Text strong>{t('targets:overview.pendingUpdates')}</Text>
                                </Flex>
                                <Text type="secondary">{t('targets:overview.pendingUpdatesDescription')}</Text>
                            </Flex>
                            <AttentionAction className="attention-action">
                                {t('targets:overview.reviewTargets')}
                                <ArrowRightOutlined />
                            </AttentionAction>
                        </AttentionRow>
                        <AttentionRow
                            $tone="warning"
                            role="button"
                            tabIndex={0}
                            onClick={() => openTargetList('offline')}
                            onKeyDown={event => handleAttentionKeyDown(event, 'offline')}
                        >
                            <DisconnectOutlined className="attention-icon" />
                            <Flex vertical gap={2}>
                                <Flex align="baseline" gap={8} wrap>
                                    <AttentionCount>{isLoading ? '-' : disconnectedCount}</AttentionCount>
                                    <Text strong>{t('targets:overview.disconnectedDevices')}</Text>
                                </Flex>
                                <Text type="secondary">
                                    {t('targets:overview.disconnectedDescription', { offline: offlineCount, never: neverConnectedCount })}
                                </Text>
                            </Flex>
                            <AttentionAction className="attention-action">
                                {t('targets:overview.reviewTargets')}
                                <ArrowRightOutlined />
                            </AttentionAction>
                        </AttentionRow>
                    </AttentionPanel>
                )}
            </Section>

            <Section>
                <SectionHeading align="flex-start" justify="space-between" gap={16} wrap>
                    <div>
                        <SectionTitle>{t('targets:overview.vehicleAnalysis')}</SectionTitle>
                        <Text type="secondary">{t('targets:overview.vehicleAnalysisDescription')}</Text>
                    </div>
                    <Text type="secondary">{t('targets:overview.percentOnline', { percent: onlinePercent })}</Text>
                </SectionHeading>
                <ChartGrid>
                    <ChartCard title={<Flex align="center" gap={8}><ApiOutlined /><ChartTitle>{t('targets:overview.connectivityStatus')}</ChartTitle></Flex>}>
                        {renderChart(connectivityData)}
                    </ChartCard>
                    <ChartCard title={<Flex align="center" gap={8}><SyncOutlined /><ChartTitle>{t('targets:overview.updateStatusDistribution')}</ChartTitle></Flex>}>
                        {renderChart(updateData)}
                    </ChartCard>
                    <ChartCard title={<Flex align="center" gap={8}><TagsOutlined /><ChartTitle>{t('targets:overview.targetTypeDistribution')}</ChartTitle></Flex>}>
                        {renderChart(targetTypeData)}
                    </ChartCard>
                </ChartGrid>
            </Section>

            <Section>
                <SectionHeading align="flex-start" justify="space-between" gap={16} wrap>
                    <div>
                        <SectionTitle>{t('targets:overview.deviceGrid')}</SectionTitle>
                        <Text type="secondary">{t('targets:overview.deviceGridDescription')}</Text>
                    </div>
                    <Button type="link" onClick={() => openTargetList('all')} icon={<ArrowRightOutlined />} iconPlacement="end">
                        {t('targets:overview.viewAll')}
                    </Button>
                </SectionHeading>
                <DeviceCardGrid
                    targets={gridTargets}
                    actions={actions}
                    loading={isLoading}
                    title=""
                    cols={deviceGridColumns}
                    rows={deviceGridRows}
                    gap={8}
                    rowHeight={90}
                    targetTypeColorMap={targetTypeColorMap}
                    showHeader={false}
                />
            </Section>
        </ScrollContent>
    );

    if (!standalone) {
        return content;
    }

    return (
        <PageLayout fullHeight>
            <PageHeader
                title={t('targets:overview.title')}
                description={t('targets:overview.subtitle')}
                actions={
                    <Flex align="center" gap={8} wrap>
                        <HeaderMeta type="secondary">
                            {t('common:updated')}: {lastUpdated}
                        </HeaderMeta>
                        <Button
                            aria-label={t('targets:actions.refresh')}
                            icon={<ReloadOutlined />}
                            onClick={() => {
                                refetchTargets();
                                refetchActions();
                            }}
                            loading={isLoading}
                        >
                            {t('targets:actions.refresh')}
                        </Button>
                    </Flex>
                }
            />
            {content}
        </PageLayout>
    );
};

export default TargetsOverview;

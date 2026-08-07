import React from 'react';
import { useTranslation } from 'react-i18next';
import { Flex, Popover, Typography, Tag } from 'antd';
import { QuestionCircleOutlined, AppstoreOutlined, BuildOutlined, HistoryOutlined } from '@ant-design/icons';
import { OverviewCard } from '@/components/shared';
import styled from 'styled-components';
import type { MgmtDistributionSet } from '@/api/generated/model';
import { useNavigate } from 'react-router-dom';
import {
    actionCardStyles,
    entityCardStyles,
    insetMetricStyles,
} from '@/components/shared/CardPrimitives';

interface DistributionSummaryWidgetProps {
    isLoading: boolean;
    distributionSetsCount: number;
    softwareModulesCount: number;
    recentSets: MgmtDistributionSet[];
}

const { Text } = Typography;

const SummaryLayout = styled.div`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    height: 100%;
    min-width: 0;

    @media (max-width: 1024px) {
        grid-template-columns: 1fr;
    }
`;

const MetricCard = styled.div`
    ${insetMetricStyles}
    padding: 10px;
    display: flex;
    flex-direction: column;
    justify-content: center;
`;

const MetricValue = styled.div<{ $color: string }>`
    font-size: var(--font-size-2xl);
    font-weight: 600;
    color: ${props => props.$color};
    line-height: 1.2;
`;

const RecentListContainer = styled.div`
    ${entityCardStyles}
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow: hidden;
    min-width: 0;
`;

const ListItem = styled.div`
    ${actionCardStyles}
    padding: 8px;
    min-width: 0;
    max-width: 100%;

    & + & {
        margin-top: 6px;
    }
`;

export const DistributionSummaryWidget: React.FC<DistributionSummaryWidgetProps> = ({
    isLoading,
    distributionSetsCount,
    softwareModulesCount,
    recentSets,
}) => {
    const { t } = useTranslation(['dashboard', 'distributions', 'common']);
    const navigate = useNavigate();

    const helpContent = (
        <div style={{ maxWidth: 250 }}>
            <Text>{t('distributions:overview.subtitle')}</Text>
        </div>
    );

    return (
        <OverviewCard
            loading={isLoading}
            title={(
                <Flex align="center" gap={8}>
                    <span>{t('dashboard:kpi.distributions')}</span>
                    <Popover content={helpContent} placement="bottom">
                        <QuestionCircleOutlined style={{ color: 'var(--ant-color-text-tertiary)' }} />
                    </Popover>
                </Flex>
            )}
        >
            <SummaryLayout>
                <Flex vertical gap={12}>
                    <MetricCard>
                        <Flex align="center" gap={8}>
                            <div style={{
                                width: 32, height: 32, borderRadius: 8, flex: '0 0 32px',
                                background: 'rgba(59, 130, 246, 0.1)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>
                                <AppstoreOutlined style={{ fontSize: 16, color: 'var(--ant-color-primary)' }} />
                            </div>
                            <Flex vertical style={{ minWidth: 0 }}>
                                <MetricValue $color="var(--ant-color-text)">{distributionSetsCount.toLocaleString()}</MetricValue>
                                <Text type="secondary" style={{ fontSize: 'var(--font-size-sm)', lineHeight: 1.35 }}>
                                    {t('distributions:overview.distributionSets')}
                                </Text>
                            </Flex>
                        </Flex>
                    </MetricCard>

                    <MetricCard>
                        <Flex align="center" gap={8}>
                            <div style={{
                                width: 32, height: 32, borderRadius: 8, flex: '0 0 32px',
                                background: 'rgba(16, 185, 129, 0.1)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>
                                <BuildOutlined style={{ fontSize: 16, color: 'var(--ant-color-success)' }} />
                            </div>
                            <Flex vertical style={{ minWidth: 0 }}>
                                <MetricValue $color="var(--ant-color-text)">{softwareModulesCount.toLocaleString()}</MetricValue>
                                <Text type="secondary" style={{ fontSize: 'var(--font-size-sm)', lineHeight: 1.35 }}>
                                    {t('distributions:overview.softwareModules')}
                                </Text>
                            </Flex>
                        </Flex>
                    </MetricCard>
                </Flex>

                <RecentListContainer>
                    <Flex align="center" gap={6} style={{ marginBottom: 4 }}>
                        <HistoryOutlined style={{ color: 'var(--ant-color-text-tertiary)' }} />
                        <Text strong style={{ fontSize: 'var(--ant-font-size-sm)' }}>{t('distributions:overview.recentSets')}</Text>
                    </Flex>
                    <div style={{ flex: 1, overflowY: 'auto' }}>
                        {recentSets.length > 0 ? (
                            recentSets.map(set => (
                                <ListItem
                                    key={set.id}
                                    onClick={() => navigate(`/distributions/sets/${set.id}`)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter' || event.key === ' ') {
                                            event.preventDefault();
                                            navigate(`/distributions/sets/${set.id}`);
                                        }
                                    }}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={set.name || String(set.id)}
                                    className="dashboard-clickable"
                                >
                                    <Flex vertical gap={2} style={{ minWidth: 0, maxWidth: '100%', overflow: 'hidden' }}>
                                        <Text
                                            ellipsis={{ tooltip: set.name }}
                                            style={{
                                                display: 'block',
                                                width: '100%',
                                                maxWidth: '100%',
                                                overflow: 'hidden',
                                                fontSize: 'var(--ant-font-size-sm)',
                                                fontWeight: 600,
                                            }}
                                        >
                                            {set.name}
                                        </Text>
                                        <Flex justify="space-between" align="center" gap={6} style={{ minWidth: 0 }}>
                                            <Text
                                                type="secondary"
                                                ellipsis={{ tooltip: set.version }}
                                                style={{ display: 'block', minWidth: 0, fontSize: 'var(--ant-font-size-sm)' }}
                                            >
                                                v{set.version}
                                            </Text>
                                            <Tag color={set.complete ? 'success' : 'warning'} style={{ flexShrink: 0, fontSize: 'var(--ant-font-size-sm)', margin: 0, height: 20, lineHeight: '18px' }}>
                                                {set.complete ? t('distributions:status.complete') : t('distributions:status.incomplete')}
                                            </Tag>
                                        </Flex>
                                    </Flex>
                                </ListItem>
                            ))
                        ) : (
                            <Flex justify="center" align="center" style={{ height: 100 }}>
                                <Text type="secondary" style={{ fontSize: 'var(--ant-font-size-sm)' }}>{t('common:messages.noData')}</Text>
                            </Flex>
                        )}
                    </div>
                </RecentListContainer>
            </SummaryLayout>
        </OverviewCard>
    );
};

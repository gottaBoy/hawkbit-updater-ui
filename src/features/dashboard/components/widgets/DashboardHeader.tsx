import React, { useState, useCallback, useMemo } from 'react';
import styled, { css } from 'styled-components';
import { Typography, Button, Flex, Dropdown, Badge, Grid, Tooltip } from 'antd';
import { 
    ReloadOutlined, 
    DashboardOutlined, 
    DownOutlined,
    FullscreenOutlined,
    FullscreenExitOutlined,
    SettingOutlined,
    BellOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { WebSocketIndicator } from '@/components/shared/WebSocketIndicator';
import { DASHBOARD_COLORS, TYPOGRAPHY, SPACING, SHADOWS, TRANSITIONS, MEDIA_QUERIES } from '@/theme/dashboard-design-system';

const { Title, Text } = Typography;

const EnterpriseHeader = styled.div`
    position: relative;
    padding: ${SPACING[3]} ${SPACING[4]};
    border-radius: 8px;
    background: var(--dashboard-surface, var(--ant-color-bg-container));
    border: 1px solid var(--dashboard-border-subtle, var(--ant-color-border));
    box-shadow: var(--dashboard-shadow-raised, ${SHADOWS.md});
    margin-bottom: 0;
    transition: ${TRANSITIONS.default};

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: var(--ant-color-primary);
        border-radius: 8px 8px 0 0;
    }

    ${MEDIA_QUERIES.maxMd} {
        padding: ${SPACING[3]} ${SPACING[4]};
        border-radius: 8px;
    }
`;

const HeaderTopRow = styled(Flex)`
    width: 100%;
    align-items: center;
    justify-content: space-between;
    gap: ${SPACING[4]};
    margin-bottom: ${SPACING[3]};

    ${MEDIA_QUERIES.maxMd} {
        flex-direction: column;
        gap: ${SPACING[3]};
    }
`;

const TitleSection = styled.div`
    display: flex;
    align-items: center;
    gap: ${SPACING[3]};
    flex: 1;
    min-width: 0;
`;

const EnterpriseTitle = styled(Title)`
    && {
        margin: 0;
        font-size: 20px;
        font-weight: ${TYPOGRAPHY.components.h1.fontWeight};
        line-height: ${TYPOGRAPHY.components.h1.lineHeight};
        letter-spacing: ${TYPOGRAPHY.components.h1.letterSpacing};
        color: var(--ant-color-text);
        font-family: ${TYPOGRAPHY.fontFamily.display};

        color: var(--ant-color-text);
    }

    ${MEDIA_QUERIES.maxMd} {
        font-size: ${TYPOGRAPHY.fontSize['2xl']};
    }
`;

const Subtitle = styled(Text)`
    position: relative;
    display: block;
    min-width: 0;
    padding-left: ${SPACING[3]};
    font-size: ${TYPOGRAPHY.fontSize.sm};
    color: var(--ant-color-text-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 50%;
        width: 1px;
        height: 16px;
        background: var(--ant-color-border);
        transform: translateY(-50%);
    }

    ${MEDIA_QUERIES.maxMd} {
        display: none;
    }
`;

const ActionsBar = styled(Flex)`
    align-items: center;
    gap: ${SPACING[2]};
    flex-shrink: 0;

    ${MEDIA_QUERIES.maxMd} {
        width: 100%;
        justify-content: flex-end;
    }
`;

const QuickStatsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: ${SPACING[2]};
    width: 100%;
    margin-top: 0;

    ${MEDIA_QUERIES.maxMd} {
        display: none;
    }
`;

const StatCard = styled.button<{ $tone?: 'neutral' | 'good' | 'warn' | 'info' | 'error' }>`
    all: unset;
    box-sizing: border-box;
    position: relative;
    padding: ${SPACING[2]} ${SPACING[3]};
    border-radius: 8px;
    background: var(--dashboard-surface-inset, var(--ant-color-bg-container));
    border: 1px solid var(--dashboard-border-subtle, var(--ant-color-border));
    cursor: pointer;
    transition: ${TRANSITIONS.default};
    overflow: hidden;
    min-height: 64px;
    display: flex;
    flex-direction: column;
    justify-content: center;

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: ${props => {
            switch (props.$tone) {
                case 'good': return DASHBOARD_COLORS.status.success;
                case 'warn': return DASHBOARD_COLORS.status.warning;
                case 'error': return DASHBOARD_COLORS.status.critical;
                case 'info': return DASHBOARD_COLORS.status.info;
                default: return 'transparent';
            }
        }};
        transform: scaleX(0);
        transform-origin: left;
        transition: transform 0.3s ease;
    }

    &:hover {
        box-shadow: var(--dashboard-shadow-raised, ${SHADOWS.md});
        border-color: var(--ant-color-primary-border);

        &::before {
            transform: scaleX(1);
        }
    }

    &:focus-visible {
        outline: 3px solid var(--ant-color-primary);
        outline-offset: 2px;
        box-shadow: 0 0 0 4px var(--ant-color-primary-bg);
    }

    &:active {
        transform: translateY(0);
    }

    &:disabled {
        cursor: default;
        opacity: 0.6;
        transform: none;
        box-shadow: none;

        &:hover::before {
            transform: scaleX(0);
        }
    }

    ${props => props.$tone && css`
        background: ${() => {
            switch (props.$tone) {
                case 'good': return 'rgba(16, 185, 129, 0.05)';
                case 'warn': return 'rgba(245, 158, 11, 0.05)';
                case 'error': return 'rgba(220, 38, 38, 0.05)';
                case 'info': return 'rgba(59, 130, 246, 0.05)';
                default: return 'var(--dashboard-surface-inset, var(--ant-color-bg-container))';
            }
        }};
    `}
`;

const StatLabel = styled(Text)`
    display: block;
    font-size: ${TYPOGRAPHY.components.metricLabel.fontSize};
    font-weight: ${TYPOGRAPHY.components.metricLabel.fontWeight};
    color: var(--ant-color-text-tertiary);
    text-transform: ${TYPOGRAPHY.components.metricLabel.textTransform};
    letter-spacing: ${TYPOGRAPHY.components.metricLabel.letterSpacing};
    margin-bottom: ${SPACING[1]};
`;

const StatValue = styled(Text)<{ $tone?: string }>`
    display: block;
    font-size: ${TYPOGRAPHY.fontSize.xl};
    font-weight: ${TYPOGRAPHY.fontWeight.bold};
    color: ${props => {
        switch (props.$tone) {
            case 'good': return DASHBOARD_COLORS.status.success;
            case 'warn': return DASHBOARD_COLORS.status.warning;
            case 'error': return DASHBOARD_COLORS.status.critical;
            case 'info': return DASHBOARD_COLORS.status.info;
            default: return 'var(--ant-color-text)';
        }
    }};
    font-family: ${TYPOGRAPHY.fontFamily.mono};
    line-height: 1.2;
`;

const MobileStatsButton = styled(Button)`
    display: none;

    ${MEDIA_QUERIES.maxMd} {
        display: inline-flex;
    }
`;

const MetaInfo = styled(Flex)`
    align-items: center;
    gap: ${SPACING[2]};
    padding: ${SPACING[1]} ${SPACING[2]};
    border-radius: 6px;
    background: var(--dashboard-surface-inset, var(--ant-color-bg-container));
    border: 1px solid var(--dashboard-border-subtle, var(--ant-color-border));
`;

const ActionButton = styled(Button)`
    border-radius: 8px;
    font-weight: ${TYPOGRAPHY.fontWeight.medium};
    transition: ${TRANSITIONS.default};

    &:hover {
        box-shadow: ${SHADOWS.sm};
    }

    &:active {
        transform: translateY(0);
    }
`;

interface QuickStat {
    key: string;
    label: string;
    value: string | number;
    tone?: 'neutral' | 'good' | 'warn' | 'info' | 'error';
    onClick?: () => void;
    badge?: number;
}

interface DashboardHeaderProps {
    lastUpdated?: string;
    isActivePolling?: boolean;
    isLoading?: boolean;
    onRefresh?: () => void;
    stats?: QuickStat[];
    onFullscreenToggle?: () => void;
    isFullscreen?: boolean;
    notificationCount?: number;
    onSettingsClick?: () => void;
}

export const DashboardHeader = React.memo<DashboardHeaderProps>(({
    isLoading = false,
    onRefresh,
    stats = [],
    onFullscreenToggle,
    isFullscreen = false,
    notificationCount = 0,
    onSettingsClick,
}) => {
    const { t } = useTranslation(['dashboard', 'common']);
    const screens = Grid.useBreakpoint();
    const [hoveredStat, setHoveredStat] = useState<string | null>(null);

    const mobileStatsMenuItems = useMemo(() => stats.map(stat => ({
        key: stat.key,
        label: (
            <Flex justify="space-between" align="center" style={{ minWidth: 200 }}>
                <Text type="secondary">{stat.label}</Text>
                <Text strong>{stat.value}</Text>
            </Flex>
        ),
        onClick: stat.onClick,
    })), [stats]);

    const handleStatClick = useCallback((stat: QuickStat) => {
        if (stat.onClick) {
            stat.onClick();
        }
    }, []);

    const handleStatKeyDown = useCallback((e: React.KeyboardEvent, stat: QuickStat) => {
        if ((e.key === 'Enter' || e.key === ' ') && stat.onClick) {
            e.preventDefault();
            stat.onClick();
        }
    }, []);

    return (
        <EnterpriseHeader role="banner" aria-label={t('accessibility.header')} data-ui="dashboard-header">
            <HeaderTopRow>
                <TitleSection>
                    <EnterpriseTitle level={2}>
                        {t('title')}
                    </EnterpriseTitle>
                    <Subtitle>
                        {t('subtitle')}
                    </Subtitle>
                </TitleSection>

                <ActionsBar>
                    <WebSocketIndicator showLabel={!!screens.sm} />

                    <Dropdown
                        menu={{ items: mobileStatsMenuItems }}
                        trigger={['click']}
                        placement="bottomRight"
                    >
                        <MobileStatsButton
                            icon={<DashboardOutlined />}
                            type="default"
                            aria-label={t('quick.stats')}
                        >
                            {screens.sm && (
                                <Flex align="center" gap={4}>
                                    <span>{t('quick.stats')}</span>
                                    <DownOutlined style={{ fontSize: '12px' }} />
                                </Flex>
                            )}
                        </MobileStatsButton>
                    </Dropdown>

                    <MetaInfo>
                        {onRefresh && (
                            <Tooltip title={t('accessibility.manualRefresh')}>
                                <ActionButton
                                    type="text"
                                    icon={<ReloadOutlined spin={isLoading} />}
                                    onClick={onRefresh}
                                    loading={isLoading}
                                    size="small"
                                    aria-label={t('accessibility.manualRefresh')}
                                />
                            </Tooltip>
                        )}

                        {notificationCount > 0 && (
                            <Tooltip title={t('notifications', 'Notifications')}>
                                <Badge count={notificationCount} size="small">
                                    <ActionButton
                                        type="text"
                                        icon={<BellOutlined />}
                                        size="small"
                                        aria-label={`${notificationCount} notifications`}
                                    />
                                </Badge>
                            </Tooltip>
                        )}

                        {onFullscreenToggle && (
                            <Tooltip title={isFullscreen ? t('exitFullscreen', 'Exit fullscreen') : t('enterFullscreen', 'Enter fullscreen')}>
                                <ActionButton
                                    type="text"
                                    icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                                    onClick={onFullscreenToggle}
                                    size="small"
                                    aria-label={isFullscreen ? t('exitFullscreen') : t('enterFullscreen')}
                                />
                            </Tooltip>
                        )}

                        {onSettingsClick && (
                            <Tooltip title={t('settings', 'Dashboard settings')}>
                                <ActionButton
                                    type="text"
                                    icon={<SettingOutlined />}
                                    onClick={onSettingsClick}
                                    size="small"
                                    aria-label={t('accessibility.openSettings')}
                                />
                            </Tooltip>
                        )}
                    </MetaInfo>
                </ActionsBar>
            </HeaderTopRow>

            {stats.length > 0 && (
                <QuickStatsGrid role="region" aria-label={t('accessibility.quickStats')}>
                    {stats.map((stat) => (
                        <StatCard
                            key={stat.key}
                            type="button"
                            onClick={() => handleStatClick(stat)}
                            onKeyDown={(e) => handleStatKeyDown(e, stat)}
                            onMouseEnter={() => setHoveredStat(stat.key)}
                            onMouseLeave={() => setHoveredStat(null)}
                            $tone={stat.tone}
                            disabled={!stat.onClick}
                            aria-label={`${stat.label}: ${stat.value}`}
                            aria-pressed={hoveredStat === stat.key}
                            tabIndex={stat.onClick ? 0 : -1}
                        >
                            <StatLabel>{stat.label}</StatLabel>
                            <Flex align="center" justify="space-between">
                                <StatValue $tone={stat.tone}>{stat.value}</StatValue>
                                {stat.badge !== undefined && stat.badge > 0 && (
                                    <Badge 
                                        count={stat.badge} 
                                        style={{ backgroundColor: DASHBOARD_COLORS.status.warning }}
                                    />
                                )}
                            </Flex>
                        </StatCard>
                    ))}
                </QuickStatsGrid>
            )}
        </EnterpriseHeader>
    );
});

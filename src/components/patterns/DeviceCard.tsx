import React, { useState } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { Typography, Flex, Tooltip } from 'antd';
import {
    ApiOutlined,
    CheckCircleFilled,
    SyncOutlined,
    CloseCircleFilled,
    ClockCircleFilled,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { MgmtTarget, MgmtAction } from '@/api/generated/model';
import dayjs from 'dayjs';
import type { TFunction } from 'i18next';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const { Text } = Typography;

const fadeIn = keyframes`
    from { opacity: 0; transform: scale(0.95); }
    to { opacity: 1; transform: scale(1); }
`;

const DeviceCardWrapper = styled.div<{ $isOnline: boolean; $updateStatus?: string }>`
    border-radius: 8px;
    background: var(--ant-color-bg-container);
    border: 1px solid ${props => props.$updateStatus?.toLowerCase() === 'error'
        ? 'var(--ant-color-error-border)'
        : 'var(--ant-color-border-secondary)'};
    box-shadow: 0 1px 2px rgb(15 23 42 / 4%);
    transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
    cursor: pointer;
    animation: ${fadeIn} 0.3s ease-out;
    overflow: hidden;
    position: relative;
    padding: 8px 12px;

    &::before {
        content: '';
        position: absolute;
        top: 8px;
        left: 0;
        width: 2px;
        height: calc(100% - 16px);
        border-radius: 0 2px 2px 0;
        background: ${props => {
            const status = props.$updateStatus?.toLowerCase();
            if (status === 'error') return 'var(--ant-color-error)';
            if (!props.$isOnline) return 'var(--ant-color-warning)';
            if (status === 'pending') return 'var(--ant-color-info)';
            return 'transparent';
        }};
    }

    &:hover {
        border-color: var(--ant-color-primary-border-hover);
        box-shadow: 0 4px 12px rgb(15 23 42 / 8%);
        transform: translateY(-1px);
    }

    &:focus-visible {
        outline: 2px solid var(--ant-color-primary);
        outline-offset: 2px;
    }

    [data-theme='dark'] &,
    .dark-mode & {
        box-shadow: 0 1px 2px rgb(0 0 0 / 24%);
    }
`;

const DeviceIcon = styled.div`
    width: 28px;
    height: 28px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: var(--ant-font-size-sm);
    background: var(--ant-color-fill-quaternary);
    border: 1px solid var(--ant-color-border-secondary);
    color: var(--ant-color-text-secondary);
    flex-shrink: 0;
    position: relative;
`;

const ConnectionDot = styled.span<{ $isOnline: boolean }>`
    position: absolute;
    right: -2px;
    bottom: -2px;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    border: 2px solid var(--ant-color-bg-container);
    background: ${props => props.$isOnline ? 'var(--ant-color-success)' : 'var(--ant-color-warning)'};
`;

const TypeLabel = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
    max-width: 110px;
    padding: 0 5px;
    border: 1px solid var(--ant-color-border-secondary);
    border-radius: 4px;
    color: var(--ant-color-text-secondary);
    background: var(--ant-color-fill-quaternary);
    font-size: var(--ant-font-size-sm);
    line-height: 16px;
`;

const TypeSwatch = styled.span<{ $color?: string }>`
    width: 6px;
    height: 6px;
    flex: 0 0 6px;
    border-radius: 2px;
    background: ${props => props.$color || 'var(--ant-color-text-quaternary)'};
`;

const StatusBadge = styled.div<{ $status?: string }>`
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 600;
    line-height: 16px;
    
    ${props => {
        const status = props.$status?.toLowerCase();
        if (status === 'in_sync') return css`
            background: var(--ant-color-success-bg);
            color: var(--ant-color-success-text);
            border: 1px solid var(--ant-color-success-border);
        `;
        if (status === 'pending') return css`
            background: var(--ant-color-info-bg);
            color: var(--ant-color-info-text);
            border: 1px solid var(--ant-color-info-border);
        `;
        if (status === 'error') return css`
            background: var(--ant-color-error-bg);
            color: var(--ant-color-error-text);
            border: 1px solid var(--ant-color-error-border);
        `;
        return css`
            background: var(--ant-color-fill-quaternary);
            color: var(--ant-color-text-secondary);
            border: 1px solid var(--ant-color-border-secondary);
        `;
    }}
`;

const ActionBadge = styled.div<{ $status?: string }>`
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 500;
    line-height: 16px;
    
    ${props => {
        const s = props.$status?.toLowerCase();
        if (s === 'finished') return css`
            background: var(--ant-color-success-bg);
            color: var(--ant-color-success-text);
        `;
        if (s === 'running' || s === 'retrieving') return css`
            background: var(--ant-color-info-bg);
            color: var(--ant-color-info-text);
        `;
        if (s === 'error' || s === 'failed') return css`
            background: var(--ant-color-error-bg);
            color: var(--ant-color-error-text);
        `;
        return css`
            background: var(--ant-color-fill-quaternary);
            color: var(--ant-color-text-secondary);
        `;
    }}
`;

interface DeviceCardProps {
    target: MgmtTarget;
    recentAction?: MgmtAction;
    delay?: number;
    targetTypeColor?: string;
    isDuplicate?: boolean;
}

const getStatusIcon = (status?: string) => {
    const s = status?.toLowerCase();
    if (s === 'in_sync') return <CheckCircleFilled style={{ fontSize: 'var(--ant-font-size-sm)' }} />;
    if (s === 'pending') return <SyncOutlined spin style={{ fontSize: 'var(--ant-font-size-sm)' }} />;
    if (s === 'error') return <CloseCircleFilled style={{ fontSize: 'var(--ant-font-size-sm)' }} />;
    return <ClockCircleFilled style={{ fontSize: 'var(--ant-font-size-sm)' }} />;
};

const getStatusLabel = (status?: string, t?: TFunction) => {
    const s = status?.toLowerCase();
    if (s === 'in_sync') return t ? t('status.inSync') : 'In Sync';
    if (s === 'pending') return t ? t('status.pending') : 'Pending';
    if (s === 'error') return t ? t('status.error') : 'Error';
    if (s === 'registered') return t ? t('common:status.registered', 'Registered') : 'Registered';
    return t ? t('status.unknown') : 'Unknown';
};

const getActionIcon = (status?: string) => {
    const s = status?.toLowerCase();
    if (s === 'finished') return <CheckCircleFilled />;
    if (s === 'running' || s === 'retrieving') return <SyncOutlined spin />;
    if (s === 'error' || s === 'failed') return <CloseCircleFilled />;
    return <ClockCircleFilled />;
};

const DeviceCard: React.FC<DeviceCardProps> = ({ target, recentAction, targetTypeColor, isDuplicate = false }) => {
    const { t } = useTranslation(['targets', 'common']);
    const navigate = useNavigate();

    const [now] = useState(() => Date.now());

    const isOnline = target.pollStatus?.lastRequestAt !== undefined &&
        !target.pollStatus?.overdue &&
        !(target.pollStatus?.nextExpectedRequestAt && now > target.pollStatus.nextExpectedRequestAt);

    const lastSeen = target.pollStatus?.lastRequestAt
        ? dayjs(target.pollStatus.lastRequestAt).fromNow()
        : '';

    return (
        <DeviceCardWrapper
            $isOnline={isOnline}
            $updateStatus={target.updateStatus}
            onClick={isDuplicate ? undefined : () => navigate(`/targets/${target.controllerId}`)}
            onKeyDown={(event) => {
                if (isDuplicate) return;
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    navigate(`/targets/${target.controllerId}`);
                }
            }}
            role={isDuplicate ? undefined : 'button'}
            tabIndex={isDuplicate ? -1 : 0}
            aria-hidden={isDuplicate || undefined}
            aria-label={target.name || target.controllerId}
        >
            <Flex vertical gap={6}>
                {/* Header Row: Icon + Name + Online Badge */}
                <Flex align="center" gap={10}>
                    <DeviceIcon>
                        <ApiOutlined />
                        <ConnectionDot $isOnline={isOnline} />
                    </DeviceIcon>
                    <Flex vertical gap={2} style={{ flex: 1, minWidth: 0 }}>
                        <Text strong ellipsis={{ tooltip: target.name || target.controllerId }} style={{ fontSize: 'var(--font-size-base)', lineHeight: 1.25 }}>
                            {target.name || target.controllerId}
                        </Text>
                        <Flex align="center" gap={6} style={{ minWidth: 0 }}>
                            {target.targetTypeName && (
                                <Tooltip title={target.targetTypeName}>
                                    <TypeLabel>
                                        <TypeSwatch $color={targetTypeColor} />
                                        <Text ellipsis style={{ fontSize: 'inherit', color: 'inherit' }}>{target.targetTypeName}</Text>
                                    </TypeLabel>
                                </Tooltip>
                            )}
                            <Text type="secondary" ellipsis style={{ minWidth: 0, fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                                {target.ipAddress || target.address || ''}
                            </Text>
                        </Flex>
                    </Flex>
                </Flex>

                {/* Status Row */}
                <Flex align="center" justify="space-between" gap={8}>
                    <StatusBadge $status={target.updateStatus}>
                        {getStatusIcon(target.updateStatus)}
                        {getStatusLabel(target.updateStatus, t)}
                    </StatusBadge>

                    {recentAction ? (
                        <Tooltip title={`Action #${recentAction.id}`}>
                            <ActionBadge $status={recentAction.status}>
                                {getActionIcon(recentAction.status)}
                                {recentAction.status?.toUpperCase()}
                            </ActionBadge>
                        </Tooltip>
                    ) : lastSeen ? (
                        <Tooltip title={dayjs(target.pollStatus?.lastRequestAt).format('YYYY-MM-DD HH:mm:ss')}>
                            <Text type="secondary" ellipsis style={{ maxWidth: 86, fontSize: '0.75rem' }}>
                                {lastSeen}
                            </Text>
                        </Tooltip>
                    ) : null}
                </Flex>
            </Flex>
        </DeviceCardWrapper>
    );
};

export default DeviceCard;

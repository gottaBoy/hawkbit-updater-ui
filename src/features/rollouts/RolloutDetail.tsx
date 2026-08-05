import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Space, Typography, Table, Progress, Alert, Popconfirm } from 'antd';
import { useMessage } from '@/hooks/useMessage';
import {
    PlayCircleOutlined,
    PauseCircleOutlined,
    CaretRightOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    ReloadOutlined,
    DeleteOutlined,
    DeploymentUnitOutlined,
    ClockCircleOutlined,
    SyncOutlined,
} from '@ant-design/icons';
import {
    useGetRollout,
    useGetRolloutGroups,
    useStart,
    usePause,
    useResume,
    useApprove,
    useDeny,
    useRetryRollout,
    useDelete,
    getGetRolloutQueryKey,
    getGetRolloutGroupsQueryKey,
} from '@/api/generated/rollouts/rollouts';
import type { MgmtRolloutGroup } from '@/api/generated/model';
import { useAuthStore } from '@/stores/useAuthStore';
import { useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import type { TableProps } from 'antd';
import { useTranslation } from 'react-i18next';
import { StandardDetailLayout } from '@/components/layout';
import { StatusTag } from '@/components/common';
import { PageLayout, SectionCard } from '@/components/patterns';
import RolloutActionConfirmModal, { type RolloutActionType } from './components/RolloutActionConfirmModal';
import { useNotification } from '@/hooks/useNotification';
import { TABLE_COLUMN_WIDTH, TABLE_SCROLL_X } from '@/constants/table';
import styled from 'styled-components';

const { Text } = Typography;

type MetricTone = 'primary' | 'warning' | 'processing' | 'success' | 'error';

const RolloutOverviewCard = styled(SectionCard)`
    flex-shrink: 0;

    .ant-card-body {
        padding: 16px;
    }
`;

const MetricsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 2px;
    padding: 8px;
    border-radius: 6px;
    background: var(--ant-color-fill-quaternary);

    @media (max-width: 700px) {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    @media (max-width: 480px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
`;

const MetricItem = styled.div<{ $tone: MetricTone }>`
    --metric-color: ${({ $tone }) => {
        switch ($tone) {
            case 'warning': return 'var(--ant-color-warning)';
            case 'processing': return 'var(--ant-color-info)';
            case 'success': return 'var(--ant-color-success)';
            case 'error': return 'var(--ant-color-error)';
            default: return 'var(--ant-color-primary)';
        }
    }};

    display: grid;
    grid-template-columns: 34px minmax(0, 1fr);
    align-items: center;
    gap: 10px;
    min-width: 0;
    padding: 10px 12px;

    .metric-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border-radius: 6px;
        color: var(--metric-color);
        background: color-mix(in srgb, var(--metric-color) 12%, transparent);
        font-size: 17px;
    }

    .metric-label {
        display: block;
        overflow: hidden;
        color: var(--ant-color-text-secondary);
        font-size: 12px;
        line-height: 1.35;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .metric-value {
        display: block;
        margin-top: 2px;
        color: var(--ant-color-text);
        font-size: 22px;
        font-weight: 600;
        line-height: 1.2;
    }
`;

const ProgressPanel = styled.div`
    margin-top: 16px;

    .progress-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 8px;
    }

    .progress-count {
        flex: 0 0 auto;
        color: var(--ant-color-text-secondary);
        font-size: 12px;
        font-variant-numeric: tabular-nums;
    }

    .ant-progress {
        margin: 0;
    }
`;

const MetaGrid = styled.dl`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px 24px;
    margin: 18px 0 0;
    padding-top: 16px;
    border-top: 1px solid var(--ant-color-border-secondary);

    .meta-item {
        min-width: 0;
        margin: 0;
    }

    .meta-item-wide {
        grid-column: 1 / -1;
    }

    dt {
        margin-bottom: 5px;
        color: var(--ant-color-text-tertiary);
        font-size: 12px;
    }

    dd {
        min-width: 0;
        margin: 0;
        overflow-wrap: anywhere;
        color: var(--ant-color-text);
        font-size: 13px;
        line-height: 1.55;
    }

    .meta-link {
        height: auto;
        padding: 0;
        font-size: 13px;
    }

    @media (max-width: 960px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (max-width: 520px) {
        grid-template-columns: 1fr;
    }
`;

const ProgressCell = styled.div`
    display: grid;
    grid-template-columns: minmax(96px, 1fr) 38px;
    align-items: center;
    gap: 8px;
    min-width: 150px;

    .ant-progress {
        margin: 0;
    }

    .percent {
        color: var(--ant-color-text-secondary);
        font-size: 12px;
        text-align: right;
        font-variant-numeric: tabular-nums;
    }
`;

const GroupsCard = styled(SectionCard)`
    flex-shrink: 0;

    .ant-card-body {
        padding-top: 10px;
    }

    .ant-table-tbody > tr > td {
        height: 40px;
    }
`;

const RolloutDetail: React.FC = () => {
    const { t } = useTranslation(['rollouts', 'common']);
    const message = useMessage();
    const { rolloutId } = useParams<{ rolloutId: string }>();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { role } = useAuthStore();
    const isAdmin = role === 'Admin';
    const notify = useNotification();

    // Modal state for action confirmation
    const [actionModalOpen, setActionModalOpen] = useState(false);
    const [currentAction, setCurrentAction] = useState<RolloutActionType | null>(null);

    const rolloutIdNum = parseInt(rolloutId || '', 10);
    const isValidId = !isNaN(rolloutIdNum) && rolloutIdNum > 0;

    // Fetch rollout details with real-time polling
    const { data: rolloutData, isLoading, error } = useGetRollout(rolloutIdNum, {
        query: {
            enabled: isValidId,
            refetchInterval: (query) => {
                const status = query.state.data?.status?.toLowerCase();
                // Poll every 2 seconds when status is dynamic (creating, starting, running)
                if (['creating', 'starting', 'running', 'paused', 'waiting_for_approval'].includes(status || '')) {
                    return 2000;
                }
                // Poll less frequently for stable states
                return 10000;
            },
            staleTime: 0,
        },
    });

    // Fetch deploy groups with polling for real-time action tracking
    const { data: groupsData, isLoading: groupsLoading } = useGetRolloutGroups(
        rolloutIdNum,
        { limit: 100 },
        {
            query: {
                enabled: isValidId,
                refetchInterval: rolloutData?.status && ['creating', 'starting', 'running', 'paused', 'waiting_for_approval'].includes(rolloutData.status.toLowerCase())
                    ? 2000
                    : 10000,
                staleTime: 0,
            }
        }
    );

    // Mutations
    const startMutation = useStart({
        mutation: {
            onSuccess: () => {
                message.success(t('detail.messages.startSuccess'));
                queryClient.invalidateQueries({ queryKey: getGetRolloutQueryKey(rolloutIdNum) });
                queryClient.invalidateQueries({ queryKey: getGetRolloutGroupsQueryKey(rolloutIdNum) });
            },
            onError: (err) => {
                notify.apiError(err);
            },
        },
    });

    const pauseMutation = usePause({
        mutation: {
            onSuccess: () => {
                message.success(t('detail.messages.pauseSuccess'));
                queryClient.invalidateQueries({ queryKey: getGetRolloutQueryKey(rolloutIdNum) });
                queryClient.invalidateQueries({ queryKey: getGetRolloutGroupsQueryKey(rolloutIdNum) });
            },
            onError: (err) => {
                notify.apiError(err);
            },
        },
    });

    const resumeMutation = useResume({
        mutation: {
            onSuccess: () => {
                message.success(t('detail.messages.resumeSuccess'));
                queryClient.invalidateQueries({ queryKey: getGetRolloutQueryKey(rolloutIdNum) });
                queryClient.invalidateQueries({ queryKey: getGetRolloutGroupsQueryKey(rolloutIdNum) });
            },
            onError: (err) => {
                notify.apiError(err);
            },
        },
    });

    const approveMutation = useApprove({
        mutation: {
            onSuccess: () => {
                message.success(t('detail.messages.approveSuccess'));
                queryClient.invalidateQueries({ queryKey: getGetRolloutQueryKey(rolloutIdNum) });
                queryClient.invalidateQueries({ queryKey: getGetRolloutGroupsQueryKey(rolloutIdNum) });
            },
            onError: (err) => {
                notify.apiError(err);
            },
        },
    });

    const denyMutation = useDeny({
        mutation: {
            onSuccess: () => {
                message.success(t('detail.messages.denySuccess'));
                queryClient.invalidateQueries({ queryKey: getGetRolloutQueryKey(rolloutIdNum) });
                queryClient.invalidateQueries({ queryKey: getGetRolloutGroupsQueryKey(rolloutIdNum) });
            },
            onError: (err) => {
                notify.apiError(err);
            },
        },
    });

    // Modal handlers
    const openActionModal = (action: RolloutActionType) => {
        setCurrentAction(action);
        setActionModalOpen(true);
    };

    const closeActionModal = () => {
        setActionModalOpen(false);
        setCurrentAction(null);
    };

    const handleActionConfirm = () => {
        if (!rolloutIdNum || !currentAction) return;

        switch (currentAction) {
            case 'start':
                startMutation.mutate({ rolloutId: rolloutIdNum });
                break;
            case 'pause':
                pauseMutation.mutate({ rolloutId: rolloutIdNum });
                break;
            case 'resume':
                resumeMutation.mutate({ rolloutId: rolloutIdNum });
                break;
            default:
                break;
        }
        closeActionModal();
    };

    // Handlers
    const handleStart = () => openActionModal('start');
    const handlePause = () => openActionModal('pause');
    const handleResume = () => openActionModal('resume');

    const handleApprove = () => {
        if (rolloutIdNum) {
            approveMutation.mutate({ rolloutId: rolloutIdNum });
        }
    };

    const handleDeny = () => {
        if (rolloutIdNum) {
            denyMutation.mutate({ rolloutId: rolloutIdNum });
        }
    };

    // Retry mutation
    const retryMutation = useRetryRollout({
        mutation: {
            onSuccess: () => {
                message.success(t('detail.messages.retrySuccess'));
                queryClient.invalidateQueries({ queryKey: getGetRolloutQueryKey(rolloutIdNum) });
                queryClient.invalidateQueries({ queryKey: getGetRolloutGroupsQueryKey(rolloutIdNum) });
            },
            onError: (err) => {
                notify.apiError(err);
            },
        },
    });

    // Delete mutation
    const deleteMutation = useDelete({
        mutation: {
            onSuccess: () => {
                message.success(t('detail.messages.deleteSuccess'));
                navigate('/rollouts');
            },
            onError: (err) => {
                notify.apiError(err);
            },
        },
    });

    const handleRetry = () => {
        if (rolloutIdNum) {
            retryMutation.mutate({ rolloutId: rolloutIdNum });
        }
    };

    const handleDelete = () => {
        if (rolloutIdNum) {
            deleteMutation.mutate({ rolloutId: rolloutIdNum });
        }
    };

    // Handle invalid ID
    if (!isValidId) {
        return (
            <PageLayout>
                <Alert
                    type="error"
                    message={t('detail.notFound')}
                    description={t('detail.invalidId')}
                    action={
                        <Button onClick={() => navigate('/rollouts')}>
                            {t('detail.backToRollouts')}
                        </Button>
                    }
                />
            </PageLayout>
        );
    }

    if (error || (!isLoading && !rolloutData)) {
        return (
            <PageLayout>
                <Alert
                    type="error"
                    message={t('detail.notFound')}
                    description={t('detail.notFoundDesc')}
                    action={
                        <Button onClick={() => navigate('/rollouts')}>
                            {t('detail.backToRollouts')}
                        </Button>
                    }
                />
            </PageLayout>
        );
    }

    const totalTargets = rolloutData?.totalTargets || 0;
    const statusPerTarget = rolloutData?.totalTargetsPerStatus as Record<string, number> || {};
    const finishedTargets = statusPerTarget.finished || 0;
    const errorTargets = statusPerTarget.error || 0;
    const runningTargets = statusPerTarget.running || 0;
    const pendingTargets = (statusPerTarget.notstarted || 0) + (statusPerTarget.scheduled || 0);

    const canStart = isAdmin && rolloutData?.status === 'ready';
    const canPause = isAdmin && rolloutData?.status === 'running';
    const canResume = isAdmin && rolloutData?.status === 'paused';
    const canApprove = isAdmin && rolloutData?.status === 'waiting_for_approval';
    // hawkBit only allows POST …/retry when rollout status is FINISHED; API has no rollout "error" state (failed targets are in totalTargetsPerStatus.error).
    const canRetry = isAdmin && rolloutData?.status === 'finished' && errorTargets > 0;
    const canDelete = isAdmin && ['ready', 'finished', 'error'].includes(rolloutData?.status || '');

    // Calculate overall progress
    // If rollout is finished, always show 100%
    const overallProgress = rolloutData?.status === 'finished'
        ? 100
        : (totalTargets > 0 ? Math.round((finishedTargets / totalTargets) * 100) : 0);

    const groupColumns: TableProps<MgmtRolloutGroup>['columns'] = [
        {
            title: t('columns.id'),
            dataIndex: 'id',
            key: 'id',
            width: TABLE_COLUMN_WIDTH.id,
            responsive: ['lg'],
        },
        {
            title: t('columns.name'),
            dataIndex: 'name',
            key: 'name',
            width: 160,
            ellipsis: true,
        },
        {
            title: t('columns.status'),
            dataIndex: 'status',
            key: 'status',
            width: TABLE_COLUMN_WIDTH.status,
            render: (status: string) => (
                <StatusTag status={status} />
            ),
        },
        {
            title: t('columns.totalTargets'),
            key: 'totalTargets',
            width: TABLE_COLUMN_WIDTH.number,
            responsive: ['sm'],
            render: (_, record) => (record as unknown as { totalTargets?: number }).totalTargets || 0,
        },
        {
            title: t('columns.progress'),
            key: 'progress',
            width: TABLE_COLUMN_WIDTH.progress,
            responsive: ['sm'],
            render: (_, record) => {
                const rec = record as unknown as {
                    totalTargets?: number;
                    totalTargetsPerStatus?: Record<string, number>;
                    status?: string;
                };
                const total = rec.totalTargets || 0;
                const finished = rec.totalTargetsPerStatus?.finished || 0;
                let percent = total > 0 ? Math.round((finished / total) * 100) : 0;

                if (rec.status === 'finished') {
                    percent = 100;
                }
                const errors = rec.totalTargetsPerStatus?.error || 0;
                return (
                    <ProgressCell>
                        <Progress percent={percent} size="small" showInfo={false} status={errors > 0 ? 'exception' : 'normal'} />
                        <span className="percent">{percent}%</span>
                    </ProgressCell>
                );
            },
        },
        {
            title: t('detail.labels.errorTargets'),
            key: 'errors',
            width: TABLE_COLUMN_WIDTH.number,
            responsive: ['lg'],
            render: (_, record) => {
                const rec = record as unknown as { totalTargetsPerStatus?: Record<string, number> };
                const errors = rec.totalTargetsPerStatus?.error || 0;
                return <Text type={errors > 0 ? 'danger' : 'secondary'} strong={errors > 0}>{errors}</Text>;
            },
        },
    ];

    const deployGroups = [...(groupsData?.content || [])].sort((left, right) => {
        const leftErrors = (left as unknown as { totalTargetsPerStatus?: Record<string, number> }).totalTargetsPerStatus?.error || 0;
        const rightErrors = (right as unknown as { totalTargetsPerStatus?: Record<string, number> }).totalTargetsPerStatus?.error || 0;
        return rightErrors - leftErrors;
    });

    const summaryMetrics: Array<{
        key: string;
        label: string;
        value: number;
        tone: MetricTone;
        icon: React.ReactNode;
    }> = [
        {
            key: 'total',
            label: t('detail.labels.totalTargets'),
            value: totalTargets,
            tone: 'primary',
            icon: <DeploymentUnitOutlined />,
        },
        {
            key: 'pending',
            label: t('detail.labels.pendingTargets'),
            value: pendingTargets,
            tone: 'warning',
            icon: <ClockCircleOutlined />,
        },
        {
            key: 'running',
            label: t('detail.labels.runningTargets'),
            value: runningTargets,
            tone: 'processing',
            icon: <SyncOutlined spin={runningTargets > 0} />,
        },
        {
            key: 'finished',
            label: t('detail.labels.finishedTargets'),
            value: finishedTargets,
            tone: 'success',
            icon: <CheckCircleOutlined />,
        },
        {
            key: 'error',
            label: t('detail.labels.errorTargets'),
            value: errorTargets,
            tone: 'error',
            icon: <CloseCircleOutlined />,
        },
    ];

    const headerActions = (
        <Space wrap>
            {canStart && (
                <Button
                    type="primary"
                    icon={<PlayCircleOutlined />}
                    onClick={handleStart}
                    loading={startMutation.isPending}
                >
                    {t('detail.controls.start')}
                </Button>
            )}
            {canPause && (
                <Button
                    icon={<PauseCircleOutlined />}
                    onClick={handlePause}
                    loading={pauseMutation.isPending}
                >
                    {t('detail.controls.pause')}
                </Button>
            )}
            {canResume && (
                <Button
                    icon={<CaretRightOutlined />}
                    onClick={handleResume}
                    loading={resumeMutation.isPending}
                >
                    {t('detail.controls.resume')}
                </Button>
            )}
            {canApprove && (
                <>
                    <Button
                        type="primary"
                        icon={<CheckCircleOutlined />}
                        onClick={handleApprove}
                        loading={approveMutation.isPending}
                    >
                        {t('detail.controls.approve')}
                    </Button>
                    <Button
                        danger
                        icon={<CloseCircleOutlined />}
                        onClick={handleDeny}
                        loading={denyMutation.isPending}
                    >
                        {t('detail.controls.deny')}
                    </Button>
                </>
            )}
            {canDelete && (
                <Popconfirm
                    title={t('detail.controls.deleteConfirm')}
                    description={t('detail.controls.deleteDesc')}
                    onConfirm={handleDelete}
                >
                    <Button
                        danger
                        icon={<DeleteOutlined />}
                        loading={deleteMutation.isPending}
                    >
                        {t('detail.controls.delete')}
                    </Button>
                </Popconfirm>
            )}
        </Space>
    );

    if (error) {
        return (
            <PageLayout>
                <Alert
                    type="error"
                    message={t('detail.notFound')}
                    description={t('detail.notFoundDesc')}
                    action={
                        <Button onClick={() => navigate('/rollouts')}>
                            {t('detail.backToRollouts')}
                        </Button>
                    }
                />
            </PageLayout>
        );
    }

    return (
        <StandardDetailLayout
            fullHeight={false}
            breadcrumbs={[
                { label: t('list.title'), path: '/rollouts' },
                { label: rolloutData?.name || rolloutId || '' },
            ]}
            title={rolloutData?.name || rolloutId}
            description={t('detail.description')}
            status={rolloutData?.status}
            backLabel={t('detail.back')}
            onBack={() => navigate('/rollouts')}
            actions={headerActions}
            loading={isLoading}
            useCardWrapper={false}
        >
            {errorTargets > 0 && (
                <Alert
                    type="error"
                    showIcon
                    title={t('detail.risk.failedTitle', { count: errorTargets })}
                    description={t('detail.risk.failedDescription')}
                    action={canRetry ? (
                        <Button
                            danger
                            icon={<ReloadOutlined />}
                            onClick={handleRetry}
                            loading={retryMutation.isPending}
                        >
                            {t('detail.controls.retry')}
                        </Button>
                    ) : undefined}
                    style={{ marginBottom: 16 }}
                />
            )}

            {rolloutData?.status === 'waiting_for_approval' && (
                <Alert
                    type="warning"
                    showIcon
                    title={t('detail.risk.approvalTitle')}
                    description={t('detail.risk.approvalDescription', { count: totalTargets })}
                    style={{ marginBottom: 16 }}
                />
            )}

            {rolloutData?.status === 'paused' && (
                <Alert
                    type="info"
                    showIcon
                    title={t('detail.risk.pausedTitle')}
                    description={t('detail.risk.pausedDescription')}
                    style={{ marginBottom: 16 }}
                />
            )}

            {isAdmin && !canStart && !canPause && !canResume && !canApprove && !canRetry && !canDelete && (
                <SectionCard style={{ marginBottom: 16 }}>
                    <Text type="secondary">{t('detail.noActions')}</Text>
                </SectionCard>
            )}

            <RolloutOverviewCard title={t('detail.overviewTitle')} loading={isLoading} style={{ marginBottom: 16 }}>
                <MetricsGrid>
                    {summaryMetrics.map((metric) => (
                        <MetricItem key={metric.key} $tone={metric.tone}>
                            <span className="metric-icon" aria-hidden="true">{metric.icon}</span>
                            <span>
                                <span className="metric-label">{metric.label}</span>
                                <span className="metric-value">{metric.value}</span>
                            </span>
                        </MetricItem>
                    ))}
                </MetricsGrid>

                <ProgressPanel>
                    <div className="progress-heading">
                        <Text strong>{t('detail.labels.overallProgress')}</Text>
                        <span className="progress-count">
                            {t('detail.progressCount', { finished: finishedTargets, total: totalTargets })}
                        </span>
                    </div>
                    <Progress
                        percent={overallProgress}
                        status={errorTargets > 0 ? 'exception' : 'normal'}
                        showInfo={false}
                    />
                </ProgressPanel>

                <MetaGrid>
                    <div className="meta-item">
                        <dt>{t('detail.labels.id')}</dt>
                        <dd>{rolloutData?.id}</dd>
                    </div>
                    <div className="meta-item">
                        <dt>{t('detail.labels.distributionSet')}</dt>
                        <dd>
                            {rolloutData?.distributionSetId ? (
                                <Button
                                    className="meta-link"
                                    type="link"
                                    onClick={() => navigate(`/distributions/${rolloutData.distributionSetId}`)}
                                >
                                    #{rolloutData.distributionSetId}
                                </Button>
                            ) : '-'}
                        </dd>
                    </div>
                    <div className="meta-item">
                        <dt>{t('detail.labels.createdAt')}</dt>
                        <dd>
                        {rolloutData?.createdAt
                            ? dayjs(rolloutData.createdAt).format('YYYY-MM-DD HH:mm:ss')
                            : '-'}
                        </dd>
                    </div>
                    <div className="meta-item">
                        <dt>{t('detail.labels.lastModified')}</dt>
                        <dd>
                        {rolloutData?.lastModifiedAt
                            ? dayjs(rolloutData.lastModifiedAt).format('YYYY-MM-DD HH:mm:ss')
                            : '-'}
                        </dd>
                    </div>
                    {rolloutData?.description && (
                        <div className="meta-item meta-item-wide">
                            <dt>{t('detail.labels.description')}</dt>
                            <dd>{rolloutData.description}</dd>
                        </div>
                    )}
                </MetaGrid>
            </RolloutOverviewCard>

            <GroupsCard
                title={(
                    <Space size={6}>
                        <span>{t('detail.deployGroupsTitle')}</span>
                        <Text type="secondary">({deployGroups.length})</Text>
                    </Space>
                )}
                loading={groupsLoading}
            >
                <Table
                    dataSource={deployGroups}
                    columns={groupColumns}
                    rowKey="id"
                    pagination={false}
                    locale={{ emptyText: t('detail.emptyGroups') }}
                    scroll={{ x: TABLE_SCROLL_X }}
                    size="middle"
                    tableLayout="fixed"
                />
            </GroupsCard>

            {/* Action Confirmation Modal */}
            {currentAction && (
                <RolloutActionConfirmModal
                    open={actionModalOpen}
                    actionType={currentAction}
                    rolloutName={rolloutData?.name || ''}
                    targetCount={totalTargets}
                    loading={
                        currentAction === 'start' ? startMutation.isPending :
                            currentAction === 'pause' ? pauseMutation.isPending :
                                currentAction === 'resume' ? resumeMutation.isPending : false
                    }
                    onConfirm={handleActionConfirm}
                    onCancel={closeActionModal}
                />
            )}
        </StandardDetailLayout>
    );
};

export default RolloutDetail;

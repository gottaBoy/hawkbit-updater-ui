import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Descriptions,
    Button,
    Space,
    Typography,
    Table,
    Progress,
    Alert,
    Popconfirm,
    message,
    Row,
    Col,
    Statistic,
} from 'antd';
import {
    PlayCircleOutlined,
    PauseCircleOutlined,
    CaretRightOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    ReloadOutlined,
    DeleteOutlined,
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

const { Text } = Typography;

const RolloutDetail: React.FC = () => {
    const { t } = useTranslation(['rollouts', 'common']);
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
        },
        {
            title: t('columns.name'),
            dataIndex: 'name',
            key: 'name',
            width: TABLE_COLUMN_WIDTH.name,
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
            render: (_, record) => (record as unknown as { totalTargets?: number }).totalTargets || 0,
        },
        {
            title: t('columns.progress'),
            key: 'progress',
            width: TABLE_COLUMN_WIDTH.progress,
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
                return <Progress percent={percent} size="small" status={errors > 0 ? 'exception' : 'normal'} />;
            },
        },
        {
            title: t('detail.labels.errorTargets'),
            key: 'errors',
            width: TABLE_COLUMN_WIDTH.number,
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
            fullHeight={true}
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

            <SectionCard title={t('detail.overviewTitle')} loading={isLoading} style={{ marginBottom: 16 }}>
                <Row gutter={[16, 16]}>
                    <Col xs={12} md={8}>
                        <Statistic title={t('detail.labels.totalTargets')} value={totalTargets} />
                    </Col>
                    <Col xs={12} md={8}>
                        <Statistic title={t('detail.labels.finishedTargets')} value={finishedTargets} />
                    </Col>
                    <Col xs={12} md={8}>
                        <Statistic
                            title={t('detail.labels.errorTargets')}
                            value={errorTargets}
                            styles={errorTargets > 0 ? { content: { color: 'var(--ant-color-error)' } } : undefined}
                        />
                    </Col>
                </Row>

                <div style={{ marginTop: 16 }}>
                    <Text type="secondary">{t('detail.labels.overallProgress')}</Text>
                    <Progress
                        percent={overallProgress}
                        status={errorTargets > 0 ? 'exception' : 'normal'}
                        style={{ marginTop: 8 }}
                    />
                </div>

                <Descriptions bordered column={2} style={{ marginTop: 16 }}>
                    <Descriptions.Item label={t('detail.labels.id')}>{rolloutData?.id}</Descriptions.Item>
                    <Descriptions.Item label={t('detail.labels.name')}>{rolloutData?.name}</Descriptions.Item>
                    <Descriptions.Item label={t('detail.labels.status')}>
                        <StatusTag status={rolloutData?.status} />
                    </Descriptions.Item>
                    <Descriptions.Item label={t('detail.labels.createdAt')}>
                        {rolloutData?.createdAt
                            ? dayjs(rolloutData.createdAt).format('YYYY-MM-DD HH:mm:ss')
                            : '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('detail.labels.lastModified')} span={2}>
                        {rolloutData?.lastModifiedAt
                            ? dayjs(rolloutData.lastModifiedAt).format('YYYY-MM-DD HH:mm:ss')
                            : '-'}
                    </Descriptions.Item>
                    {rolloutData?.description && (
                        <Descriptions.Item label={t('detail.labels.description')} span={2}>
                            {rolloutData.description}
                        </Descriptions.Item>
                    )}
                </Descriptions>
            </SectionCard>

            <SectionCard title={t('detail.deployGroupsTitle')} loading={groupsLoading}>
                <Table
                    dataSource={deployGroups}
                    columns={groupColumns}
                    rowKey="id"
                    pagination={false}
                    locale={{ emptyText: t('detail.emptyGroups') }}
                    scroll={{ x: TABLE_SCROLL_X }}
                />
            </SectionCard>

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

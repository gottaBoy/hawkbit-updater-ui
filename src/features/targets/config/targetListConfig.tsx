/**
 * Unified Target List Configuration
 * Single source of truth for columns, filters, and sorting
 */

import { Tag, Space, Tooltip, Button, Typography } from 'antd';
import { Link } from 'react-router-dom';
import {
    EyeOutlined,
    DeleteOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    SyncOutlined,
    ExclamationCircleOutlined,
    CopyOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from '@/types/rc-table';
import type { MgmtTarget, MgmtTargetType, MgmtTag } from '@/api/generated/model';
import dayjs from 'dayjs';
import { isTargetOnline } from '@/entities';
import { TargetTagsCell } from '../components/TargetTagsCell';
import { TargetTypeCell } from '../components/TargetTypeCell';
import { InstalledModulesCell } from '../components/InstalledModulesCell';
import { StatusIndicator } from '../components/StatusIndicator';
import { Highlighter } from '@/components/common/Highlighter';
import { TABLE_COLUMN_WIDTH } from '@/constants/table';

const { Text } = Typography;

import { COLUMN_CONFIG, ALLOWED_SORT_FIELDS, type ColumnConfig } from '../types/columnConfig';

// Helper functions
const getUpdateStatusTag = (updateStatus: string | undefined, t: (key: string) => string) => {
    switch (updateStatus) {
        case 'in_sync':
            return <Tag icon={<CheckCircleOutlined />} color="success">{t('status.inSync')}</Tag>;
        case 'pending':
            return <Tag icon={<SyncOutlined spin />} color="processing">{t('status.pending')}</Tag>;
        case 'error':
            return <Tag icon={<CloseCircleOutlined />} color="error">{t('status.error')}</Tag>;
        case 'registered':
            return <Tag icon={<ExclamationCircleOutlined />} color="default">{t('status.registered')}</Tag>;
        default:
            return <Tag icon={<ExclamationCircleOutlined />} color="default">{t('status.unknown')}</Tag>;
    }
};

const getInstalledDsInfo = (record: MgmtTarget) => {
    const link = record._links?.installedDS;
    if (!link) return undefined;
    const resolved = Array.isArray(link) ? link[0] : link;
    const id = (resolved as { href?: string })?.href?.split('/').pop();
    const label = (resolved as { name?: string; title?: string })?.name ||
        (resolved as { title?: string })?.title || id;
    return id ? { id, label: label || id } : undefined;
};

export interface GetColumnsOptions {
    t: (key: string, options?: Record<string, unknown>) => string;
    isAdmin: boolean;
    availableTypes: MgmtTargetType[];
    availableTags?: MgmtTag[];
    visibleColumns?: string[];
    alwaysShowActions?: boolean;
    onView: (target: MgmtTarget) => void;
    onDelete: (target: MgmtTarget) => void;
    onCopySecurityToken?: (token: string) => void;
    searchTerm?: string;
}

export const getTargetColumns = ({
    t,
    isAdmin,
    availableTypes,
    availableTags,
    visibleColumns,
    alwaysShowActions = false,
    onView,
    onDelete,
    onCopySecurityToken,
    searchTerm,
}: GetColumnsOptions): ColumnsType<MgmtTarget> => {
    const allColumns: ColumnsType<MgmtTarget> = [
        {
            title: t('table.name'),
            dataIndex: 'name',
            key: 'name',
            sorter: true,
            width: TABLE_COLUMN_WIDTH.name,
            render: (_: string, record) => {
                const displayName = record.name || record.controllerId;
                return (
                <Tooltip title={displayName} placement="topLeft">
                    <Text strong ellipsis style={{ width: '100%', fontSize: 'var(--ant-font-size-sm)', fontFamily: 'var(--font-mono)' }}>
                        <Highlighter text={displayName} search={searchTerm} />
                    </Text>
                </Tooltip>
                );
            },
        },
        {
            title: t('table.ipAddress'),
            dataIndex: 'ipAddress',
            key: 'ipAddress',
            width: TABLE_COLUMN_WIDTH.ipAddress,
            render: (ipAddress: string | undefined) => (
                <Text style={{ fontSize: 'var(--ant-font-size-sm)', fontFamily: 'var(--font-mono)' }}>
                    <Highlighter text={ipAddress} search={searchTerm} />
                </Text>
            ),
        },
        {
            title: t('table.targetType'),
            dataIndex: 'targetTypeName',
            key: 'targetType',
            width: TABLE_COLUMN_WIDTH.type,
            render: (_, record) => {
                const typeColour = availableTypes?.find(tp => tp.id === record.targetType)?.colour;
                return (
                    <TargetTypeCell
                        controllerId={record.controllerId!}
                        currentTypeId={record.targetType}
                        currentTypeName={record.targetTypeName}
                        currentTypeColour={typeColour}
                    />
                );
            },
        },
        {
            title: t('table.tags'),
            key: 'tags',
            width: TABLE_COLUMN_WIDTH.tags,
            render: (_, record) => (
                <TargetTagsCell
                    controllerId={record.controllerId!}
                    availableTags={availableTags}
                />
            ),
        },
        {
            title: t('table.status'),
            key: 'status',
            width: TABLE_COLUMN_WIDTH.status,
            render: (_, record) => (
                <StatusIndicator
                    isOnline={isTargetOnline(record)}
                    neverConnected={!record.pollStatus?.lastRequestAt}
                    t={t}
                />
            ),
        },
        {
            title: t('table.updateStatus'),
            dataIndex: 'updateStatus',
            key: 'updateStatus',
            width: TABLE_COLUMN_WIDTH.type,
            render: (status: string) => getUpdateStatusTag(status, t),
        },
        {
            title: t('table.installedDS'),
            key: 'installedDS',
            width: TABLE_COLUMN_WIDTH.longName,
            render: (_, record) => {
                const dsInfo = getInstalledDsInfo(record);
                return dsInfo ? (
                    <Space orientation="vertical" size={0} style={{ width: '100%', minWidth: 0 }}>
                        <Link to={`/distributions/sets/${dsInfo.id}`}>
                            <Tooltip title={dsInfo.label} placement="topLeft">
                                <Text strong ellipsis style={{ width: '100%', fontSize: 'var(--ant-font-size-sm)' }}>{dsInfo.label}</Text>
                            </Tooltip>
                        </Link>
                        <InstalledModulesCell distributionSetId={Number(dsInfo.id)} />
                    </Space>
                ) : (
                    <Text type="secondary" style={{ fontSize: 'var(--ant-font-size-sm)' }}>-</Text>
                );
            },
        },
        {
            title: t('table.lastControllerRequest'),
            dataIndex: 'lastControllerRequestAt',
            key: 'lastControllerRequestAt',
            sorter: true,
            width: TABLE_COLUMN_WIDTH.dateTime,
            render: (value: number | undefined) =>
                value ? (
                    <Text style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--ant-font-size-sm)' }}>{dayjs(value).format('YYYY-MM-DD HH:mm')}</Text>
                ) : (
                    <Text type="secondary" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--ant-font-size-sm)' }}>-</Text>
                ),
        },
        {
            title: t('table.autoConfirm'),
            dataIndex: 'autoConfirmActive',
            key: 'autoConfirmActive',
            width: TABLE_COLUMN_WIDTH.status,
            render: (value: boolean | undefined) =>
                value ? (
                    <Tag color="green">{t('autoConfirm.enabled')}</Tag>
                ) : (
                    <Tag>{t('autoConfirm.disabled')}</Tag>
                ),
        },
        {
            title: t('table.lastModified'),
            dataIndex: 'lastModifiedAt',
            key: 'lastModifiedAt',
            sorter: true,
            width: TABLE_COLUMN_WIDTH.dateTime,
            render: (value: number | undefined) =>
                value ? (
                    <Text style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--ant-font-size-sm)' }}>{dayjs(value).format('YYYY-MM-DD HH:mm')}</Text>
                ) : (
                    <Text type="secondary" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--ant-font-size-sm)' }}>-</Text>
                ),
        },
        {
            title: t('overview.created', { defaultValue: 'Created' }),
            dataIndex: 'createdAt',
            key: 'createdAt',
            sorter: true,
            width: TABLE_COLUMN_WIDTH.dateTime,
            render: (value: number | undefined) =>
                value ? (
                    <Text style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--ant-font-size-sm)' }}>{dayjs(value).format('YYYY-MM-DD HH:mm')}</Text>
                ) : (
                    <Text type="secondary" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--ant-font-size-sm)' }}>-</Text>
                ),
        },
        {
            title: t('overview.securityToken'),
            dataIndex: 'securityToken',
            key: 'securityToken',
            width: TABLE_COLUMN_WIDTH.token,
            render: (token: string | undefined) =>
                token && isAdmin && onCopySecurityToken ? (
                    <Tooltip title={token}>
                        <Button
                            type="link"
                            size="small"
                            icon={<CopyOutlined />}
                            onClick={() => onCopySecurityToken(token)}
                        >
                            {t('common:actions.copy', { defaultValue: 'Copy' })}
                        </Button>
                    </Tooltip>
                ) : (
                    <Text type="secondary">-</Text>
                ),
        },
        {
            title: t('overview.address'),
            dataIndex: 'address',
            key: 'address',
            width: TABLE_COLUMN_WIDTH.address,
            render: (address: string | undefined) => (
                <Tooltip title={address || undefined} placement="topLeft">
                    <Text ellipsis style={{ width: '100%', fontSize: 'var(--ant-font-size-sm)' }}>{address || '-'}</Text>
                </Tooltip>
            ),
        },
        {
            title: '',
            key: 'actions',
            width: TABLE_COLUMN_WIDTH.actions,
            fixed: 'right',
            render: (_, record) => (
                <Space
                    size="small"
                    className={alwaysShowActions ? '' : 'hover-action-cell'}
                >
                    <Tooltip title={t('actions.viewDetails')}>
                        <Button
                            type="text"
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => onView(record)}
                        />
                    </Tooltip>
                    {isAdmin && (
                        <Tooltip title={t('actions.delete')}>
                            <Button
                                type="text"
                                size="small"
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => onDelete(record)}
                            />
                        </Tooltip>
                    )}
                </Space>
            ),
        },
    ];

    // Filter columns based on visibility
    if (visibleColumns && visibleColumns.length > 0) {
        return allColumns.filter(col =>
            col.key === 'actions' || visibleColumns.includes(col.key as string)
        );
    }

    // Return default visible columns
    const defaultVisibleKeys = COLUMN_CONFIG
        .filter(c => c.defaultVisible)
        .map(c => c.key);

    return allColumns.filter(col =>
        defaultVisibleKeys.includes(col.key as string)
    );
};

export { FILTER_FIELD_CONFIG, type FilterFieldConfig } from '../types/columnConfig';

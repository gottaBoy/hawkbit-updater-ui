import React, { useEffect, useState } from 'react';
import { Modal, Table } from 'antd';
import { useMessage } from '@/hooks/useMessage';
import type { TableProps } from 'antd';
import { useGetSoftwareModules } from '@/api/generated/software-modules/software-modules';
import type { MgmtSoftwareModule } from '@/api/generated/model';
import { Input, Button, Flex } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { TABLE_COLUMN_WIDTH, TABLE_SCROLL_X } from '@/constants/table';

interface AssignModuleModalProps {
    visible: boolean;
    onCancel: () => void;
    onAssign: (moduleIds: number[]) => void;
    isAssigning: boolean;
    excludedModuleIds?: number[];
}

import { useTranslation } from 'react-i18next';

const AssignModuleModal: React.FC<AssignModuleModalProps> = ({
visible,
    onCancel,
    onAssign,
    isAssigning,
    excludedModuleIds = [],
}) => {
    const { t } = useTranslation('distributions');
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
    const message = useMessage();

    const offset = (pagination.current - 1) * pagination.pageSize;

    const {
        data: modulesData,
        isLoading,
        refetch,
    } = useGetSoftwareModules(
        {
            offset,
            limit: pagination.pageSize,
            q: searchQuery || undefined,
        },
        {
            query: {
                enabled: visible,
                staleTime: 0,
                refetchOnMount: 'always',
            },
        }
    );

    useEffect(() => {
        if (!visible) return;
        setSelectedRowKeys([]);
        setSearchQuery('');
        setPagination({ current: 1, pageSize: 10 });
        refetch();
    }, [visible, refetch]);

    const handleSearch = (query: string) => {
        setSearchQuery(query);
        setPagination((prev) => ({ ...prev, current: 1 }));
    };

    const handleOk = () => {
        if (selectedRowKeys.length === 0) {
            message.warning(t('detail.selectModuleWarning'));
            return;
        }
        onAssign(selectedRowKeys as number[]);
        setSelectedRowKeys([]);
    };

    const handleCancel = () => {
        setSelectedRowKeys([]);
        onCancel();
    };

    const onSelectChange = (newSelectedRowKeys: React.Key[]) => {
        setSelectedRowKeys(newSelectedRowKeys);
    };

    const rowSelection = {
        selectedRowKeys,
        onChange: onSelectChange,
        getCheckboxProps: (record: MgmtSoftwareModule) => ({
            disabled: excludedModuleIds.includes(record.id),
        }),
    };

    const columns: TableProps<MgmtSoftwareModule>['columns'] = [
        {
            title: t('list.columns.name'),
            dataIndex: 'name',
            key: 'name',
            width: TABLE_COLUMN_WIDTH.name,
            ellipsis: true,
        },
        {
            title: t('list.columns.version'),
            dataIndex: 'version',
            key: 'version',
            width: TABLE_COLUMN_WIDTH.version,
        },
        {
            title: t('list.columns.type'),
            dataIndex: 'typeName',
            key: 'typeName',
            width: TABLE_COLUMN_WIDTH.type,
            ellipsis: true,
        },
        {
            title: t('list.columns.vendor'),
            dataIndex: 'vendor',
            key: 'vendor',
            width: TABLE_COLUMN_WIDTH.vendor,
            ellipsis: true,
        },
    ];

    return (
        <Modal
            title={t('detail.assignModuleTitle')}
            open={visible}
            onOk={handleOk}
            onCancel={handleCancel}
            confirmLoading={isAssigning}
            width={800}
            destroyOnHidden
        >
            <Flex gap={8} style={{ marginBottom: 16 }}>
                <Input.Search
                    placeholder={t('common:actions.search')}
                    onSearch={handleSearch}
                    allowClear
                    style={{ flex: 1 }}
                />
                <Button
                    icon={<ReloadOutlined />}
                    onClick={() => {
                        setPagination(prev => ({ ...prev, current: 1 }));
                        refetch();
                    }}
                />
            </Flex>
            <Table
                rowSelection={rowSelection}
                columns={columns}
                dataSource={modulesData?.content || []}
                rowKey="id"
                pagination={{
                    ...pagination,
                    total: modulesData?.total || 0,
                    showSizeChanger: true,
                    onChange: (page, pageSize) => setPagination({ current: page, pageSize }),
                }}
                loading={isLoading}
                size="small"
                style={{ marginTop: 16 }}
                scroll={{ x: TABLE_SCROLL_X }}
            />
        </Modal>
    );
};

export default AssignModuleModal;

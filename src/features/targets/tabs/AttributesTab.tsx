import React from 'react';
import { Table, Typography, Skeleton, Empty, Tag } from 'antd';
import type { TableProps } from 'antd';
import type { MgmtTargetAttributes } from '@/api/generated/model';
import { useTranslation } from 'react-i18next';
import { TABLE_COLUMN_WIDTH, TABLE_SCROLL_X } from '@/constants/table';

const { Text } = Typography;

interface AttributesTabProps {
    data: MgmtTargetAttributes | null | undefined;
    loading: boolean;
}

interface AttributeRow {
    key: string;
    value: string;
    category?: string;
}

const parseAttributes = (attributes: MgmtTargetAttributes): AttributeRow[] => {
    const rows: AttributeRow[] = [];

    Object.entries(attributes).forEach(([category, values]) => {
        if (typeof values === 'object' && values !== null) {
            Object.entries(values).forEach(([key, value]) => {
                rows.push({
                    key: `${category}.${key}`,
                    value: String(value),
                    category,
                });
            });
        } else {
            rows.push({
                key: category,
                value: String(values),
            });
        }
    });

    return rows;
};

const AttributesTab: React.FC<AttributesTabProps> = ({ data, loading }) => {
    const { t } = useTranslation('targets');

    if (loading) {
        return <Skeleton active paragraph={{ rows: 6 }} />;
    }

    if (!data || Object.keys(data).length === 0) {
        return <Empty description={t('attributes.noAttributes')} />;
    }

    const rows = parseAttributes(data);

    const columns: TableProps<AttributeRow>['columns'] = [
        {
            title: t('attributes.key'),
            dataIndex: 'key',
            key: 'key',
            width: TABLE_COLUMN_WIDTH.longName,
            render: (text: string) => <Text code>{text}</Text>,
        },
        {
            title: t('attributes.value'),
            dataIndex: 'value',
            key: 'value',
            width: TABLE_COLUMN_WIDTH.description,
            render: (text: string) => (
                <Text copyable style={{ wordBreak: 'break-all', fontFamily: 'var(--font-mono)' }}>
                    {text}
                </Text>
            ),
        },
        {
            title: t('attributes.category'),
            dataIndex: 'category',
            key: 'category',
            width: TABLE_COLUMN_WIDTH.vendor,
            render: (category: string) =>
                category ? <Tag color="blue">{category}</Tag> : '-',
        },
    ];

    return (
        <Table<AttributeRow>
            columns={columns}
            dataSource={rows}
            rowKey="key"
            pagination={rows.length > 10 ? { pageSize: 10 } : false}
            size="middle"
            scroll={{ x: TABLE_SCROLL_X }}
        />
    );
};

export default AttributesTab;

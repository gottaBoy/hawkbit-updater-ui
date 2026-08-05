import React, { useState } from 'react';
import { Breadcrumb, Menu, Card, Grid, Select } from 'antd';
import { AppstoreOutlined, BlockOutlined, UserOutlined, TagOutlined } from '@ant-design/icons';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import TargetTypeList from '@/components/type-management/TargetTypeList';
import DistributionSetTypeList from '@/components/type-management/DistributionSetTypeList';
import SoftwareModuleTypeList from '@/components/type-management/SoftwareModuleTypeList';
import TargetTagList from '@/components/type-management/TargetTagList';
import DistributionSetTagList from '@/components/type-management/DistributionSetTagList';
import { useAuthStore } from '@/stores/useAuthStore';
import { PageHeader, PageLayout, FullHeightSectionCard } from '@/components/patterns';
import styled from 'styled-components';

const TypeManagementBody = styled.div`
    display: flex;
    gap: var(--ant-margin-md, 16px);
    flex: 1;
    min-height: 0;
    min-width: 0;

    @media (max-width: 768px) {
        flex-direction: column;
        gap: 12px;
    }
`;

const TypeMenuCard = styled(Card)`
    width: 250px;
    height: fit-content;
    flex: 0 0 250px;

    @media (max-width: 768px) {
        width: 100%;
        flex: none;

        .ant-card-body {
            padding: 12px;
        }
    }
`;

const TypeContentCard = styled(FullHeightSectionCard)`
    min-width: 0;

    @media (max-width: 768px) {
        width: 100%;
        min-height: 480px;
        flex: none;
    }
`;

const TypeManagement: React.FC = () => {
    const { t } = useTranslation(['system', 'distributions', 'common', 'targets']);
    const { role } = useAuthStore();
    const isAdmin = role === 'Admin';
    const [activeTab, setActiveTab] = useState('target-types');
    const screens = Grid.useBreakpoint();
    const isCompact = !screens.lg;

    // Admin only access
    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    const menuItems: import('antd').MenuProps['items'] = [
        {
            key: 'types-grp',
            label: t('common:nav.types'),
            type: 'group',
            children: [
                {
                    key: 'target-types',
                    icon: <UserOutlined />,
                    label: t('system:typeManagement.targetTypes'),
                },
                {
                    key: 'ds-types',
                    icon: <AppstoreOutlined />,
                    label: t('system:typeManagement.distributionSetTypes'),
                },
                {
                    key: 'sw-types',
                    icon: <BlockOutlined />,
                    label: t('system:typeManagement.softwareModuleTypes'),
                },
            ],
        },
        {
            key: 'tags-grp',
            label: t('common:nav.tags'),
            type: 'group',
            children: [
                {
                    key: 'target-tags',
                    icon: <TagOutlined />,
                    label: t('targets:tagManagement.title'),
                },
                {
                    key: 'ds-tags',
                    icon: <TagOutlined />,
                    label: t('distributions:tagManagement.title'),
                },
            ],
        },
    ];

    const mobileTypeOptions = menuItems.reduce<Array<{ value: string; label: React.ReactNode }>>((options, group) => {
        if (!group || !('children' in group) || !group.children) return options;
        group.children.forEach(item => {
            if (!item || !('key' in item) || item.key === undefined || !('label' in item)) return;
            options.push({ value: String(item.key), label: item.label });
        });
        return options;
    }, []);

    const renderContent = () => {
        switch (activeTab) {
            case 'target-types': return <TargetTypeList standalone={false} />;
            case 'ds-types': return <DistributionSetTypeList standalone={false} />;
            case 'sw-types': return <SoftwareModuleTypeList standalone={false} />;
            case 'target-tags': return <TargetTagList standalone={false} />;
            case 'ds-tags': return <DistributionSetTagList standalone={false} />;
            default: return <TargetTypeList standalone={false} />;
        }
    };

    return (
        <PageLayout fullHeight>
            <Breadcrumb
                items={[
                    {
                        title: <Link to="/">{t('common:nav.home')}</Link>,
                    },
                    {
                        title: t('common:nav.system'),
                    },
                    {
                        title: t('typeManagement.title'),
                    },
                ]}
            />

            <PageHeader
                title={t('typeManagement.title')}
                description={t('typeManagement.description')}
                compact
            />

            <TypeManagementBody>
                <TypeMenuCard styles={{ body: { padding: 0 } }}>
                    {isCompact ? (
                        <Select
                            aria-label={t('typeManagement.title')}
                            value={activeTab}
                            onChange={setActiveTab}
                            options={mobileTypeOptions}
                            style={{ width: '100%' }}
                        />
                    ) : (
                        <Menu
                            mode="inline"
                            selectedKeys={[activeTab]}
                            onClick={({ key }) => setActiveTab(key)}
                            items={menuItems}
                            style={{ borderRight: 'none' }}
                        />
                    )}
                </TypeMenuCard>

                <TypeContentCard>
                    {renderContent()}
                </TypeContentCard>
            </TypeManagementBody>
        </PageLayout>
    );
};

export default TypeManagement;

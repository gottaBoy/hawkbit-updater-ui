import React from 'react';
import { Menu, Button, Drawer, type MenuProps } from 'antd';
import { MenuOutlined } from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PageHeader, PageLayout } from '@/components/patterns';
import styled from 'styled-components';

interface SidebarLayoutProps {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    description?: React.ReactNode;
    actions?: React.ReactNode;
    items: MenuProps['items'];
    children?: React.ReactNode;
}

const LayoutContainer = styled.div<{ $gap: number }>`
    display: flex;
    gap: ${(props) => props.$gap}px;
    flex: 1;
    min-height: 0;
`;

const ContentArea = styled.div`
    display: flex;
    flex: 1;
    min-width: 0;
    min-height: 0;
    flex-direction: column;
    gap: 8px;
    overflow: hidden;
`;

const SidebarNav = styled.nav`
    width: 168px;
    height: fit-content;
    flex-shrink: 0;
    border-right: 1px solid var(--ant-color-border-secondary);
    padding: 2px 0 0 0;

    .ant-menu {
        border-right: none;
        font-size: 13px;
        background: transparent;
    }

    .ant-menu-item {
        width: 100%;
        height: 36px;
        line-height: 36px;
        margin-block: 2px;
        margin-inline: 0;
        padding-inline: 10px !important;
    }

    @media (max-width: 768px) {
        display: none;
    }
`;

const MobileSectionButton = styled(Button)`
    display: none;

    @media (max-width: 768px) {
        display: inline-flex;
        width: 32px;
        height: 32px;
        padding: 0;
    }
`;

export const SidebarLayout: React.FC<SidebarLayoutProps> = ({
    title,
    subtitle,
    description,
    actions,
    items,
    children
}) => {
    const { t } = useTranslation('common');
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = React.useState(false);

    // Find the current selected key based on the path
    const getSelectedKey = () => {
        const path = location.pathname;
        const matchingItem = items?.find((item) => {
            if (!item || typeof item.key !== 'string') return false;
            return path === item.key || path.startsWith(`${item.key}/`);
        });
        return (matchingItem?.key as string) || '';
    };

    const selectedKey = getSelectedKey();
    const handleNavigate = (key: string) => {
        setMobileOpen(false);
        navigate(key);
    };

    return (
        <PageLayout fullHeight>
            <PageHeader
                title={title}
                subtitle={subtitle}
                description={description}
                actions={actions}
                compact
                extra={(
                    <MobileSectionButton
                        type="default"
                        size="small"
                        icon={<MenuOutlined />}
                        aria-label={t('accessibility.sectionNavigation')}
                        title={t('accessibility.sectionNavigation')}
                        onClick={() => setMobileOpen(true)}
                    />
                )}
            />

            <LayoutContainer $gap={16}>
                <SidebarNav aria-label={t('accessibility.sectionNavigation')} data-ui="section-navigation">
                    <Menu
                        mode="inline"
                        selectedKeys={selectedKey ? [selectedKey] : []}
                        onClick={({ key }) => handleNavigate(key)}
                        items={items}
                    />
                </SidebarNav>

                <ContentArea>
                    {children}
                </ContentArea>
            </LayoutContainer>

            <Drawer
                title={title}
                placement="left"
                size={280}
                open={mobileOpen}
                onClose={() => setMobileOpen(false)}
                styles={{ body: { padding: 8 } }}
            >
                <Menu
                    mode="inline"
                    selectedKeys={selectedKey ? [selectedKey] : []}
                    onClick={({ key }) => handleNavigate(key)}
                    items={items}
                />
            </Drawer>
        </PageLayout>
    );
};

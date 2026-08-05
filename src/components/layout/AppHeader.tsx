import React from 'react';
import { Layout, Avatar, Typography, Dropdown, Divider, Badge, Menu, Drawer, type MenuProps, Popover, Button } from 'antd';
import { UserOutlined, LogoutOutlined, SettingOutlined, EditOutlined, BellOutlined, MenuOutlined } from '@ant-design/icons';
import {
    MdDashboard,
    MdDevices,
    MdInventory,
    MdRocketLaunch,
    MdAssignment,
    MdExtension,
} from 'react-icons/md';
import styled from 'styled-components';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher, ThemeSwitcher } from '@/components/common';
import { AppSearchBar } from './AppSearchBar';
import { useThemeStore } from '@/stores/useThemeStore';
import { UISettingsModal } from '@/components/modals';
import { useNotificationStore } from '@/stores/useNotificationStore';
import { NotificationPopover } from '@/components/common/NotificationPopover';

const { Header } = Layout;
const { Text } = Typography;

const StyledHeader = styled(Header)`
    padding: 0 16px;
    height: 52px;
    line-height: normal;
    background: var(--ant-color-bg-container);
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--border-color);
    position: sticky;
    top: 0;
    z-index: 100;
    box-shadow: none;

    @media (max-width: 1220px) {
        padding: 0 12px;
    }

    @media (max-width: 640px) {
        height: 52px;

        .ant-input-search {
            width: 32px;

            .ant-input {
                width: 0;
                padding-inline: 0;
                border: 0;
                opacity: 0;
            }

            .ant-input-group-addon,
            .ant-input-search-button {
                width: 32px;
                padding: 0;
            }
        }
    }
`;

const HeaderLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 16px;
    flex: 1;
    min-width: 0;

    @media (max-width: 640px) {
        flex: 0 0 auto;
        gap: 8px;
    }
`;

const HeaderRight = styled.div`
    display: flex;
    align-items: center;
    gap: 6px;

    @media (max-width: 640px) {
        gap: 2px;

        > .ant-divider {
            display: none;
        }

        > div:first-child {
            margin-right: 0 !important;
        }
    }
`;

const MobileMenuButton = styled(Button)`
    display: none;

    @media (max-width: 1220px) {
        display: inline-flex;
        flex: 0 0 auto;
    }
`;

const LogoContainer = styled.div`
    display: flex;
    align-items: center;
    flex: 0 0 auto;
    gap: 8px;
    cursor: pointer;
    transition: background-color var(--transition-fast) ease;
    padding: 4px 6px;
    border-radius: 6px;
    margin-left: -4px;
  
  &:hover {
    background: rgba(var(--color-primary-rgb), 0.08);
    transform: none;
  }
  
  &:active {
    transform: translateY(0);
  }
  
  .logo-icon {
    width: 30px;
    height: 30px;
    background: var(--ant-color-primary);
    border-radius: 7px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 19px;
    font-weight: 700;
    box-shadow: none;
    transition: background-color 0.2s ease;
  }
  
  &:hover .logo-icon {
    background: var(--ant-color-primary-hover);
  }
  
  .logo-text {
    font-size: 1.05rem;
    font-weight: 700;
    letter-spacing: 0;
    color: var(--ant-color-text);
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .version-badge {
    font-size: 0.65rem;
    font-weight: 600;
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--ant-color-primary-bg);
    color: var(--ant-color-primary);
    border: 1px solid var(--ant-color-primary-border);
  }

  .custom-logo {
    height: 34px;
    width: auto;
    max-width: 180px;
    object-fit: contain;
  }

  @media (max-width: 640px) {
    padding: 6px 4px;

    .logo-text,
    .version-badge {
      display: none;
    }
  }
`;

const StyledMenu = styled(Menu)`
    flex: 1;
    border-bottom: none !important;
    background: transparent !important;
    margin-left: 4px;
    font-weight: 500;
    font-size: 14px;
    line-height: 52px;
    
    .ant-menu-item, .ant-menu-submenu {
        top: 0 !important;
        margin-bottom: 0 !important;
        padding: 0 12px !important;
        height: 52px !important;
        line-height: 52px !important;
        
        &::after {
            bottom: 0 !important;
            border-bottom-width: 2px !important;
            border-radius: 3px 3px 0 0;
        }
    }
    
    .ant-menu-item:hover, .ant-menu-submenu:hover {
        background: rgba(var(--color-primary-rgb), 0.06) !important;
    }

    @media (max-width: 1220px) {
        display: none;
    }
`;

const SettingsGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 2px;
    background: var(--ant-color-fill-quaternary);
    border-radius: 6px;
    border: 1px solid var(--ant-color-border-secondary);
`;

const HeaderDivider = styled(Divider)`
    && {
        height: 24px;
        margin: 0 6px;
        border-color: var(--ant-color-border-secondary);
    }
`;

const UserSection = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 8px 4px 10px;
    background: var(--ant-color-fill-quaternary);
    border: 1px solid var(--ant-color-border-secondary);
    border-radius: 6px;
    cursor: pointer;
    transition: background-color var(--transition-fast) ease,
        border-color var(--transition-fast) ease;
    height: 36px;

    @media (max-width: 640px) {
        padding: 6px;
        border-color: transparent;
        background: transparent;
        height: 36px;
    }
    
    &:hover {
        background: var(--ant-color-fill-tertiary);
        border-color: var(--ant-color-border);
        box-shadow: none;
    }
`;

const UserInfo = styled.div`
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    max-width: 160px;
    min-width: 0;
    gap: 1px;

    @media (max-width: 640px) {
        display: none;
    }
`;

const UserName = styled(Text)`
    font-weight: 600;
    font-size: 13px;
    line-height: 1.3;
    max-width: 160px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
`;

const UserRole = styled(Text)`
    font-size: 12px;
    opacity: 0.65;
    max-width: 160px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
`;

const StyledAvatar = styled(Avatar)`
    background: var(--ant-color-primary);
    box-shadow: none;
    font-size: 14px;
`;

const HeaderIconButton = styled(Button)`
    && {
        width: 36px;
        height: 36px;
        padding: 0;
    }
`;

interface AppHeaderProps {
    collapsed?: boolean;
    onToggle?: () => void;
}

const AppHeader: React.FC<AppHeaderProps> = () => {
    const { t } = useTranslation();
    const location = useLocation();
    const { user, role, logout } = useAuthStore();
    const navigate = useNavigate();
    const { customLogo } = useThemeStore();
    const [uiSettingsOpen, setUiSettingsOpen] = React.useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
    const { unreadCount } = useNotificationStore();

    const handleLogout = () => {
        setMobileMenuOpen(false);
        logout();
        navigate('/login');
    };

    const getSelectedKeys = () => {
        const path = location.pathname;
        if (path === '/') return ['/'];
        if (path.startsWith('/targets')) return ['targets-menu'];
        if (path.startsWith('/distributions')) return ['distributions-menu'];
        if (path.startsWith('/rollouts')) return ['rollouts-menu'];
        return [];
    };

    const menuItems: MenuProps['items'] = [
        {
            key: '/',
            icon: <MdDashboard />,
            label: t('nav.dashboard'),
            onClick: () => navigate('/'),
        },
        {
            key: 'targets-menu',
            label: t('nav.targets'),
            icon: <MdDevices />,
            onClick: () => navigate('/targets/list'),
        },
        {
            key: 'distributions-menu',
            label: t('nav.distributions'),
            icon: <MdInventory />,
            onClick: () => navigate('/distributions/sets'),
        },
        {
            key: 'rollouts-menu',
            icon: <MdAssignment />,
            label: t('nav.rolloutManagement'),
            onClick: () => navigate('/rollouts/list'),
        },
    ];

    const userMenuItems: MenuProps['items'] = [
        ...(role === 'Admin' ? [{
            key: 'settings',
            label: t('nav.configuration'),
            icon: <SettingOutlined />,
            onClick: () => navigate('/system/config'),
        }, {
            key: 'types',
            label: t('nav.typeManagement'),
            icon: <MdExtension />,
            onClick: () => navigate('/system/types'),
        }, { type: 'divider' as const }] : []),
        {
            key: 'ui-settings',
            label: t('settings.customizeUI'),
            icon: <EditOutlined />,
            onClick: () => setUiSettingsOpen(true),
        },
        { type: 'divider' as const },
        {
            key: 'logout',
            label: t('settings.logout'),
            icon: <LogoutOutlined />,
            onClick: handleLogout,
            danger: true,
        },
    ];

    const handleNavigation = (path: string) => {
        setMobileMenuOpen(false);
        navigate(path);
    };

    const handleMobileMenuClick = ({ key }: { key: React.Key }) => {
        const path = key === '/' ? '/' : key === 'targets-menu'
            ? '/targets/list'
            : key === 'distributions-menu'
                ? '/distributions/sets'
                : '/rollouts/list';
        handleNavigation(path);
    };

    return (
        <StyledHeader data-ui="app-header">
            <HeaderLeft>
                <MobileMenuButton
                    type="text"
                    aria-label={t('common:accessibility.openNavigation', 'Open navigation')}
                    icon={<MenuOutlined />}
                    onClick={() => setMobileMenuOpen(true)}
                />
                <LogoContainer 
                    onClick={() => navigate('/')}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            navigate('/');
                        }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={t('common:accessibility.navigateHome')}
                >
                    {customLogo ? (
                        <img src={customLogo} alt={t('common:appName')} className="custom-logo" />
                    ) : (
                        <div className="logo-icon" aria-hidden="true">
                            <MdRocketLaunch />
                        </div>
                    )}
                    <span className="logo-text">{import.meta.env.VITE_LOGIN_TITLE || 'Zota Web'}</span>
                </LogoContainer>

                <StyledMenu
                    mode="horizontal"
                    selectedKeys={getSelectedKeys()}
                    items={menuItems}
                    disabledOverflow
                />
            </HeaderLeft>

            <div style={{ display: 'flex', alignItems: 'center' }}>
                <AppSearchBar />
            </div>

            <HeaderRight>
                <div style={{ marginRight: 8 }}>
                    <Popover
                        content={<NotificationPopover />}
                        trigger="click"
                        placement="bottomRight"
                        arrow={false}
                        styles={{ container: { padding: 0 } }}
                    >
                        <Badge count={unreadCount()} size="small" offset={[-4, 4]}>
                            <HeaderIconButton
                                type="text"
                                icon={<BellOutlined style={{ fontSize: 18 }} />}
                                style={{ color: 'var(--ant-color-text-secondary)' }}
                            />
                        </Badge>
                    </Popover>
                </div>

                <SettingsGroup>
                    <ThemeSwitcher />
                    <LanguageSwitcher compact />
                </SettingsGroup>

                <HeaderDivider orientation="vertical" />

                <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow trigger={['click']}>
                    <UserSection>
                        <UserInfo>
                            <UserName>{user}</UserName>
                            <UserRole type="secondary">
                                {role === 'Admin' ? t('roles.admin') : t('roles.operator')}
                            </UserRole>
                        </UserInfo>
                        <Badge dot status="success" offset={[-2, 24]}>
                            <StyledAvatar icon={<UserOutlined />} size={30} />
                        </Badge>
                    </UserSection>
                </Dropdown>
            </HeaderRight>
            <UISettingsModal open={uiSettingsOpen} onClose={() => setUiSettingsOpen(false)} />
            <Drawer
                title={import.meta.env.VITE_LOGIN_TITLE || 'Zota Web'}
                placement="left"
                size={280}
                open={mobileMenuOpen}
                onClose={() => setMobileMenuOpen(false)}
                styles={{ body: { padding: 8 }, header: { padding: '16px 20px' } }}
            >
                <Menu
                    mode="inline"
                    selectedKeys={getSelectedKeys()}
                    onClick={handleMobileMenuClick}
                    items={menuItems}
                />
            </Drawer>
        </StyledHeader>
    );
};

export default AppHeader;

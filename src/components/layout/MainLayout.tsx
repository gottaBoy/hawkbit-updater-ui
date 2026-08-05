import React from 'react';
import { Layout, theme } from 'antd';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AppHeader from './AppHeader';
import styled from 'styled-components';
import RouteLoader from '../common/RouteLoader';
import { NotificationMonitor } from '../common/NotificationMonitor';

const { Content, Footer } = Layout;

const StyledLayout = styled(Layout)`
  height: 100vh;
  overflow: hidden;
  position: relative;
  background-color: var(--ant-color-bg-layout);
`;

const ContentLayout = styled(Layout)`
  height: 100vh;
  display: flex;
  flex-direction: column;
  transition: background-color 0.3s ease;
`;

const StyledContent = styled(Content) <{ $bg: string; $radius: number }>`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: transparent;
  border-radius: ${(props) => Math.min(props.$radius, 8)}px;
  transition: background-color 0.2s ease;
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;
  z-index: 1;
  padding: 12px 16px 16px;

  /* Custom scrollbar */
  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--ant-color-border-secondary);
    border-radius: 4px;

    &:hover {
      background: var(--ant-color-border);
    }
  }

  /* Responsive padding */
  @media (max-width: 1024px) {
    padding: 12px 16px 16px;
  }

  @media (max-width: 768px) {
    padding: 10px 12px 14px;
  }

  @media (max-width: 480px) {
    padding: 8px 10px 12px;
  }
`;

const StyledFooter = styled(Footer)`
  padding: 4px 16px;
  background: transparent;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--ant-color-text-quaternary);
  flex-shrink: 0;

  a {
    color: var(--ant-color-text-tertiary);
    text-decoration: none;
    transition: color 0.2s;

    &:hover {
      color: var(--ant-color-primary);
    }
  }

  .version {
    font-family: var(--font-mono);
  }

  @media (max-width: 480px) {
    padding: 4px 12px;

    span:first-child {
      display: none;
    }
  }
`;

const MainLayout: React.FC = () => {
  const {
    token: { colorBgLayout, borderRadiusLG },
  } = theme.useToken();

  const currentYear = new Date().getFullYear();
  const { t } = useTranslation('common');

  return (
    <StyledLayout>
      <ContentLayout>
        <AppHeader />
        <NotificationMonitor />
        <StyledContent
          $bg={colorBgLayout}
          $radius={borderRadiusLG}
        >
          <React.Suspense fallback={<RouteLoader />}>
            <Outlet />
          </React.Suspense>
        </StyledContent>
        <StyledFooter>
          <span>© {currentYear} {t('footer.rightsReserved')}</span>
          <span className="version">v{__APP_VERSION__}</span>
        </StyledFooter>
      </ContentLayout>
    </StyledLayout>
  );
};

export default MainLayout;

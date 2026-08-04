import { Card } from 'antd';
import styled, { css } from 'styled-components';

const scrollStyles = css`
  overflow-y: auto;
  overflow-x: hidden;
  
  /* Scrollbar styling */
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: var(--ant-color-fill-secondary);
    border-radius: 3px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
`;

const StyledLayout = styled.div<{ $padding: string; $gap: string; $fullWidth?: boolean; $fullHeight?: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  width: 100%;
  max-width: ${props => props.$fullWidth ? '100%' : 'var(--page-max-width, 100%)'};
  margin: 0 auto;
  padding: ${props => props.$padding};
  gap: ${props => props.$gap};
  background: transparent;
  isolation: isolate;
  
  ${props => props.$fullHeight ? css`
    height: 100%;
  ` : scrollStyles}
`;

export interface PageLayoutProps {
  children: React.ReactNode;
  fullWidth?: boolean;
  fullHeight?: boolean;
  padding?: string;
  gap?: string;
}

/**
 * PageLayout Pattern
 * - Consistent maximum width (inherits from parent)
 * - Standardized padding and spacing between sections
 * - Handles scroll at the page level (unless fullHeight is true)
 */
export const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  fullWidth = false,
  fullHeight = false,
  padding,
  gap,
}) => {
  return (
    <StyledLayout
      $padding={padding ?? `8px 12px 12px`}
      $gap={gap ?? `8px`}
      $fullWidth={fullWidth}
      $fullHeight={fullHeight}
    >
      {children}
    </StyledLayout>
  );
};

/**
 * Standard Section Card
 * Consistent card styling for all pages
 */
export const SectionCard = styled(Card)`
    border-radius: 8px;
    width: 100%;
    border: 1px solid var(--border-color);
    box-shadow: var(--shadow-sm);
    background: var(--bg-container);
    position: relative;
    overflow: hidden;

    .ant-card-head {
        padding: 8px 16px;
        min-height: 48px;
        border-bottom: 1px solid var(--border-color);
    }
    
    .ant-card-head-title {
        font-size: var(--ant-font-size);
        font-weight: 600;
        letter-spacing: 0;
    }
    
    .ant-card-body {
        padding: 12px 16px;
    }
`;

/**
 * Section card that grows to fill available height
 */
export const FullHeightSectionCard = styled(SectionCard)`
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;

    .ant-card-body {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-height: 0;
    }
`;

import { Typography, Space, Button, Flex } from 'antd';
import styled from 'styled-components';
import { ArrowLeftOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const HeaderContainer = styled.div<{ $compact: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 0 ${({ $compact }) => ($compact ? '8px' : '12px')};
  flex-wrap: ${({ $compact }) => ($compact ? 'nowrap' : 'wrap')};
  gap: ${({ $compact }) => ($compact ? '8px' : '12px')};
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 0;

  @media (max-width: 640px) {
    align-items: flex-start;
    gap: 8px;
  }
`;

const TitleSection = styled.div<{ $compact: boolean }>`
  display: flex;
  flex: 1;
  flex-direction: ${({ $compact }) => ($compact ? 'row' : 'column')};
  align-items: ${({ $compact }) => ($compact ? 'center' : 'stretch')};
  gap: ${({ $compact }) => ($compact ? '12px' : '4px')};
  min-width: 0;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: var(--ant-margin-sm, 12px);
  flex-wrap: wrap;
  flex: 0 0 auto;
`;

const HeaderTitle = styled(Title)<{ $compact: boolean }>`
    && {
        margin: 0;
        font-size: ${({ $compact }) => ($compact ? '18px' : 'var(--font-size-2xl)')};
        font-weight: 600;
        line-height: 1.35;
        letter-spacing: 0;
        color: var(--text-main);
        white-space: nowrap;
    }
`;

const BackButton = styled(Button)`
    && {
        padding: 0 var(--ant-padding-xs, 8px);
        height: var(--ant-control-height, 32px);
        font-size: var(--ant-font-size-sm);
    }
`;

const SubtitleText = styled(Text)`
    && {
        font-size: var(--font-size-sm);
        font-weight: 400;
        color: var(--ant-color-text-secondary);
    }
`;

const SupportingContent = styled(Flex)<{ $compact: boolean }>`
    min-width: 0;
    flex: ${({ $compact }) => ($compact ? '1 1 auto' : '0 1 auto')};

    ${({ $compact }) => $compact && `
        position: relative;
        padding-left: 13px;
        overflow: hidden;

        &::before {
            content: '';
            position: absolute;
            left: 0;
            top: 50%;
            width: 1px;
            height: 16px;
            background: var(--ant-color-border);
            transform: translateY(-50%);
        }

        .ant-space {
            min-width: 0;
        }

        ${SubtitleText},
        ${Description} {
            display: block;
            max-width: min(40vw, 440px);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        @media (max-width: 768px) {
            display: none;
        }
    `}
`;

const Description = styled(Text)`
    && {
        margin-left: 0;
        font-size: var(--font-size-base);
        font-weight: 400;
        line-height: var(--line-height-normal);
        max-width: 800px;
    }
`;

const Actions = styled(Space)`
    && {
        align-items: center;
        min-height: var(--ant-control-height, 32px);
        flex-wrap: wrap;
        justify-content: flex-end;

        @media (max-width: 640px) {
            max-width: 100%;
            margin-left: auto;
            justify-content: flex-end;
        }
    }
`;

export interface PageHeaderProps {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    subtitleExtra?: React.ReactNode;
    actions?: React.ReactNode;
    /** Optional description shown below title */
    description?: React.ReactNode;
    /** Back button label */
    backLabel?: string;
    /** Callback when back button is clicked */
    onBack?: () => void;
    /** Additional content to show after the title (e.g. Status Tag) */
    extra?: React.ReactNode;
    /** Compact one-line title and functional description. */
    compact?: boolean;
}

/**
 * PageHeader Pattern
 * - Standardized Title
 * - Optional Back button navigation
 * - Optional Description/Subtitle
 * - Actions area on the right
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
    title,
    subtitle,
    subtitleExtra,
    actions,
    description,
    backLabel,
    onBack,
    extra,
    compact = false
}) => {
    return (
        <HeaderContainer $compact={compact} data-ui="page-header">
            <TitleSection $compact={compact}>
                <TitleRow>
                    {onBack && (
                        <BackButton icon={<ArrowLeftOutlined />} onClick={onBack}>
                            {backLabel}
                        </BackButton>
                    )}
                    {typeof title === 'string' ? (
                        <HeaderTitle level={2} $compact={compact}>
                            {title}
                        </HeaderTitle>
                    ) : (
                        title
                    )}
                    {extra}
                </TitleRow>

                {(subtitle || subtitleExtra || description) && (
                    <SupportingContent vertical={!compact} gap={compact ? 8 : 4} $compact={compact}>
                        {(subtitle || subtitleExtra) && (
                            <Space size="small" align="center">
                                {subtitle && (
                                    <SubtitleText type="secondary">
                                        {subtitle}
                                    </SubtitleText>
                                )}
                                {subtitleExtra}
                            </Space>
                        )}
                        {description && (
                            <Description type="secondary">
                                {description}
                            </Description>
                        )}
                    </SupportingContent>
                )}
            </TitleSection>
            {actions && (
                <Actions size="small" align="center">
                    {actions}
                </Actions>
            )}
        </HeaderContainer>
    );
};

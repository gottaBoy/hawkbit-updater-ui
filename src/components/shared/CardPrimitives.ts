import { css } from 'styled-components';

export const surfaceCardStyles = css`
    background: var(--dashboard-surface, var(--ant-color-bg-container));
    border: 1px solid var(--dashboard-border-subtle, var(--ant-color-border-secondary));
    border-radius: var(--ant-border-radius-lg, 8px);
    box-shadow: var(--dashboard-shadow, var(--shadow-sm));
    transition: border-color var(--transition-normal) ease,
        background-color var(--transition-normal) ease,
        box-shadow var(--transition-normal) ease;
`;

export const surfaceCardHoverStyles = css`
    &:hover {
        border-color: var(--dashboard-border, var(--ant-color-border));
        box-shadow: var(--dashboard-shadow-raised, var(--shadow-md));
    }
`;

export const interactiveCardStyles = css`
    cursor: pointer;

    &&&:hover {
        border-color: var(--ant-color-primary-border-hover);
        box-shadow: var(--dashboard-shadow-raised, var(--shadow-md));
    }

    &&&:focus-visible {
        outline: 2px solid var(--ant-color-primary);
        outline-offset: 2px;
    }

    &&&:active {
        border-color: var(--ant-color-primary);
    }
`;

export const metricCardStyles = css`
    ${surfaceCardStyles}
    position: relative;
    overflow: hidden;

    &::before {
        content: '';
        position: absolute;
        inset: 0 0 auto;
        height: 3px;
        background: var(--card-accent-color, var(--ant-color-primary));
        opacity: 0.9;
        pointer-events: none;
    }
`;

export const insetMetricStyles = css`
    background: var(--dashboard-surface-inset, var(--ant-color-fill-quaternary));
    border: 1px solid var(--dashboard-border-subtle, var(--ant-color-border-secondary));
    border-radius: var(--ant-border-radius-lg, 8px);
    transition: border-color var(--transition-fast) ease,
        background-color var(--transition-fast) ease;
`;

export const entityCardStyles = css`
    background: var(--dashboard-surface-raised, var(--ant-color-fill-quaternary));
    border: 1px solid var(--dashboard-border-subtle, var(--ant-color-border-secondary));
    border-radius: var(--ant-border-radius-lg, 8px);
    transition: border-color var(--transition-normal) ease,
        background-color var(--transition-normal) ease,
        box-shadow var(--transition-normal) ease;
`;

export const actionCardStyles = css`
    ${entityCardStyles}
    ${interactiveCardStyles}

    &&&:hover {
        background: var(--dashboard-surface-hover, var(--ant-color-fill-tertiary));
    }
`;

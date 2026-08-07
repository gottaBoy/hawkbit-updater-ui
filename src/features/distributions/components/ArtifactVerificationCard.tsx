import React, { useState } from 'react';
import { Card, Typography, Space, Button, Tooltip, Tag, Progress, Divider } from 'antd';
import { useMessage } from '@/hooks/useMessage';
import {
    CopyOutlined,
    DownloadOutlined,
    InfoCircleOutlined,
    SafetyCertificateOutlined,
    FileOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import type { MgmtArtifact } from '@/api/generated/model';
import styled from 'styled-components';
import { axiosInstance } from '@/api/axios-instance';
import { insetMetricStyles, surfaceCardStyles } from '@/components/shared/CardPrimitives';

const { Text, Title } = Typography;

const VerificationCard = styled(Card)`
    ${surfaceCardStyles}
    overflow: hidden;

    .ant-card-head {
        min-height: 52px;
        border-bottom: 1px solid var(--ant-color-border-secondary);
        background: transparent;
    }

    .ant-card-head-title {
        font-weight: 600;
    }

    .ant-card-body {
        padding: 20px;
    }

    @media (max-width: 575px) {
        .ant-card-head,
        .ant-card-body {
            padding-inline: 16px;
        }
    }
`;

const FileInfoSection = styled.div`
    ${insetMetricStyles}
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 14px;
    padding: 16px;
    margin-bottom: 18px;

    @media (max-width: 575px) {
        grid-template-columns: auto minmax(0, 1fr);

        .artifact-download-button {
            grid-column: 1 / -1;
            width: 100%;
        }
    }
`;

const FileIconBadge = styled.div`
    display: grid;
    width: 42px;
    height: 42px;
    place-items: center;
    flex: 0 0 auto;
    color: var(--ant-color-primary);
    background: var(--ant-color-primary-bg);
    border: 1px solid var(--ant-color-primary-border);
    border-radius: var(--ant-border-radius-lg);
    font-size: 20px;
`;

const FileDetails = styled.div`
    min-width: 0;

    .ant-typography {
        overflow-wrap: anywhere;
    }
`;

const HashList = styled.div`
    display: grid;
    gap: 8px;
`;

const HashRow = styled.div`
    ${insetMetricStyles}
    display: grid;
    grid-template-columns: 72px minmax(0, 1fr) 32px;
    align-items: center;
    gap: 12px;
    min-width: 0;
    padding: 11px 12px;

    @media (max-width: 575px) {
        grid-template-columns: 62px minmax(0, 1fr) 32px;
        gap: 8px;
        padding-inline: 10px;
    }
`;

const HashType = styled(Tag)`
    width: 100%;
    margin: 0;
    padding-inline: 6px;
    color: var(--ant-color-text-secondary);
    background: var(--ant-color-bg-container);
    border-color: var(--ant-color-border);
    text-align: center;
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 600;
`;

const HashValue = styled.code`
    font-family: var(--font-mono);
    font-size: 12px;
    line-height: 1.55;
    color: var(--ant-color-text-secondary);
    word-break: break-all;
    min-width: 0;
`;

const VerificationTip = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 9px;
    margin-top: 16px;
    padding: 12px 14px;
    color: var(--ant-color-info);
    background: var(--ant-color-info-bg);
    border: 1px solid var(--ant-color-info-border);
    border-radius: var(--ant-border-radius-lg);

    .ant-typography {
        margin: 0;
        font-size: var(--ant-font-size-sm);
        line-height: 1.55;
    }

    > .anticon {
        margin-top: 3px;
        flex: 0 0 auto;
    }
`;

interface ArtifactVerificationCardProps {
    artifact: MgmtArtifact;
    softwareModuleId: number;
    onDownloadComplete?: () => void;
}

const ArtifactVerificationCard: React.FC<ArtifactVerificationCardProps> = ({
    artifact,
    softwareModuleId,
    onDownloadComplete,
}) => {
    const { t } = useTranslation(['distributions', 'common']);
    const message = useMessage();
    const [downloadProgress, setDownloadProgress] = useState<number>(0);
    const [isDownloading, setIsDownloading] = useState(false);

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const copyToClipboard = async (text: string, hashType: string) => {
        try {
            await navigator.clipboard.writeText(text);
            message.success(t('detail.verification.copySuccess', { hashType }));
        } catch {
            message.error(t('detail.verification.copyError'));
        }
    };

    const handleDownload = async () => {
        if (!artifact.id) return;

        setIsDownloading(true);
        setDownloadProgress(0);

        const downloadUrl =
            artifact._links?.download?.href ??
            `/rest/v1/softwaremodules/${softwareModuleId}/artifacts/${artifact.id}/download`;
        const filename = artifact.providedFilename || `artifact-${artifact.id}`;

        try {
            const response = await axiosInstance<Blob>({
                url: downloadUrl,
                method: 'GET',
                responseType: 'blob',
                onDownloadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setDownloadProgress(percent);
                    }
                },
            });

            const url = window.URL.createObjectURL(response);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            message.success(t('detail.verification.downloadSuccess'));
            onDownloadComplete?.();
        } catch (error) {
            message.error((error as Error).message || t('detail.downloadError'));
        } finally {
            setIsDownloading(false);
            setDownloadProgress(0);
        }
    };

    const hashes = [
        { type: 'SHA256', value: artifact.hashes?.sha256 },
        { type: 'SHA1', value: artifact.hashes?.sha1 },
        { type: 'MD5', value: artifact.hashes?.md5 },
    ].filter(h => h.value);

    return (
        <VerificationCard
            title={
                <Space>
                    <SafetyCertificateOutlined style={{ color: 'var(--ant-color-primary)' }} />
                    <span>{t('detail.verification.title')}</span>
                </Space>
            }
        >
            {/* File Information */}
            <FileInfoSection>
                <FileIconBadge>
                    <FileOutlined />
                </FileIconBadge>
                <FileDetails>
                    <Title level={5} style={{ margin: 0 }}>
                        {artifact.providedFilename || `artifact-${artifact.id}`}
                    </Title>
                    <Text type="secondary">
                        {artifact.size ? formatFileSize(artifact.size) : '-'}
                    </Text>
                </FileDetails>
                <Button
                    className="artifact-download-button"
                    type="primary"
                    icon={<DownloadOutlined />}
                    onClick={handleDownload}
                    loading={isDownloading}
                >
                    {t('detail.verification.download')}
                </Button>

                {isDownloading && (
                    <div style={{ gridColumn: '1 / -1' }}>
                        <Progress
                            percent={downloadProgress}
                            status="active"
                            strokeColor="var(--ant-color-primary)"
                        />
                    </div>
                )}
            </FileInfoSection>

            <Divider style={{ margin: '16px 0' }}>{t('detail.verification.hashesTitle')}</Divider>

            {/* Hash Values */}
            <HashList>
                {hashes.map(({ type, value }) => (
                    <HashRow key={type}>
                        <HashType>{type}</HashType>
                        <HashValue>{value}</HashValue>
                        <Tooltip title={t('detail.verification.copyHash', { hashType: type })}>
                            <Button
                                type="text"
                                icon={<CopyOutlined />}
                                aria-label={t('detail.verification.copyHash', { hashType: type })}
                                onClick={() => copyToClipboard(value!, type)}
                            />
                        </Tooltip>
                    </HashRow>
                ))}
            </HashList>

            {/* Verification Tip */}
            <VerificationTip>
                <InfoCircleOutlined />
                <Text type="secondary">{t('detail.verification.tip')}</Text>
            </VerificationTip>
        </VerificationCard>
    );
};

export default ArtifactVerificationCard;

import React, { useState } from 'react';
import { Alert, App as AntdApp, Button, Form, Input, Typography } from 'antd';
import {
    ArrowRightOutlined,
    CloudSyncOutlined,
    DeploymentUnitOutlined,
    HistoryOutlined,
    LockOutlined,
    SafetyCertificateOutlined,
    UserOutlined,
} from '@ant-design/icons';
import styled from 'styled-components';
import { useAuthStore } from '@/stores/useAuthStore';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { MdRocketLaunch } from 'react-icons/md';
import { LanguageSwitcher, ThemeSwitcher } from '@/components/common';

const { Title, Text } = Typography;

const LoginRoot = styled.main`
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(420px, 0.8fr);
    min-height: 100vh;
    background: var(--ant-color-bg-layout);
    color: var(--ant-color-text);

    @media (max-width: 960px) {
        grid-template-columns: 1fr;
    }
`;

const HeroPanel = styled.section`
    position: relative;
    display: flex;
    min-width: 0;
    min-height: 100vh;
    overflow: hidden;
    isolation: isolate;
    background-color: #10242a;
    color: #f5f8f8;

    &::before {
        content: '';
        position: absolute;
        inset: 0;
        z-index: -2;
        background-image: url('/assets/login-truck-desktop.webp');
        background-position: center;
        background-size: cover;
        filter: brightness(1.14) contrast(1.08) saturate(1.18);
        transform: scale(1.01);
    }

    &::after {
        content: '';
        position: absolute;
        top: 0;
        bottom: 0;
        left: -26%;
        z-index: -1;
        width: 18%;
        background: linear-gradient(
            90deg,
            rgba(104, 215, 202, 0),
            rgba(104, 215, 202, 0.04),
            rgba(114, 174, 255, 0.18),
            rgba(104, 215, 202, 0)
        );
        transform: skewX(-14deg);
        animation: hero-scan 7.2s ease-in-out infinite;
        pointer-events: none;
    }

    @keyframes hero-scan {
        0%, 18% {
            left: -26%;
            opacity: 0;
        }

        28% {
            opacity: 1;
        }

        76% {
            opacity: 0.82;
        }

        88%, 100% {
            left: 112%;
            opacity: 0;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        &::after {
            display: none;
        }
    }

    @media (max-width: 960px) {
        min-height: 280px;
        height: 280px;

        &::before {
            background-image: url('/assets/login-truck-tablet.webp');
            background-position: center;
        }
    }

    @media (max-width: 560px) {
        min-height: 232px;
        height: 232px;

        &::before {
            background-image: url('/assets/login-truck-mobile.webp');
            background-position: center;
        }
    }
`;

const HeroInner = styled.div`
    position: relative;
    z-index: 1;
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: space-between;
    min-width: 0;
    padding: clamp(28px, 5vw, 72px);
`;

const BrandMark = styled.div`
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    gap: 12px;
    color: #f8fafc;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0;

    .brand-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 42px;
        height: 42px;
        border: 1px solid rgba(255, 255, 255, 0.26);
        border-radius: 10px;
        color: #0e1c20;
        background: #f5f8f8;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
        font-size: 22px;
    }
`;

const HeroMain = styled.div`
    max-width: 620px;
    margin: auto 0 54px;

    @media (max-width: 960px) {
        margin: 0;
    }

    @media (max-width: 560px) {
        margin-bottom: 24px;
    }
`;

const HeroEyebrow = styled(Text)`
    && {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 18px;
        color: #8ce6d6;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;

        @media (max-width: 560px) {
            margin-bottom: 10px;
            font-size: 11px;
            letter-spacing: 0.08em;
        }
    }

    &::before {
        content: '';
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #8ce6d6;
        box-shadow: 0 0 0 5px rgba(140, 230, 214, 0.14);
    }
`;

const HeroTitle = styled(Title)`
    && {
        max-width: 560px;
        margin: 0 0 18px;
        color: #f8fafc;
        font-size: clamp(32px, 4vw, 58px);
        font-weight: 650;
        line-height: 1.08;
        letter-spacing: 0;

        @media (max-width: 560px) {
            margin-bottom: 10px;
            font-size: 30px;
        }
    }
`;

const HeroDescription = styled(Text)`
    && {
        display: block;
        max-width: 520px;
        color: rgba(240, 248, 248, 0.76);
        font-size: 16px;
        line-height: 1.7;

        @media (max-width: 960px) {
            display: none;
        }
    }
`;

const CapabilityList = styled.ul`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0;
    max-width: 690px;
    margin: 0;
    padding: 0;
    list-style: none;
    border-top: 1px solid rgba(255, 255, 255, 0.22);

    li {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
        padding: 18px 16px 0 0;
        color: rgba(240, 248, 248, 0.84);
        font-size: 13px;
        line-height: 1.4;
    }

    li + li {
        padding-left: 16px;
        border-left: 1px solid rgba(255, 255, 255, 0.18);
    }

    .anticon {
        flex: 0 0 auto;
        color: #8ce6d6;
        font-size: 18px;
    }

    @media (max-width: 960px) {
        display: none;
    }
`;

const HeroMeta = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 28px;
    color: rgba(240, 248, 248, 0.62);
    font-size: 12px;

    .anticon {
        color: #8ce6d6;
        font-size: 15px;
    }

    @media (max-width: 960px) {
        display: none;
    }
`;

const AuthPanel = styled.section`
    position: relative;
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 100vh;
    padding: 28px clamp(24px, 5vw, 76px) 22px;
    background: var(--ant-color-bg-container);
    border-left: 1px solid var(--ant-color-border-secondary);

    @media (max-width: 960px) {
        min-height: 520px;
        border-top: 1px solid var(--ant-color-border-secondary);
        border-left: 0;
    }

    @media (max-width: 560px) {
        min-height: 540px;
        padding: 22px 20px 18px;
    }
`;

const AuthToolbar = styled.div`
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
    min-height: 40px;

    .ant-select {
        width: 96px;
    }
`;

const AuthContent = styled.div`
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    width: min(100%, 420px);
    margin: 0 auto;
    padding: 42px 0 48px;

    @media (max-width: 560px) {
        padding: 28px 0 30px;
    }
`;

const AccessLabel = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    align-self: flex-start;
    margin-bottom: 18px;
    padding: 6px 10px;
    border: 1px solid var(--ant-color-primary-border);
    border-radius: 6px;
    color: var(--ant-color-primary);
    background: var(--ant-color-primary-bg);
    font-size: 12px;
    font-weight: 600;

    .anticon {
        font-size: 14px;
    }
`;

const AuthTitle = styled(Title)`
    && {
        margin: 0 0 10px;
        color: var(--ant-color-text);
        font-size: clamp(28px, 3vw, 36px);
        font-weight: 650;
        line-height: 1.15;
        letter-spacing: 0;
    }
`;

const AuthIntro = styled(Text)`
    && {
        display: block;
        margin-bottom: 30px;
        color: var(--ant-color-text-secondary);
        font-size: 15px;
        line-height: 1.65;
    }
`;

const LoginInput = styled(Input)`
    &&.ant-input-affix-wrapper,
    &&.ant-input {
        min-height: 48px;
        border-radius: 8px;
        font-size: 15px;
    }

    &&.ant-input-affix-wrapper {
        padding-inline: 14px;
    }
`;

const PasswordHint = styled(Text)`
    && {
        display: block;
        margin-top: -8px;
        margin-bottom: 14px;
        color: var(--ant-color-warning);
        font-size: 12px;
    }
`;

const SubmitButton = styled(Button)`
    && {
        width: 100%;
        height: 48px;
        border-radius: 8px;
        font-size: 15px;
        font-weight: 650;
        box-shadow: 0 8px 18px rgba(var(--color-primary-rgb), 0.2);
    }
`;

const AccessNote = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-top: 22px;
    padding-top: 18px;
    border-top: 1px solid var(--ant-color-border-secondary);
    color: var(--ant-color-text-tertiary);
    font-size: 12px;
    line-height: 1.55;

    .anticon {
        flex: 0 0 auto;
        margin-top: 1px;
        color: var(--ant-color-success);
        font-size: 15px;
    }
`;

const AuthFooter = styled.footer`
    display: flex;
    justify-content: space-between;
    gap: 12px;
    color: var(--ant-color-text-quaternary);
    font-size: 11px;

    .version {
        font-family: var(--font-mono);
    }
`;

interface UserInfoResponse {
    tenant?: string;
    username?: string;
}

interface LoginValues {
    username: string;
    password: string;
}

const LoginPage: React.FC = () => {
    const { t } = useTranslation('auth');
    const { message: messageApi } = AntdApp.useApp();
    const [loading, setLoading] = useState(false);
    const [loginError, setLoginError] = useState<string | null>(null);
    const [capsLockOn, setCapsLockOn] = useState(false);
    const login = useAuthStore((state) => state.login);
    const navigate = useNavigate();

    const onFinish = async ({ username, password }: LoginValues) => {
        setLoading(true);
        setLoginError(null);
        const apiToken = btoa(`${username}:${password}`);

        try {
            const response = await axios.get<UserInfoResponse>('/rest/v1/userinfo', {
                headers: {
                    Authorization: `Basic ${apiToken}`,
                },
            });

            const apiUsername = response.data.username || username;
            login(apiUsername, apiToken);
            messageApi.success(t('messages.loginSuccess'));
            navigate('/');
        } catch (error: unknown) {
            let errorMessage = t('messages.serverError');

            if (axios.isAxiosError(error)) {
                if (!error.response) {
                    errorMessage = t('messages.networkError');
                } else if (error.response.status === 401) {
                    errorMessage = t('messages.loginFailed');
                } else if (error.response.status === 403) {
                    errorMessage = t('messages.accountLocked');
                }
            }

            setLoginError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <LoginRoot>
            <HeroPanel aria-label={t('login.platformLabel')}>
                <HeroInner>
                    <BrandMark>
                        <span className="brand-icon" aria-hidden="true"><MdRocketLaunch /></span>
                        <span>{import.meta.env.VITE_LOGIN_TITLE || import.meta.env.VITE_APP_TITLE || 'Zota Web'}</span>
                    </BrandMark>

                    <HeroMain>
                        <HeroEyebrow>{t('login.sceneLabel')}</HeroEyebrow>
                        <HeroTitle level={1}>{t('login.brandTitle')}</HeroTitle>
                        <HeroDescription>{t('login.brandDescription')}</HeroDescription>
                        <HeroMeta>
                            <CloudSyncOutlined />
                            <span>{t('login.releaseReady')}</span>
                        </HeroMeta>
                    </HeroMain>

                    <CapabilityList aria-label={t('login.capabilitiesLabel')}>
                        <li><CloudSyncOutlined /><span>{t('login.capabilities.connected')}</span></li>
                        <li><DeploymentUnitOutlined /><span>{t('login.capabilities.staged')}</span></li>
                        <li><HistoryOutlined /><span>{t('login.capabilities.traceable')}</span></li>
                    </CapabilityList>
                </HeroInner>
            </HeroPanel>

            <AuthPanel>
                <AuthToolbar aria-label={t('login.preferencesLabel')}>
                    <ThemeSwitcher />
                    <LanguageSwitcher compact />
                </AuthToolbar>

                <AuthContent>
                    <AccessLabel><SafetyCertificateOutlined />{t('login.accessLabel')}</AccessLabel>
                    <AuthTitle level={2}>{t('login.welcome')}</AuthTitle>
                    <AuthIntro>{t('login.subtitle')}</AuthIntro>

                    {loginError && (
                        <Alert
                            type="error"
                            showIcon
                            closable
                            role="alert"
                            message={loginError}
                            onClose={() => setLoginError(null)}
                            style={{ marginBottom: 18 }}
                        />
                    )}

                    <Form
                        name="login_form"
                        layout="vertical"
                        requiredMark={false}
                        onFinish={onFinish}
                        onValuesChange={() => loginError && setLoginError(null)}
                        size="large"
                    >
                        <Form.Item
                            label={t('login.username')}
                            name="username"
                            rules={[{ required: true, message: t('login.usernameRequired') }]}
                        >
                            <LoginInput
                                autoFocus
                                autoComplete="username"
                                disabled={loading}
                                prefix={<UserOutlined />}
                                placeholder={t('login.usernamePlaceholder')}
                            />
                        </Form.Item>
                        <Form.Item
                            label={t('login.password')}
                            name="password"
                            rules={[{ required: true, message: t('login.passwordRequired') }]}
                        >
                            <Input.Password
                                autoComplete="current-password"
                                disabled={loading}
                                prefix={<LockOutlined />}
                                placeholder={t('login.passwordPlaceholder')}
                                onKeyUp={(event) => setCapsLockOn(event.getModifierState('CapsLock'))}
                                onBlur={() => setCapsLockOn(false)}
                                style={{ minHeight: 48, borderRadius: 8, fontSize: 15 }}
                            />
                        </Form.Item>
                        {capsLockOn && <PasswordHint>{t('login.capsLock')}</PasswordHint>}
                        <Form.Item style={{ marginBottom: 0 }}>
                            <SubmitButton type="primary" htmlType="submit" loading={loading} icon={!loading && <ArrowRightOutlined />}>
                                {loading ? t('login.loggingIn') : t('login.submit')}
                            </SubmitButton>
                        </Form.Item>
                    </Form>

                    <AccessNote>
                        <LockOutlined />
                        <span>{t('login.secureAccess')}</span>
                    </AccessNote>
                </AuthContent>

                <AuthFooter>
                    <span>{t('login.platformLabel')}</span>
                    <span className="version">v{__APP_VERSION__}</span>
                </AuthFooter>
            </AuthPanel>
        </LoginRoot>
    );
};

export default LoginPage;

import React, { useState } from 'react';
import { Form, Input, Button, message, Typography } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import { useAuthStore } from '@/stores/useAuthStore';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { MdRocketLaunch } from 'react-icons/md';

const { Title } = Typography;

const Container = styled.div`
  display: flex;
  width: 100%;
  box-sizing: border-box;
  min-height: 100vh;
  padding: 24px;
  background: var(--ant-color-bg-layout);

  @media (max-width: 700px) {
    padding: 12px;
  }
`;

const LoginShell = styled.main`
  display: grid;
  min-width: 0;
  grid-template-columns: minmax(260px, 0.8fr) minmax(360px, 1fr);
  width: min(920px, 100%);
  min-height: 560px;
  margin: auto;
  overflow: hidden;
  background: var(--ant-color-bg-container);
  border: 1px solid var(--ant-color-border);
  border-radius: 8px;
  box-shadow: var(--shadow-lg);

  @media (max-width: 700px) {
    grid-template-columns: minmax(0, 1fr);
    min-height: auto;
    max-width: calc(100vw - 24px);
    width: calc(100vw - 24px);
    justify-self: center;
  }
`;

const BrandPanel = styled.section`
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 40px;
  color: #fff;
  background: #0f2d4a;

  .brand-mark {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 18px;
    font-weight: 700;
  }

  .brand-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    color: #0f2d4a;
    background: #fff;
    border-radius: 8px;
    font-size: 22px;
  }

  .brand-copy {
    max-width: 260px;
    margin: auto 0;
  }

  .brand-copy h2 {
    margin: 0 0 12px;
    color: #fff;
    font-size: 28px;
    line-height: 1.2;
  }

  .brand-copy p,
  .brand-meta {
    margin: 0;
    color: rgba(255, 255, 255, 0.72);
    line-height: 1.6;
  }

  .brand-meta {
    font-size: 12px;
  }

  @media (max-width: 700px) {
    min-height: 180px;
    padding: 24px;

    .brand-copy {
      margin: 28px 0 0;
    }

    .brand-copy h2 {
      font-size: 22px;
    }

    .brand-copy p,
    .brand-meta {
      display: none;
    }
  }
`;

const FormContainer = styled.section`
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 48px 56px;
  width: 100%;
  background: var(--bg-container);

  @media (max-width: 700px) {
    padding: 32px 24px 36px;
  }
`;

const StyledTitle = styled(Title)`
  margin-bottom: 8px !important;
  color: var(--ant-color-text) !important;
`;

const FormIntro = styled(Typography.Text)`
  display: block;
  margin-bottom: 28px;
  color: var(--ant-color-text-secondary);
`;

const FullWidthButton = styled(Button)`
  && {
      width: 100%;
  }
`;

interface UserInfoResponse {
    tenant?: string;
    username?: string;
}

const LoginPage: React.FC = () => {
    const { t } = useTranslation('auth');
    const [loading, setLoading] = useState(false);
    const login = useAuthStore((state) => state.login);
    const navigate = useNavigate();

    const onFinish = async (values: { username: string; password: string }) => {
        setLoading(true);
        const { username, password } = values;

        // Generate Basic Auth token from user input
        const apiToken = btoa(`${username}:${password}`);

        try {
            // Verify credentials with HawkBit server
            const response = await axios.get<UserInfoResponse>('/rest/v1/userinfo', {
                headers: {
                    Authorization: `Basic ${apiToken}`,
                },
            });

            // Login successful: Store API username (for role determination) and the token
            const apiUsername = response.data.username || username;
            login(apiUsername, apiToken);
            message.success(t('messages.loginSuccess'));
            navigate('/');
        } catch (error: unknown) {
            // Provide specific error messages for different failure scenarios
            if (axios.isAxiosError(error)) {
                if (!error.response) {
                    // Network error - no response received
                    message.error(t('messages.networkError'));
                } else if (error.response.status === 401) {
                    // Authentication failed
                    message.error(t('messages.loginFailed'));
                } else if (error.response.status === 403) {
                    // Forbidden - account may be locked
                    message.error(t('messages.accountLocked'));
                } else if (error.response.status >= 500) {
                    // Server error
                    message.error(t('messages.serverError'));
                } else {
                    // Other errors
                    message.error(t('messages.serverError'));
                }
            } else {
                message.error(t('messages.serverError'));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container>
            <LoginShell>
                <BrandPanel>
                    <div className="brand-mark">
                        <span className="brand-icon" aria-hidden="true"><MdRocketLaunch /></span>
                        <span>{import.meta.env.VITE_LOGIN_TITLE || import.meta.env.VITE_APP_TITLE || 'Zota Web'}</span>
                    </div>
                    <div className="brand-copy">
                        <h2>{t('login.brandTitle')}</h2>
                        <p>{t('login.brandDescription')}</p>
                    </div>
                    <p className="brand-meta">{t('login.secureAccess')}</p>
                </BrandPanel>
                <FormContainer>
                    <StyledTitle level={3}>{t('login.welcome')}</StyledTitle>
                    <FormIntro>{t('login.subtitle')}</FormIntro>
                    <Form
                        name="login_form"
                        initialValues={{ remember: true }}
                        onFinish={onFinish}
                        size="large"
                    >
                        <Form.Item
                            name="username"
                            rules={[{ required: true, message: t('login.usernameRequired') }]}
                        >
                            <Input prefix={<UserOutlined />} placeholder={t('login.username')} />
                        </Form.Item>
                        <Form.Item
                            name="password"
                            rules={[{ required: true, message: t('login.passwordRequired') }]}
                        >
                            <Input.Password prefix={<LockOutlined />} placeholder={t('login.password')} />
                        </Form.Item>
                        <Form.Item>
                            <FullWidthButton type="primary" htmlType="submit" loading={loading}>
                                {t('login.submit')}
                            </FullWidthButton>
                        </Form.Item>
                    </Form>
                </FormContainer>
            </LoginShell>
        </Container>
    );
};

export default LoginPage;

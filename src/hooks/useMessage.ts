import { App } from 'antd';

/**
 * Returns the antd message instance connected to the App context,
 * avoiding the "Static function can not consume context" warning.
 */
export function useMessage() {
    const { message } = App.useApp();
    return message;
}

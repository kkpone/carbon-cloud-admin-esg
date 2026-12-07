/**
 * @description: 飞书工作智能小助手-黑客松-第一组-回调页面
 */
import { Spin } from 'antd';
import axios from 'axios';
import { useEffect, useState } from 'react';

import VerifyUtils from '@/utils/verifty';

/** 飞书回调接口的响应数据类型 */
interface FeishuResponseType<T = unknown> {
  code: number;
  data: T;
  msg: string;
}

/** 创建独立的 axios 实例，与项目配置完全分离 */
const feishuApiClient = axios.create({
  baseURL: 'https://gateway-base-test.carbonstop.com/ai/api',
  timeout: 10000,
});

/** 获取用户code数据 */
export const getUseCodeData = (data: { code: string; state: string }) => {
  return feishuApiClient.post<FeishuResponseType<boolean>>(
    '/third/getUseCodeData',
    data,
  );
};

export default function FeishuCallback() {
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code') || '';
    const state = urlParams.get('state') || '';
    setLoading(true);
    getUseCodeData({ code, state })
      .then(({ data }) => {
        // 处理响应数据
        if (data.code === 200) {
          // 授权成功，可以跳转或显示成功信息
          VerifyUtils.Toast('success', '授权成功');
        } else {
          VerifyUtils.Toast('error', data.msg);
        }
      })
      .catch(({ response }) => {
        VerifyUtils.Toast('error', response.data.msg || '授权失败');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
      }}
    >
      <Spin spinning={loading} tip='正在完成授权，请稍候...' />
    </div>
  );
}

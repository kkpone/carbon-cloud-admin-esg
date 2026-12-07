import { StarOutlined, UploadOutlined } from '@ant-design/icons';
import { useRequest } from 'ahooks';
import { Button, Empty, Modal, Select, Spin, Upload } from 'antd';
import type { UploadProps } from 'antd/lib/upload';
import type { RcFile } from 'antd/lib/upload/interface';
import { FC, useEffect, useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';
import { getToken } from '@/utils/cookie';
import { Toast } from '@/utils/verifty';

import hotSvg from './hot.svg';
import styles from './index.module.less';
import { CollectCard } from '../components/CollectCard';
import { SearchInput } from '../components/SearchInput';
import { queryPPTAPI, queryDictListAPI, type DictItem } from '../service';
import introPng from './introPng.svg';

const API_URL = import.meta.env.REACT_APP_API_URL || '';

export interface IHomeProps {}

export const Home: FC<IHomeProps> = () => {
  const {
    data: recommendData,
    run,
    loading,
  } = useRequest(queryPPTAPI, {
    manual: true,
  });

  const recommendInfo = recommendData?.data.data || [];

  const history = useHistory();

  const [uploadLoading, setUploadLoading] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [industryOptions, setIndustryOptions] = useState<DictItem[]>([]);
  const [businessOptions, setBusinessOptions] = useState<DictItem[]>([]);
  const [selectedIndustry, setSelectedIndustry] = useState<string>('');
  const [selectedBusiness, setSelectedBusiness] = useState<string>('');
  const [industryCode, setIndustryCode] = useState<string>('');
  const [businessCode, setBusinessCode] = useState<string>('');
  const [loadingIndustry, setLoadingIndustry] = useState(false);
  const [loadingBusiness, setLoadingBusiness] = useState(false);

  const [searchIndustryOptions, setSearchIndustryOptions] = useState<
    DictItem[]
  >([]);
  const [searchBusinessOptions, setSearchBusinessOptions] = useState<
    DictItem[]
  >([]);
  const [selectedSearchIndustry, setSelectedSearchIndustry] =
    useState<string>('');
  const [selectedSearchBusiness, setSelectedSearchBusiness] =
    useState<string>('');
  const [searchIndustryCode, setSearchIndustryCode] = useState<string>('');
  const [searchBusinessCode, setSearchBusinessCode] = useState<string>('');
  const [loadingSearchIndustry, setLoadingSearchIndustry] = useState(false);
  const [loadingSearchBusiness, setLoadingSearchBusiness] = useState(false);

  const industryCodeRef = useRef<string>('');
  const businessCodeRef = useRef<string>('');
  const [uploadActionUrl, setUploadActionUrl] = useState<string>(
    `${API_URL}/pt/ptPage/upload`,
  );
  const [uploadKey, setUploadKey] = useState<number>(0);
  const pendingFileRef = useRef<RcFile | null>(null);
  const pendingActionRef = useRef<{
    resolve: (file: RcFile) => void;
    reject: (error?: unknown) => void;
  } | null>(null);

  const loadIndustryOptions = async () => {
    if (industryOptions.length > 0) return;
    setLoadingIndustry(true);
    try {
      const { data } = await queryDictListAPI(1);
      if (data?.code === 200 && data?.data) {
        setIndustryOptions(data.data);
      }
    } catch (error) {
      Toast('error', '加载行业选项失败');
    } finally {
      setLoadingIndustry(false);
    }
  };

  const loadBusinessOptions = async () => {
    if (businessOptions.length > 0) return;
    setLoadingBusiness(true);
    try {
      const { data } = await queryDictListAPI(0);
      if (data?.code === 200 && data?.data) {
        setBusinessOptions(data.data);
      }
    } catch (error) {
      Toast('error', '加载业务选项失败');
    } finally {
      setLoadingBusiness(false);
    }
  };

  const loadSearchIndustryOptions = async () => {
    if (searchIndustryOptions.length > 0) return;
    setLoadingSearchIndustry(true);
    try {
      const { data } = await queryDictListAPI(1);
      if (data?.code === 200 && data?.data) {
        setSearchIndustryOptions(data.data);
      }
    } catch (error) {
      Toast('error', '加载行业选项失败');
    } finally {
      setLoadingSearchIndustry(false);
    }
  };

  const loadSearchBusinessOptions = async () => {
    if (searchBusinessOptions.length > 0) return;
    setLoadingSearchBusiness(true);
    try {
      const { data } = await queryDictListAPI(0);
      if (data?.code === 200 && data?.data) {
        setSearchBusinessOptions(data.data);
      }
    } catch (error) {
      Toast('error', '加载业务选项失败');
    } finally {
      setLoadingSearchBusiness(false);
    }
  };

  // 处理行业选择
  const handleIndustryChange = (value: string) => {
    setSelectedIndustry(value);
    const selected = industryOptions.find(item => item.name === value);
    if (selected) {
      setIndustryCode(selected.code);
      industryCodeRef.current = selected.code;
    }
  };

  // 处理业务选择
  const handleBusinessChange = (value: string) => {
    setSelectedBusiness(value);
    const selected = businessOptions.find(item => item.name === value);
    if (selected) {
      setBusinessCode(selected.code);
      businessCodeRef.current = selected.code;
    }
  };

  // 构建上传 URL
  const buildUploadUrl = () => {
    const baseUrl = `${API_URL}/pt/ptPage/upload`;
    console.log('baseUrl', baseUrl);
    const params = new URLSearchParams();
    if (businessCodeRef.current) {
      params.append('businessType', businessCodeRef.current);
    }
    if (industryCodeRef.current) {
      params.append('industry', industryCodeRef.current);
    }
    const queryString = params.toString();
    return queryString ? `${baseUrl}?${queryString}` : baseUrl;
  };

  const handleConfirmUpload = () => {
    if (!industryCodeRef.current) {
      Toast('warn', '请选择行业');
      return;
    }
    if (!businessCodeRef.current) {
      Toast('warn', '请选择业务类型');
      return;
    }
    // 更新上传 URL
    const newUrl = buildUploadUrl();
    console.log('newUrl', newUrl);
    setUploadActionUrl(newUrl);
    setConfirmVisible(false);
    Promise.resolve().then(() => {
      if (pendingFileRef.current && pendingActionRef.current?.resolve) {
        pendingActionRef.current.resolve(pendingFileRef.current);
      }
      pendingFileRef.current = null;
      pendingActionRef.current = null;
    });
  };

  const handleCancelUpload = () => {
    setConfirmVisible(false);
    setSelectedIndustry('');
    setSelectedBusiness('');
    setIndustryCode('');
    setBusinessCode('');
    industryCodeRef.current = '';
    businessCodeRef.current = '';
    if (pendingActionRef.current?.reject) {
      pendingActionRef.current.reject(new Error('USER_CANCELLED_UPLOAD'));
    }
    pendingFileRef.current = null;
    pendingActionRef.current = null;
  };

  useEffect(() => {
    if (confirmVisible) {
      setSelectedIndustry('');
      setSelectedBusiness('');
      setIndustryCode('');
      setBusinessCode('');
      industryCodeRef.current = '';
      businessCodeRef.current = '';
      setIndustryOptions([]);
      setBusinessOptions([]);
    }
  }, [confirmVisible]);

  const props: UploadProps = {
    name: 'file',
    accept: '.ppt,.pptx',
    maxCount: 1,
    showUploadList: uploadLoading,
    action: uploadActionUrl,
    headers: {
      Authorization: getToken(),
    },
    beforeUpload(file) {
      pendingFileRef.current = file as RcFile;
      setConfirmVisible(true);
      return new Promise((resolve, reject) => {
        pendingActionRef.current = { resolve, reject };
      });
    },
    onChange(info) {
      if (info.file.status === 'uploading') {
        setUploadLoading(true);
      } else {
        setUploadLoading(false);
      }
      if (info.file.status === 'done') {
        const response = info.file.response;
        if (response && response.code === 200) {
          Toast('success', `${info.file.name} 上传成功`);
        } else {
          Toast('error', response?.msg || `${info.file.name} 上传失败`);
        }
      } else if (info.file.status === 'error') {
        Toast('error', `${info.file.name} 上传失败`);
      }
    },
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.headerTopRight}>
          <span
            className={styles.collectLink}
            onClick={() => {
              history.push(RouteMaps.pptCollect);
            }}
          >
            <StarOutlined /> 我的收藏
          </span>
        </div>
        <div className={styles.content}>
          <div className={styles.title}>辉哥大脑🧠</div>
          <div className={styles.des}>AI智能推荐PPT用于售前方案的制作</div>
          <SearchInput
            search={(e, type) => {
              // 搜索内容必须填写
              if (!e || e.length === 0) {
                return;
              }
              const params: any = { query: e, type };
              if (searchIndustryCode) {
                params.industry = searchIndustryCode;
              }
              if (searchBusinessCode) {
                params.businessType = searchBusinessCode;
              }
              run(params);
            }}
            industryOptions={searchIndustryOptions}
            businessOptions={searchBusinessOptions}
            selectedIndustry={selectedSearchIndustry}
            selectedBusiness={selectedSearchBusiness}
            onIndustryChange={(val, code) => {
              setSelectedSearchIndustry(val || '');
              setSearchIndustryCode(code || '');
            }}
            onBusinessChange={(val, code) => {
              setSelectedSearchBusiness(val || '');
              setSearchBusinessCode(code || '');
            }}
            onIndustryFocus={loadSearchIndustryOptions}
            onBusinessFocus={loadSearchBusinessOptions}
            loadingIndustry={loadingSearchIndustry}
            loadingBusiness={loadingSearchBusiness}
          />
        </div>
      </div>
      <div className={styles.content}>
        <div className={styles.title}>
          <div>
            <img src={hotSvg} alt='' /> 欢迎补充PPT
          </div>
          <div className={styles.actionWrapper}>
            {/* <Button icon={<ImportOutlined />}>导入</Button> */}
            <Upload {...props} key='upload'>
              <Button icon={<UploadOutlined />}>上传PPT</Button>
            </Upload>
          </div>
        </div>
        <Spin spinning={loading}>
          {recommendInfo?.length > 0 ? (
            <div className={styles.hot}>
              {recommendInfo?.map(item => (
                <CollectCard {...item} key={`${item.id}${item.id}`} />
              ))}
            </div>
          ) : (
            // <div className={styles.empty}>
            //   <Empty description='暂无数据' />
            // </div>
            <div className={styles.introPng}>
              <img src={introPng} alt='' />
              <div>共用辉哥大脑，共享碳阻迹智慧</div>
            </div>
          )}
        </Spin>
      </div>
      <Modal
        destroyOnClose
        open={confirmVisible}
        title='设置权限'
        okText='确认上传'
        cancelText='取消'
        onOk={handleConfirmUpload}
        onCancel={handleCancelUpload}
      >
        <div style={{ marginBottom: 16 }}>
          <p style={{ marginBottom: 8, fontWeight: 500 }}>行业（必选）：</p>
          <Select
            style={{ width: '100%' }}
            placeholder='请选择行业'
            value={selectedIndustry}
            onChange={handleIndustryChange}
            onFocus={loadIndustryOptions}
            loading={loadingIndustry}
            showSearch
            optionFilterProp='label'
          >
            {industryOptions.map(item => (
              <Select.Option
                key={item.code}
                value={item.name}
                label={item.name}
              >
                {item.name}
              </Select.Option>
            ))}
          </Select>
        </div>
        <div style={{ marginBottom: 16 }}>
          <p style={{ marginBottom: 8, fontWeight: 500 }}>业务类型（必选）：</p>
          <Select
            style={{ width: '100%' }}
            placeholder='请选择业务类型'
            value={selectedBusiness}
            onChange={handleBusinessChange}
            onFocus={loadBusinessOptions}
            loading={loadingBusiness}
            showSearch
            optionFilterProp='label'
          >
            {businessOptions.map(item => (
              <Select.Option
                key={item.code}
                value={item.name}
                label={item.name}
              >
                {item.name}
              </Select.Option>
            ))}
          </Select>
        </div>
        <p style={{ color: '#666', fontSize: 12 }}>
          提示：上传后需等待管理员审核，审核通过后文件才会公开显示。
        </p>
      </Modal>
    </div>
  );
};

export default Home;

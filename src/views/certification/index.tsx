import { PlusOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { useRequest } from 'ahooks';
import {
  Button,
  Select,
  Input,
  TableProps,
  GetProp,
  Table,
  Modal,
  Dropdown,
  MenuProps,
} from 'antd';
import { isUndefined } from 'lodash-es';
import { FC, useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';

// import { ButtonRadio } from '@/components/ButtonRadio';
import CustomerServicePopover from '../subModules/CarbonFootprintModel/components/CustomerServicePopover';
import Permission from '@/utils/permission';
import { IconAlibaba } from '@/components/IconFont';
// import { RouteMaps } from '@/router/route-paths';
// import { Toast } from '@/utils/Toast';
import { Page } from '@/views/subModules/CarbonFootprintModel/components/Page';

import { columns } from './columns';
import DownLoadModal from './components/DownLoadModal';
import cerIcon1Svg from './image/cerIcon1.svg';
import cerIcon2Svg from './image/cerIcon2.svg';
import cerIcon3Svg from './image/cerIcon3.svg';
import cerIcon4Svg from './image/cerIcon4.svg';

import earSvg from './image/ear.svg';
import emailSvg from './image/email.svg';
import phoneSvg from './image/phone.svg';
import styles from './index.module.less';
// import {
//   apiAddSubmit,
//   apiCancelCarbonAuth,
//   apiDeletevCarbonAuth,
//   apiGETCarbonAuthFiles,
//   apiGETCarbonAuthList,
// } from '../carbonFootprintCertification/service';
import { PAY_STATUS, PAGETAYPE } from './const';
import { Toast } from '../subModules/CarbonFootprintModel/components/Toast/verifty';
import { apiGETCarbonAuthList } from './service';
import { ButtonRadio } from '../subModules/CarbonFootprintModel/components/ButtonRadio';
import {
  CERTIFYPROJECTSTATUS,
  CERTIFYPROJECTSTATUS_LABEL,
} from '../subModules/CarbonFootprintModel/constant';
import { apiGETCarbonAuthFiles } from '../subModules/CarbonFootprintModel/Certification/CertificationForm/bossService';

export interface IHomePageProps {}

const { Search } = Input;

/**
 * 所有
 * 企业碳核算
 * 产品碳足迹报告
 * 产品对比报告
 */
const authTypeList = [
  // {
  //   label: I18N.Certification.allOfThem,
  //   value: undefined,
  // },
  {
    label: I18N.Certification.carbonFootprintVerification4,
    value: 0,
  },
  {
    label: I18N.Certification.corporateCarbonAccounting,
    value: 2,
  },
  {
    label: '产品碳标识认证',
    value: 3,
  },
];

const payStatusList = [
  {
    label: '未支付',
    value: PAY_STATUS.UNPAID,
  },
  {
    label: '已支付',
    value: PAY_STATUS.PAID,
  },
];

const statusList = [
  {
    label: I18N.Certification.allOfThem,
    value: undefined,
  },
  {
    label: CERTIFYPROJECTSTATUS_LABEL[CERTIFYPROJECTSTATUS.IN_AUDIT],
    value: CERTIFYPROJECTSTATUS.IN_AUDIT,
  },
  {
    label: CERTIFYPROJECTSTATUS_LABEL[CERTIFYPROJECTSTATUS.WAIT_CONFIRM],
    value: '2',
  },
  {
    label: CERTIFYPROJECTSTATUS_LABEL[CERTIFYPROJECTSTATUS.WAIT_CERTIFICATE],
    value: '3',
  },
  {
    label: '已结束',
    value: '4',
  },
];

const infoCardList = [
  {
    title: '数据精准',
    desc: '碳云携手全球领先的认证机构，为企业用户提供一站式碳管理+认证服务',
    icon: cerIcon1Svg,
  },
  {
    title: '认证高效',
    desc: '碳云携手全球领先的认证机构，为企业用户提供一站式碳管理+认证服务',
    icon: cerIcon2Svg,
  },
  {
    title: '成本优化',
    desc: '碳云携手全球领先的认证机构，为企业用户提供一站式碳管理+认证服务',
    icon: cerIcon3Svg,
  },
  {
    title: '价值升级',
    desc: '碳云携手全球领先的认证机构，为企业用户提供一站式碳管理+认证服务',
    icon: cerIcon4Svg,
  },
];
type TablePaginationConfig = Exclude<
  GetProp<TableProps, 'pagination'>,
  boolean
>;

interface TableParams {
  pagination?: TablePaginationConfig;
}

export const HomePage: FC<IHomePageProps> = () => {
  const [authType, setAuthType] = useState<string | number | undefined>();
  const [payStatus, setPayStatus] = useState<string | number | undefined>();
  const [status, setStatus] = useState<string | number | undefined>();
  const [vis, setVis] = useState(false);
  const [downLoadModalTitle, setDownLoadModalTitle] = useState('');
  const [fileList, setFileList] = useState<{}[]>([]);
  const [searchContent, setSearchContent] = useState<string>('');
  const [tableParams, setTableParams] = useState<TableParams>({
    pagination: {
      current: 1,
      pageSize: 10,
    },
  });
  const { data, loading, run } = useRequest(
    async () =>
      apiGETCarbonAuthList({
        authType: isUndefined(authType) ? undefined : authType?.toString(),
        authStatus: isUndefined(status) ? undefined : status,
        payStatus: isUndefined(payStatus) ? undefined : payStatus?.toString(),
        pageNum: tableParams.pagination?.current || 1,
        pageSize: tableParams.pagination?.pageSize || 10,
        searchContent,
      }),
    {
      refreshDeps: [
        authType,
        payStatus,
        status,
        tableParams.pagination?.current,
        tableParams.pagination?.pageSize,
        searchContent,
      ],
    },
  );

  useEffect(() => {
    document
      .getElementsByClassName('layout__main')?.[0]
      ?.setAttribute('style', 'padding: 0; overflow: hidden;');
    return () => {
      document
        .getElementsByClassName('layout__main')?.[0]
        ?.setAttribute('style', 'overflow: hidden;');
    };
  }, []);

  useEffect(
    () =>
      setTableParams(pre => ({
        ...pre,
        pagination: {
          ...pre.pagination,
          total: data?.data.data?.total,
        },
      })),
    [data?.data.data?.total],
  );

  const handleTableChange: TableProps['onChange'] = pagination => {
    setTableParams({
      pagination,
    });
  };

  const history = useHistory();

  const onPageTo = (
    pageType: string,
    id?: number,
    applyNo?: string,
    authType?: string | number,
  ) => {
    history.push(
      `/authentication/carbonPrintfootCertification/detail?pageType=${pageType}&id=${id}&applyNo=${applyNo}&authType=${authType}`,
    );
  };

  // 删除
  const onDelete = async (id: number, name: string) => {
    Modal.confirm({
      title: I18N.carbonFootprint.prompt,
      icon: (
        <IconAlibaba
          type='icon-icon_warning'
          size={24}
          style={{
            color: '#FBA93E',
          }}
        />
      ),
      content: (
        <div className={styles.modalContent}>
          {I18N.Certification.areYouSure3}
          <span className={styles.warn}>{name}</span>
          {I18N.Certification.certificationReviewApplication}
        </div>
      ),
      okButtonProps: {
        style: { background: '#fba93e', color: '#fff' },
      },
      onOk: async () => {
        // await apiDeletevCarbonAuth({
        //   id,
        // });
        run();
        Toast('success', I18N.components.success);
      },
    });
  };

  // 提交
  const onSubmit = async (id: number, name: string) => {
    Modal.confirm({
      title: I18N.carbonFootprint.prompt,
      icon: (
        <IconAlibaba
          type='icon-icon_warning'
          size={24}
          style={{
            color: '#0cbf9f',
          }}
        />
      ),
      content: (
        <div className={styles.modalContent}>
          {I18N.Certification.areYouSure2}
          <span className={styles.info}>{name}</span>
          {I18N.Certification.pleaseReviewTheApplication}
        </div>
      ),
      okButtonProps: {
        style: { background: '#0cbf9f', color: '#fff' },
      },
      onOk: async () => {
        // await apiAddSubmit({
        //   id,
        // });
        run();
        Toast('success', I18N.components.success);
      },
    });
  };

  // 撤回
  const onRetract = async (id: number, name: string) => {
    if (isUndefined(id)) return;
    Modal.confirm({
      title: I18N.carbonFootprint.prompt,
      content: (
        <div className={styles.modalContent}>
          {I18N.Certification.areYouSure}
          <span className={styles.warn}>{name}</span>
          {I18N.Certification.reviewApplication}
        </div>
      ),
      okButtonProps: {
        style: { background: '#fba93e', color: '#fff' },
      },
      onOk: async () => {
        // await apiCancelCarbonAuth({ id });
        run();
        Toast('success', I18N.components.success);
      },
    });
  };

  // 下载
  const onDownload = async (id: number) => {
    const { data } = await apiGETCarbonAuthFiles({
      type: 7,
      id,
    });
    setFileList(
      data?.data?.map(d => ({
        name: d?.name,
        url: d?.url,
        id: d?.id,
      })) || [],
    );
    setDownLoadModalTitle('下载证书');
    setVis(true);
  };

  // 下载
  const onDownloadComfirmFile = async (
    id: number,
    status: CERTIFYPROJECTSTATUS,
  ) => {
    const { data } = await apiGETCarbonAuthFiles({
      type: status === CERTIFYPROJECTSTATUS.WAIT_CONFIRM ? 8 : 9,
      id,
    });

    setFileList(
      data?.data?.map(d => ({
        name: d?.name,
        url: d?.url,
        id: d?.id,
      })) || [],
    );
    setDownLoadModalTitle('下载确认文件');
    setVis(true);
  };

  const onClick: MenuProps['onClick'] = ({ key }) => {
    history
      .push
      // `${RouteMaps.CarbonFootprintCertificationProjectApplay}?type=${key}&pageType=${PAGETAYPE.ADD}`,
      ();
  };

  const items: MenuProps['items'] = [
    {
      label: '产品碳足迹核查',
      key: '0',
    },
    {
      label: '企业碳排放核查',
      key: '2',
    },
  ];

  return (
    <Page title='认证审核'>
      <div className={styles.tableWrapper}>
        <div className={styles.form}>
          <ButtonRadio
            value={status}
            onChange={staus => {
              setTableParams({
                pagination: {
                  current: 1,
                  pageSize: 10,
                },
              });
              setStatus(staus);
              // setAuthType(type);
            }}
            options={statusList}
          />
          <div className={styles.formRight}>
            <Select
              style={{ width: 140, borderRadius: 4 }}
              allowClear
              value={payStatus}
              onChange={value => {
                setTableParams({
                  pagination: {
                    current: 1,
                    pageSize: 10,
                  },
                });
                setPayStatus(value);
              }}
              options={payStatusList}
              placeholder='全部支付状态'
            />
            <Select
              style={{ width: 140, borderRadius: 4 }}
              allowClear
              value={authType}
              onChange={type => {
                setTableParams({
                  pagination: {
                    current: 1,
                    pageSize: 10,
                  },
                });
                setAuthType(type);
              }}
              options={authTypeList}
              placeholder='全部类型'
            />
            <Search
              placeholder='企业名称/项目名称/ID'
              style={{ width: 200, borderRadius: 4 }}
              onBlur={e => {
                if (e.target.value === searchContent) {
                  return;
                }
                setTableParams({
                  pagination: {
                    current: 1,
                    pageSize: 10,
                  },
                });
                setSearchContent(e.target.value);
              }}
              onSearch={e => {
                if (e === searchContent) {
                  return;
                }
                setTableParams({
                  pagination: {
                    current: 1,
                    pageSize: 10,
                  },
                });
                setSearchContent(e);
              }}
            />
            <Permission flag='CertificationCarbonFootprintProject:Apply'>
              <Dropdown menu={{ items, onClick }}>
                <div>
                  <Button
                    type='primary'
                    icon={<PlusOutlined />}
                    // onClick={() =>
                    //   history.push(
                    //     RouteMaps.CarbonFootprintCertificationProjectApplay,
                    //   )
                    // }
                  >
                    {I18N.Certification.initiateCertificationApplication}
                  </Button>
                </div>
              </Dropdown>
            </Permission>
          </div>
        </div>
        <Table
          columns={columns({
            onDelete,
            onDownload,
            onPageTo,
            onRetract,
            onSubmit,
            refresh: run,
            onDownloadComfirmFile,
          })}
          rowKey={record => record.id}
          dataSource={data?.data.data?.rows}
          pagination={tableParams.pagination}
          loading={loading}
          onChange={handleTableChange}
          scroll={{
            y: 'calc(100vh - 340px)',
          }}
        />
        <DownLoadModal
          title={downLoadModalTitle}
          visible={vis}
          onCancel={() => {
            setVis(false);
          }}
          fileList={fileList}
        />
      </div>
    </Page>
  );
};

export default HomePage;

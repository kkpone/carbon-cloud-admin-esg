import { Button, Dropdown, Input, Menu, Select, Tooltip } from 'antd';
import { ReactChild, ReactFragment, ReactPortal } from 'react';
import { IconFont } from '@/components/IconFont';
import Permission from '@/utils/permission';
import VerifyUtils from '@/utils/verifty';
import style from './index.module.scss';

const { Option } = Select;
const menu = (
  list:
    | { value: string; label: string; url: boolean }[]
    | {
        url: any;
        urlPath: any;
        label:
          | boolean
          | ReactChild
          | ReactFragment
          | ReactPortal
          | null
          | undefined;
      }[],
  handleClick: { (e: any, b: any): void; (arg0: string, arg1: string): void },
  record: { projectId: any },
) => {
  return (
    <Menu>
      {list.map((item: any) => {
        return (
          <Permission flag={item.flag}>
            <Menu.Item>
              <span
                onClick={() => {
                  console.log(list, record, item);
                  if (item.url) {
                    handleClick('url', `${item.urlPath}?${record.projectId}`);
                  } else {
                    handleClick('handle', {
                      itemlist: item,
                      recoedList: record,
                    });
                  }
                }}
              >
                {item.label}
              </span>
            </Menu.Item>
          </Permission>
        );
      })}
    </Menu>
  );
};
export const ProductStatus = (status: string) => {
  const statusList = [
    {
      value: '1',
      label: '项目待审核',
      text: '',
      style: style.watingColor,
      btnlist: [
        {
          value: '1',
          label: '审核',
          urlPath: '/authentication/index/Audit',
          url: true,
          flag: 'authentication:Audit',
        },
      ],
    },
    {
      value: '2',
      label: '项目被驳回',
      text: '驳回了项目',
      style: style.failColor,
      btnlist: [],
    },
    {
      value: '3',
      label: '待提交材料',
      text: '已通过申请，快去提交核查材料吧',
      style: style.dattiingColor,
      btnlist: [],
    },
    {
      value: '4',
      label: '收款待确认',
      text: '提交了核查材料，请等待审核',
      style: style.watingColor,
      btnlist: [
        {
          value: '5',
          label: '确认收款',
          text: '已确认收款，文件正在审核中',
          url: false,
          flag: 'authentication:dollars',
        },
      ],
    },
    {
      value: '5',
      label: '文件审核中',
      text: '提交了核查材料，请等待审核',
      style: style.watingColor,
      btnlist: [],
    },
    {
      value: '6',
      label: '待修改材料',
      style: style.dattiingColor,
      btnlist: [],
    },
    {
      value: '7',
      label: '待现场勘查',
      style: style.watingColor,
      btnlist: [],
    },
    {
      value: '8',
      label: '现场勘查中',
      style: style.dattiingColor,
      btnlist: [],
    },
    {
      value: '9',
      label: '待发放证书',
      style: style.dattiingColor,
      btnlist: [],
    },
    {
      value: '10',
      label: '证书已发放',
      style: style.dattiingColor,
      btnlist: [],
    },
    {
      value: '11',
      label: '核查完成',
      style: style.dattiingColor,
      btnlist: [],
    },
    {
      value: '12',
      label: '项目已取消',
      style: style.dattiingColor,
      btnlist: [],
    },
  ];
  const statusFilter = statusList.filter(
    (item: { value: string }) => Number(item.value) === Number(status),
  );
  return statusFilter[0];
};
export const ProductStatuslist = () => {
  const statusList = [
    {
      value: '1',
      label: '项目待审核',
      style: style.watingColor,
      text: '已提交申请，请等待审核',
      btnlist: [
        {
          value: '12',
          label: '取消申请',
          text: '取消了申请，项目已取消',
          url: false,
          flag: '',
        },
      ],
    },
    {
      value: '2',
      label: '项目被驳回',
      text: '驳回了申请，',
      style: style.failColor,
      btnlist: [
        {
          value: '12',
          label: '取消申请',
          url: false,
          flag: '',
        },
        {
          value: '1',
          label: '修改项目',
          url: true,
          flag: '',
        },
        {
          value: '5',
          label: '修改材料',
          urlPath: '/Certification/Product/product/edit',
          url: true,
          flag: '',
        },
      ],
    },
    {
      value: '3',
      label: '待提交材料',
      text: '通过了申请，快去提交核查材料，',
      style: style.dattiingColor,
      btnlist: [
        {
          value: '12',
          label: '取消申请',
          url: false,
        },
        {
          value: '5',
          urlPath: '/Certification/Product/product/submissions',
          label: '提交材料',
          url: true,
        },
      ],
    },
    {
      value: '4',
      label: '收款待确认',
      text: '提交了核查材料，请等待审核',
      style: style.watingColor,
      btnlist: [
        {
          value: '12',
          label: '取消申请',
          url: false,
        },
        {
          value: '6',
          label: '撤回修改',
          url: false,
        },
      ],
    },
    {
      value: '5',
      label: '文件审核中',
      text: '提交了核查材料，请等待审核',
      style: style.watingColor,
      btnlist: [],
    },
    {
      value: '6',
      label: '待修改材料',
      style: style.dattiingColor,
      btnlist: [
        {
          value: '5',
          label: '修改材料',
          urlPath: '/Certification/Product/product/edit',
          url: true,
        },
      ],
    },
    {
      value: '7',
      label: '待现场勘查',
      style: style.watingColor,
      btnlist: [],
    },
    {
      value: '8',
      label: '现场勘查中',
      style: style.dattiingColor,
      btnlist: [],
    },
    {
      value: '9',
      label: '待发放证书',
      style: style.dattiingColor,
      btnlist: [],
    },
    {
      value: '10',
      label: '证书已发放',
      style: style.dattiingColor,
      btnlist: [
        {
          value: '11',
          label: '确认收到证书',
          url: false,
        },
      ],
    },
    {
      value: '11',
      label: '核查完成',
      style: style.dattiingColor,
      btnlist: [],
    },
    {
      value: '12',
      label: '项目已取消',
      style: style.dattiingColor,
      btnlist: [],
    },
  ];
  return statusList;
};
export const SearchAuth = (list: any[]) => {
  return [
    {
      label: '状态',
      name: 'status',
      hml: (
        <Select placeholder='状态'>
          {list.map(item => {
            return <Option value={item.value}>{item.label}</Option>;
          })}
        </Select>
      ),
    },
    {
      label: '所属组织',
      name: 'companyName',
      hml: <Input placeholder='所属组织' />,
    },
    {
      label: '认证服务',
      name: 'type',
      hml: (
        <Select placeholder='认证服务'>
          <Option value=''>全部</Option>
          <Option value='0'>企业碳排放核查</Option>
          <Option value='1'>产品碳足迹核查服务</Option>
        </Select>
      ),
    },
    {
      label: '项目ID',
      name: 'projectId',
      hml: <Input placeholder='项目ID' />,
    },
    {
      label: '项目名称',
      name: 'projectName',
      hml: <Input placeholder='项目名称' />,
    },
  ];
};
export const authCulomn = (handleClick: (e: any, b: any) => void) => {
  return [
    {
      title: '序号',
      dataIndex: 'id',
      key: 'id',
      ellipsis: true,
      width: '75px',
      render: (roleName: string, record: any, index: number) => {
        return (
          <Tooltip title={index + 1} placement='topLeft'>
            {index + 1}
          </Tooltip>
        );
      },
    },
    {
      title: '项目名称',
      dataIndex: 'projectName',
      key: 'projectName',
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName || '--'} placement='topLeft'>
            {roleName || '--'}
          </Tooltip>
        );
      },
    },
    {
      title: '项目ID',
      dataIndex: 'projectId',
      key: 'projectId',
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName || '--'} placement='topLeft'>
            {roleName || '--'}
          </Tooltip>
        );
      },
    },
    {
      title: '认证服务',
      dataIndex: 'identifyServe',
      key: 'identifyServe',
      editable: true,
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName || '--'} placement='topLeft'>
            {roleName || '--'}
          </Tooltip>
        );
      },
    },
    {
      title: '所属组织',
      dataIndex: 'companyName',
      key: 'companyName',
      editable: true,
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName || '--'} placement='topLeft'>
            {roleName || '--'}
          </Tooltip>
        );
      },
    },
    {
      title: '预估费用(元)',
      dataIndex: 'expenses',
      key: 'expenses',
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip
            title={roleName === null ? '--' : roleName}
            placement='topLeft'
          >
            {roleName === null ? '--' : roleName}
          </Tooltip>
        );
      },
    },
    {
      title: '实际费用（元）',
      dataIndex: 'actualExpenses',
      key: 'actualExpenses',
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip
            title={roleName === null ? '--' : roleName}
            placement='topLeft'
          >
            {roleName === null ? '--' : roleName}
          </Tooltip>
        );
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={ProductStatus(roleName)?.label} placement='topLeft'>
            <span className={ProductStatus(roleName)?.style}>
              {ProductStatus(roleName)?.label}
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: '创建人',
      dataIndex: 'userName',
      key: 'userName',
      editable: true,
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName || '--'} placement='topLeft'>
            {roleName || '--'}
          </Tooltip>
        );
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      editable: true,
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={VerifyUtils.get_time(roleName)} placement='topLeft'>
            {VerifyUtils.get_time(roleName)}
          </Tooltip>
        );
      },
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      key: 'updateTime',
      editable: true,
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip
            title={roleName === null ? '--' : VerifyUtils.get_time(roleName)}
            placement='topLeft'
          >
            {roleName === null ? '--' : VerifyUtils.get_time(roleName)}
          </Tooltip>
        );
      },
    },
    {
      title: '操作',
      dataIndex: 'status',
      key: 'status',
      editable: true,
      ellipsis: true,
      width: '150px',
      render: (roleName: string, record: { projectId: string }) => {
        // console.log(record);
        return (
          <>
            <Permission flag='authentication:detail'>
              <Button
                type='link'
                onClick={() => {
                  handleClick(
                    'url',
                    `/authentication/index/detail?${record.projectId}`,
                  );
                }}
              >
                详情
              </Button>
            </Permission>

            {ProductStatus(roleName)?.btnlist.length > 0 ? (
              <Dropdown
                overlay={menu(
                  ProductStatus(roleName).btnlist,
                  handleClick,
                  record,
                )}
              >
                {/*  eslint-disable-next-line jsx-a11y/anchor-is-valid */}
                <a
                  className='ant-dropdown-link'
                  onClick={e => e.preventDefault()}
                >
                  更多
                  <IconFont type='icon-icon-zhankai' />
                </a>
              </Dropdown>
            ) : (
              ''
            )}
          </>
        );
      },
    },
  ];
};
export const filterText = (record: any) => {
  if (record.operatingPath !== '' && record.operatingPath !== null) {
    return (
      <div>
        {record.userName}
        {record.operatingFlag}
        <Tooltip title={record.operatingMsg}>
          , 查看<span className={style.checkRes}>审核说明</span>，下载
          <span
            className={style.checkRes}
            onClick={() => window.open(record.operatingPath, '_blank')}
          >
            查验发现报告
          </span>
        </Tooltip>
      </div>
    );
  }
  if (record.operatingMsg !== '' && record.operatingMsg !== null) {
    return (
      <div>
        {record.userName}
        {record.operatingFlag}
        <Tooltip title={record.operatingMsg}>
          , 查看<span className={style.checkRes}>审核说明</span>
        </Tooltip>
      </div>
    );
  }
  // switch (record.status) {
  //   case 3:
  //   case 12:
  //   case 5:
  //   case 7:
  return `${record.userName}${record.operatingFlag}`;
  // case 1:
  //     return (
  //       <div>
  //         {record.userName}
  //         {record.operatingFlag}
  //         <Tooltip title={record.operatingMsg}>
  //           查看<span className={style.checkRes}>审核说明</span>
  //         </Tooltip>
  //       </div>
  //     );
  // }
};
// 详情列表数据
export const Operation_record: any = (type: number) => {
  if (type === 1) {
    return {
      essential_information: {
        title: '核查材料',
        list: [
          {
            name: 'reportNum',
            label: '报告编码：',
            icon: '',
            icontext: '',
          },
          {
            name: 'reportName',
            label: '报告主题名称：',
            icon: '',
            icontext: '',
          },
          {
            name: 'versions',
            label: '产品规格：',
            icon: '',
            icontext: '',
          },
          {
            name: 'cycleDate',
            label: '数据年份：',
            icon: '',
            icontext: '',
          },
          {
            name: 'edition',
            label: '报告类型：',
            icon: '',
            icontext: '',
          },
          {
            name: '',
            label: '报告：',
            icon: 'icon-icon-xiazai-3',
            icontext: '下载报告',
          },
          {
            name: '',
            label: '清册：',
            icon: 'icon-icon-xiazai-3',
            icontext: '下载清册',
          },
        ],
      },
      verification_materials: {
        title: '基本信息',
        list: [
          {
            name: 'projectId',
            label: '项目ID：',
            status: true,
            statusName: '',
            identification: '',
          },

          {
            name: 'userName',
            label: '创建人：',
            status: false,
            statusName: '',
            identification: '',
          },

          {
            name: 'createTime',
            label: '创建时间：',
            status: false,
            statusName: '',
            identification: '',
          },

          {
            name: 'projectName',
            label: '项目名称：',
            status: false,
            statusName: '',
            identification: '',
          },

          {
            name: 'companyName',
            label: '所属组织：',
            status: false,
            statusName: '',
            identification: '',
          },

          {
            name: 'industryType',
            label: '所属行业：',
            status: false,
            statusName: '',
            identification: '',
          },
          {
            name: 'organizationName',
            label: '认证机构：',
            status: false,
            statusName: '',
            identification: '',
          },

          {
            name: 'identifyServe',
            label: '认证服务：',
            status: false,
            statusName: '',
            identification: '',
          },

          {
            name: 'purpose',
            label: '是否首次核查：',
            status: false,
            statusName: '',
            identification: '',
          },
          {
            name: 'emission',
            label: '原材料的种类：',
            status: false,
            statusName: '',
            identification: '',
          },

          {
            name: 'employee',
            label: '企业员工数量：',
            status: false,
            statusName: '',
            identification: '',
          },

          {
            name: 'building',
            label: '溯源的层级：',
            status: false,
            statusName: '',
            identification: '',
          },

          {
            name: 'method',
            label: '产品生命周期阶段数量：',
            status: false,
            statusName: '',
            identification: '',
          },

          {
            name: 'cycleDate',
            label: '公司的产品种类：',
            status: false,
            statusName: '',
            identification: '',
          },

          {
            name: 'coveredArea',
            label: '核查现场面积：',
            status: false,
            statusName: '',
            identification: '',
          },

          {
            name: 'expenses',
            label: '预估费用：',
            status: false,
            statusName: '',
            identification: '',
          },

          {
            name: 'actualExpenses',
            label: '实际费用：',
            status: false,
            statusName: '',
            identification: '',
          },
        ],
      },
      Project_record: {
        title: '项目记录',
        list: [
          {
            title: `操作人`,
            dataIndex: 'userName',
            key: 'userName',
            ellipsis: true,
            render: (roleName: string) => {
              return (
                <Tooltip
                  title={roleName === null ? '--' : roleName}
                  placement='topLeft'
                >
                  {roleName === null ? '--' : roleName}
                </Tooltip>
              );
            },
          },
          {
            title: `操作时间`,
            dataIndex: 'createTime',
            key: 'createTime',
            ellipsis: true,
            render: (roleName: string) => {
              return (
                <Tooltip
                  title={VerifyUtils.get_time(roleName)}
                  placement='topLeft'
                >
                  {VerifyUtils.get_time(roleName)}
                </Tooltip>
              );
            },
          },
          {
            title: `操作记录`,
            dataIndex: 'operatingFlag',
            key: 'operatingFlag',
            width: '600px',
            ellipsis: true,
            render: (roleName: string, record: { userName: any }) => {
              return (
                <span className={style.ellipsisText}>{filterText(record)}</span>
              );
            },
          },
        ],
      },
    };
  }
  return {
    essential_information: {
      title: '核查材料',
      list: [
        {
          name: 'reportNum',
          label: '报告编码：',
          icon: '',
          icontext: '',
        },
        {
          name: 'reportName',
          label: '报告主题名称：',
          icon: '',
          icontext: '',
        },
        {
          name: 'versions',
          label: '版本号：',
          icon: '',
          icontext: '',
        },
        {
          name: 'cycleDate',
          label: '报告涵盖时间：',
          icon: '',
          icontext: '',
        },
        {
          name: 'edition',
          label: '报告类型：',
          icon: '',
          icontext: '',
        },
        {
          name: '',
          label: '报告：',
          icon: 'icon-icon-xiazai-3',
          icontext: '下载报告',
        },
        {
          name: '',
          label: '清册：',
          icon: 'icon-icon-xiazai-3',
          icontext: '下载清册',
        },
      ],
    },
    verification_materials: {
      title: '基本信息',
      list: [
        {
          name: 'projectId',
          label: '项目ID：',
          status: true,
          statusName: '',
          identification: '',
        },

        {
          name: 'userName',
          label: '创建人：',
          status: false,
          statusName: '',
          identification: '',
        },

        {
          name: 'createTime',
          label: '创建时间：',
          status: false,
          statusName: '',
          identification: '',
        },

        {
          name: 'projectName',
          label: '项目名称：',
          status: false,
          statusName: '',
          identification: '',
        },

        {
          name: 'companyName',
          label: '所属组织：',
          status: false,
          statusName: '',
          identification: '',
        },

        {
          name: 'industryType',
          label: '所属行业：',
          status: false,
          statusName: '',
          identification: '',
        },
        {
          name: 'organizationName',
          label: '认证机构：',
          status: false,
          statusName: '',
          identification: '',
        },

        {
          name: 'identifyServe',
          label: '认证服务：',
          status: false,
          statusName: '',
          identification: '',
        },

        {
          name: 'purpose',
          label: '是否首次核查：',
          status: false,
          statusName: '',
          identification: '',
        },
        {
          name: 'employee',
          label: '企业员工数量：',
          status: false,
          statusName: '',
          identification: '',
        },

        {
          name: 'coveredArea',
          label: '核查现场面积：',
          status: false,
          statusName: '',
          identification: '',
        },

        {
          name: 'building',
          label: '办公楼及厂房数量：',
          status: false,
          statusName: '',
          identification: '',
        },

        {
          name: 'emission',
          label: '温室气体排放源数量：',
          status: false,
          statusName: '',
          identification: '',
        },

        {
          name: 'cycleDate',
          label: '公司使用燃料种类：',
          status: false,
          statusName: '',
          identification: '',
        },

        {
          name: 'method',
          label: '范围三包括行业类别：',
          status: false,
          statusName: '',
          identification: '',
        },

        {
          name: 'expenses',
          label: '预估费用：',
          status: false,
          statusName: '',
          identification: '',
        },

        {
          name: 'actualExpenses',
          label: '实际费用：',
          status: false,
          statusName: '',
          identification: '',
        },
      ],
    },
    Project_record: {
      title: '项目记录',
      list: [
        {
          title: `操作人`,
          dataIndex: 'userName',
          key: 'userName',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip
                title={roleName === null ? '--' : roleName}
                placement='topLeft'
              >
                {roleName === null ? '--' : roleName}
              </Tooltip>
            );
          },
        },
        {
          title: `操作时间`,
          dataIndex: 'createTime',
          key: 'createTime',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip
                title={VerifyUtils.get_time(roleName)}
                placement='topLeft'
              >
                {VerifyUtils.get_time(roleName)}
              </Tooltip>
            );
          },
        },
        {
          title: `操作记录`,
          dataIndex: 'operatingFlag',
          key: 'operatingFlag',
          width: '600px',
          ellipsis: true,
          render: (roleName: string, record: { userName: any }) => {
            return (
              <span className={style.ellipsisText}>{filterText(record)}</span>
            );
          },
        },
      ],
    },
  };
};

export const filterIcon = (type: string) => {
  switch (type) {
    case 'doc':
    case 'DOCX':
    case 'docx':
    case 'DOC':
      return 'icon-icon-word-1';
    case 'xls':
    case 'XLS':
    case 'xlsx':
    case 'XLSX':
      return 'icon-icon-excel-1';
    case 'PDF':
    case 'pdf':
      return 'icon-icon-pdf-2';
    default:
      return 'icon-icon-tupian-3';
  }
};

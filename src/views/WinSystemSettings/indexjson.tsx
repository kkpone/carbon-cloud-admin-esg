import {
  Input,
  Select,
  DatePicker,
  Tooltip,
  Popconfirm,
  Button,
  Tree,
  Checkbox,
} from 'antd';
import Permission from '@/utils/permission';
import {
  monitormonitor,
  rolelist,
  rolelistDELETE,
  sysOrganizationqueryByPage,
  systemlist,
  systemsysOrganizationedit,
  userchangeStatus,
} from '@/api/api';

import style from './index.module.scss';

import { TreeAddForm } from '@/views/auth/routeAuth/service';
import VerifyUtils from '@/utils/verifty';
import {
  roledatenum,
  roleIndustry,
  userorgRow,
  userroleRow,
} from './interface';

const { Option } = Select;
const { RangePicker } = DatePicker;
const { TextArea } = Input;
// 根据不同路由来返回不同的表格的column，以及新增按钮的权限路由跳转，还有表格请求地址以及搜索区域的内容
export const searFormWin = (
  list: [],
  handleBtn: (e: string, b: any) => void,
) => {
  return [
    {
      url: '/authentication/organization',
      addbtn: {
        text: '新增组织',
        url: '/authentication/organization/add',
        permission: 'authentication:organization:add',
      },
      TableUrl: sysOrganizationqueryByPage,
      searchlist: [
        {
          name: 'organizationName',
          label: '组织名称',
          hml: <Input placeholder='请输入' />,
        },
        {
          name: 'principalName',
          label: '负责人姓名',
          hml: <Input placeholder='请输入' />,
        },
        {
          name: 'principalTelephone',
          label: '联系方式',
          hml: <Input placeholder='请输入' />,
        },
        {
          name: 'organizationId',
          label: '组织编号',
          hml: <Input placeholder='请输入' />,
        },
        {
          name: 'status',
          label: '状态',
          hml: (
            <Select>
              <Option value='0'>启用</Option>
              <Option value='1'>禁用</Option>;
            </Select>
          ),
        },
      ],
      tableColumn: [
        {
          title: '序号',
          key: 'id',
          dataIndex: 'id',
          width: '80px',
          ellipsis: true,
          render: (roleName: string, record: any, index: number) => {
            return (
              <Tooltip title={index + 1} placement='topLeft'>
                {`${index + 1}`}
              </Tooltip>
            );
          },
        },
        {
          title: '组织编号',
          key: 'organizationId',
          dataIndex: 'organizationId',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName || '--'} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '组织名称',
          key: 'organizationName',
          dataIndex: 'organizationName',
          width: '250px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName || '--'} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '组织类型',
          key: 'organizationType',
          dataIndex: 'organizationType',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName || '--'} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '负责人姓名',
          key: 'principalName',
          dataIndex: 'principalName',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName || '--'} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '联系方式',
          key: 'principalTelephone',
          dataIndex: 'principalTelephone',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName || '--'} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '状态',
          key: 'status',
          dataIndex: 'status',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip
                title={`${Number(roleName) === 0 ? '启用' : '禁用'}`}
                placement='topLeft'
              >
                {`${Number(roleName) === 0 ? '启用' : '禁用'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '更新时间',
          key: 'updateTime',
          dataIndex: 'updateTime',
          width: '150px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip
                title={VerifyUtils.get_time(roleName) || '--'}
                placement='topLeft'
              >
                {`${roleName !== null ? VerifyUtils.get_time(roleName) : '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '操作',
          key: 'id',
          dataIndex: 'id',
          width: '150px',
          ellipsis: true,
          render: (roleName: string, record: any) => {
            return (
              <>
                <Permission flag='authentication:organization:edit'>
                  <Button
                    type='link'
                    onClick={() => handleBtn('edit', record.organizationId)}
                  >
                    编辑
                  </Button>
                </Permission>
                <Permission flag='authentication:organization:disable'>
                  <Popconfirm
                    title={`确认${
                      Number(record.status) === 0 ? '禁用' : '启用'
                    }该组织吗？`}
                    onConfirm={() => {
                      systemsysOrganizationedit({
                        status: Number(record.status) === 0 ? 1 : 0,
                        organizationId: record.organizationId,
                      }).then(() => {
                        // console.log(res);
                        handleBtn('disable', record.organizationId);
                      });
                    }}
                    okText='确认'
                    cancelText='取消'
                  >
                    <Button type='link' danger>
                      {Number(record.status) === 0 ? '禁用' : '启用'}
                    </Button>
                  </Popconfirm>
                </Permission>
              </>
            );
          },
        },
      ],
    },
    {
      url: '/authentication/user',
      addbtn: {
        text: '新增用户',
        url: '/authentication/user/add',
        permission: 'authentication:user:add',
      },
      TableUrl: systemlist,
      searchlist: [
        {
          name: 'userName',
          label: '账号',
          hml: <Input placeholder='请输入' maxLength={11} />,
        },
        {
          name: 'nickName',
          label: '员工姓名',
          hml: <Input placeholder='请输入' maxLength={50} />,
        },
        {
          name: 'phonenumber',
          label: '联系方式',
          hml: <Input placeholder='请输入' maxLength={11} />,
        },
        {
          name: 'status',
          label: '状态',
          hml: (
            <Select>
              <Option value='0'>启用</Option>
              <Option value='1'>禁用</Option>
            </Select>
          ),
        },
      ],
      tableColumn: [
        {
          title: '序号',
          key: 'id',
          dataIndex: 'id',
          width: '80px',
          ellipsis: true,
          render: (roleName: string, record: any, index: number) => {
            return (
              <Tooltip title={roleName || record.suId} placement='topLeft'>
                {`${index + 1}`}
              </Tooltip>
            );
          },
        },
        {
          title: '用户账号',
          key: 'userName',
          dataIndex: 'userName',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName || '--'} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '员工姓名',
          key: 'nickName',
          dataIndex: 'nickName',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={`${roleName || '--'}`} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '组织类型',
          key: 'organizationType',
          dataIndex: 'organizationType',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName || '--'} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '联系方式',
          key: 'phonenumber',
          dataIndex: 'phonenumber',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={`${roleName || '--'}`} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '状态',
          key: 'status',
          dataIndex: 'status',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip
                title={Number(roleName) === 0 ? '启用' : '禁用'}
                placement='topLeft'
              >
                {`${Number(roleName) === 0 ? '启用' : '禁用'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '更新时间',
          key: 'updateTime',
          dataIndex: 'updateTime',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip
                title={
                  roleName !== null ? VerifyUtils.get_time(roleName) : '--'
                }
                placement='topLeft'
              >
                {`${roleName !== null ? VerifyUtils.get_time(roleName) : '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '操作',
          key: 'id',
          dataIndex: 'id',
          width: '200px',
          ellipsis: true,
          render: (text: any, record: any) => {
            return (
              <>
                <Permission flag='authentication:user:detail'>
                  <Button
                    type='link'
                    onClick={() => handleBtn('check', record.userId)}
                  >
                    查看
                  </Button>
                </Permission>
                <Permission flag='authentication:user:edit'>
                  <Button
                    type='link'
                    onClick={() => handleBtn('edit', record.userId)}
                  >
                    编辑
                  </Button>
                </Permission>
                <Permission flag='authentication:user:disable'>
                  <Popconfirm
                    title={`确认${
                      Number(record.status) === 0 ? '禁用' : '启用'
                    }该用户吗`}
                    onConfirm={() => {
                      userchangeStatus({
                        userId: record.userId,
                        status: Number(record.status) === 0 ? 1 : 0,
                      }).then((res: any) => {
                        VerifyUtils.Toast('success', res.data.msg);
                        handleBtn('disable', record.userId);
                      });
                    }}
                    okText='确认'
                    cancelText='取消'
                  >
                    <Button type='link' danger>
                      {Number(record.status) === 0 ? '禁用' : '启用'}
                    </Button>
                  </Popconfirm>
                </Permission>
              </>
            );
          },
        },
      ],
    },
    {
      url: '/authentication/role',
      addbtn: {
        text: '新增角色',
        url: '/authentication/role/add',
        permission: 'authentication:role:add',
      },
      TableUrl: rolelist,
      searchlist: [],
      tableColumn: [
        {
          title: '序号',
          key: 'id',
          dataIndex: 'id',
          width: '80px',
          ellipsis: true,
          render: (roleName: string, record: any, index: number) => {
            return (
              <Tooltip title={index + 1} placement='topLeft'>
                {`${index + 1}`}
              </Tooltip>
            );
          },
        },
        {
          title: '角色名称',
          key: 'roleName',
          dataIndex: 'roleName',
          width: '200px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName || '--'} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '组织类型',
          key: 'organizationType',
          dataIndex: 'organizationType',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName || '--'} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '预置角色',
          key: 'dataScope',
          dataIndex: 'dataScope',
          width: '80px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip
                title={`${Number(roleName) === 1 ? '是' : '否'}`}
                placement='topLeft'
              >
                {`${Number(roleName) === 1 ? '是' : '否'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '描述',
          key: 'remark',
          dataIndex: 'remark',
          width: '200px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName || '--'} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '账号数量',
          key: 'accountNum',
          dataIndex: 'accountNum',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName || 0} placement='topLeft'>
                {`${roleName || 0}`}
              </Tooltip>
            );
          },
        },
        {
          title: '更新时间',
          key: 'updateTime',
          dataIndex: 'updateTime',
          width: '150px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName || '--'} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '操作',
          key: 'id',
          dataIndex: 'id',
          width: '200px',
          ellipsis: true,
          render: (roleName: string, record: any) => {
            return (
              <>
                <Permission flag='authentication:role:detail'>
                  <Button
                    type='link'
                    onClick={() => handleBtn('check', record.roleId)}
                  >
                    查看
                  </Button>
                </Permission>
                {Number(record.roleId) === 1 ? (
                  ''
                ) : (
                  <>
                    {' '}
                    <Permission flag='authentication:role:edit'>
                      <Button
                        type='link'
                        onClick={() => handleBtn('edit', record.roleId)}
                      >
                        编辑
                      </Button>
                    </Permission>
                    <Permission flag='authentication:role:delete'>
                      <Popconfirm
                        title='确认删除该角色吗'
                        onConfirm={() => {
                          // console.log(record.roleId);
                          rolelistDELETE(Number(record.roleId)).then(
                            (res: any) => {
                              VerifyUtils.Toast('success', res.data.msg);
                              handleBtn('disable', record.roleId);
                            },
                          );
                        }}
                        okText='确认'
                        cancelText='取消'
                      >
                        <Button type='link' danger>
                          删除
                        </Button>
                      </Popconfirm>
                    </Permission>
                  </>
                )}
              </>
            );
          },
        },
      ],
    },
    {
      url: '/authentication/operation',
      addbtn: {
        text: '',
        url: '',
      },
      TableUrl: monitormonitor,
      searchlist: [
        {
          name: 'operName',
          label: '操作人',
          hml: <Input placeholder='请输入' />,
        },
        {
          name: 'title',
          label: '操作模块',

          hml: <Input placeholder='请输入' />,
          // hml: (
          //   <Select>
          //     <Option value='用户管理'>用户管理</Option>
          //     <Option value='角色设置'>角色设置</Option>
          //     <Option value='组织管理'>组织管理</Option>
          //     <Option value='操作日志'>操作日志</Option>
          //     <Option value='权限管理'>权限管理</Option>
          //   </Select>
          // ),
        },
        {
          name: 'operTime',
          label: '操作时间',
          hml: (
            <RangePicker
              onChange={(e, b) => {
                handleBtn('operTime', b);
              }}
            />
          ),
        },
      ],
      tableColumn: [
        {
          title: '操作人',
          key: 'operName',
          dataIndex: 'operName',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName || '--'} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '操作人账号',
          key: 'requestMethod',
          dataIndex: 'requestMethod',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={`${roleName || '--'}`} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '时间',
          key: 'operTime',
          dataIndex: 'operTime',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={`${roleName || '--'}`} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '操作模块',
          key: 'title',
          dataIndex: 'title',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={`${roleName || '--'}`} placement='topLeft'>
                {`${roleName || '--'}`}
              </Tooltip>
            );
          },
        },
        {
          title: '操作日志',
          key: 'operValue',
          dataIndex: 'operValue',
          width: '100px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip
                title={`${roleName === null ? '--' : roleName}`}
                placement='topLeft'
              >
                {`${roleName === null ? '--' : roleName}`}
              </Tooltip>
            );
          },
        },
      ],
    },
  ];
};

// 组织基本信息
export const addorganizationForm = (list: roleIndustry[], disable: boolean) => {
  return [
    {
      label: '组织名称',
      name: 'organizationName',
      require: {},
      render: (
        <Input
          placeholder='组织名称'
          maxLength={30}
          style={{ width: '285px' }}
        />
      ),
    },
    {
      label: '组织类型',
      name: 'organizationType',
      require: {},
      render: (
        <Select
          placeholder='组织类型'
          style={{ width: '285px' }}
          disabled={disable}
        >
          {list.map((item: any) => {
            return (
              <Option value={item.dictLabel} key={item.dictLabel}>
                {item.dictLabel}
              </Option>
            );
          })}
        </Select>
      ),
    },
    {
      label: '负责人姓名',
      name: 'principalName',
      require: {},
      render: <Input placeholder='负责人姓名' style={{ width: '285px' }} />,
    },
    {
      label: '联系方式',
      require: {
        pattern: /^1(3\d|4[5-9]|5[0-35-9]|6[567]|7[0-8]|8\d|9[0-35-9])\d{8}$/,
        message: '请输入正确的联系方式',
      },
      name: 'principalTelephone',
      render: <Input placeholder='联系方式' style={{ width: '285px' }} />,
    },
  ];
};
// 用户基本信息
export const addUserForm = (
  list: userorgRow[],
  treeData: userroleRow[],
  disable: {
    disable: boolean;
    title: string;
  },
  onsearch: (e: string) => void,
  onchanage: (e: string, b: any) => void,
  orgName: string | null,
) => {
  // console.log(disable);
  return [
    {
      label: '账号',
      name: 'userName',
      require: [
        {
          pattern: /^1(3\d|4[5-9]|5[0-35-9]|6[567]|7[0-8]|8\d|9[0-35-9])\d{8}$/,
          message: '请输入手机号',
        },
      ],
      render: (
        <Input
          placeholder='请输入手机号'
          style={{ width: '285px' }}
          disabled={disable.disable}
        />
      ),
    },
    {
      label: '员工姓名',
      name: 'nickName',
      require: [],
      render: (
        <Input
          placeholder='真实姓名'
          style={{ width: '285px' }}
          disabled={disable.disable}
        />
      ),
    },
    {
      label: '所属组织',
      name: 'organizationId',
      require: [],
      render: (
        <Select
          showSearch
          placeholder='请选择所属组织'
          style={{ width: '285px' }}
          onSearch={onsearch}
          onChange={onchanage}
          disabled={disable.disable || disable.title === '编辑'}
          filterOption={(input, option: any) =>
            option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
          }
        >
          {list.map((item: userorgRow) => {
            // console.log(item);
            return (
              <Option
                value={item.organizationId}
                key={item.organizationId}
                dataname={item.organizationType}
              >
                {item.organizationName}
              </Option>
            );
          })}
        </Select>
      ),
    },
    {
      label: '联系方式',
      require: [
        {
          pattern: /^1(3\d|4[5-9]|5[0-35-9]|6[567]|7[0-8]|8\d|9[0-35-9])\d{8}$/,
          message: '请输入正确的联系方式',
        },
      ],
      name: 'phonenumber',
      render: (
        <Input
          placeholder='请输入联系方式'
          maxLength={11}
          style={{ width: '285px' }}
          disabled={disable.disable}
        />
      ),
    },
    {
      label: '账号角色',
      require: [],
      name: 'roleIds',
      render:
        // eslint-disable-next-line no-nested-ternary
        orgName !== '' ? (
          treeData.length === 0 ? (
            '暂无相关角色'
          ) : (
            <Checkbox.Group
              className={style.checkGrop}
              disabled={disable.disable}
            >
              {treeData.map((item: userroleRow) => {
                return (
                  <Checkbox value={item.roleId} key={item.roleId}>
                    {item.roleName}
                  </Checkbox>
                );
              })}
            </Checkbox.Group>
          )
        ) : (
          '请先选择所属组织'
        ),
    },
  ];
};
// 角色基本信息
export const addRoleForm = (
  list: roleIndustry[],
  treeData: roledatenum[],
  disable: {
    disable: boolean;
    title: string;
  },
  oncheck: (e: any, b: any) => void,
  checkedKeys: number[] | [],
) => {
  return [
    {
      label: '角色名称',
      name: 'roleName',
      require: [],
      render: (
        <Input
          style={{ width: '285px' }}
          maxLength={30}
          disabled={disable.disable}
        />
      ),
    },
    {
      label: '组织类型',
      name: 'organizationType',
      require: [],
      render: (
        <Select
          style={{ width: '285px' }}
          disabled={disable.disable || disable.title === '编辑'}
        >
          {list.map((item: roleIndustry) => {
            return (
              <Option value={item.dictLabel} key={item.dictLabel}>
                {item.dictLabel}
              </Option>
            );
          })}
        </Select>
      ),
    },
    {
      label: '角色描述',
      name: 'remark',
      require: [],
      render: (
        <TextArea
          maxLength={50}
          disabled={disable.disable}
          showCount
          style={{ width: '285px' }}
          autoSize={{ minRows: 2, maxRows: 6 }}
        />
      ),
    },
    {
      label: '权限',
      require: [],
      name: 'menuIds',
      render:
        treeData.length > 0 ? (
          <Tree
            treeData={treeData}
            autoExpandParent
            height={300}
            defaultExpandAll
            checkable
            checkedKeys={{
              checked: checkedKeys,
              halfChecked: [],
            }} // 选中复选框的树节点
            style={{ width: '285px' }}
            onCheck={oncheck}
            disabled={disable.disable}
          />
        ) : (
          '请先选择组织类型'
        ),
    },
  ];
};

export interface permissionListFacelist {
  dictLabelobj: { dictLabel: string };
}
export interface permissionListFace {
  dictLabel: permissionListFacelist['dictLabelobj'][];
  subobj: {
    menuName?: string | number | null;
    parentName?: string | number | null;
    parentId?: string | number | null;
    orderNum?: string | number | null;
    path?: string | number | null;
    menuType?: string | number | null;
    status?: string | number | null;
    perms?: string | number | null;
    organizationType?: any;
    remark?: string | number | null;
    menuId?: string | number | null;
  };
}
// 权限列表

export const permissionList = (
  dictTypes: permissionListFace['dictLabel'] | [],
  changeText: string,
) => {
  return [
    {
      label: '权限名称',
      name: 'menuName',
      require: true,
      rules: {},
      hml: <Input style={{ width: '270px' }} disabled={changeText === ''} />,
    },
    {
      label: '权限类型',
      name: 'menuType',
      require: true,
      rules: {},
      hml: (
        <Select style={{ width: '270px' }} disabled={changeText === ''}>
          <Select.Option value='M'>目录权限</Select.Option>
          <Select.Option value='C'>菜单权限</Select.Option>
          <Select.Option value='F'>按钮权限</Select.Option>
        </Select>
      ),
    },
    {
      label: '组织类型',
      name: 'organizationType',
      require: true,
      rules: {},
      hml: (
        <Select
          mode='multiple'
          disabled={changeText === '' || changeText === 'edit'}
        >
          {dictTypes.map((item: permissionListFacelist['dictLabelobj']) => {
            return (
              <Option value={item.dictLabel} key={item.dictLabel}>
                {item.dictLabel}
              </Option>
            );
          })}
        </Select>
      ),
    },
    {
      label: '权限标识',
      name: 'perms',
      require: true,
      rules: {},
      hml: <Input style={{ width: '270px' }} disabled={changeText === ''} />,
    },
    {
      label: '图标地址',
      name: 'icon',
      require: false,
      rules: {},
      hml: <Input style={{ width: '270px' }} disabled={changeText === ''} />,
    },
    {
      label: '链接地址',
      name: 'path',
      require: false,
      rules: {},
      hml: <Input style={{ width: '270px' }} disabled={changeText === ''} />,
    },
    {
      label: '启用/禁用',
      name: 'status',
      require: true,
      rules: {},
      hml: (
        <Select style={{ width: '270px' }} disabled={changeText === ''}>
          <Select.Option value='0'>启用</Select.Option>
          <Select.Option value='1'>禁用</Select.Option>
        </Select>
      ),
    },
    {
      label: '顺序',
      name: 'orderNum',
      require: true,
      rules: {
        pattern: /^[0-9]+\.{0,1}[0-9]*$/,

        message: `请输入数字`,
      },
      hml: <Input style={{ width: '270px' }} disabled={changeText === ''} />,
    },
    {
      label: '备注',
      name: 'remark',
      require: false,
      rules: {},
      hml: (
        <TextArea
          disabled={changeText === ''}
          maxLength={200}
          showCount
          rows={5}
          style={{ width: '270px' }}
        />
      ),
    },
  ];
};

const sortTreeByOrder = (arr: Array<TreeAddForm>) => {
  if (arr.length > 0) {
    arr.sort((obj1: TreeAddForm, obj2: TreeAddForm) => {
      const val = obj1.orderNum - obj2.orderNum;
      return val;
    });
  }
};
const formatToTree = (treeData: TreeAddForm[], key?: number | string) => {
  return treeData
    .filter(item => {
      const backF = item;
      if (!backF.parentId) {
        backF.parentId = 0;
      }
      return !key ? backF.parentId === 0 : backF.parentId === key;
    })
    .map(item => {
      const back = item;
      back.children = formatToTree(treeData, item.menuId);
      sortTreeByOrder(back.children);
      return back;
    });
};
const initTreeStructure = (data: any) => {
  return formatToTree(data);
};
const filterType = (data: userroleRow[]) => {
  const arr: any[] = [];
  // eslint-disable-next-line
  data.forEach((item: userroleRow) => {
    arr.push(item);
  });
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return arr;
};
// 权限列表格式生成
export const filterListTree = (data: userroleRow[]) => {
  const auth: any = {
    id: 0,
    menuId: 0,
    menuType: 'M',
    value: 0,
    component_path: '',
    is_link: 'false',
    hidden: 'false',
    isFrame: 'false',
    visible: 'false',
    title: '零碳管理平台',
    kind: 0,
    ident: '1',
    orderNum: 1,
    status: 'true',
    name: '零碳管理平台',
    key: '0-0',
    children: [],
  };
  // eslint-disable-next-line no-param-reassign
  data = filterType(data);
  auth.children = initTreeStructure(data);
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return auth.children;
};

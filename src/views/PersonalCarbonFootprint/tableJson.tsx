/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-07-07 11:48:00
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-30 12:12:15
 */
import { Button, Input, Popconfirm, Select, Tooltip } from 'antd';
import TextArea from 'antd/lib/input/TextArea';
import Permission from '@/utils/permission';
import style from './index.module.less';

const { Option } = Select;
export interface SchemaText {
  $schema: Schema[];
}

export interface Schema {
  id: string;
  url: string;
  list: SchemaList[];
}

export interface SchemaList {
  label: string;
  name: string;
  type: string;
  val: any;
}

export const PersonInput = <Input maxLength={100} />;
export const PersonSelct = (optionlist: any[]) => {
  return (
    <Select>
      {optionlist.map((item: any) => {
        return <Option value={item.name}>{item.label}</Option>;
      })}
    </Select>
  );
};

const optionlist = [
  {
    name: 1,
    label: '单选题',
  },
  {
    name: 2,
    label: '多选题',
  },
];
export const SearchPerson = (
  handleEdit: (e: any, b: any) => void,
  optiontype: any[],
) => {
  return [
    {
      id: '题目管理',
      url: '/Personalcarbonfootprint/subject',
      addtext: '添加题目',
      addUrl: '/Personalcarbonfootprint/subject/add',
      editUrl: '/Personalcarbonfootprint/subject/edit',
      adddPersinon: 'subject:add',
      list: [
        {
          label: '题干',
          name: 'topic',
          type: 'input',
          val: [],
        },
        {
          label: '题目类型',
          name: 'suType',
          type: 'select',
          val: optionlist,
        },
        {
          label: '题目分类',
          name: 'suClassify',
          type: 'select',
          val: optiontype,
        },
      ],
      columns: [
        {
          title: '题目ID',
          key: 'id',
          dataIndex: 'id',
          width: '75px',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName} placement='topLeft'>
                {roleName}
              </Tooltip>
            );
          },
        },
        {
          title: '题干',
          key: 'topic',
          dataIndex: 'topic',
          width: 200,
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName} placement='topLeft'>
                {`${roleName}`}
              </Tooltip>
            );
          },
        },
        {
          title: '题目类型',
          key: 'suType',
          dataIndex: 'suType',
          width: 200,
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName} placement='topLeft'>
                {Number(roleName) === 1 ? '单选题' : '多选题'}
              </Tooltip>
            );
          },
        },
        {
          title: '题目分类',
          key: 'suClassify',
          dataIndex: 'suClassify',
          width: '20%',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName} placement='topLeft'>
                {`${roleName}`}
              </Tooltip>
            );
          },
        },
        {
          title: '操作',
          key: 'roleName',
          width: '20%',
          ellipsis: true,
          render: (roleName: string, record: any) => {
            return (
              <>
                <Permission flag='subject:edit'>
                  <Button
                    type='link'
                    onClick={() => handleEdit('编辑', record)}
                  >
                    编辑
                  </Button>
                </Permission>
                <Permission flag='subject:delete'>
                  <Popconfirm
                    title='删除后不可恢复，是否删除该选项？'
                    okText='确认'
                    cancelText='取消'
                    onConfirm={() => handleEdit('删除', record)}
                  >
                    <Button type='link' danger>
                      删除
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
      id: '问卷管理',
      addtext: '添加问卷',
      addUrl: '/Personalcarbonfootprint/questionnaire/add',
      adddPersinon: 'questionnaire:add',
      url: '/Personalcarbonfootprint/questionnaire',
      list: [
        {
          label: '问卷名称',
          name: 'questionnaireName',
          type: 'input',
        },
        {
          label: '版本标识',
          name: 'questionnaireCode',
          type: 'input',
        },
      ],
      columns: [
        {
          title: '序号',
          key: 'roleName',
          dataIndex: 'roleName',
          width: '20%',
          ellipsis: true,
          render: (roleName: string, record: any, index: number) => {
            return (
              <Tooltip title={index} placement='topLeft'>
                {index + 1}
              </Tooltip>
            );
          },
        },
        {
          title: '问卷名称',
          key: 'questionnaireName',
          dataIndex: 'questionnaireName',
          width: '20%',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName} placement='topLeft'>
                {`${roleName}`}
              </Tooltip>
            );
          },
        },
        {
          title: '版本标识',
          key: 'questionnaireCode',
          dataIndex: 'questionnaireCode',
          width: '20%',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={roleName} placement='topLeft'>
                {`${roleName}`}
              </Tooltip>
            );
          },
        },
        {
          title: '单选',
          key: 'singleSelection',
          dataIndex: 'singleSelection',
          width: '20%',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={`${roleName || 0}`} placement='topLeft'>
                {`${roleName || 0}`}
              </Tooltip>
            );
          },
        },
        {
          title: '多选',
          key: 'multipleChoice',
          dataIndex: 'multipleChoice',
          width: '20%',
          ellipsis: true,
          render: (roleName: string) => {
            return (
              <Tooltip title={`${roleName || 0}`} placement='topLeft'>
                {`${roleName || 0}`}
              </Tooltip>
            );
          },
        },
        {
          title: '操作',
          key: 'roleName',
          width: '20%',
          ellipsis: true,
          render: (roleName: string, record: any) => {
            return (
              <>
                <Permission flag='questionnaire:edit'>
                  <Button
                    type='link'
                    onClick={() => handleEdit('编辑', record)}
                  >
                    编辑
                  </Button>
                </Permission>
              </>
            );
          },
        },
      ],
    },
  ];
};
export const PermissionPerson = [
  {
    id: '问卷管理',
    list: '',
  },
];
// 问卷json
export const queColumns = (chanage: (e: any, b: any) => void) => {
  return [
    {
      title: '题目ID',
      key: 'id',
      dataIndex: 'id',
      width: '100px',
      ellipsis: true,
      render: (roleName: string, record: any) => {
        return (
          <Tooltip title={roleName || record.suId} placement='topLeft'>
            {`${roleName || record.suId}`}
          </Tooltip>
        );
      },
    },
    {
      title: '题干',
      key: 'topic',
      dataIndex: 'topic',
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName} placement='topLeft'>
            {`${roleName}`}
          </Tooltip>
        );
      },
    },
    {
      title: '题目分类',
      key: 'suClassify',
      dataIndex: 'suClassify',
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName} placement='topLeft'>
            {roleName}
          </Tooltip>
        );
      },
    },
    {
      title: '题目类型',
      key: 'suType',
      dataIndex: 'suType',
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip
            title={Number(roleName) === 1 ? '单选题' : '多选题'}
            placement='topLeft'
          >
            {`${Number(roleName) === 1 ? '单选题' : '多选题'}`}
          </Tooltip>
        );
      },
    },
    {
      title: '排序',
      key: 'orderNum',
      dataIndex: 'orderNum',
      width: '20%',
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName} placement='topLeft'>
            {`${roleName}`}
          </Tooltip>
        );
      },
    },
    {
      title: '操作',
      key: 'roleName',
      dataIndex: 'roleName',
      width: '20%',
      ellipsis: true,
      render: (text: any, record: any) => {
        return (
          <>
            <Button type='link' onClick={() => chanage('chanage', record)}>
              修改排序
            </Button>
            <Popconfirm
              title='确认删除该条数据吗?'
              onConfirm={() => chanage('delete', record)}
              okText='确认'
              cancelText='取消'
            >
              <Button type='link' danger>
                删除
              </Button>
            </Popconfirm>
          </>
        );
      },
    },
  ];
};
export const queColumnsIndex = (len: number) => {
  return [
    {
      title: `已选中${len}条数据`,
      dataIndex: 'id',
      key: 'id',
      ellipsis: true,
      render: (roleName: string, record: any, index: number) => {
        return (
          <Tooltip title={index + 1} placement='topLeft'>
            {index + 1}
          </Tooltip>
        );
      },
    },
    {
      title: '题干',
      dataIndex: 'topic',
      key: 'topic',
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName} placement='topLeft'>
            {roleName}
          </Tooltip>
        );
      },
    },
    {
      title: '题目分类',
      dataIndex: 'suClassify',
      key: 'suClassify',
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName} placement='topLeft'>
            {roleName}
          </Tooltip>
        );
      },
    },
    {
      title: '题目类型',
      dataIndex: 'suType',
      key: 'suType',
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip
            title={Number(roleName) === 1 ? '单选题' : '多选题'}
            placement='topLeft'
          >
            {`${Number(roleName) === 1 ? '单选题' : '多选题'}`}
          </Tooltip>
        );
      },
    },
  ];
};
// 题目json
export const addSubject = (
  optionlist: any[] | undefined,
  question_bank: any[] | undefined,
  handleChange: (e: any, type: string) => void,
  disabled: boolean,
) => {
  return [
    {
      name: 'suType',
      label: '题目类型',
      span: 5,
      class: style.oneName,
      type: (
        <Select
          disabled={disabled}
          className={style.select}
          placeholder='请选择'
          onSelect={(e: any) => handleChange(e, 'suType')}
        >
          {optionlist?.map(item => {
            return <Option value={item.name}>{item.label}</Option>;
          })}
        </Select>
      ),
    },
    {
      name: 'suClassify',
      label: '题目分类',
      span: 5,
      class: style.oneName,
      type: (
        <Select
          disabled={disabled}
          className={style.select}
          placeholder='请选择'
          onSelect={(e: any) => handleChange(e, 'suClassify')}
        >
          {question_bank?.map(item => {
            return <Option value={item.label}>{item.label}</Option>;
          })}
        </Select>
      ),
    },
    {
      name: 'topic',
      label: '题干',
      span: 2,
      class: style.threeName,
      type: (
        <TextArea
          showCount
          placeholder='请输入'
          maxLength={120}
          className={style.textarea}
          onInput={e => handleChange(e.currentTarget.value, 'topic')}
        />
      ),
    },
  ];
};
export const subjectTable = () => {
  return [
    {
      title: '选项',
      dataIndex: 'name',
      key: 'name',
      editable: true,
      ellipsis: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName} placement='topLeft'>
            {roleName}
          </Tooltip>
        );
      },
    },
    {
      title: '内容',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      editable: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName} placement='topLeft'>
            {roleName}
          </Tooltip>
        );
      },
    },
    {
      title: '活动数据',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      editable: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName} placement='topLeft'>
            {roleName}
          </Tooltip>
        );
      },
    },
    {
      title: (
        <span>
          排放因子（kgCO<sub>2</sub>e/活动数据单位）
        </span>
      ),
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      editable: true,
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName} placement='topLeft'>
            {roleName}
          </Tooltip>
        );
      },
    },
    {
      title: '操作',
      dataIndex: 'name',
      key: 'name',
      render: (roleName: string) => {
        return (
          <Tooltip title={roleName} placement='topLeft'>
            {roleName}
          </Tooltip>
        );
      },
    },
  ];
};
export interface Item {
  key: string;
  name: string;
  age: number;
  address: string;
}
export interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
  editing: boolean;
  dataIndex: string;
  title: any;
  inputType: 'number' | 'text';
  record: Item;
  index: number;
  children: React.ReactNode;
}

export const addSubList = [
  {
    name: 'content',
    label: '选项内容',
    len: 60,
    rules: {
      min: 1,
      message: '选项内容不允许为空',
    },
  },
  {
    name: 'activity',
    label: '活动数据',
    rules: {
      pattern: /^\d{1,12}$|^\d{1,12}[.]\d{1,10}$/,
      message: '最大可输入999999999999.9999999999',
    },
    len: 60,
  },
  {
    name: 'divisor',
    len: 60,
    rules: {
      pattern: /^\d{1,12}$|^\d{1,12}[.]\d{1,10}$/,
      message: '最大可输入999999999999.9999999999',
    },
    label: '排放因子',
  },
];

export const setState = (
  newState: any,
  changeStateFn: (arg0: (state: any) => any) => void,
  callback: (arg0: any) => void,
) => {
  changeStateFn(state => {
    if (state.constructor === Object) {
      // eslint-disable-next-line no-param-reassign
      state = { ...state, ...newState };
    }
    if (state.construct === Array) {
      // eslint-disable-next-line no-param-reassign
      state = newState.slice();
    }
    callback(state);
    return state;
  });
};

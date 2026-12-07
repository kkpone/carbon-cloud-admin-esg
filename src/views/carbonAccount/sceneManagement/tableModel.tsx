import { ColumnsType } from 'antd/es/table';
import { FromItemProps } from '@/components/FormUtil/type';
import { formItemInitInput } from '@/components/FormUtil/util';

/**
 * 表格的表头
 * @returns
 */
export const sceneManagementColumns = (): ColumnsType<any> => {
  return [
    {
      title: '序号',
      dataIndex: 'index',
    },
    {
      title: '场景名称',
      dataIndex: 'sceneName',
    },
    {
      title: '场景类型',
      dataIndex: 'sceneType',
      render: (val: 0 | 1 | 2) => {
        const a = ['默认', '小任务', '自定义'];
        return a[val];
      },
    },
    {
      title: '减碳系数',
      dataIndex: 'rate',
    },
    {
      title: '状态',
      dataIndex: 'sceneStatus',
      render: (val: number) => {
        return (
          <div>
            {val === 0 ? (
              <div
                style={{
                  color: '#3491FA',
                  background: 'rgba(52,145,250,0.06)',
                }}
                className='columsUserStatus'
              >
                已启用
              </div>
            ) : (
              <div
                style={{
                  color: '#6C757D',
                  background: 'rgba(108,117,125,0.06)',
                }}
                className='columsUserStatus'
              >
                已停用
              </div>
            )}
          </div>
        );
      },
    },
  ];
};

/**
 * 场景管理提交---表单通用组件
 */
export const sceneManagementSearchForm = (): FromItemProps<any>[] => {
  const data: FromItemProps<any>[] = [
    {
      ...formItemInitInput('机组名称', 'orgName', false),
    },
    {
      ...formItemInitInput('机组名称2', 'orgName2', false),
    },
    {
      ...formItemInitInput('机组名称3', 'orgName3', false),
    },
    {
      ...formItemInitInput('机组名称4', 'orgName4', false),
    },
  ];
  return data;
};

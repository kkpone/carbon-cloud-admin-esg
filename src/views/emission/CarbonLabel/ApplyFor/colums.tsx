import { ColumnsType } from 'antd/lib/table';
import { Button, Input, Select } from 'antd';
import { CabonLabelApplyForTableData, FilteredValuesData } from './type';
import TextWidthOverflow from '@/views/components/byWidth';
import { ApplyForAccountStatusLabel, ApplyForLabelTypeText } from '../constant';

/**
 * 申请状态的下拉options
 */
const statusOptions = Object.keys(ApplyForAccountStatusLabel).map(data => {
  return {
    label: ApplyForAccountStatusLabel[Number(data)],
    value: data,
  };
});

/**
 * 申请状态的下拉options
 */
const labelTypeOptions = Object.keys(ApplyForLabelTypeText).map(data => {
  return {
    label: ApplyForLabelTypeText[Number(data)],
    value: data,
  };
});

/**
 * 碳标签申请
 */
export const carbonLabelApplyForTableCol = (
  filteredValues: FilteredValuesData,
  setFilteredValues: React.Dispatch<React.SetStateAction<FilteredValuesData>>,
): ColumnsType<CabonLabelApplyForTableData> => [
  {
    title: '产品名称',
    width: 200,
    fixed: 'left',
    dataIndex: 'productName',
    render: (val: string) => <TextWidthOverflow value={val} width={160} />,
  },
  {
    title: '品牌名称',
    width: 200,
    dataIndex: 'brand',
    render: (val: string) => <TextWidthOverflow value={val} width={160} />,
  },
  {
    title: '规格型号',
    width: 180,
    dataIndex: 'specs',
    render: (val: string) => <TextWidthOverflow value={val} width={160} />,
  },
  {
    title: '单位排放量',
    width: 240,
    dataIndex: 'accountPerEmission',
    render: (val: string, item: CabonLabelApplyForTableData) => {
      const emission = `${item.accountPerEmission || '-'}${
        item.accountUnitName || '-'
      }${item?.unitName ? `/${item.unitName}` : '-'}`;
      return <TextWidthOverflow value={emission} width={200} />;
    },
  },
  {
    title: '核算周期',
    width: 220,
    dataIndex: 'startTime',
    render: (val: string, item: CabonLabelApplyForTableData) => {
      const start = item.startTime || '-';
      const end = item.endTime || '-';
      const time = `${start} - ${end}`;
      return <TextWidthOverflow value={time} width={200} />;
    },
  },
  {
    title: '标签类型',
    width: 200,
    dataIndex: 'labelTypeList',
    render: (val: number[]) => ApplyForLabelTypeText[val[0]],
    filteredValue: filteredValues.labelTypeList,
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm }) => (
      <div style={{ padding: '5px 10px' }}>
        <Select
          mode='multiple'
          allowClear
          style={{ width: 180 }}
          placeholder='标签类型'
          value={selectedKeys}
          onChange={(val: any) => {
            setSelectedKeys(val);
            setFilteredValues({
              ...filteredValues,
              labelTypeList: val,
            });
            confirm();
          }}
          onClear={() => {
            setFilteredValues({
              ...filteredValues,
              labelTypeList: null,
            });
            setSelectedKeys([]);
            confirm();
          }}
          options={labelTypeOptions}
        />
      </div>
    ),
  },
  {
    title: '申请人',
    width: 130,
    dataIndex: 'applyName',
    filteredValue: filteredValues.updateByName,
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm }) => (
      <div style={{ padding: '5px 10px' }}>
        <Input
          allowClear
          value={selectedKeys[0]}
          onChange={(e: any) =>
            setSelectedKeys(e.target.value ? [e.target.value] : [])
          }
          onPressEnter={() => {
            confirm();
          }}
          placeholder='申请人'
        />
        <div style={{ textAlign: 'right', marginTop: 5 }}>
          <Button
            type='text'
            style={{
              marginLeft: 5,
              fontSize: 14,
              padding: '2px 10px',
              height: 28,
            }}
            onClick={() => {
              setSelectedKeys([]);
              setFilteredValues({
                ...filteredValues,
                updateByName: null,
              });
              confirm();
            }}
          >
            重置
          </Button>
          <Button
            type='primary'
            style={{
              marginLeft: 5,
              fontSize: 14,
              padding: '2px 10px',
              height: 28,
            }}
            onClick={() => {
              setFilteredValues({
                ...filteredValues,
                updateByName: selectedKeys,
              });
              confirm();
            }}
          >
            搜索
          </Button>
        </div>
      </div>
    ),
  },
  {
    title: '申请状态',
    width: 200,
    dataIndex: 'statusList',
    render: (val: number[]) => {
      return ApplyForAccountStatusLabel[val[0]];
    },
    filteredValue: filteredValues.statusList,
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm }) => (
      <div style={{ padding: '5px 10px' }}>
        <Select
          mode='multiple'
          allowClear
          style={{ width: 180 }}
          placeholder='申请状态'
          value={selectedKeys}
          onChange={val => {
            setSelectedKeys(val);
            setFilteredValues({
              ...filteredValues,
              statusList: val,
            });
            confirm();
          }}
          onClear={() => {
            setSelectedKeys([]);
            setFilteredValues({
              ...filteredValues,
              statusList: null,
            });
            confirm();
          }}
          options={statusOptions}
        />
      </div>
    ),
  },
  {
    title: '申请时间',
    width: 200,
    dataIndex: 'applyTime',
    render: val => <TextWidthOverflow value={val} width={200} />,
  },
  {
    title: '申请编号',
    width: 200,
    // fixed: 'right',
    dataIndex: 'applyNum',
    filteredValue: filteredValues.applyNum,
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm }) => (
      <div style={{ padding: '5px 10px' }}>
        <Input
          allowClear
          value={selectedKeys[0]}
          onChange={e =>
            setSelectedKeys(e.target.value ? [e.target.value] : [])
          }
          onPressEnter={() => {
            confirm();
          }}
          placeholder='申请编号'
        />
        <div style={{ textAlign: 'right', marginTop: 5 }}>
          <Button
            type='text'
            style={{
              marginLeft: 5,
              fontSize: 14,
              padding: '2px 10px',
              height: 28,
            }}
            onClick={() => {
              setSelectedKeys([]);
              setFilteredValues({
                ...filteredValues,
                applyNum: null,
              });
              confirm();
            }}
          >
            重置
          </Button>
          <Button
            type='primary'
            style={{
              marginLeft: 5,
              fontSize: 14,
              padding: '2px 10px',
              height: 28,
            }}
            onClick={() => {
              setFilteredValues({
                ...filteredValues,
                applyNum: selectedKeys,
              });
              confirm();
            }}
          >
            搜索
          </Button>
        </div>
      </div>
    ),
  },
];

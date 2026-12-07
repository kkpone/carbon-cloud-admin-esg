/**
 * @description 选择标签
 * visible 控制弹窗显隐
 * selectKeys 表格中已经选中的弹窗
 * onCancel 弹窗取消的方法
 * onConfime 弹窗确认时的方法
 */
import SearchForm, { SearchFormItem } from '@views/components/SearchForm';
import {
  apiListALLByDictTypeBatch,
  apiQsueryListBylableh,
  apiSourceList2SourceLite,
} from '@views/emission/service';
import { Modal, Table } from 'antd';
import { ColumnsType } from 'antd/lib/table';
import { FC, useEffect, useMemo, useState } from 'react';

import useSyncCallback from '@/utils/useSyncCallback';

import { AddFactorSource, Dicts, SourceList2Row } from '../../utils/index-type';
import { SearchParams } from '../utils';

export enum ModalLabel {
  'business' = 'business',
  'factorLabel' = 'factorLabel',
  'source' = 'source',
}
interface EmissionModelProps {
  visible: boolean;
  selectKeys?: React.Key[];
  filterDisabled?: boolean;
  onCancel: () => void;
  onConfime: (value: React.Key[]) => void;
  currentLabel?: ModalLabel; // business表示行业标签 labelFactor 因子标签
  onConfimeRow?: (value: AddFactorSource[]) => void;
}

const EmissionModel: FC<EmissionModelProps> = ({
  visible,
  selectKeys,
  onCancel,
  onConfime,
  filterDisabled,
  currentLabel,
  onConfimeRow,
}) => {
  const [pageNum, setPageNum] = useState<number>(1);
  const [pageSize] = useState<number>(10);
  const [pageCount, setPageCount] = useState<number>(10);
  const [searchParams, setSearchParams] = useState<SearchParams>({
    pageNum: 1,
    pageSize: 10,
  });
  const [currentRow, changeCurrentRow] = useState<AddFactorSource[]>([]);
  const [selectedResourceRowKeys, setSelectedResourceRowKeys] = useState<
    React.Key[]
  >([]);
  const [menList, getMenuList] = useState<SourceList2Row[]>([]);
  const [BranchList, getBranchList] = useState<{
    // 因子标签
    factorLabel?: Dicts[];
    // 行业标签
    business?: Dicts[];
  }>({});

  // 分类列表
  const apiListALLByDictTypeBatchFn = async () => {
    await apiListALLByDictTypeBatch({
      dictTypes: currentLabel || 'factorLabel',
    }).then(({ data }) => {
      getBranchList({ ...data.data });
    });
  };
  // 枚举值
  const apiQsueryListBylablehFn = async () => {
    if (currentLabel === 'source') {
      await apiSourceList2SourceLite({
        ...searchParams,
        pageNum,
        pageSize: 100000,
        enableStatus: filterDisabled ? 1 : undefined,
      }).then(({ data }) => {
        if (data.code === 200) {
          getMenuList([...data?.rows]);
          setPageCount(data?.total);
        }
      });
      return;
    }
    await apiQsueryListBylableh({
      dictType: currentLabel || 'factorLabel',
      ...searchParams,
      pageNum,
      pageSize: 100000,
    }).then(({ data }) => {
      if (data.code === 200) {
        getMenuList([...data.rows]);
        setPageCount(data.total);
      }
    });
  };
  const syncCallbackFn = useSyncCallback(apiQsueryListBylablehFn);
  useEffect(() => {
    apiListALLByDictTypeBatchFn();
    syncCallbackFn();
    if (selectKeys) {
      setSelectedResourceRowKeys([...selectKeys]);
    }
    return () => {
      getMenuList([]);
      setSelectedResourceRowKeys([]);
    };
  }, [selectKeys, currentLabel, visible]);

  const columns: ColumnsType<{
    id: string;
    sourceType?: string | number;
    sourceName?: string;
    dictValue?: string;
    dictLabel?: string;
  }> = [
    {
      title: '序号',
      dataIndex: 'id',
      key: 'id',
      render: (t: string, _, index) => index + 1,
    },
    {
      title: currentLabel === 'business' ? '行业' : '标签名称',
      dataIndex: 'dictLabel',
      key: 'dictLabel',
    },
    {
      title: currentLabel === 'business' ? '行业门类' : '标签分类',
      dataIndex: 'sourceName',
      key: 'sourceName',
    },
  ];
  const newColums: ColumnsType<{
    id: string;
    sourceType?: string | number;
    sourceName?: string;
    dictValue?: string;
    dictLabel?: string;
  }> = [
    {
      title: '序号',
      dataIndex: 'id',
      key: 'id',
      render: (t: string, _, index) => index + 1,
    },
    {
      title: '数据版本名称',
      dataIndex: 'institution',
      key: 'institution',
    },
    {
      title: '发布机构（全称）',
      dataIndex: 'parentName',
      key: 'parentName',
    },
    {
      title: '源文件名称',
      dataIndex: 'source',
      key: 'source',
    },
    // {
    //   title: '来源类别',
    //   dataIndex: 'sourceLevellable',
    //   key: 'sourceLevellable',
    // },
    {
      title: '发布年份',
      dataIndex: 'year',
      key: 'year',
    },
    // {
    //   title: '发布机构地区',
    //   dataIndex: 'countriesLable',
    //   key: 'countriesLable',
    // },
  ];
  const formList = useMemo<SearchFormItem[]>(() => {
    if (currentLabel === 'business') {
      return [
        {
          name: 'dictLabel',
          placeholder: '行业',
          label: '行业',
        },
        {
          name: 'dictValue',
          placeholder: '行业门类',
          label: '行业门类',
          type: 'select',
          searchOptionData: BranchList.business,
        },
      ];
    }
    if (currentLabel === ModalLabel.factorLabel) {
      return [
        {
          name: 'dictLabel',
          placeholder: '标签名称',
          label: '标签名称',
        },
        {
          name: 'dictValue',
          placeholder: '标签分类',
          label: '标签分类',
          type: 'select',
          searchOptionData: BranchList.factorLabel,
        },
      ];
    }
    if (currentLabel === 'source') {
      return [
        {
          name: 'parentName',
          placeholder: '发布机构',
          label: '发布机构',
        },
        {
          name: 'institution',
          placeholder: '数据版本名称',
          label: '数据版本名称',
        },
        {
          name: 'source',
          placeholder: '源文件名称',
          label: '源文件名称',
        },
      ];
    }
    return [
      {
        name: 'dictLabel',
        placeholder: '标签名称',
        label: '标签名称',
      },
      {
        name: 'dictValue',
        placeholder: '标签分类',
        label: '标签分类',
        searchOptionData: BranchList.factorLabel,
      },
    ];
  }, [BranchList]);
  const onSearch = (params: SearchParams) => {
    setPageNum(1);
    setSearchParams(params);
    syncCallbackFn();
  };
  const culColumns = () => {
    if (currentLabel === 'source') {
      return newColums;
    }
    return columns;
  };
  const filterMultipleFn = () => {
    if (currentLabel === 'source') {
      return true;
    }
    return false;
  };
  return (
    <Modal
      title={
        // eslint-disable-next-line no-nested-ternary
        currentLabel === 'business'
          ? '选择行业'
          : currentLabel === 'source'
          ? '选择来源'
          : '选择标签'
      }
      open={visible}
      onOk={() => {
        if (currentLabel === 'source' && onConfimeRow) {
          onConfimeRow(currentRow);
          return;
        }
        onConfime([...selectedResourceRowKeys]);
      }}
      onCancel={() => {
        onCancel();
      }}
      width={1200}
    >
      {visible ? (
        <SearchForm
          open={visible}
          formList={formList}
          onSearch={onSearch}
          onClick={() => {}}
        />
      ) : (
        ''
      )}
      {filterMultipleFn()
        ? visible &&
          menList.length > 0 && (
            <Table
              // @ts-ignore  这个column支持多个类型 SourceList2Row
              columns={culColumns()}
              dataSource={menList}
              pagination={{
                pageSize,
                total: pageCount,
                current: pageNum,
                onChange: pageNum => {
                  setPageNum(pageNum);
                  // useSyncCallbackFn();
                },
                showSizeChanger: false,
              }}
              rowKey={item => `${item.id}`}
              rowSelection={{
                selectedRowKeys: selectedResourceRowKeys,
                onChange: (selectedRowKeys: React.Key[], selectedRows) => {
                  setSelectedResourceRowKeys([...selectedRowKeys]);
                  // @ts-ignore  多个类型待补充
                  changeCurrentRow([...selectedRows]);
                },
                type: 'radio',
              }}
            />
          )
        : visible &&
          menList.length > 0 && (
            <Table
              // @ts-ignore
              columns={culColumns()}
              dataSource={menList}
              pagination={{
                pageSize,
                total: pageCount,
                current: pageNum,
                onChange: pageNum => {
                  setPageNum(pageNum);
                },
                showSizeChanger: false,
              }}
              // @ts-ignore
              rowKey={item => `${item.dictValue ? item.dictValue : 0}`}
              rowSelection={{
                selectedRowKeys: selectedResourceRowKeys,
                onChange: (selectedRowKeys: React.Key[]) => {
                  setSelectedResourceRowKeys([...selectedRowKeys]);
                },
                type: 'checkbox',
              }}
            />
          )}
    </Modal>
  );
};

export default EmissionModel;

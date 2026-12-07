/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-20 15:12:39
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-16 10:44:01
 */
import { Button, Modal } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { compact } from 'lodash-es';
import { RouterProps } from 'react-router-dom';
import { AxiosResponse } from 'axios';
import { useEffect, useState } from 'react';
import { FromItemProps } from '@/components/FormUtil/type';
import { FreeProductType } from './type';
import { addEllipsisToColumn } from '@/utils/columns';
import {
  getFreeListUsingGETSaasControllerApi,
  SysMultiLanguage,
} from '@/sdks/java/v3';
import { RouteMaps, virtualLinkTransform } from '@/router';
import { Dicts } from '@/views/emission/utils/index-type';
import { FetchPage } from '@/components/TableUtil/types/util';
import { JavaPageResponseRowInData } from '@/api/index-types';
import { listALLByDictTypeBatch } from '@/api/api';
import Permission from '@/utils/permission';

/** 免费产品配置 */
export const freeProductColumns = (
  onDel?: (record: FreeProductType) => Promise<any>,
  isAdd?: boolean,
): ColumnsType<FreeProductType> => {
  const list: ColumnsType<FreeProductType> = [
    {
      title: '更新人',
      dataIndex: 'updateBy',
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
    },
    {
      title: '操作',
      dataIndex: 'ac',
      width: 100,
      render: (t, record) => {
        return (
          <Permission flag='system:free:remove'>
            <Button type='link' onClick={() => onDel?.(record)}>
              删除
            </Button>
          </Permission>
        );
      },
    },
  ];
  return addEllipsisToColumn<FreeProductType>(
    compact([
      {
        title: '序号',
        dataIndex: 'index',
      },
      {
        title: '产品名称',
        dataIndex: 'productName',
      },
      {
        title: '产品ID',
        dataIndex: 'productId',
      },
      isAdd
        ? {
            title: '产品简介',
            dataIndex: 'productInfo',
          }
        : '',
      ...(!isAdd ? list : []),
    ]),
  );
};
/** 多语言 column */
export const languageColumns = ({
  onDel,
  history,
}: {
  onDel: (record: SysMultiLanguage) => Promise<any>;
  history: RouterProps['history'];
}): ColumnsType<SysMultiLanguage> => {
  return [
    {
      title: '序号',
      dataIndex: 'index',
    },
    {
      title: '字段名称',
      dataIndex: 'fieldName',
    },
    {
      title: '字段标识',
      dataIndex: 'fieldLabel',
    },
    {
      title: '更新人',
      dataIndex: 'updateBy',
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
    },
    {
      title: '操作',
      dataIndex: 'ac',
      width: 220,
      render: (t, record) => {
        return (
          <>
            <Permission flag='system:language:remove'>
              <Button type='link' onClick={() => onDel(record)}>
                删除
              </Button>
            </Permission>
            <Permission flag='system:language:edit'>
              <Button
                type='link'
                onClick={() =>
                  history.push(
                    virtualLinkTransform(
                      RouteMaps.saasLanguageEdit,
                      [':id'],
                      [record.id],
                    ),
                  )
                }
              >
                编辑
              </Button>
            </Permission>
            <Permission flag='system:language:query'>
              <Button
                type='link'
                onClick={() =>
                  history.push(
                    virtualLinkTransform(
                      RouteMaps.saasLanguageShow,
                      [':id'],
                      [record.id],
                    ),
                  )
                }
              >
                详情
              </Button>
            </Permission>
          </>
        );
      },
    },
  ];
};

export const languageColumn = <Record = any,>(): ColumnsType<Record> => {
  return [
    {
      title: '序号',
      dataIndex: 'index',
    },
    {
      title: '字段名称',
      dataIndex: 'index',
    },
    {
      title: '字段标识',
      dataIndex: 'index',
    },
    {
      title: '英文',
      dataIndex: 'index',
    },
    {
      title: '字段类别',
      dataIndex: 'index',
    },
    {
      title: '所属产品',
      dataIndex: 'index',
    },
    {
      title: '更新人',
      dataIndex: 'index',
    },
    {
      title: '更新时间',
      dataIndex: 'index',
    },
    {
      title: '操作',
      dataIndex: 'index',
      render() {
        return (
          <>
            <Button>编辑</Button>
            <Button
              onClick={() => {
                Modal.confirm({
                  title: '确定要删除该条信息？',
                });
              }}
            >
              删除
            </Button>
            <Button>详情</Button>
          </>
        );
      },
    },
  ];
};

/** 多语言、编辑、详情、添加 */
export const languageFormItem = ({
  style,
  productSource,
}: {
  productSource: Dicts[];
  style: Record<string, string>;
}): FromItemProps<any>[] => {
  return [
    {
      name: 'fieldName',
      label: '字段名称',
      type: 'input',
      rules: true,
      className: style.formItem,
      props: {
        maxLength: 400,
      },
    },
    {
      name: 'fieldLabel',
      label: '字段标识',
      type: 'input',
      rules: true,
      className: style.formItem,
      props: {
        maxLength: 400,
      },
    },
    {
      name: 'fieldType',
      label: '字段类别',
      type: 'select',
      rules: true,
      className: style.formItem,
      props: {
        options: Object.entries(languageFieldType).map(t => ({
          label: t[1],
          value: t[0],
        })),
      },
    },
    {
      name: 'productSource',
      label: '所属产品',
      type: 'select',
      rules: true,
      className: style.formItem,
      props: {
        options: productSource.map(d => ({
          label: d.dictLabel,
          value: d.dictValue,
        })),
      },
    },
  ];
};

/** 页面的类型 */
export enum PageType {
  'edit',
  'add',
  'show',
}

/** 字段类别 */
export const languageFieldType = {
  // 字段类别 枚举值：1导航产品 2菜单 3列表字段 4按钮 5提示语 6其他文案
  1: '导航产品',
  2: '菜单',
  3: '列表字段',
  4: '按钮',
  5: '提示语',
  6: '其他文案',
};

/** 查询所有的免费产品 */
export const getFreeProducts = (params: FetchPage) =>
  getFreeListUsingGETSaasControllerApi(
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    params.size,
    params.page,
  ) as unknown as Promise<
    AxiosResponse<JavaPageResponseRowInData<FreeProductType>>
  >;

/** 多语言 所属产品 dictionary */
export const getProductSource = () =>
  listALLByDictTypeBatch({ dictTypes: 'language_product_source' }).then(
    ({ data }) => {
      const r = data?.data?.language_product_source || [];
      return r;
    },
  );
/** 多语言 所属产品 dictionary */
export const useProductSources = () => {
  const [productSources, setProductSources] = useState<Dicts[]>([]);
  useEffect(() => {
    getProductSource().then(dict => {
      setProductSources(dict);
    });
  }, []);
  return productSources;
};
/** 多语言 语言类别 en zh .. dictionary */
export const useLanguageType = () => {
  const [productSources, setProductSources] = useState<(Dicts[] | undefined)[]>(
    [],
  );
  useEffect(() => {
    listALLByDictTypeBatch({
      dictTypes: 'multi_language_type,language_product_source',
    }).then(({ data }) => {
      const r = data?.data;
      setProductSources([r?.multi_language_type, r?.language_product_source]);
    });
  }, []);
  return productSources;
};

/**
 * @file 列表搜索条件表单
 * @author lxc
 * */
import '../style.less';
// import {
//   GHGFirstSelect,
//   ISOFirstSelect,
// } from '../dataQuality/controlPlan/component/dataManageJson';
import { FormInstance } from 'antd';
// @ts-ignore
import { History } from 'history';
import { RouteMaps } from '@/router';
import { Dicts } from '@/views/emission/utils/index-type';

interface FromItem {
  label: string;
  name: string;
  type: 'input' | 'select' | 'radio' | 'render' | 'date';
  rules: boolean;
  placeholder: string;
  props: any;
}
interface BtnType {
  btnName: string;
  flag?: string;
  type?: string;
  onClick: () => void;
}
interface FormListType {
  titleName: string;
  formList?: FromItem[];
  btnInfo?: BtnType[];
}

export const getFormList = (
  history: History<unknown>,
  form: FormInstance<any>,
  businessList: Dicts[],
): FormListType => {
  const path = history.location.pathname;
  switch (path) {
    case RouteMaps.accountModelist:
      // 核算模型
      return {
        titleName: '核算模型',
        formList: [
          {
            label: '模型名称',
            name: 'name',
            type: 'input',
            placeholder: '请输入',
            rules: false,
            props: {
              maxLength: 50,
            },
          },
          {
            label: '模型类别',
            name: 'customization',
            type: 'select',
            placeholder: '请输入',
            rules: false,
            props: {
              style: { width: 180 },
              options: [
                { label: '通用模型', value: 1 },
                { label: '定制模型', value: 0 },
              ],
            },
          },
          {
            label: '组织编号',
            name: 'companyNumber',
            type: 'input',
            placeholder: '请输入',
            rules: false,
            props: {
              maxLength: 50,
            },
          },
          {
            label: '适用行业',
            name: 'business',
            type: 'select',
            placeholder: '请输入',
            rules: false,
            props: {
              style: { width: 180 },
              options: businessList.map((item: Dicts) => {
                return {
                  value: item.dictValue,
                  label: item.dictLabel,
                };
              }),
            },
          },
        ],
        btnInfo: [
          {
            flag: 'custom:model:add',
            btnName: '新增',
            onClick: () => {
              history.push(RouteMaps.enterpriseCarbonAccountAddAccountMode);
            },
          },
        ],
      };

    case RouteMaps.emiisionDicList:
      // 排放源字典
      return {
        titleName: '排放源字典',
        formList: [
          {
            label: '排放源名称',
            name: 'name',
            type: 'input',
            placeholder: '请输入',
            rules: false,
            props: {
              maxLength: 50,
            },
          },
          {
            label: '排放源ID',
            name: 'sourceId',
            type: 'input',
            placeholder: '请输入',
            rules: false,
            props: {},
          },
          {
            label: '排放设施/活动',
            name: 'name',
            type: 'input',
            placeholder: '请输入',
            rules: false,
            props: {
              maxLength: 50,
            },
          },
          {
            label: 'GHG分类',
            name: 'ghgCategory',
            type: 'select',
            placeholder: 'GHG分类',
            rules: false,
            props: {
              style: { width: 180 },
              options: [
                { label: '范围一', value: 0 },
                { label: '范围二', value: 1 },
                { label: '范围三', value: 2 },
              ],
            },
          },
          {
            label: 'ISO分类',
            name: 'isoCategory',
            type: 'select',
            placeholder: 'ISO分类',
            rules: false,
            props: {
              style: { width: 180 },
              options: [
                { label: '直接排放或清除', value: 0 },
                { label: '能源间接排放', value: 1 },
              ],
            },
          },
        ],
        btnInfo: [
          {
            flag: 'custom:source:add',
            btnName: '新增',
            onClick: () => {
              history.push(RouteMaps.enterpriseCarbonDicAddEmiision);
            },
          },
        ],
      };

    default:
      return {
        titleName: '暂无列表',
      };
  }
};

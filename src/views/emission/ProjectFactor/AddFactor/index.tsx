import useUrlState from '@ahooksjs/use-url-state';
import { Button } from 'antd';
import { useHistory } from 'react-router-dom';
import { useRef, useState } from 'react';
import { omit } from 'lodash-es';
import { ProjectFactorAddFactorDetailUrlParams } from './type';
import { FactorAddTabs } from '@/views/components/FactorAdd/FactorAddTabs';
import { Toast } from '@/utils/verifty';

import style from './index.module.less';
import {
  CarbonFactorGasFormValues,
  SubFactorTabsValues,
} from '@/views/components/FactorAdd/FactorAddTabs/type';
import {
  getCreatProjectCreateFactorInfo,
  postCreatProjectCreateFactor,
  postCreatProjectEditFactor,
} from '../service';
import { CarbonFactorGasApiValues, SubFactorTabsApiValues } from '../type';

/**
 * 新增因子
 */
const ProjectFactorAddFactor = () => {
  const history = useHistory();

  const factorAddTabsRef = useRef<{
    getFormValues: () => Promise<SubFactorTabsValues>;
    subStatus: 'add' | 'edit' | 'detail';
  }>(null);

  const [urlParams] = useUrlState<ProjectFactorAddFactorDetailUrlParams>();

  /** 提交按钮loading */
  const [subLoading, setSubLoading] = useState(false);

  /** 是否是查看 */
  const isDetail = urlParams.status === 'detail';

  /**
   * 获取表单中的表格因子列表属性 转换成需要的参数
   * @param array 原始表单值
   */
  const changeArrayUnit = (
    array: CarbonFactorGasFormValues[],
  ): CarbonFactorGasApiValues[] => {
    return array.map(arrInfo => {
      const newInfo = {
        ...arrInfo,
        factorUnit: arrInfo.activeUnit?.numerator || '',
        factorUnitM: arrInfo.activeUnit?.denominator
          ? arrInfo.activeUnit?.denominator.join(',')
          : '',
        co2eFactorUnit: arrInfo.co2eUnit?.numerator || '',
        co2eFactorUnitm: arrInfo.co2eUnit?.denominator
          ? arrInfo.co2eUnit?.denominator.join(',')
          : '',
      };
      return omit(newInfo, ['activeUnit', 'co2eUnit']);
    });
  };

  /** 提交表单 */
  const subForm = async () => {
    const formValues = await factorAddTabsRef.current?.getFormValues();
    if (!formValues) return;

    const apiData: SubFactorTabsApiValues = {
      ...formValues,
      carbonFactorGas: changeArrayUnit(formValues.array),
      itemTemporaryId: urlParams?.itemTemporaryId,
    };

    try {
      setSubLoading(true);
      if (factorAddTabsRef.current?.subStatus === 'add') {
        await postCreatProjectCreateFactor(apiData);
        Toast('success', '新增因子成功');
      }
      if (factorAddTabsRef.current?.subStatus === 'edit') {
        await postCreatProjectEditFactor(apiData);
        Toast('success', '因子更新成功');
      }

      history.goBack();
    } finally {
      setSubLoading(false);
    }
  };

  return (
    <div className={style.projectFactorAdd}>
      <FactorAddTabs
        ref={factorAddTabsRef}
        isDetail={isDetail}
        getFactorInfo={getCreatProjectCreateFactorInfo}
      />
      <div className={style.projectFactorAddSubMain}>
        <Button
          onClick={() => {
            history.goBack();
          }}
        >
          返回
        </Button>
        {!isDetail && (
          <Button
            loading={subLoading}
            style={{ marginLeft: 10 }}
            type='primary'
            onClick={subForm}
          >
            提交
          </Button>
        )}
      </div>
    </div>
  );
};

export default ProjectFactorAddFactor;

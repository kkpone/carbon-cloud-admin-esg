/*
 * @@description:展示不同数据集详情的信息组件
 */
import { FC } from 'react';
import ProcessInfo from './ProcessInfo';
import ContactInfo from './ContactInfo';
import FlowInfo from './FlowInfo';
import FlowPropertyInfo from './FlowPropertyInfo';
import LCIAInfo from './LCIAInfo';
import SourceInfo from './SourceInfo';
import UnitInfo from './UnitInfo';
import style from './index.module.less';
import { MENU_ENUM } from '../../config';

const DataBaseMenuTabResultInfo: FC = () => {
  /** 获取url的数据集的参数类型 */
  const urlDataSetTypeValue = new URLSearchParams(location.search).get(
    'dataSetType',
  );
  /** 展示不同的数据集详情页面 */
  const DataBaseResultInfoCom = {
    [MENU_ENUM.PROCESS]: <ProcessInfo />,
    [MENU_ENUM.SOURCE]: <SourceInfo />,
    [MENU_ENUM.CONTACT]: <ContactInfo />,
    [MENU_ENUM.FLOW]: <FlowInfo />,
    [MENU_ENUM.FLOW_PROPERTY]: <FlowPropertyInfo />,
    [MENU_ENUM.LCIA]: <LCIAInfo />,
    [MENU_ENUM.UNIT]: <UnitInfo />,
  };
  return (
    <div className={style.DataInfoBox}>
      {DataBaseResultInfoCom[Number(urlDataSetTypeValue)]}
    </div>
  );
};

export default DataBaseMenuTabResultInfo;

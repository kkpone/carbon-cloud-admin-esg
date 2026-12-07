import { useParams } from 'react-router-dom';

import { MENU_ENUM } from '../config';
import ContactTable from './DataBaseMenuTable/ContactTable';
import FlowPropertyTable from './DataBaseMenuTable/FlowPropertyTable';
import FlowTable from './DataBaseMenuTable/FlowTable';
import LCIATable from './DataBaseMenuTable/LCIATable';
import ProcessTable from './DataBaseMenuTable/ProcessTable';
import SourceTable from './DataBaseMenuTable/SourceTable';
import UnitTable from './DataBaseMenuTable/UnitTable';

const LifeCycleProTableInfo = () => {
  const { dataSetType, dbId } = useParams<{
    dataSetType: string;
    dbId: string;
  }>();
  /** 获取数据集的总数 */
  const total = Number(
    new URLSearchParams(window.location.search)?.get('total') || '',
  );
  const bdName =
    new URLSearchParams(window.location.search)?.get('bdName') || '';

  const categoryValue = Number(dataSetType);
  const dbIdValue = Number(dbId);

  /** 根据数据集类别展示表格组件 */
  const PageRenderComponent = {
    [MENU_ENUM.PROCESS]: (
      <ProcessTable
        category={categoryValue}
        dbId={dbIdValue}
        total={total}
        bdName={bdName}
      />
    ),
    [MENU_ENUM.CONTACT]: (
      <ContactTable category={categoryValue} dbId={dbIdValue} />
    ),
    [MENU_ENUM.FLOW]: <FlowTable category={categoryValue} dbId={dbIdValue} />,
    [MENU_ENUM.LCIA]: <LCIATable category={categoryValue} dbId={dbIdValue} />,
    [MENU_ENUM.UNIT]: <UnitTable category={categoryValue} dbId={dbIdValue} />,
    [MENU_ENUM.SOURCE]: (
      <SourceTable category={categoryValue} dbId={dbIdValue} />
    ),
    [MENU_ENUM.FLOW_PROPERTY]: (
      <FlowPropertyTable category={categoryValue} dbId={dbIdValue} />
    ),
  };
  return <div>{PageRenderComponent[categoryValue]}</div>;
};

export default LifeCycleProTableInfo;

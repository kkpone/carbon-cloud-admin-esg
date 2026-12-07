import useUrlState from '@ahooksjs/use-url-state';
import { useRequest } from 'ahooks';
import { Spin } from 'antd';
import { getProcess } from '../service';
import ProcessList from '@/views/subModules/CarbonFootprintModel/BuildModel/ProcessList';

type UrlStateProps = {
  id?: string;
  /** 1 编辑 2 只读*/
  status?: number;
};

const ProcessLibDetail = () => {
  /** 页面链接上参数 */
  const [urlState] = useUrlState<UrlStateProps>();

  const { data: info, loading: infoLoading } = useRequest(async () => {
    const { data } = await getProcess({ id: urlState.id });
    return data.data;
  });

  return (
    <div>
      <Spin spinning={infoLoading}>
        {info && <ProcessList isProcessLib info={info} />}
      </Spin>
    </div>
  );
};

export default ProcessLibDetail;

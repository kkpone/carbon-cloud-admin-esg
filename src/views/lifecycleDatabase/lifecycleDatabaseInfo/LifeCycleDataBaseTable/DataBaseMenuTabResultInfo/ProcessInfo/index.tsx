import { Descriptions, Radio } from 'antd';
import { FC, useEffect, useState } from 'react';

import { inputOutputColumns, inputPutColumns, lciaColumns } from './column';
import style from './index.module.less';
import { infoFiledColumns } from './info';
import { renderDescriptionItem } from './renderItem';
import {
  getProcessDetailLciaTableApi,
  getProcessDetailTableApi,
} from './service';
import { apiDetailMap } from '../../../config';
import { getQueryParam } from '../../../utils';
import TableWithSerialNumber from '../../components/DataBaseDetailTable/DataBaseDetailTable';

const ProcessInfo: FC = () => {
  const urlId = getQueryParam('id');
  const urlDataSetType = getQueryParam('dataSetType');
  const [detailInfo, setDetailInfo] = useState<Record<string, any>>();
  const [activeTab, setActiveTab] = useState('info');
  const getDetailInfo = async () => {
    const { data } = await apiDetailMap[
      urlDataSetType as unknown as keyof typeof apiDetailMap
    ](Number(urlId));
    setDetailInfo(data?.data);
  };

  // 提取请求输入、输出、LCIA表格逻辑到单独的函数
  const fetchTableData = async (
    directionOrType: 'Input' | 'Output' | 'LCIA',
    processId: number,
    params: any,
  ) => {
    const { pageSize, current = 1 } = params;

    // LCIA 数据处理
    if (directionOrType === 'LCIA') {
      const response = await getProcessDetailLciaTableApi({
        pageNum: current,
        pageSize,
        processId,
      });
      return response; // 直接返回响应
    }

    // 输入/输出数据处理
    const response = await getProcessDetailTableApi({
      exchangeDirection: directionOrType as 'Input' | 'Output',
      processId,
      pageNum: current,
      pageSize,
    });

    // 直接返回响应
    return response;
  };

  useEffect(() => {
    if (activeTab === 'info') {
      getDetailInfo();
    }
  }, [activeTab, urlId, urlDataSetType]);

  const renderContent = () => {
    switch (activeTab) {
      case 'info':
        return infoFiledColumns.map(child => (
          <Descriptions
            column={1}
            key={child?.title}
            title={child.title}
            bordered
            className={style.desBox}
            labelStyle={{
              width: 300,
            }}
          >
            {child?.infoItems?.map?.(item =>
              renderDescriptionItem(item, detailInfo),
            )}
          </Descriptions>
        ));
      case 'inOut':
        return (
          <>
            <div className={style.inputBox}>
              <h3>输入</h3>
              <TableWithSerialNumber
                columns={inputPutColumns}
                requestApi={params =>
                  fetchTableData('Input', Number(urlId), params)
                }
                rowKey='id'
              />
            </div>
            <div className={style.inputBox}>
              <h3>输出</h3>
              <TableWithSerialNumber
                columns={inputOutputColumns}
                requestApi={params =>
                  fetchTableData('Output', Number(urlId), params)
                }
                rowKey='id'
              />
            </div>
          </>
        );
      case 'result':
        return (
          <TableWithSerialNumber
            columns={lciaColumns}
            rowKey='id'
            requestApi={params => fetchTableData('LCIA', Number(urlId), params)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div>
      <Radio.Group
        buttonStyle='solid'
        defaultValue='info'
        className={style.buttonGroup}
        onChange={e => setActiveTab(e.target.value)}
      >
        <Radio.Button value='info'>基本信息</Radio.Button>
        <Radio.Button value='inOut'>输入输出流</Radio.Button>
        <Radio.Button value='result'>LCIA结果</Radio.Button>
      </Radio.Group>
      {renderContent()}
    </div>
  );
};

export default ProcessInfo;

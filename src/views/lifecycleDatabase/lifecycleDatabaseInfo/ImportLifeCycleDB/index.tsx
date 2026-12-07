import { RequestData } from '@ant-design/pro-components';
import { saveAs } from 'file-saver';
import { useState } from 'react';
import ImportFile from './ImportFile';
import { lifeCycleDbColumn } from './column';
import {
  getLifeCycleMenuImportHistoryApi,
  getLifeCycleMenuImportTemplateApi,
  postLifeCycleMenuImportApi,
} from '../service';
import { LifeCycleImportProps } from './type';
import { useIndexColumn } from '@/utils/columns';
import style from './index.module.less';

export type FileType = {
  name: string;
  uid: string;
  url: string;
  suffix: string;
};

const ImportLifeCycleDBPage = () => {
  const urlDbId = new URLSearchParams(location.search).get('dbId');
  const [page, setPage] = useState({
    current: 1,
    pageSize: 10,
  });
  const indexColumn = useIndexColumn<any>((page.current - 1) * page.pageSize);

  return (
    <div className={style.importFileContainer}>
      <ImportFile
        fileTypeText='zip'
        fileTypeValue={['zip', 'Zip']}
        acceptValue='.zip,.Zip'
        templateTipsText='下载数据库模板，根据模板导入数据'
        maxSize={1000}
        // @ts-ignore
        columns={[...indexColumn, ...lifeCycleDbColumn]}
        extraParams={{
          importId: urlDbId,
        }}
        proTableProps={{
          request: async params => {
            const { current = 1, pageSize = 10, importId } = params;
            return getLifeCycleMenuImportHistoryApi({
              pageNum: current,
              pageSize,
              db: Number(importId),
            }).then(({ data }) => {
              setPage({
                current,
                pageSize,
              });
              return {
                data: data?.data?.list,
                success: true,
                total: data?.data?.total,
              } as Partial<RequestData<LifeCycleImportProps>>;
            });
          },
        }}
        onDownloadTemplate={async () => {
          const { data } = await getLifeCycleMenuImportTemplateApi();
          const { fileUrl, fileName } = data?.data || {};
          if (!fileUrl || !fileName) {
            return;
          }
          saveAs(fileUrl, fileName);
        }}
        onImportFile={async (
          fileListParams: FileType,
          successCallBack: () => void,
          failCallBack: () => void,
        ) => {
          const { name, url } = fileListParams;
          try {
            await postLifeCycleMenuImportApi({
              fileName: name,
              fileUrl: url,
              db: Number(urlDbId),
            });
            successCallBack();
          } catch (e) {
            failCallBack();
          }
        }}
      />
    </div>
  );
};
export default ImportLifeCycleDBPage;

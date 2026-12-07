import { checkPermissions } from '@/utils';
// import { TableActions } from '@src/components/Table/components/TableActions';
import I18N from '@src/lang/I18N';
import { Badge, Button, Tooltip } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { compact } from 'lodash-es';

import {
  // CERTIFYPROJECTSTATUS,
  // CERTIFYPROJECTSTATUS_COLOR,
  // CERTIFYPROJECTSTATUS_LABEL,
  CERTIFYPROJECTTYPE,
  CERTIFYPROJECTTYPE_LABEL,
  PAY_STATUS,
  PAY_STATUS_LABEL,
  PAGETAYPE,
} from './const';
import style from './index.module.less';
// import Tags from '../component/Tags';
import { CarbonAuthInfoReturn } from './type';
import {
  CERTIFYPROJECTSTATUS,
  CERTIFYPROJECTSTATUS_COLOR,
  CERTIFYPROJECTSTATUS_LABEL,
} from '../subModules/CarbonFootprintModel/constant';
import { PreliminaryReview } from '../subModules/CarbonFootprintModel/Certification/CertificationForm/components/PreliminaryReview';
import { OnSiteReview } from '../subModules/CarbonFootprintModel/Certification/CertificationForm/components/OnSiteReview';
import { UPloadConfirmationFile } from '../subModules/CarbonFootprintModel/Certification/CertificationForm/components/UploadConfirmationFile';
import { UploadCertificate } from '../subModules/CarbonFootprintModel/Certification/CertificationForm/components/UploadCertificate';

export const columns = ({
  onSubmit,
  onRetract,
  onDelete,
  onPageTo,
  onDownload,
  refresh,
  onDownloadComfirmFile,
}: {
  onSubmit: (id: number, name: string) => Promise<void>;
  onRetract: (id: number, name: string) => Promise<void>;
  onDelete: (id: number, name: string) => Promise<void>;
  onPageTo: (
    pageType: PAGETAYPE,
    id?: number,
    applyNo?: string,
    autoType?: number | string,
  ) => void;
  onDownload: (id: number) => void;
  refresh: () => void;
  onDownloadComfirmFile: (id: number, status: CERTIFYPROJECTSTATUS) => void;
}): ColumnsType<CarbonAuthInfoReturn> => [
  {
    dataIndex: 'companyName',
    title: '企业名称',
    fixed: 'left',
    width: 130,
    ellipsis: {
      showTitle: false,
    },
    render: projectName => (
      <Tooltip placement='topLeft' title={projectName}>
        {projectName}
      </Tooltip>
    ),
  },
  {
    title: '项目名称',
    width: 168,
    fixed: 'left',
    dataIndex: 'projectName',
    ellipsis: {
      showTitle: false,
    },
    render: projectName => (
      <Tooltip placement='topLeft' title={projectName}>
        {projectName}
      </Tooltip>
    ),
  },
  {
    title: 'ID',
    width: 200,
    dataIndex: 'projectNo',
  },
  {
    title: '项目类型',
    width: 150,
    dataIndex: 'authType',
    render: (t: CERTIFYPROJECTTYPE) =>
      CERTIFYPROJECTTYPE_LABEL[t] ? CERTIFYPROJECTTYPE_LABEL[t] : '-',
  },
  // {
  //   title: I18N.Certification.certificationContent,
  //   width: 192,
  //   dataIndex: 'reportName',
  //   ellipsis: true,
  // },
  {
    title: '状态',
    dataIndex: 'status',
    width: 150,
    render: (t: CERTIFYPROJECTSTATUS) =>
      CERTIFYPROJECTSTATUS_LABEL[t] ? (
        <div
          className={style.certificationBadage}
          style={{ backgroundColor: CERTIFYPROJECTSTATUS_COLOR[t] }}
        >
          {CERTIFYPROJECTSTATUS_LABEL[t]}
        </div>
      ) : (
        '-'
      ),
  },
  {
    dataIndex: 'updateByName',
    title: '更新人',
    width: 100,
  },
  {
    dataIndex: 'updateTime',
    title: I18N.carbonFootprint.updateTime,
    width: 130,
  },
  {
    dataIndex: 'payStatus',
    title: '支付状态',
    width: 100,
    render: (t: PAY_STATUS) =>
      PAY_STATUS_LABEL[t] !== undefined ? PAY_STATUS_LABEL[t] : '-',
  },
  {
    dataIndex: 'contract',
    title: '合同文件',
    width: 130,
    render: (t, r) => {
      const contractFile = r?.confirmFile?.find(
        item => item.type === 'contractFile',
      )?.file;
      return (
        <div className={style.center}>
          {contractFile ? (
            <Button
              className={style.textBtn}
              type='link'
              onClick={() => window.open(contractFile.url, '_blank')}
            >
              下载
            </Button>
          ) : (
            '-'
          )}
        </div>
      );
    },
  },
  {
    dataIndex: 'auditReport',
    title: '现场检查报告',
    width: 130,
    render: (t, r) => {
      const auditRpt = r?.confirmFile?.find(
        item => item.type === 'auditRpt',
      )?.file;
      return (
        <div className={style.center}>
          {auditRpt ? (
            <Button
              className={style.textBtn}
              type='link'
              onClick={() => window.open(auditRpt.url, '_blank')}
            >
              下载
            </Button>
          ) : (
            '-'
          )}
        </div>
      );
    },
  },
  {
    dataIndex: 'verifyReport',
    title: '核查报告',
    width: 130,
    render: (t, r) => {
      const verifyRpt = r?.confirmFile?.find(
        item => item.type === 'verifyRpt',
      )?.file;
      return (
        <div className={style.center}>
          {verifyRpt ? (
            <Button
              className={style.textBtn}
              type='link'
              onClick={() => window.open(verifyRpt?.url, '_blank')}
            >
              下载
            </Button>
          ) : (
            '-'
          )}
        </div>
      );
    },
  },
  {
    dataIndex: 'updateTime',
    title: '客户确认文件',
    width: 130,
    render: (t, r) => {
      // const hasAudit = checkPermissions(
      //   true,
      //   'CertificationCarbonFootprintProject:Download',
      // );
      if (
        ![
          // CERTIFYPROJECTSTATUS.WAIT_CONFIRM,
          CERTIFYPROJECTSTATUS.SUCCESS,
          CERTIFYPROJECTSTATUS.WAIT_CERTIFICATE,
        ].includes(r.status)
      ) {
        return <div className={style.center}>-</div>;
      }

      const { authType, confirmFile } = r;

      const certSignFile = confirmFile?.find(
        item => item.type === 'certSign',
      )?.file;
      if (certSignFile) {
        return (
          <Button
            className={style.textBtn}
            type='link'
            onClick={() => window.open(certSignFile.url, '_blank')}
          >
            {I18N.Certification.downloadTheSignedVersion}
          </Button>
        );
      }

      return <div className={style.center}>-</div>;
      // return (
      //   <div className={style.center}>
      //     <Button
      //       className={style.textBtn}
      //       type='link'
      //       onClick={() => onDownloadComfirmFile(r?.id, r?.status)}
      //     >
      //       {[
      //         CERTIFYPROJECTSTATUS.WAIT_CERTIFICATE,
      //         CERTIFYPROJECTSTATUS.SUCCESS,
      //       ].includes(r?.status)
      //         ? '下载（签字版）'
      //         : I18N.carbonFootprint.download}
      //     </Button>
      //   </div>
      // );
    },
  },
  {
    title: '认证证书',
    width: 140,
    dataIndex: 'set',
    render: (t, r) => {
      // const hasAudit = checkPermissions(
      //   true,
      //   'CertificationCarbonFootprintProject:Download',
      // );
      const hasAudit = r.status === CERTIFYPROJECTSTATUS.SUCCESS;
      return (
        <div className={style.center}>
          <Button
            className={style.textBtn}
            type='link'
            onClick={hasAudit ? () => onDownload(r?.id) : () => {}}
          >
            {hasAudit ? I18N.carbonFootprint.download : '-'}
          </Button>
        </div>
      );
    },
  },
  {
    title: I18N.carbonFootprint.operation,
    width: 230,
    fixed: 'right',
    dataIndex: 'set',
    render: (t, r) => {
      const { status } = r;

      const showRetract = status === CERTIFYPROJECTSTATUS.IN_AUDIT;
      const showEditSub = [
        CERTIFYPROJECTSTATUS.AWAIT_AUDIT,
        CERTIFYPROJECTSTATUS.FAILURE,
        CERTIFYPROJECTSTATUS.FAIL,
        CERTIFYPROJECTSTATUS.RETRACT,
      ].includes(status);
      const showDelete = [
        CERTIFYPROJECTSTATUS.AWAIT_AUDIT,
        CERTIFYPROJECTSTATUS.FAILURE,
        CERTIFYPROJECTSTATUS.RETRACT,
      ].includes(status);

      return (
        <div className={style.operateColumn}>
          <Button
            type='link'
            onClick={() => {
              onPageTo(PAGETAYPE.SHOW, r.id, r.applyNo, r.authType);
            }}
          >
            查看
          </Button>
          {status === CERTIFYPROJECTSTATUS.IN_AUDIT && (
            <PreliminaryReview
              id={r?.id}
              accept={r?.accept}
              callback={() => refresh?.()}
              contractFile={
                r?.confirmFile?.find(item => item.type === 'contractFile')?.file
              }
            >
              <Button type='link'>初审</Button>
            </PreliminaryReview>
          )}
          {status === CERTIFYPROJECTSTATUS.WAIT_ON_SITE_AUDIT && (
            <OnSiteReview
              id={r?.id}
              authId={r.authId}
              authType={Number(r.authType)}
              auditRpt={
                r?.confirmFile?.find(item => item.type === 'auditRpt')?.file
              }
              verifyRpt={
                r?.confirmFile?.find(item => item.type === 'verifyRpt')?.file
              }
              callback={() => refresh?.()}
            >
              <Button type='link'>现场审核</Button>
            </OnSiteReview>
          )}
          {(status === CERTIFYPROJECTSTATUS.WAIT_UPLOAD_CONFIRM_FILE ||
            status === CERTIFYPROJECTSTATUS.CONFIRM_FILE_WAIT_MODIFY) && (
            <UPloadConfirmationFile id={r?.id} callback={() => refresh?.()}>
              <Button type='link'>上传确认文件</Button>
            </UPloadConfirmationFile>
          )}
          {status === CERTIFYPROJECTSTATUS.WAIT_CERTIFICATE && (
            <UploadCertificate id={r?.id} callback={() => refresh?.()}>
              <Button type='link'>出证</Button>
            </UploadCertificate>
          )}
        </div>
      );
    },
  },
];

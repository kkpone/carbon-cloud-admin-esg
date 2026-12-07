import { FC, useEffect, useState } from 'react';
import styles from './index.module.less';
import { Button, message, Upload } from 'antd';
import { getToken } from '@/utils/cookie';
import moment from 'moment';
import { LoadingOutlined } from '@ant-design/icons';
import WPSFile from '@/views/subModules/CarbonFootprintModel/WPSFile';
import { getUserInfo } from '@/views/subModules/CarbonFootprintModel/WPSFile/service';
import classNames from 'classnames';

const InternalAuditFile: FC<{
  certFiles?: any[];
  onChange: (certFiles: any[]) => void;
  showTitle?: boolean;
}> = ({ certFiles, onChange, showTitle = true }) => {
  const [files, setFiles] = useState<any[]>([]);

  const [userInfo, setUserInfo] = useState({ userId: '', userName: '' });

  const handleFilesChange = (fileList: any[]) => {
    setFiles(fileList);

    const uploadedFiles = fileList.filter(
      file => !!file.url || file.response?.code === 200,
    );

    const errorUploadFiles = fileList.filter(
      file => !file.url && file.response?.code !== 200,
    );

    if (fileList.every(file => !file.status || file.status === 'done')) {
      onChange(
        uploadedFiles.map(file =>
          file.url
            ? file
            : {
                name: file.name,
                url: file.response.data.url,
                size: ((file.size || 0) / 1024 / 1024).toFixed(2),
                sizeUnit: 'MB',
                uploadTime: moment().format('YYYY-MM-DD'),
              },
        ),
      );

      if (errorUploadFiles.length > 0) {
        message.error(
          errorUploadFiles
            .map(file => file.name + file.response?.msg)
            .join('、'),
        );
      }
    }
  };
  useEffect(() => {
    if (certFiles) {
      setFiles(certFiles);
    }
  }, [certFiles]);

  useEffect(() => {
    getUserInfo().then(({ data: userInfo }) => {
      setUserInfo({
        userId: `${userInfo.user.userId}`,
        userName: `${userInfo.user.userName}`,
      });
    });
  }, []);

  return (
    <div
      className={classNames(styles.internalAuditFile, {
        [styles.internalAuditFileWithoutTitle]: !showTitle,
      })}
    >
      {showTitle && (
        <div className={styles.internalAuditFileTitle}>内部文件</div>
      )}
      <div className={styles.internalAuditFileUploadArea}>
        <div className={styles.internalAuditFileList}>
          {files.map(file => {
            const fileUploading = file.status === 'uploading';
            const fileError = !file.url && file.response?.code !== 200;
            const fileUrl = file.url || file.response?.data?.url || '';
            const fileType = fileUrl
              .split('?')[0]
              .split('.')
              .pop()
              .toLowerCase();
            const canOnlineReview = [
              'doc',
              'docx',
              'wps',
              'wpt',
              'dot',
              'dotx',
              'rtf',
              'xls',
              'xlsx',
              'et',
              'csv',
              'xlt',
              'xlsm',
            ].includes(fileType);
            return (
              <div
                key={file.uid || fileUrl || file.name}
                className={styles.internalAuditFileItem}
              >
                <div className={styles.fileName} title={file.name}>
                  {file.name}
                </div>
                {fileUploading ? (
                  <LoadingOutlined />
                ) : (
                  !fileError && (
                    <div className={styles.btnContent}>
                      {canOnlineReview ? (
                        <WPSFile
                          file={{ name: file.name, url: fileUrl }}
                          userId={userInfo.userId}
                          userName={userInfo.userName}
                          registerApiPath={
                            import.meta.env.REACT_APP_WPS_API_URL
                          }
                          appId={import.meta.env.REACT_APP_WPS_APP_ID}
                          filePermission={{
                            update: 1,
                          }}
                        >
                          <Button className={styles.textBtn} type='link'>
                            编辑/下载
                          </Button>
                        </WPSFile>
                      ) : (
                        <Button
                          className={styles.textBtn}
                          type='link'
                          onClick={() => window.open(fileUrl, '_blank')}
                        >
                          下载
                        </Button>
                      )}
                      <Button
                        className={styles.textBtn}
                        type='link'
                        onClick={() =>
                          handleFilesChange(
                            files.filter(item => item.url !== fileUrl),
                          )
                        }
                      >
                        删除
                      </Button>
                    </div>
                  )
                )}
              </div>
            );
          })}
        </div>
        <Upload
          action={`${
            import.meta.env.REACT_APP_API_URL || ''
          }/system/file/uploadImg`}
          multiple
          fileList={files}
          headers={{
            Authorization: getToken(),
          }}
          showUploadList={false}
          onChange={async ({ fileList }) => {
            handleFilesChange(fileList);
          }}
        >
          <Button
            type='link'
            className={styles.textBtn}
            icon={
              <svg
                xmlns='http://www.w3.org/2000/svg'
                width='16'
                height='16'
                viewBox='0 0 16 16'
                fill='none'
              >
                <path
                  d='M7.54102 8.19629C7.77535 7.96196 8.15916 7.96206 8.39355 8.19629L10.3242 10.127C10.5331 10.3361 10.533 10.6755 10.3242 10.8848C10.115 11.094 9.7747 11.094 9.56543 10.8848L8.50195 9.82129V14.1797C8.50195 14.4743 8.26307 14.7158 7.9668 14.7158C7.67047 14.7158 7.43066 14.476 7.43066 14.1797V9.82227L6.36816 10.8848C6.26437 10.9886 6.12654 11.043 5.98926 11.043C5.85207 11.0429 5.71506 10.9902 5.61133 10.8848C5.40221 10.6755 5.40211 10.3362 5.61133 10.127L7.54102 8.19629ZM7.99707 1.5C9.08331 1.50006 10.1445 1.87987 10.9814 2.56934C11.7114 3.17035 12.2462 3.98115 12.5107 4.88184C14.2381 5.26869 15.4949 6.81028 15.4951 8.61133C15.4951 9.63256 15.0966 10.5922 14.375 11.3154C13.6535 12.0369 12.694 12.4355 11.6729 12.4355C11.3767 12.4353 11.1377 12.1956 11.1377 11.8994C11.1379 11.6034 11.3768 11.3645 11.6729 11.3643C13.1896 11.3643 14.4238 10.1301 14.4238 8.61328C14.4237 7.22548 13.3871 6.05189 12.0127 5.88281L11.6328 5.83594L11.5547 5.46094C11.2065 3.78848 9.71069 2.5752 7.99805 2.5752C6.28727 2.57541 4.79226 3.78863 4.44238 5.46094L4.36426 5.83594L3.98438 5.88281C2.60995 6.05189 1.57332 7.22548 1.57324 8.61328C1.57324 10.1301 2.80744 11.3643 4.32422 11.3643C4.6202 11.3645 4.85917 11.6034 4.85938 11.8994C4.85938 12.1956 4.62032 12.4353 4.32422 12.4355C3.303 12.4355 2.34335 12.037 1.62012 11.3154C0.898561 10.5939 0.5 9.63256 0.5 8.61133C0.500204 6.81014 1.75917 5.26853 3.4834 4.88184C3.74791 3.98115 4.28179 3.17035 5.01172 2.56934C5.85044 1.87967 6.91062 1.5 7.99707 1.5Z'
                  fill='#026961'
                />
              </svg>
            }
          >
            上传文件
          </Button>
        </Upload>
      </div>
    </div>
  );
};

export default InternalAuditFile;

/**
       <Upload
        accept={accept}
        action={`${
          import.meta.env.REACT_APP_API_URL || ''
        }/system/file/uploadImg`}
        fileList={uploadFile ? [uploadFile] : []}
        headers={{
          Authorization: getToken(),
        }}
        showUploadList={false}
        onChange={async ({ file: changeFile }) => {
          setUploadFile(changeFile);
          setUploading(changeFile.status === 'uploading');
          if (changeFile.status === 'done') {
            await updateConfirmFile?.({
              id: fileId,
              file: {
                name: changeFile.name,
                url: changeFile.response.data.url,
                size: ((changeFile.size || 0) / 1024 / 1024).toFixed(2),
                sizeUnit: 'MB',
                uploadTime: moment().format('YYYY-MM-DD'),
              },
            });
          }
        }}
      >
        <Button
          type='link'
          loading={uploading}
          className={styles.textBtn}
          icon={showIcon && <UploadIcon />}
        >
          {uploadText}
        </Button>
      </Upload>
 */

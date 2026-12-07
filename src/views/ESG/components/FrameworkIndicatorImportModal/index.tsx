import {
  CheckCircleOutlined,
  DownloadOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import {
  Button,
  Modal,
  Radio,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Upload,
} from 'antd';
import { FC, useEffect, useState } from 'react';

import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import {
  downloadImportErrorsExcel,
  downloadStandardImportTemplate,
  parseAndValidateFrameworkExcel,
} from '../../FrameworkLib/excelUtils';
import {
  FrameworkImportMode,
  FrameworkImportRowValidation,
  FrameworkImportValidationResult,
  FrameworkVersion,
} from '../../FrameworkLib/type';
import {
  ESG_DIMENSION_LABEL,
  FRAMEWORK_INDICATOR_NATURE_LABEL,
  FRAMEWORK_VERSION_STATUS,
} from '../../constant';

const { Dragger } = Upload;

type FrameworkIndicatorImportModalProps = {
  open: boolean;
  version?: FrameworkVersion;
  existingNumbers: Set<string>;
  onCancel: () => void;
  onConfirmImport: (params: {
    mode: FrameworkImportMode;
    validation: FrameworkImportValidationResult;
  }) => Promise<void> | void;
};

const FrameworkIndicatorImportModal: FC<FrameworkIndicatorImportModalProps> = ({
  open,
  version,
  existingNumbers,
  onCancel,
  onConfirmImport,
}) => {
  const isDisabled = version?.status === FRAMEWORK_VERSION_STATUS.DISABLED;
  const [mode, setMode] = useState<FrameworkImportMode>('incremental');
  const [currentFile, setCurrentFile] = useState<File>();
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [activeSheet, setActiveSheet] = useState<string>();
  const [parsing, setParsing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [onlyShowIssue, setOnlyShowIssue] = useState(false);
  const [validation, setValidation] =
    useState<FrameworkImportValidationResult>();

  useEffect(() => {
    if (open) {
      setMode(isDisabled ? 'overwrite' : 'incremental');
      setCurrentFile(undefined);
      setSheetNames([]);
      setActiveSheet(undefined);
      setValidation(undefined);
      setOnlyShowIssue(false);
    }
  }, [open, isDisabled]);

  const runParse = async (
    file: File,
    targetMode: FrameworkImportMode,
    sheetName?: string,
  ) => {
    try {
      setParsing(true);
      const result = await parseAndValidateFrameworkExcel({
        file,
        sheetName,
        mode: targetMode,
        existingNumbers,
      });
      setSheetNames(result.sheetNames);
      setActiveSheet(result.activeSheet);
      setValidation(result.validation);
    } catch (err) {
      Toast('error', (err as Error)?.message || '解析 Excel 文件失败');
      setValidation(undefined);
    } finally {
      setParsing(false);
    }
  };

  const handleModeChange = (nextMode: FrameworkImportMode) => {
    setMode(nextMode);
    if (currentFile) {
      runParse(currentFile, nextMode, activeSheet);
    }
  };

  const handleSheetChange = (nextSheet: string) => {
    setActiveSheet(nextSheet);
    if (currentFile) {
      runParse(currentFile, mode, nextSheet);
    }
  };

  const handleConfirm = async () => {
    if (!validation || validation.validRows === 0) {
      Toast('error', '当前没有可导入的有效指标行');
      return;
    }
    if (validation.errorCount > 0) {
      Toast('error', '存在校验失败行，请下载校验明细修正后再导入');
      return;
    }
    try {
      setSubmitting(true);
      await onConfirmImport({ mode, validation });
    } finally {
      setSubmitting(false);
    }
  };

  const previewRows: FrameworkImportRowValidation[] = (
    validation?.rows || []
  ).filter(row =>
    onlyShowIssue ? row.errors.length > 0 || row.warnings.length > 0 : true,
  );

  return (
    <Modal
      open={open}
      width={980}
      title={`批量导入（${version?.versionCode || ''}）`}
      onCancel={onCancel}
      footer={
        <div className={styles.footerBar}>
          <Space>
            <Button
              icon={<DownloadOutlined />}
              onClick={() => downloadStandardImportTemplate()}
            >
              下载标准导入模板
            </Button>
            {validation && (validation.errorCount > 0 || validation.warningCount > 0) && (
              <Button
                icon={<FileExcelOutlined />}
                onClick={() => downloadImportErrorsExcel(validation)}
              >
                下载校验明细 Excel
              </Button>
            )}
          </Space>
          <Space>
            <Button onClick={onCancel}>取消</Button>
            <Button
              type='primary'
              loading={submitting}
              disabled={
                !validation ||
                validation.totalRows === 0 ||
                validation.errorCount > 0
              }
              onClick={handleConfirm}
            >
              确认导入（{validation?.validRows || 0} 条）
            </Button>
          </Space>
        </div>
      }
    >
      <div className={styles.modalBody}>
        <div className={styles.configRow}>
          <Space size={16} wrap>
            <span className={styles.label}>导入模式：</span>
            <Radio.Group
              value={mode}
              onChange={e => handleModeChange(e.target.value)}
            >
              <Radio value='overwrite' disabled={!isDisabled}>
                覆盖初始化
              </Radio>
              <Radio value='incremental'>
                增量更新
              </Radio>
            </Radio.Group>
          </Space>
        </div>

        <Dragger
          accept='.xlsx'
          maxCount={1}
          showUploadList={false}
          beforeUpload={file => {
            setCurrentFile(file);
            runParse(file, mode);
            return false;
          }}
        >
          <p className='ant-upload-drag-icon'>
            <InboxOutlined />
          </p>
          <p className='ant-upload-text'>
            {currentFile
              ? currentFile.name
              : '点击或拖拽 .xlsx 文件上传'}
          </p>
        </Dragger>

        {sheetNames.length > 1 && (
          <div className={styles.sheetPicker}>
            <span className={styles.label}>工作表：</span>
            <Select
              style={{ width: 300 }}
              value={activeSheet}
              options={sheetNames.map(name => ({ value: name, label: name }))}
              onChange={handleSheetChange}
            />
          </div>
        )}

        {validation && (
          <>
            <div className={styles.statGrid}>
              <Statistic title='解析总行数' value={validation.totalRows} />
              <Statistic title='自动生成目录' value={validation.categoryCount} />
              <Statistic
                title='预计新增指标'
                value={validation.createCount}
                valueStyle={{ color: '#0cbf9f' }}
              />
              <Statistic
                title='预计更新指标'
                value={validation.updateCount}
                valueStyle={{ color: '#3491fa' }}
              />
              <Statistic
                title='校验失败'
                value={validation.errorCount}
                valueStyle={{
                  color: validation.errorCount > 0 ? '#ed5555' : '#52c41a',
                }}
              />
              <Statistic
                title='警告'
                value={validation.warningCount}
                valueStyle={{ color: '#f8a231' }}
              />
            </div>

            <div className={styles.previewToolbar}>
              <Space>
                <Radio.Group
                  size='small'
                  value={onlyShowIssue ? 'issue' : 'all'}
                  onChange={e => setOnlyShowIssue(e.target.value === 'issue')}
                >
                  <Radio.Button value='all'>
                    全部预览（{validation.totalRows}）
                  </Radio.Button>
                  <Radio.Button value='issue'>
                    仅看异常/警告（
                    {validation.rows.filter(
                      r => r.errors.length > 0 || r.warnings.length > 0,
                    ).length}
                    ）
                  </Radio.Button>
                </Radio.Group>
              </Space>
              {validation.errorCount === 0 ? (
                <Tag icon={<CheckCircleOutlined />} color='success'>
                  校验通过
                </Tag>
              ) : (
                <Tag icon={<ExclamationCircleOutlined />} color='error'>
                  存在 {validation.errorCount} 行错误
                </Tag>
              )}
            </div>

            <Table<FrameworkImportRowValidation>
              size='small'
              loading={parsing}
              rowKey='rowIndex'
              dataSource={previewRows}
              scroll={{ x: 900, y: 260 }}
              pagination={{ pageSize: 20, showSizeChanger: false }}
              columns={[
                {
                  dataIndex: 'rowIndex',
                  title: '行号',
                  width: 64,
                },
                {
                  dataIndex: 'action',
                  title: '结果',
                  width: 96,
                  render: (_, record) => {
                    if (record.action === 'error') {
                      return <Tag color='error'>失败</Tag>;
                    }
                    if (record.action === 'update') {
                      return <Tag color='processing'>更新</Tag>;
                    }
                    return <Tag color='success'>新增</Tag>;
                  },
                },
                {
                  dataIndex: ['raw', 'level1'],
                  title: '目录路径',
                  width: 210,
                  ellipsis: true,
                  render: (_, record) =>
                    [record.raw.level1, record.raw.level2, record.raw.level3]
                      .filter(Boolean)
                      .join(' / '),
                },
                {
                  dataIndex: ['raw', 'number'],
                  title: '指标编码',
                  width: 130,
                  ellipsis: true,
                },
                {
                  dataIndex: ['raw', 'name'],
                  title: '指标名称',
                  width: 200,
                  ellipsis: true,
                },
                {
                  dataIndex: ['raw', 'esgDimension'],
                  title: '维度 / 性质',
                  width: 150,
                  render: (_, record) => (
                    <span>
                      {ESG_DIMENSION_LABEL[record.raw.esgDimension]} /{' '}
                      {FRAMEWORK_INDICATOR_NATURE_LABEL[record.raw.nature]}
                    </span>
                  ),
                },
                {
                  dataIndex: 'errors',
                  title: '校验说明',
                  width: 220,
                  render: (_, record) => (
                    <Space direction='vertical' size={2}>
                      {record.errors.map(err => (
                        <span key={err} className={styles.errorText}>
                          {err}
                        </span>
                      ))}
                      {record.warnings.map(warn => (
                        <span key={warn} className={styles.warnText}>
                          {warn}
                        </span>
                      ))}
                      {!record.errors.length && !record.warnings.length && (
                        <span className={styles.okText}>正常</span>
                      )}
                    </Space>
                  ),
                },
              ]}
            />
          </>
        )}
      </div>
    </Modal>
  );
};

export default FrameworkIndicatorImportModal;

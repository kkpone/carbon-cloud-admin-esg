import { PaperClipOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, DatePicker, Form, Input, Modal, Radio, Select, Upload } from 'antd';
import type { UploadFile, UploadProps } from 'antd/es/upload/interface';
import dayjs from 'dayjs';
import { FC, useEffect, useState } from 'react';

import { WEBSITE_UPLOAD_FILES_URL } from '@/components/FormilyFileUpload/const';
import { getToken } from '@/utils/cookie';
import { Toast } from '@/utils/verifty';

import {
  FrameworkAttachment,
  FrameworkVersion,
} from '../../FrameworkLib/type';

const ACCEPT_ATTACHMENT_EXTS = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.zip'];
const MAX_ATTACHMENT_SIZE_MB = 30;

const isLocalPreviewMode = () => {
  if (typeof window === 'undefined') {
    return false;
  }
  return (
    window.location.search.includes('preview=1') ||
    window.localStorage.getItem('BOSS_ESG_FRAMEWORK_PREVIEW') === '1' ||
    window.location.hostname.endsWith('.github.io') ||
    !getToken()
  );
};

type VersionFormValues = {
  createMode: 'blank' | 'clone';
  sourceVersionId?: number;
  versionCode: string;
  versionName?: string;
  effectiveDate?: dayjs.Dayjs;
  releaseNote?: string;
};

type FrameworkVersionModalProps = {
  open: boolean;
  versions: FrameworkVersion[];
  editingVersion?: FrameworkVersion;
  defaultSourceVersionId?: number;
  onCancel: () => void;
  onConfirm: (payload: {
    id?: number;
    versionCode: string;
    versionName?: string;
    effectiveDate?: string;
    releaseNote?: string;
    officialAttachment?: FrameworkAttachment | null;
    sourceVersionId?: number;
  }) => Promise<void> | void;
};

const FrameworkVersionModal: FC<FrameworkVersionModalProps> = ({
  open,
  versions,
  editingVersion,
  defaultSourceVersionId,
  onCancel,
  onConfirm,
}) => {
  const [form] = Form.useForm<VersionFormValues>();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const createMode = Form.useWatch('createMode', form);

  const isEdit = Boolean(editingVersion);

  useEffect(() => {
    if (!open) {
      return;
    }
    if (editingVersion) {
      form.setFieldsValue({
        createMode: 'blank',
        versionCode: editingVersion.versionCode,
        versionName: editingVersion.versionName,
        effectiveDate: editingVersion.effectiveDate
          ? dayjs(editingVersion.effectiveDate)
          : undefined,
        releaseNote: editingVersion.releaseNote,
      });
      if (editingVersion.officialAttachment?.url) {
        setFileList([
          {
            uid: editingVersion.officialAttachment.uid || `-1-${editingVersion.id}`,
            name: editingVersion.officialAttachment.name,
            status: 'done',
            url: editingVersion.officialAttachment.url,
          },
        ]);
      } else {
        setFileList([]);
      }
      return;
    }
    const defaultCloneSource =
      defaultSourceVersionId || versions.find(v => v.isDefault)?.id || versions[0]?.id;
    form.setFieldsValue({
      createMode: defaultSourceVersionId ? 'clone' : 'blank',
      sourceVersionId: defaultCloneSource,
      versionCode: '',
      versionName: '',
      effectiveDate: undefined,
      releaseNote: '',
    });
    setFileList([]);
  }, [open, editingVersion, defaultSourceVersionId, versions, form]);

  const uploadProps: UploadProps = {
    accept: ACCEPT_ATTACHMENT_EXTS.join(','),
    maxCount: 1,
    name: 'file',
    fileList,
    action: `${import.meta.env.REACT_APP_API_URL || ''}${WEBSITE_UPLOAD_FILES_URL}`,
    headers: {
      Authorization: getToken(),
    },
    beforeUpload: file => {
      const lowerName = file.name.toLowerCase();
      const validExt = ACCEPT_ATTACHMENT_EXTS.some(ext => lowerName.endsWith(ext));
      if (!validExt) {
        Toast('error', `仅支持 ${ACCEPT_ATTACHMENT_EXTS.join(' / ')} 格式文件`);
        return Upload.LIST_IGNORE;
      }
      if (file.size > MAX_ATTACHMENT_SIZE_MB * 1024 * 1024) {
        Toast('error', `附件大小不能超过 ${MAX_ATTACHMENT_SIZE_MB}MB`);
        return Upload.LIST_IGNORE;
      }
      if (isLocalPreviewMode()) {
        const blobUrl = URL.createObjectURL(file);
        setFileList([
          {
            uid: file.uid,
            name: file.name,
            status: 'done',
            url: blobUrl,
            size: file.size,
          },
        ]);
        return false;
      }
      return true;
    },
    onChange: info => {
      if (isLocalPreviewMode()) {
        if (info.file.status === 'removed') {
          setFileList([]);
        }
        return;
      }
      const next = info.fileList.slice(-1).map(item => {
        const resp = item.response as { data?: { url?: string } } | undefined;
        const url = resp?.data?.url || item.url;
        return url ? { ...item, url } : item;
      });
      setFileList(next);
    },
    onRemove: () => {
      setFileList([]);
      return true;
    },
  };

  const handleOk = async () => {
    const values = await form.validateFields();
    const activeFile = fileList[0];
    if (activeFile && activeFile.status === 'uploading') {
      Toast('warning', '官方附件上传中，请稍候');
      return;
    }
    const officialAttachment: FrameworkAttachment | null =
      activeFile && activeFile.url
        ? {
            uid: activeFile.uid,
            name: activeFile.name,
            url: activeFile.url,
            size: activeFile.size,
          }
        : null;
    try {
      setLoading(true);
      await onConfirm({
        id: editingVersion?.id,
        versionCode: values.versionCode.trim(),
        versionName: values.versionName?.trim(),
        effectiveDate: values.effectiveDate
          ? values.effectiveDate.format('YYYY-MM-DD')
          : '',
        releaseNote: values.releaseNote?.trim(),
        officialAttachment,
        sourceVersionId:
          !isEdit && values.createMode === 'clone'
            ? values.sourceVersionId
            : undefined,
      });
    } finally {
      setLoading(false);
    }
  };

  const getModalTitle = () => {
    if (isEdit) {
      return '编辑版本';
    }
    if (defaultSourceVersionId) {
      return '复制版本';
    }
    return '新建版本';
  };

  return (
    <Modal
      open={open}
      width={560}
      title={getModalTitle()}
      okButtonProps={{ loading }}
      onCancel={onCancel}
      onOk={handleOk}
    >
      <Form form={form} layout='vertical'>
        {!isEdit && versions.length > 0 && (
          <Form.Item name='createMode' label='创建方式'>
            <Radio.Group>
              <Radio value='blank'>新建空白版本</Radio>
              <Radio value='clone'>基于已有版本复制</Radio>
            </Radio.Group>
          </Form.Item>
        )}
        {!isEdit && createMode === 'clone' && (
          <Form.Item
            name='sourceVersionId'
            label='复制来源版本'
            rules={[{ required: true, message: '请选择要复制的历史版本' }]}
          >
            <Select
              placeholder='选择来源版本'
              options={versions.map(ver => ({
                value: ver.id,
                label: `${ver.versionCode}${ver.versionName ? ` - ${ver.versionName}` : ''}`,
              }))}
            />
          </Form.Item>
        )}
        <Form.Item
          name='versionCode'
          label='版本号'
          rules={[{ required: true, message: '请输入版本号' }]}
        >
          <Input maxLength={40} placeholder='请输入版本号' />
        </Form.Item>
        <Form.Item name='versionName' label='版本名称'>
          <Input maxLength={100} placeholder='请输入版本名称' />
        </Form.Item>
        <Form.Item name='effectiveDate' label='生效日期'>
          <DatePicker style={{ width: '100%' }} placeholder='请选择生效日期' />
        </Form.Item>
        <Form.Item name='releaseNote' label='版本说明'>
          <Input.TextArea
            rows={3}
            maxLength={400}
            showCount
            placeholder='请输入版本说明'
          />
        </Form.Item>
        <Form.Item label='官方附件'>
          <Upload {...uploadProps}>
            <Button icon={<UploadOutlined />}>
              {fileList.length > 0 ? '替换官方附件' : '上传官方附件'}
            </Button>
          </Upload>
          {fileList[0]?.url && (
            <div style={{ marginTop: 6 }}>
              <a
                href={fileList[0].url}
                target='_blank'
                rel='noreferrer'
                download={fileList[0].name}
              >
                <PaperClipOutlined style={{ marginRight: 4 }} />
                {fileList[0].name}
              </a>
            </div>
          )}
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default FrameworkVersionModal;

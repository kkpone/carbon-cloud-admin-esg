import {
  CloudUploadOutlined,
  DownloadOutlined,
  EyeOutlined,
  FileOutlined,
  InfoCircleOutlined,
  PlayCircleFilled,
  PlusOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  Button,
  Checkbox,
  Form,
  Input,
  message,
  Modal,
  Spin,
  Switch,
  Upload,
} from 'antd';
import type { UploadFile } from 'antd';
import saveAs from 'file-saver';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';

import { getToken } from '@/utils/cookie';
import { AnnotationListModal } from '@/views/subModules/CarbonFootprintModel/Certification/CertificationForm/components/CarbonLabelFile/AnnotationListModal';
import AnnotationModal from '@/views/subModules/CarbonFootprintModel/Certification/CertificationForm/components/CarbonLabelFile/AnnotationModal';
import { CertificationNoticeModal } from '@/views/subModules/CarbonFootprintModel/Certification/CertificationForm/components/CertificationNoticeModal';

import emptyImage from './empty.svg';
import styles from './index.module.less';
import {
  addSiteMaterialAnnotation,
  addSiteMaterial,
  deleteSiteMaterial,
  editSiteMaterial,
  getSiteMaterialList,
  SiteMaterialCard,
  SiteMaterialFile,
  SiteMaterialFileType,
} from './service';

const MAX_FILE_COUNT = 5;
const MAX_FILE_SIZE = 500 * 1024 * 1024;
const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
const VIDEO_EXTENSIONS = [
  'mp4',
  'mov',
  'avi',
  'mkv',
  'wmv',
  'flv',
  'webm',
  'mpeg',
  'mpg',
  'm4v',
];
const NATIVE_VIDEO_EXTENSIONS = ['mp4', 'webm'];
const LOCKED_STATUSES = [2, 9, 10, 11, 12];

interface UploadResponse {
  code?: number;
  msg?: string;
  data?: string | { url?: string };
}

interface ExampleUploadFile extends UploadFile<UploadResponse> {
  siteFile?: SiteMaterialFile;
}

interface SiteMaterialProps {
  authId?: number;
  applyId?: number;
  status?: number;
}

interface SiteMaterialFormValues {
  title: string;
  content: string;
  allowedFileTypes: SiteMaterialFileType[];
  requiredFlag: boolean;
}

const getExtension = (file: Pick<SiteMaterialFile, 'name' | 'url'>) => {
  const path = (file.name || file.url || '').split('?')[0];
  return path.includes('.') ? path.split('.').pop()?.toLowerCase() || '' : '';
};

const getAllowedExtensions = (types: SiteMaterialFileType[]) => [
  ...(types.includes('IMAGE') ? IMAGE_EXTENSIONS : []),
  ...(types.includes('VIDEO') ? VIDEO_EXTENSIONS : []),
];

const getUploadUrl = (file: ExampleUploadFile) => {
  if (file.url) return file.url;
  const data = file.response?.data;
  return typeof data === 'string' ? data : data?.url;
};

const isVideoFile = (file: SiteMaterialFile) =>
  VIDEO_EXTENSIONS.includes(getExtension(file));
const isNativeVideoFile = (file: SiteMaterialFile) =>
  NATIVE_VIDEO_EXTENSIONS.includes(getExtension(file));
const normalizeExampleFiles = (files: ExampleUploadFile[]) =>
  files
    .filter(file => getUploadUrl(file))
    .map(file =>
      file.siteFile
        ? file.siteFile
        : {
            name: file.name,
            size: ((file.size || 0) / 1024 / 1024).toFixed(2),
            sizeUnit: 'MB',
            url: getUploadUrl(file) || '',
            uploadTime: new Date().toISOString().slice(0, 10),
          },
    );
const getSupportedTypesText = (types: SiteMaterialFileType[]) => {
  if (types.includes('IMAGE') && types.includes('VIDEO')) {
    return I18N.template(
      I18N.Certification.siteMaterialSupportedImagesAndVideos,
      {
        val1: IMAGE_EXTENSIONS.join(', '),
        val2: VIDEO_EXTENSIONS.join(', '),
      },
    );
  }
  if (types.includes('IMAGE')) {
    return I18N.template(I18N.Certification.siteMaterialSupportedImages, {
      val1: IMAGE_EXTENSIONS.join(', '),
    });
  }
  return I18N.template(I18N.Certification.siteMaterialSupportedVideos, {
    val1: VIDEO_EXTENSIONS.join(', '),
  });
};

const SiteMaterial: FC<SiteMaterialProps> = ({ authId, applyId, status }) => {
  const [form] = Form.useForm<SiteMaterialFormValues>();
  const [cards, setCards] = useState<SiteMaterialCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingCard, setEditingCard] = useState<SiteMaterialCard>();
  const [annotatingCard, setAnnotatingCard] = useState<SiteMaterialCard>();
  const [annotationListCard, setAnnotationListCard] =
    useState<SiteMaterialCard>();
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [exampleFiles, setExampleFiles] = useState<ExampleUploadFile[]>([]);

  const loadCards = useCallback(async () => {
    if (!authId) {
      setCards([]);
      return;
    }
    setLoading(true);
    try {
      const { data } = await getSiteMaterialList(authId);
      setCards(data.data || []);
    } finally {
      setLoading(false);
    }
  }, [authId]);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const sortedCards = useMemo(
    () =>
      [...cards].sort(
        (a, b) => (b.sort ?? 0) - (a.sort ?? 0) || (b.id ?? 0) - (a.id ?? 0),
      ),
    [cards],
  );
  const locked = status !== undefined && LOCKED_STATUSES.includes(status);
  const canShowNotice =
    Boolean(applyId) && status !== undefined && status !== 0 && !locked;

  const openCreate = () => {
    setEditingCard(undefined);
    setExampleFiles([]);
    form.resetFields();
    form.setFieldsValue({
      allowedFileTypes: ['IMAGE'],
      requiredFlag: false,
    });
    setModalOpen(true);
  };

  const openEdit = (card: SiteMaterialCard) => {
    setEditingCard(card);
    setExampleFiles(
      (card.exampleFiles || []).map(file => ({
        uid: file.url,
        name: file.name,
        status: 'done',
        url: file.url,
        siteFile: file,
      })),
    );
    form.setFieldsValue({
      title: card.title,
      content: card.content,
      allowedFileTypes: card.allowedFileTypes,
      requiredFlag: card.requiredFlag === 1,
    });
    setModalOpen(true);
  };

  const submitCard = async () => {
    if (!authId) return;
    const values = await form.validateFields();
    if (exampleFiles.some(file => file.status === 'uploading')) {
      message.warning(I18N.Certification.siteMaterialExampleUploading);
      return;
    }

    const normalizedExampleFiles = normalizeExampleFiles(exampleFiles);

    setSaving(true);
    try {
      const data = {
        id: editingCard?.id,
        authId,
        title: values.title.trim(),
        content: values.content.trim(),
        allowedFileTypes: values.allowedFileTypes,
        requiredFlag: values.requiredFlag ? 1 : 0,
        exampleFiles: normalizedExampleFiles,
        sort: editingCard?.sort,
      };
      if (editingCard) {
        await editSiteMaterial(data);
      } else {
        await addSiteMaterial(data);
      }
      message.success(
        editingCard
          ? I18N.Certification.siteMaterialEditSuccess
          : I18N.Certification.siteMaterialAddSuccess,
      );
      setModalOpen(false);
      await loadCards();
    } finally {
      setSaving(false);
    }
  };

  const removeCard = (card: SiteMaterialCard) => {
    Modal.confirm({
      title: I18N.Certification.siteMaterialDeleteConfirmTitle,
      content: I18N.Certification.siteMaterialDeleteConfirmContent,
      okText: I18N.Certification.siteMaterialConfirmDelete,
      cancelText: I18N.Certification.siteMaterialCancel,
      okButtonProps: { danger: true },
      onOk: async () => {
        await deleteSiteMaterial({ id: card.id, authId: card.authId });
        message.success(I18N.Certification.siteMaterialDeleteSuccess);
        await loadCards();
      },
    });
  };

  const handleDownload = async (file: SiteMaterialFile) => {
    try {
      const query = new URLSearchParams({
        file: file.url,
        fileName: file.name,
      });
      const response = await fetch(
        `${
          import.meta.env.REACT_APP_API_URL || ''
        }/system/file/downloadFile?${query}`,
        {
          method: 'POST',
          headers: { Authorization: getToken() },
        },
      );
      if (!response.ok) throw new Error(response.statusText);
      saveAs(await response.blob(), file.name);
    } catch {
      message.error(I18N.Certification.siteMaterialDownloadFailed);
    }
  };
  const renderFileMedia = (file: SiteMaterialFile) => {
    if (isNativeVideoFile(file)) {
      return (
        <>
          <video
            className={styles.fileMedia}
            src={file.url}
            muted
            preload='metadata'
          />
          <PlayCircleFilled className={styles.playIcon} />
        </>
      );
    }
    if (isVideoFile(file)) {
      return (
        <div className={styles.fileFallback}>
          <FileOutlined />
          <span>{getExtension(file).toUpperCase()}</span>
        </div>
      );
    }
    return <img className={styles.fileMedia} src={file.url} alt={file.name} />;
  };

  const renderFilePreview = (file: SiteMaterialFile, example: boolean) => (
    <div
      className={styles.fileItem}
      key={`${example ? 'example' : 'file'}-${file.url}`}
    >
      <div className={styles.filePreview} title={file.name}>
        {renderFileMedia(file)}
        {example && (
          <span className={styles.exampleBadge}>
            {I18N.Certification.siteMaterialExample}
          </span>
        )}
        <div className={styles.fileActions}>
          <button
            className={styles.fileAction}
            type='button'
            title={I18N.Certification.siteMaterialView}
            aria-label={I18N.template(I18N.Certification.siteMaterialViewFile, {
              val1: file.name,
            })}
            onClick={() =>
              window.open(file.url, '_blank', 'noopener,noreferrer')
            }
          >
            <EyeOutlined />
          </button>
          <span className={styles.fileActionDivider} />
          <button
            className={styles.fileAction}
            type='button'
            title={I18N.Certification.siteMaterialDownload}
            aria-label={I18N.template(
              I18N.Certification.siteMaterialDownloadFile,
              { val1: file.name },
            )}
            onClick={() => handleDownload(file)}
          >
            <DownloadOutlined />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className={styles.siteMaterial}>
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.sectionTitle}>
            {I18N.Certification.siteMaterialTitle}
          </div>
          <div className={styles.sectionDesc}>
            {I18N.Certification.siteMaterialDescription}
          </div>
        </div>
        <div className={styles.sectionActions}>
          {canShowNotice && (
            <Button onClick={() => setNoticeModalOpen(true)}>
              {I18N.subModules.certNoticeButton}
            </Button>
          )}
          {!locked && (
            <Button type='primary' icon={<PlusOutlined />} onClick={openCreate}>
              {I18N.Certification.siteMaterialAdd}
            </Button>
          )}
        </div>
      </div>
      <Spin spinning={loading}>
        {sortedCards.length === 0 ? (
          <div className={styles.empty}>
            <img className={styles.emptyImage} src={emptyImage} alt='' />
            <div className={styles.emptyDescription}>
              {I18N.Certification.siteMaterialEmpty}
            </div>
          </div>
        ) : (
          <div className={styles.cardList}>
            {sortedCards.map(card => {
              const cardLocked = locked || Boolean(card.locked);
              const allowedTypes = card.allowedFileTypes || [];
              return (
                <div className={styles.card} key={card.id}>
                  <div className={styles.cardHeader}>
                    <div className={styles.cardText}>
                      <div className={styles.cardTitle}>
                        {card.requiredFlag === 1 && (
                          <span className={styles.required}>*</span>
                        )}
                        {card.title}
                      </div>
                      <div className={styles.cardContent}>{card.content}</div>
                    </div>
                    <div className={styles.cardActions}>
                      <Button
                        className={styles.annotationButton}
                        type='link'
                        icon={
                          card.remarked ? (
                            <InfoCircleOutlined style={{ color: '#BB6F44' }} />
                          ) : null
                        }
                        onClick={() => setAnnotationListCard(card)}
                      >
                        {I18N.subModules.viewComments}
                      </Button>
                      {!cardLocked && (
                        <Button
                          className={styles.annotationButton}
                          type='link'
                          size='small'
                          onClick={() => setAnnotatingCard(card)}
                        >
                          {I18N.subModules.annotation}
                        </Button>
                      )}
                    </div>
                  </div>
                  {!!card.exampleFiles?.length && (
                    <div className={styles.fileGallery}>
                      {card.exampleFiles.map(file =>
                        renderFilePreview(file, true),
                      )}
                    </div>
                  )}
                  {!!card.files?.length && (
                    <div className={styles.fileGallery}>
                      {card.files.map(file => renderFilePreview(file, false))}
                    </div>
                  )}
                  <div className={styles.uploadTip}>
                    {I18N.template(I18N.Certification.siteMaterialUploadTip, {
                      val1: getSupportedTypesText(allowedTypes),
                    })}
                  </div>
                  {!cardLocked && (
                    <div className={styles.cardManageActions}>
                      <Button size='small' onClick={() => openEdit(card)}>
                        {I18N.Certification.siteMaterialEdit}
                      </Button>
                      <Button
                        className={styles.deleteButton}
                        size='small'
                        danger
                        onClick={() => removeCard(card)}
                      >
                        {I18N.Certification.siteMaterialDelete}
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Spin>
      <AnnotationModal
        open={Boolean(annotatingCard)}
        onCancel={() => setAnnotatingCard(undefined)}
        onConfirm={async data => {
          if (!annotatingCard) return;
          await addSiteMaterialAnnotation({
            authFileId: annotatingCard.id,
            authId: annotatingCard.authId,
            type: 'site_file',
            ...data,
          });
          await loadCards();
          message.success(I18N.subModules.annotationSuccessful);
          setAnnotatingCard(undefined);
        }}
      />
      <AnnotationListModal
        open={Boolean(annotationListCard)}
        isBoss
        authFileId={annotationListCard?.id || 0}
        type='site_file'
        onCancel={() => setAnnotationListCard(undefined)}
      />
      <CertificationNoticeModal
        applyId={applyId}
        noticeType='site_file'
        open={noticeModalOpen}
        onCancel={() => setNoticeModalOpen(false)}
      />
      <Modal
        open={modalOpen}
        title={
          editingCard
            ? I18N.Certification.siteMaterialEditRequirement
            : I18N.Certification.siteMaterialAddRequirement
        }
        okText={I18N.Certification.siteMaterialConfirm}
        cancelText={I18N.Certification.siteMaterialCancel}
        confirmLoading={saving}
        destroyOnClose
        width={640}
        onOk={submitCard}
        onCancel={() => setModalOpen(false)}
      >
        <Form form={form} layout='vertical' preserve={false}>
          <Form.Item
            label={I18N.Certification.siteMaterialFileName}
            name='title'
            rules={[
              {
                required: true,
                whitespace: true,
                message: I18N.Certification.siteMaterialEnterFileName,
              },
              {
                max: 50,
                message: I18N.Certification.siteMaterialFileNameMax,
              },
            ]}
          >
            <Input
              maxLength={50}
              placeholder={I18N.Certification.siteMaterialEnterFileName}
            />
          </Form.Item>
          <Form.Item
            label={I18N.Certification.siteMaterialRequirementContent}
            name='content'
            rules={[
              {
                required: true,
                whitespace: true,
                message: I18N.Certification.siteMaterialEnterRequirementContent,
              },
              {
                max: 500,
                message: I18N.Certification.siteMaterialContentMax,
              },
            ]}
          >
            <Input.TextArea
              maxLength={500}
              rows={4}
              showCount
              placeholder={
                I18N.Certification.siteMaterialEnterRequirementContent
              }
            />
          </Form.Item>
          <Form.Item
            label={I18N.Certification.siteMaterialAllowedTypes}
            name='allowedFileTypes'
            rules={[
              {
                required: true,
                message: I18N.Certification.siteMaterialSelectType,
              },
            ]}
          >
            <Checkbox.Group
              options={[
                {
                  label: I18N.Certification.siteMaterialImage,
                  value: 'IMAGE',
                },
                {
                  label: I18N.Certification.siteMaterialVideo,
                  value: 'VIDEO',
                },
              ]}
            />
          </Form.Item>
          <Form.Item
            label={I18N.Certification.siteMaterialRequired}
            name='requiredFlag'
            valuePropName='checked'
          >
            <Switch
              checkedChildren={I18N.Certification.siteMaterialRequiredOption}
              unCheckedChildren={I18N.Certification.siteMaterialOptionalOption}
            />
          </Form.Item>
          <Form.Item label={I18N.Certification.siteMaterialExampleLabel}>
            <Upload<UploadResponse>
              accept={[...IMAGE_EXTENSIONS, ...VIDEO_EXTENSIONS]
                .map(extension => `.${extension}`)
                .join(',')}
              action={`${
                import.meta.env.REACT_APP_API_URL || ''
              }/system/saas/file/uploadOSS`}
              headers={{ Authorization: getToken() }}
              fileList={exampleFiles}
              maxCount={MAX_FILE_COUNT}
              multiple
              beforeUpload={(file, selectedFiles) => {
                const remainingCount = MAX_FILE_COUNT - exampleFiles.length;
                const fileIndex = selectedFiles.findIndex(
                  selected => selected.uid === file.uid,
                );
                if (fileIndex >= remainingCount) {
                  if (fileIndex === remainingCount) {
                    message.warning(
                      I18N.Certification.siteMaterialMaxExampleCount,
                    );
                  }
                  return Upload.LIST_IGNORE;
                }
                const allowedTypes =
                  form.getFieldValue('allowedFileTypes') || [];
                const allowedExtensions = getAllowedExtensions(allowedTypes);
                const extension = getExtension({ name: file.name, url: '' });
                if (!allowedExtensions.includes(extension)) {
                  message.error(
                    I18N.template(
                      I18N.Certification.siteMaterialFileTypeInvalid,
                      { val1: file.name },
                    ),
                  );
                  return Upload.LIST_IGNORE;
                }
                if (file.size > MAX_FILE_SIZE) {
                  message.error(
                    I18N.template(I18N.Certification.siteMaterialFileTooLarge, {
                      val1: file.name,
                    }),
                  );
                  return Upload.LIST_IGNORE;
                }
                return true;
              }}
              onChange={({ fileList }) =>
                setExampleFiles(fileList as ExampleUploadFile[])
              }
              onPreview={file => {
                const url = getUploadUrl(file as ExampleUploadFile);
                if (url) window.open(url, '_blank', 'noopener,noreferrer');
              }}
            >
              {exampleFiles.length < MAX_FILE_COUNT && (
                <Button icon={<CloudUploadOutlined />}>
                  {I18N.Certification.siteMaterialUploadExample}
                </Button>
              )}
            </Upload>
            <div className={styles.modalUploadTip}>
              {I18N.Certification.siteMaterialExampleTip}
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SiteMaterial;

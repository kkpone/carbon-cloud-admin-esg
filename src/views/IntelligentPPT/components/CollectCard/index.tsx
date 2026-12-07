import {
  DownloadOutlined,
  FileTextOutlined,
  StarOutlined,
} from '@ant-design/icons';
import { Image, Input, Modal, Tooltip } from 'antd';
import saveAs from 'file-saver';
import { FC, useState } from 'react';

import { Toast } from '@/utils/verifty';

import applicationSvg from '../../image/application.svg';
import collectSvg from './collect.svg';
import collectedSvg from './collected.svg';
import styles from './index.module.less';
import { addPPTCollect, applyDownloadAPI } from '../../service';
import { QueryPPTResponseData } from '../../type';

interface ICollectCardProps extends QueryPPTResponseData {
  key: string;
  publicType?: 0 | 1;
  fileUrl?: string;
  star?: number;
  content?: string;
}

export const CollectCard: FC<ICollectCardProps> = props => {
  const {
    id,
    pageUrl,
    updateTime,
    updateByName,
    key,
    publicType,
    fileUrl = '',
    fileName = '',
    star,
    content,
  } = props;

  const isPublic = publicType === 0;

  const [collected, setCollected] = useState(star);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [applyModalVisible, setApplyModalVisible] = useState(false);
  const [applyReason, setApplyReason] = useState('');
  const [applyLoading, setApplyLoading] = useState(false);

  const needApply = publicType === 1;

  const handleApplyDownload = async () => {
    if (!applyReason.trim()) {
      Toast('warn', '请填写申请理由');
      return;
    }
    setApplyLoading(true);
    try {
      const { data } = await applyDownloadAPI({
        id: Number(id),
        applyReason: applyReason.trim(),
      });
      if (data?.code === 200) {
        Toast('success', '申请已提交，请等待审核');
        setApplyModalVisible(false);
        setApplyReason('');
      } else {
        Toast('error', data?.msg || '申请失败，请重试');
      }
    } catch (error) {
      Toast('error', '申请失败，请重试');
    } finally {
      setApplyLoading(false);
    }
  };

  const handleCopyContent = async () => {
    try {
      await navigator.clipboard.writeText(content || '');
      Toast('success', '复制成功');
    } catch (error) {
      Toast('error', '复制失败，请重试');
    } finally {
      setPreviewVisible(false);
    }
  };
  const collect = (collectId: number) => {
    setCollected(pre => (pre === 0 ? 1 : 0));
    addPPTCollect({ id: Number(collectId) });
  };

  return (
    <div className={styles.cardWrapper} key={key}>
      <div className={styles.pptWrapper}>
        <Image src={pageUrl || ''} alt='' className={styles.img} />
      </div>
      <div className={styles.bottomWrapper}>
        <div className={styles.actionWrapper}>
          <Tooltip placement='top' title='查看文本内容'>
            <div
              className={styles.iconWrapper}
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                setPreviewVisible(true);
              }}
            >
              <FileTextOutlined style={{ fontSize: 14 }} />
            </div>
          </Tooltip>
          <Tooltip
            placement='top'
            title={collected === 0 ? '收藏' : '取消收藏'}
          >
            <div
              className={styles.collectAndCopy}
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                Toast('success', collected === 0 ? '收藏成功' : '取消收藏成功');
                collect(Number(id));
              }}
            >
              {collected === 0 ? (
                <StarOutlined style={{ fontSize: 14 }} />
              ) : (
                <img
                  className={styles.operation}
                  src={collected === 0 ? collectSvg : collectedSvg}
                  alt=''
                />
              )}
            </div>
          </Tooltip>
          {isPublic && (
            <Tooltip placement='top' title='下载源文件'>
              <div
                className={styles.iconWrapper}
                onClick={e => {
                  e.preventDefault();
                  e.stopPropagation();
                  Toast('success', '文件下载中');
                  saveAs(fileUrl, fileName);
                }}
              >
                <DownloadOutlined style={{ fontSize: 14 }} />
              </div>
            </Tooltip>
          )}
          {needApply && (
            <Tooltip placement='top' title='申请下载'>
              <div
                className={styles.iconWrapper}
                onClick={e => {
                  e.preventDefault();
                  e.stopPropagation();
                  setApplyModalVisible(true);
                }}
              >
                <img
                  className={styles.operation}
                  src={applicationSvg}
                  alt='申请下载'
                  style={{ width: 17, height: 17 }}
                />
              </div>
            </Tooltip>
          )}
        </div>
        <div className={styles.uploadInfo}>
          <div>{updateByName}</div>
          <div>{updateTime} 上传</div>
        </div>
      </div>
      <Modal
        open={previewVisible}
        title='文本内容'
        width={700}
        cancelText='返回'
        okText='复制'
        onCancel={() => setPreviewVisible(false)}
        onOk={handleCopyContent}
      >
        <div className={styles.textContentWrapper}>{content || '暂无内容'}</div>
      </Modal>
      <Modal
        open={applyModalVisible}
        title='申请下载'
        width={500}
        cancelText='取消'
        okText='提交申请'
        confirmLoading={applyLoading}
        onCancel={() => {
          setApplyModalVisible(false);
          setApplyReason('');
        }}
        onOk={handleApplyDownload}
        bodyStyle={{ paddingBottom: 24 }}
      >
        <div>
          <p style={{ marginBottom: 8, fontWeight: 500 }}>申请理由：</p>
          <Input.TextArea
            rows={4}
            placeholder='请填写申请下载的理由'
            value={applyReason}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setApplyReason(e.target.value)
            }
            maxLength={500}
            showCount
            style={{ marginBottom: 24 }}
          />
        </div>
      </Modal>
    </div>
  );
};

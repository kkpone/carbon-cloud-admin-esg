import I18N from '@src/lang/I18N';
import { Alert, Button, Image, Modal, Spin } from 'antd';
import { useEffect, useState } from 'react';

import { call } from '../../service';
import type { FileRef } from '../../types';

const t = I18N.carbonCompetition;
export default function FilePreview({
  id,
  teamId,
  file,
  onClose,
}: {
  id: string;
  teamId?: string;
  file?: FileRef;
  onClose: () => void;
}) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setUrl('');
    setError('');
    if (file && teamId)
      call<{ url: string }>(
        `/${id}/files/${encodeURIComponent(
          file.fileKey,
        )}/download?contextType=TEAM&contextId=${teamId}`,
      )
        .then(result => {
          if (active) setUrl(result.url);
        })
        .catch(e => {
          if (active) setError(e instanceof Error ? e.message : t.failed);
        });
    return () => {
      active = false;
    };
  }, [id, teamId, file]);
  return (
    <Modal
      open={!!file}
      title={t.operations.preview}
      width={900}
      onCancel={onClose}
      footer={
        url ? (
          <Button href={url} target='_blank' rel='noopener noreferrer'>
            {t.operations.openFile}
          </Button>
        ) : null
      }
    >
      {error ? (
        <Alert type='error' message={error} />
      ) : !url ? (
        <Spin />
      ) : /\.pdf(?:\?|$)/i.test(url) ? (
        <iframe
          title={t.operations.preview}
          src={url}
          width='100%'
          height={600}
        />
      ) : (
        <Image
          src={url}
          alt={t.operations.preview}
          style={{ maxHeight: 600, objectFit: 'contain' }}
        />
      )}
    </Modal>
  );
}

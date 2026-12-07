import '@wangeditor/editor/dist/css/style.css';
import { useState, useEffect, CSSProperties } from 'react';
import { Editor, Toolbar } from '@wangeditor/editor-for-react';
import { IDomEditor, IEditorConfig, IToolbarConfig } from '@wangeditor/editor';
import EditorComponent from '@wangeditor/editor-for-react/dist/components/Editor';
import classNames from 'classnames';
import { getToken } from '@/utils/cookie';
import styles from './index.module.less';
import { newColors } from './colors';

type WEditorProps = typeof EditorComponent extends (arg: infer P) => any
  ? P
  : any;

export type EditorProps = {
  onChange?: (value?: string) => void;
  wrapperClass?: string;
  readOnly?: boolean;
  wrapperStyle?: CSSProperties;
} & WEditorProps;

export function MyEditor({
  onChange,
  wrapperClass,
  className,
  readOnly,
  wrapperStyle,
  defaultHtml,
  ...props
}: EditorProps) {
  /** 编辑器的实利 */
  const [editor, setEditor] = useState<IDomEditor | null>(null);
  /** 编辑器的内容 */
  const [html, setHtml] = useState(defaultHtml);

  /** 工具栏的配置 */
  const toolbarConfig: Partial<IToolbarConfig> = {};
  const uploadConfig = {
    server: `${import.meta.env.REACT_APP_API_URL}/job/oss/upload`,
    maxFileSize: 100 * 1024 * 1024,
    maxNumberOfFiles: 999,
    allowedFileTypes: [],
    fieldName: 'file',
    headers: {
      authorization: getToken() || '',
    },
    meta: {
      ossPath: 'saas/base',
    },
  };

  /** 编辑器配置 */
  const editorConfig: Partial<IEditorConfig> = {
    placeholder: '请输入...',
    MENU_CONF: {
      uploadImage: {
        ...uploadConfig,
        // 单个文件上传成功之后
        customInsert(
          res: { data: { name: string; url: string } },
          insertFn: any,
        ) {
          const { data } = res;
          insertFn(data.url, data.name, data.url);
        },
      },
      uploadVideo: {
        ...uploadConfig,
        customInsert(
          res: { data: { name: string; url: string } },
          insertFn: any,
        ) {
          const { data } = res;
          insertFn(data.url, '');
        },
      },
      color: {
        colors: newColors,
      },
    },
  };

  useEffect(() => {
    if (readOnly) {
      editor?.disable();
    } else {
      editor?.enable();
    }
    if (defaultHtml) {
      setHtml(defaultHtml);
    }
  }, [defaultHtml, readOnly]);

  /** 及时销毁 editor ，重要！ */
  useEffect(() => {
    return () => {
      if (editor == null) return;
      editor.destroy();
      setEditor(null);
    };
  }, [editor]);

  return (
    <div
      className={classNames(styles.wrapper, wrapperClass)}
      style={{ ...wrapperStyle }}
      aria-label='wang-editor'
    >
      <Toolbar
        editor={editor}
        defaultConfig={toolbarConfig}
        mode='default'
        style={{ borderBottom: '1px solid #ccc' }}
      />
      <Editor
        defaultConfig={editorConfig}
        className={classNames(styles.editor, className)}
        onCreated={setEditor}
        onChange={editorBack => {
          const isEmpty = editorBack.isEmpty();
          setHtml(html);
          onChange?.(isEmpty ? '' : editorBack.getHtml());
        }}
        mode='default'
        {...{ ...props, value: defaultHtml }}
      />
    </div>
  );
}

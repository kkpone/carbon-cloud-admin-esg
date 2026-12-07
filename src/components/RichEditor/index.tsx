/*
 * @@description:markdown 富文本编辑器  https://www.wangeditor.com/v5/menu-config.html#%E5%9F%BA%E6%9C%AC%E9%85%8D%E7%BD%AE
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-20 15:12:39
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-13 14:08:16
 */

import '@wangeditor/editor/dist/css/style.css'; // 引入 css
import { useState, useEffect, CSSProperties, useRef } from 'react';
import { Editor, Toolbar } from '@wangeditor/editor-for-react';
import { IDomEditor, IEditorConfig, IToolbarConfig } from '@wangeditor/editor';
import EditorComponent from '@wangeditor/editor-for-react/dist/components/Editor';
import classNames from 'classnames';
import { getToken } from '@/utils/cookie';
import styles from './index.module.less';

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
  // editor 实例
  const [editor, setEditor] = useState<IDomEditor | null>(null); // TS 语法

  // 编辑器内容
  const [html, setHtml] = useState('');
  const defaultContent = useRef('');
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (readOnly) {
      editor?.disable();
    } else editor?.enable();
    if (props.value) {
      if (props.value === defaultContent.current) return;
      defaultContent.current = props.value;

      /** fix div 标签解析错误问题, 只有第一次渲染时转换HTML内容 */
      if (isFirstRender.current) {
        editor?.clear();
        editor?.dangerouslyInsertHtml(props.value);
      } else {
        setHtml(props.value);
      }
      isFirstRender.current = false;
    } else {
      editor?.setHtml?.('');
    }
  }, [props.value, readOnly]);

  useEffect(() => {
    if (defaultHtml && !defaultContent.current) {
      defaultContent.current = defaultHtml;
      editor?.clear();
      /** fix div 标签解析错误问题, 只有第一次渲染时转换HTML内容 */
      editor?.dangerouslyInsertHtml(defaultHtml);
    }
  }, [defaultHtml]);

  // 工具栏配置
  const toolbarConfig: Partial<IToolbarConfig> = {}; // TS 语法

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
  // 编辑器配置
  const editorConfig: Partial<IEditorConfig> = {
    // 不能使用 readonly ，props变化时编辑器状态不会改变
    // readOnly,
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
    },
  };

  // 及时销毁 editor ，重要！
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
        onChange={editor => {
          const html = editor.getHtml();
          if (html === defaultContent.current) return;
          const isEmpty = editor.isEmpty();
          setHtml(html);
          onChange?.(isEmpty ? '' : html);
        }}
        mode='default'
        {...{ ...props, value: html }}
      />
    </div>
  );
}

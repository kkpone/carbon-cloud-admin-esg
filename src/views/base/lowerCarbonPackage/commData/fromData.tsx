/*
 * @@description:低碳资讯库
 * @Author: 星辰 qifeng qifeng@carbonstop.net
 * @Date: 2022-12-20 15:12:39
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-13 14:09:39
 */

import { IconFont } from '@components/IconFont';
import { Upload } from 'antd';
import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';
import { getToken } from '@/utils/cookie';
import { Dicts } from '@/views/emission/utils/index-type';
import { MyEditor } from '@/components/RichEditor';

export const LowerFormData = ({
  history,
  pageType,
  imageUrl,
  setImageUrl,
  form,
  classifyList,
  context,
  setContext,
  mobileImageUrl,
  setMobileImageUrl,
  bannerImageUrl,
  setBannerImageUrl,
  orBanner,
  setOrBanner,
}: {
  history: any;
  pageType?: string;
  imageUrl?: string;
  setImageUrl?: any;
  form?: any;
  classifyList?: Dicts[];
  context?: string;
  setContext?: any;
  mobileImageUrl?: string;
  setMobileImageUrl?: any;
  bannerImageUrl?: string;
  setBannerImageUrl?: any;
  orBanner?: boolean;
  setOrBanner?: any;
}) => {
  const uploadProps = {
    data: { ossPath: 'saas/base' },
    action: `${import.meta.env.REACT_APP_API_URL || ''}/job/oss/upload`,
    headers: {
      Authorization: getToken(),
    },

    accept: 'image/*',
  };
  // 获取后缀名
  const getFileSuffix = (fileName: string) => {
    // 获取最后一个.的位置
    const index = fileName.lastIndexOf('.');
    // 获取后缀
    const suffix = fileName.slice(index + 1);
    return suffix;
  };

  const path = history.location.pathname;

  if (path === RouteMaps.lowerCarbonPackageList) {
    return [
      {
        label: '咨讯标题',
        name: 'title',
        type: 'input',
        placeholder: '请输入',
        rules: false,
        props: {},
      },
      {
        label: '分类',
        name: 'tagsName',
        type: 'select',
        placeholder: '请输入',
        rules: false,
        props: {
          options: classifyList,
          style: { width: 180 },
          fieldNames: {
            label: 'dictLabel',
            value: 'dictValue',
          },
        },
      },
    ];
  }
  if (path === RouteMaps.consultSourceList) {
    return [
      {
        label: '发布日期',
        name: 'pubTime',
        type: 'dateRange',
        placeholder: '请输入',
        rules: false,
        props: {},
      },
      {
        label: '创建日期',
        name: 'creatTime',
        type: 'dateRange',
        placeholder: '请输入',
        rules: false,
        props: {},
      },
    ];
  }
  if (
    path === RouteMaps.lowerCarbonPackageAdd ||
    path === RouteMaps.lowerCarbonPackageEdit ||
    path === RouteMaps.lowerCarbonPackageDetail ||
    path === RouteMaps.consultSourceReprint ||
    path === RouteMaps.consultSourceDetail
  ) {
    const commForm1 = [
      {
        label: '标题',
        name: 'title',
        type: 'input',
        col: 24,
        placeholder: '请输入',
        rules: pageType !== 'detail',
        props: {
          style: { width: 800 },
          disabled: pageType === 'detail',
          maxLength: 50,
          showCount: true,
        },
      },
      {
        label: '来源',
        name: 'source',
        col: 24,
        type: 'input',
        placeholder: '请输入',
        rules: pageType !== 'detail',
        props: {
          disabled: pageType === 'detail',
          style: { width: 800 },
          maxLength: 50,
          showCount: true,
        },
      },
    ];

    const commForm2 = [
      {
        label: '分类',
        name: 'categorys',
        type: 'select',
        placeholder: '请选择',
        rules: pageType !== 'detail',
        col: 24,
        props: {
          disabled: pageType === 'detail',
          style: { width: 800 },
          options: classifyList,
          mode: 'multiple',
          fieldNames: {
            label: 'dictLabel',
            value: 'dictValue',
          },
        },
      },
      {
        label: '关键字（关键字直接请使用英文逗号分隔）',
        name: 'mainKeyword',
        type: 'input',
        placeholder: '关键字直接请使用英文逗号分隔',
        rules: pageType !== 'detail',
        col: 24,
        props: {
          disabled: pageType === 'detail',
          style: { width: 800 },
        },
      },
      {
        label: 'PC端标题图片',
        name: 'titleUrl',
        type: 'render',
        placeholder: '请选择',
        rules: pageType !== 'detail',
        render: () => {
          return (
            <>
              <p>图片格式：JPG、JPEG、PNG、GIF；</p>
              <p>图片大小：最大5M</p>
              <p>图片尺寸：200*112</p>
              <Upload
                name='file'
                disabled={pageType === 'detail'}
                listType='picture-card'
                {...uploadProps}
                style={{ width: 400 }}
                showUploadList={false}
                onChange={({ file }) => {
                  // if (file.status === 'uploading') {
                  //   setLoading(true);
                  //   return;
                  // }
                  if (file.status === 'done') {
                    // Get this url from response in real world.
                    setImageUrl?.(file.response.data.url);
                    form.setFieldsValue({
                      ...form.getFieldsValue(true),
                      titleUrl: file.response.data.url,
                    });
                  }
                }}
                beforeUpload={file => {
                  if (file.size > 50 * 1024 * 1024) {
                    Toast('error', `文件太大`);
                    return Upload.LIST_IGNORE;
                  }
                  const suffx = getFileSuffix(file.name).toLowerCase();

                  if (!(['jpg', 'png', 'jpeg', 'gif'].indexOf(suffx) >= 0)) {
                    Toast('error', `文件格式不支持`);
                    return Upload.LIST_IGNORE;
                  }
                  return true;
                }}
              >
                {imageUrl ? (
                  <div style={{ width: 100, height: 100 }}>
                    <img
                      src={imageUrl}
                      alt='avatar'
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                      }}
                    />
                  </div>
                ) : (
                  <div>
                    <IconFont type='icon-icon-shangzhuan-1' />
                    <p>上传PC端标题图片</p>
                  </div>
                )}
              </Upload>
            </>
          );
        },
      },
      {
        label: '移动端标题图片',
        name: 'mobileTitleUrl',
        type: 'render',
        placeholder: '请选择',
        rules: pageType !== 'detail',
        col: 12,
        render: () => {
          return (
            <>
              <p>标题图片格式：JPG、JPEG、PNG、GIF；</p>
              <p>标题图片大小：最大5M</p>
              <p>标题图片尺寸：200*112</p>
              <Upload
                name='file'
                disabled={pageType === 'detail'}
                listType='picture-card'
                {...uploadProps}
                style={{ width: 400 }}
                showUploadList={false}
                onChange={({ file }) => {
                  // if (file.status === 'uploading') {
                  //   setLoading(true);
                  //   return;
                  // }
                  if (file.status === 'done') {
                    // Get this url from response in real world.
                    setMobileImageUrl?.(file.response.data.url);
                    form.setFieldsValue({
                      ...form.getFieldsValue(true),
                      mobileTitleUrl: file.response.data.url,
                    });
                  }
                }}
                beforeUpload={file => {
                  if (file.size > 50 * 1024 * 1024) {
                    Toast('error', `文件太大`);
                    return Upload.LIST_IGNORE;
                  }
                  const suffx = getFileSuffix(file.name).toLowerCase();

                  if (!(['jpg', 'png', 'jpeg', 'gif'].indexOf(suffx) >= 0)) {
                    Toast('error', `文件格式不支持`);
                    return Upload.LIST_IGNORE;
                  }
                  return true;
                }}
              >
                {mobileImageUrl ? (
                  <div style={{ width: 100, height: 100 }}>
                    <img
                      src={mobileImageUrl}
                      alt='avatar'
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                      }}
                    />
                  </div>
                ) : (
                  <div>
                    <IconFont type='icon-icon-shangzhuan-1' />
                    <p>上传移动端标题图片</p>
                  </div>
                )}
              </Upload>
            </>
          );
        },
      },
      {
        label: '设为banner',
        name: 'orBanner',
        type: 'switch',
        placeholder: '',
        rules: false,
        col: 24,
        props: {
          disabled: pageType === 'detail',
          checked: orBanner,
          onClick(e: any) {
            form.setFieldsValue({
              ...form.getFieldsValue(true),
              orBanner: e ? 1 : 0,
            });
            setOrBanner(e);
          },
        },
      },
      {
        label: 'banner图片',
        name: 'bannerUrl',
        type: 'render',
        placeholder: '请选择',
        rules: pageType !== 'detail' && orBanner,
        col: 12,
        render: () => {
          return (
            <>
              <p>banner图片格式：JPG、JPEG、PNG、GIF；</p>
              <p>banner图片大小：最大5M</p>
              <p>banner图片尺寸：750*300</p>
              <Upload
                name='file'
                disabled={pageType === 'detail'}
                listType='picture-card'
                {...uploadProps}
                style={{ width: 400 }}
                showUploadList={false}
                onChange={({ file }) => {
                  // if (file.status === 'uploading') {
                  //   setLoading(true);
                  //   return;
                  // }
                  if (file.status === 'done') {
                    // Get this url from response in real world.
                    setBannerImageUrl?.(file.response.data.url);
                    form.setFieldsValue({
                      ...form.getFieldsValue(true),
                      bannerUrl: file.response.data.url,
                    });
                  }
                }}
                beforeUpload={file => {
                  if (file.size > 50 * 1024 * 1024) {
                    Toast('error', `文件太大`);
                    return Upload.LIST_IGNORE;
                  }
                  const suffx = getFileSuffix(file.name).toLowerCase();

                  if (!(['jpg', 'png', 'jpeg', 'gif'].indexOf(suffx) >= 0)) {
                    Toast('error', `文件格式不支持`);
                    return Upload.LIST_IGNORE;
                  }
                  return true;
                }}
              >
                {bannerImageUrl ? (
                  <div style={{ width: 100, height: 100 }}>
                    <img
                      src={bannerImageUrl}
                      alt='avatar'
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                      }}
                    />
                  </div>
                ) : (
                  <div>
                    <IconFont type='icon-icon-shangzhuan-1' />
                    <p>上传banner图片</p>
                  </div>
                )}
              </Upload>
            </>
          );
        },
      },
      {
        label: '',
        name: 'content',
        type: 'render',
        placeholder: '请选择',
        rules: pageType !== 'detail',
        col: 24,
        render: () => {
          return (
            <MyEditor
              wrapperStyle={{ height: 560, marginBottom: 50 }}
              readOnly={pageType === 'detail'}
              defaultHtml={context}
              onChange={val => {
                val && setContext(`${val}`);
                form.setFieldsValue({
                  ...form.getFieldsValue(true),
                  content: val,
                });
              }}
            />
          );
        },
      },
    ];
    const publishDate = {
      label: '发布日期',
      name: 'publicTime',
      col: 24,
      type: 'date',
      placeholder: '请输入',
      rules: pageType !== 'detail',
      props: {
        disabled: pageType === 'detail',
        style: { width: 800 },
      },
    };
    const createDate = {
      label: '创建日期',
      col: 24,
      name: 'createTime',
      type: 'date',
      placeholder: '请输入',
      rules: pageType !== 'detail',
      props: {
        disabled: pageType === 'detail',
        style: { width: 800 },
      },
    };
    const link = {
      label: '来源链接',
      col: 12,
      type: 'render',
      placeholder: '请输入',
      rules: pageType !== 'detail',
      render() {
        const link = form.getFieldValue('link');
        return <a href={link}>{link}</a>;
      },
    };
    if (path === RouteMaps.consultSourceDetail) {
      return [...commForm1, link, publishDate, createDate, ...commForm2];
    }
    if (
      path === RouteMaps.lowerCarbonPackageAdd ||
      path === RouteMaps.lowerCarbonPackageEdit ||
      path === RouteMaps.lowerCarbonPackageDetail
    ) {
      return [...commForm1, ...commForm2];
    }
    if (path === RouteMaps.consultSourceReprint) {
      return [...commForm1, link, ...commForm2];
    }
    return [...commForm1];
  }

  return [];
};

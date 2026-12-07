/*
 * @@description:因子表单
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-08-30 17:45:11
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-08 10:01:32
 */

import { UploadOutlined } from '@ant-design/icons';
import {
  Col,
  Upload,
  Form,
  Input,
  Select,
  Row,
  DatePicker,
  Popconfirm,
  Button,
  message,
} from 'antd';
import { Moment } from 'moment';
import { compact } from 'lodash-es';
import { useHistory } from 'react-router-dom';
import { combineClassName } from '@/utils';
import { FormJsonItemType, UploadFiles } from './index-type';
import style from '../index.module.less';
import { getToken } from '@/utils/cookie';
import { Toast } from '@/utils/verifty';
import { downloadSourceTempCheck } from '../EmissionMineFactorDetail/service';
import { logoutSend } from '@/api/api';

// 获取后缀名
const getFileSuffix = (fileName: string) => {
  // 获取最后一个.的位置
  const index = fileName.lastIndexOf('.');
  // 获取后缀
  const suffix = fileName.slice(index + 1);
  return suffix;
};
// renderFormItems 需要用到的参数
//  // 选择标签 、使用行业
//  const showModal = (item: FormJsonItemType) => {
//   if (item.modelLabel === 'business') {
//     if (form.getFieldValue('business')) {
//       changeCurrentLableIds(form.getFieldValue('business').split(','));
//     } else {
//       changeCurrentLableIds([]);
//     }
//   }
//   if (item.modelLabel === 'factorLabel') {
//     if (form.getFieldValue('labelFactor')) {
//       changeCurrentLableIds(form.getFieldValue('labelFactor').split(','));
//     } else {
//       changeCurrentLableIds([]);
//     }
//   }
//   changeModelVisBle(true);
//   changeCurrentLabel(item.modelLabel || '-');
// };

// const renderCaculateTable = () => {
//   return form.getFieldValue('factorType') === '1' ? (
//     <Table
//       bordered
//       dataSource={formik.values}
//       columns={columns}
//       pagination={false}
//     />
//   ) : (
//     <Table
//       bordered
//       dataSource={formulaFormik.values}
//       columns={formulaColums}
//       pagination={false}
//     />
//   );
// };

// const renderResultTable = () => {
//   return (
//     <Table
//       bordered
//       dataSource={formulaResultFormik.values}
//       columns={ResultColums}
//       pagination={false}
//     />
//   );
// };
// const inputValues = (item: FormJsonItemType) =>
// item.modelLabel === 'business' ? businessLableArr : factorLableArr;

type Props = {
  // 公式类、数值类
  // changeDataValue({
  //   ...form.getFieldsValue(),
  //   factorType: e,
  // });
  onSelectChange?: (e: string | undefined, item: FormJsonItemType) => void;
  showModal?: (item: FormJsonItemType) => void;
  renderResultTable?: () => JSX.Element;
  renderCaculateTable?: () => JSX.Element;
  renderRelevanceFectorTable?: () => JSX.Element;
  isDisabled?: boolean;
  inputValues?: (item: FormJsonItemType) => string[];
  // 来源相关
  yearPickerValue?: Moment;
  datePickerValue?: Moment;
  onfileChange?: (files: any[]) => void;
  fileList?: UploadFiles[];
  history?: ReturnType<typeof useHistory>;
};
export const useRenderFormItems =
  ({
    onSelectChange,
    showModal,
    renderResultTable,
    renderCaculateTable,
    renderRelevanceFectorTable,
    yearPickerValue,
    datePickerValue,
    onfileChange,
    isDisabled,
    fileList,
    inputValues,
    history,
  }: Props) =>
  (LeftItem: FormJsonItemType[], tab: string, className?: string) => {
    const renderPlaceHolder = (t: {
      disabled?: boolean;
      placeholder?: string;
      [k: string]: any;
    }) => (t.disabled || isDisabled ? '-' : t.placeholder || '请输入');
    return (
      <Col
        key='tab'
        span={24}
        className={combineClassName(
          `${style.col} ${className ? style[className] : ''}`,
        )}
      >
        {LeftItem.map(item => {
          if (item.type === 'input') {
            return (
              <Form.Item
                name={item.title}
                aria-label={item.title}
                className={style[item.class || '']}
                key={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
              >
                <Input
                  disabled={item.disabled || isDisabled}
                  placeholder={renderPlaceHolder(item)}
                  maxLength={item.maxLength}
                />
              </Form.Item>
            );
          }

          if (item.type === 'select') {
            return (
              <>
                <Form.Item
                  name={item.title}
                  aria-label={item.title}
                  key={item.title}
                  label={item.name}
                  labelAlign='right'
                  rules={item.require}
                  className={style[item.class ? item.class : '']}
                  initialValue={item.defaultValue}
                >
                  <Select
                    disabled={item.disabled || isDisabled}
                    allowClear
                    placeholder={renderPlaceHolder({
                      placeholder: '请选择',
                      ...item,
                    })}
                    mode={item.mode}
                    onChange={e => {
                      onSelectChange?.(e, item);
                    }}
                    options={item?.select_list?.map(t => ({
                      value: t.dictValue,
                      label: t.dictLabel,
                    }))}
                    {...item.props}
                  />
                </Form.Item>
                {item.name === '选择公式' && (
                  <div className={style.oneRow8}>{item?.desc}</div>
                )}
              </>
            );
          }
          if (item.type === 'disabledinput') {
            return (
              <Form.Item
                name={item.title}
                aria-label={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
              >
                <Input
                  disabled
                  placeholder={renderPlaceHolder(item)}
                  maxLength={100}
                />
              </Form.Item>
            );
          }
          if (item.type === 'text') {
            return (
              <Form.Item
                name={item.title}
                aria-label={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
              >
                <span> {item.value}</span>
              </Form.Item>
            );
          }
          if (item.type === 'oneInput') {
            return (
              <Form.Item
                name={item.title}
                aria-label={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
                className={item.class ? style[item.class] : ''}
              >
                <Row
                  gutter={24}
                  justify='space-between'
                  style={{ height: '32px' }}
                >
                  <Col flex='1'>
                    {['business', 'factorLabel'].includes(
                      item?.modelLabel || 'null',
                    ) ? (
                      <Input
                        disabled
                        placeholder={renderPlaceHolder(item)}
                        maxLength={100}
                        value={inputValues?.(item)}
                      />
                    ) : (
                      <Input
                        disabled
                        placeholder={renderPlaceHolder(item)}
                        maxLength={100}
                      />
                    )}
                  </Col>
                  {item.isNeedButton || item.disabled ? (
                    ''
                  ) : (
                    <Col span={4}>
                      <Button
                        disabled={item.disabled || isDisabled}
                        onClick={async () => {
                          showModal?.(item);
                        }}
                      >
                        {item.buttontext}
                      </Button>
                    </Col>
                  )}
                </Row>
              </Form.Item>
            );
          }
          if (item.type === 'oneInput1') {
            return (
              <Form.Item
                name={item.title}
                aria-label={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
                className={item.class ? style[item.class] : ''}
              >
                <Input
                  disabled={item.disabled || isDisabled}
                  placeholder={renderPlaceHolder(item)}
                />
              </Form.Item>
            );
          }
          if (item.type === 'selectMultiple') {
            return (
              <Form.Item
                name={item.title}
                aria-label={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
                className={item.class ? style[item.class] : ''}
              >
                <Select
                  options={item?.select_list?.map(t => ({
                    value: t.dictValue,
                    label: t.dictLabel,
                  }))}
                  mode='multiple'
                  disabled={item.disabled || isDisabled}
                  placeholder={renderPlaceHolder(item)}
                />
              </Form.Item>
            );
          }
          if (item.type === 'oneResultTable') {
            return (
              <Form.Item
                name={item.title}
                aria-label={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
                className={item.class ? style[item.class] : ''}
              >
                <Row gutter={24} justify='space-between'>
                  <Col flex='1'>{renderResultTable?.()}</Col>
                </Row>
              </Form.Item>
            );
          }
          if (item.type === 'oneTable') {
            return (
              <Form.Item
                name={item.title}
                aria-label={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
                className={item.class ? style[item.class] : ''}
              >
                <Row gutter={24} justify='space-between'>
                  <Col flex='1'>{renderCaculateTable?.()}</Col>
                </Row>
              </Form.Item>
            );
          }
          if (item.type === 'relevanceFector') {
            return (
              <Form.Item
                name={item.title}
                aria-label={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
                className={item.class ? style[item.class] : ''}
                style={{
                  position: 'relative',
                  top: '20px',
                }}
              >
                <Row gutter={24} justify='space-between'>
                  <Col flex='1'>{renderRelevanceFectorTable?.()}</Col>
                </Row>
              </Form.Item>
            );
          }
          if (item.type === 'oneTextarea') {
            return (
              <Form.Item
                name={item.title}
                aria-label={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
                className={item.class ? style[item.class] : ''}
              >
                <Input.TextArea
                  showCount
                  rows={4}
                  disabled={item.disabled || isDisabled}
                  placeholder={renderPlaceHolder(item)}
                  maxLength={item.maxLength}
                />
              </Form.Item>
            );
          }
          if (item.type === 'year') {
            return (
              <Form.Item
                name={item.title}
                aria-label={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  picker='year'
                  disabledDate={current => {
                    return current.isAfter(Date.now());
                  }}
                  disabled={item.disabled || isDisabled}
                  value={yearPickerValue}
                />
              </Form.Item>
            );
          }
          if (item.type === 'date') {
            return (
              <Form.Item
                name={item.title}
                label={item.name}
                aria-label={item.name}
                labelAlign='right'
                rules={item.require}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  picker='date'
                  disabledDate={current => {
                    return current.isAfter(Date.now());
                  }}
                  disabled={item.disabled || isDisabled}
                  value={datePickerValue}
                />
              </Form.Item>
            );
          }
          if (item.type === 'upload') {
            return (
              <Form.Item
                name={item.title}
                aria-label={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
                className={item.class ? style[item.class] : ''}
              >
                <Upload
                  aria-label='upload-img'
                  maxCount={5}
                  disabled={item.disabled || isDisabled}
                  fileList={fileList}
                  action={`${
                    import.meta.env.REACT_APP_API_URL || ''
                  }/system/file/uploadImg`}
                  headers={{
                    Authorization: getToken(),
                  }}
                  accept='.jpg,.png,.jpeg,.docx,.pdf,.doc,.zip,.rar,.jpe,.xls,.xlsx'
                  beforeUpload={file => {
                    if (file.size > 50 * 1024 * 1024) {
                      Toast('error', `文件太大`);
                      return Upload.LIST_IGNORE;
                    }
                    const suffx = getFileSuffix(file.name).toLowerCase();

                    if (
                      !(
                        [
                          'pdf',
                          'jpg',
                          'png',
                          'jpeg',
                          'docx',
                          'jpe',
                          'rar',
                          'zip',
                          'xls',
                          'xlsx',
                        ].indexOf(suffx) >= 0
                      )
                    ) {
                      Toast('error', `文件格式不支持`);
                      return Upload.LIST_IGNORE;
                    }
                    return true;
                  }}
                  className={style.upload}
                  itemRender={(originNode, file, f, actions) => {
                    if (!file.url) {
                      return null;
                    }
                    return (
                      <div className={style.uploadWrapper}>
                        <div className={style.fileName}>{file.name}</div>
                        <div className={style.actions}>
                          <Button
                            type='link'
                            onClick={async () => {
                              if (history) {
                                downloadSourceTempCheck()
                                  .then(() => {
                                    window.open(file.url);
                                  })
                                  .catch(err => {
                                    logoutSend().finally(() => {
                                      sessionStorage.clear();
                                      localStorage.clear();
                                      history.push('/system/login');
                                    });
                                    throw err;
                                  });
                              }
                              if (file.url) {
                                window.open(file.url);
                              } else {
                                message.info('文件不存在, 请重新上传');
                              }
                            }}
                            aria-label='preview-img'
                          >
                            预览
                          </Button>
                          {!isDisabled && (
                            <Popconfirm
                              title='确定要删除？'
                              onConfirm={() => actions.remove()}
                            >
                              {/*  eslint-disable-next-line jsx-a11y/anchor-is-valid */}
                              <a
                                href='#'
                                aria-label='delete-img'
                                className={style.del}
                              >
                                删除
                              </a>
                            </Popconfirm>
                          )}
                        </div>
                      </div>
                    );
                  }}
                  onChange={({ fileList: newFileList }) => {
                    const newArr = newFileList.map(item => {
                      if (item.status === 'done' && item.originFileObj) {
                        if (item.response.code === 200) {
                          return item.response.data;
                        }
                        Toast('error', item.response?.msg || '上传失败');
                        return null;
                      }
                      return item;
                    });

                    onfileChange?.(compact([...newArr]));
                  }}
                >
                  <Button
                    disabled={item.disabled || isDisabled}
                    icon={<UploadOutlined />}
                    loading={false}
                  >
                    上传源文件
                  </Button>
                </Upload>
              </Form.Item>
            );
          }
          return <div />;
        })}
      </Col>
    );
  };

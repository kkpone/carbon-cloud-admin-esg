/*
 * @description: 新增数据版本弹窗
 */
import { UploadOutlined } from '@ant-design/icons';
import {
  Form,
  Input,
  Modal,
  Select,
  DatePicker,
  Upload,
  Button,
  Row,
  Col,
} from 'antd';
import { useForm } from 'antd/es/form/Form';
import moment from 'dayjs';
import { useEffect, useState } from 'react';

import { getToken } from '@/utils/cookie';
import { Toast } from '@/utils/verifty';
import { sourceLevelOptions } from '@/views/emission/utils/const';

import styles from './index.module.scss';
import {
  addFactorSource,
  apiMnumListALLByDictTypeBatch,
  apiSourceList2Lite,
  editFactorSource,
  getFactorSourceQuery,
} from '../../../service';
import {
  EmissionFactorMenu,
  SourceList2Row,
  UploadFiles,
} from '../../../utils/index-type';

interface AddDataVersionModalProps {
  visible: boolean;
  institutionInfo: SourceList2Row | null;
  onCancel: () => void;
  onSuccess: () => void;
  sourceId?: string;
  readOnly: boolean;
}

const AddDataVersionModal: React.FC<AddDataVersionModalProps> = ({
  visible,
  institutionInfo,
  sourceId,
  onCancel,
  onSuccess,
  readOnly,
}) => {
  const [form] = useForm();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<UploadFiles[]>([]);
  const [menuList, setMenuList] = useState<EmissionFactorMenu>({});

  const isEdit = !!sourceId;

  const getSourceInfo = async () => {
    const { data } = await getFactorSourceQuery({ id: Number(sourceId) });
    if (data.data) {
      form.setFieldsValue({
        parentId: data.data.parentId,
        dataVersionName: data.data.dataVersionName,
        sourceId: data.data.sourceId,
        dataType: data.data.dataType,
        year: data.data.year,
        publishDate: data.data.publishDate
          ? moment(data.data.publishDate)
          : undefined,
        applyYear: data.data.applyYear,
        applyYearEnd: data.data.applyYearEnd,
        documentType: data.data.documentType,
        sourceLevel: data.data.sourceLevel,
        level: data.data.level,
        source: data.data.source,
        gwp: data.data.gwp,
        url: data.data.url,
        institution: data.data.institution,
        sourceFileList: data.data.sourceFileList,
      });
      setFileList(data.data.sourceFileList);
    }
  };

  useEffect(() => {
    if (visible && sourceId) {
      getSourceInfo();
    }
  }, [visible, sourceId]);

  // 获取枚举值
  const fetchEnumList = async () => {
    try {
      const { data } = await apiMnumListALLByDictTypeBatch({
        dictTypes: `source_project,sourceLanguage,factorDataType,reportArea,sourceLevel,documentType,carrierTypes,reportCountries,gwpVersion,dataType`,
      });
      setMenuList(data.data);
    } catch (error) {
      console.error('获取枚举值失败', error);
    }
  };

  useEffect(() => {
    if (visible) {
      fetchEnumList();
      // 预填充发布机构信息
      if (institutionInfo) {
        form.setFieldsValue({
          parentId: institutionInfo.sourceId,
        });
      }
    } else {
      // 关闭时重置表单
      form.resetFields();
      setFileList([]);
    }
  }, [visible, institutionInfo, form]);

  // 生成年份选项（当前年份往前50年）
  const yearOptions = Array.from({ length: 50 }, (_, i) => {
    const year = new Date().getFullYear() - i;
    return { label: String(year), value: String(year) };
  });

  const validYearOptions = [{ label: '不限', value: '不限' }, ...yearOptions];

  const handleSubmit = async () => {
    if (readOnly) {
      Toast('error', '当前用户无权限操作');
      return;
    }
    try {
      const values = await form.validateFields();
      setLoading(true);

      const result = {
        ...values,
        applyYear: String(values.applyYear),
        applyYearEnd: String(values.applyYearEnd),
        publishDate: values.publishDate
          ? moment(values.publishDate).format('YYYY-MM-DD')
          : undefined,
        sourceFileList: fileList.map(item => {
          return {
            name: item.name,
            url: item.url,
            id: item.uid,
          };
        }),
        year: String(values.year),
        sourceProject: '',
        level: 'S',
      };

      const res = isEdit
        ? await editFactorSource({
            ...result,
            id: Number(sourceId),
          })
        : await addFactorSource(result);
      if (res.data.code === 200) {
        Toast('success', '创建成功');
        onSuccess();
      }
    } catch (error) {
      console.error('提交失败', error);
    } finally {
      setLoading(false);
    }
  };

  const [institutionList, setInstitutionList] = useState<SourceList2Row[]>([]);

  const getInstitutionList = async () => {
    const { data } = await apiSourceList2Lite({
      pageNum: 1,
      pageSize: 1000,
    });
    setInstitutionList(data.data);
  };

  useEffect(() => {
    if (visible) {
      getInstitutionList();
    }
  }, [visible]);

  return (
    <Modal
      title='数据版本'
      open={visible}
      onCancel={onCancel}
      onOk={handleSubmit}
      confirmLoading={loading}
      okButtonProps={{ disabled: readOnly }}
      width={1200}
      okText='确认'
      cancelText='取消'
      className={styles.addDataVersionModal}
    >
      <Form form={form} layout='vertical' disabled={readOnly}>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name='parentId'
              label='发布机构或名称（全称）'
              rules={[{ required: true, message: '请选择发布机构' }]}
            >
              <Select
                placeholder='请选择'
                // disabled={!!institutionInfo}
                options={institutionList?.map(item => ({
                  label: item.institution,
                  value: item.sourceId,
                }))}
                // fieldNames={{ label: 'dictLabel', value: 'dictLabel' }}
                showSearch
                filterOption={(input, option) =>
                  (option?.label ?? '')
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
              />
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item
              name='institution'
              label='数据版本名称'
              rules={[{ required: true, message: '请输入数据版本名称' }]}
            >
              <Input placeholder='请输入' />
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item
              name='sourceId'
              label='数据版本ID'
              rules={[{ required: false, message: '请输入数据版本ID' }]}
            >
              <Input placeholder='自动生成' disabled />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name='dataType'
              label='数据类型'
              rules={[{ required: false, message: '请选择数据类型' }]}
            >
              {/* //数据类型 1 活动因子 2 经济因子 3 活动因子&经济因子 */}
              <Select
                placeholder='请选择'
                options={[
                  { label: '活动因子', value: '1' },
                  { label: '经济因子', value: '2' },
                  { label: '活动因子&经济因子', value: '3' },
                ]}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name='year'
              label='发布年份'
              rules={[{ required: true, message: '请选择发布年份' }]}
            >
              <Select
                placeholder='请选择'
                options={yearOptions}
                showSearch
                onChange={value => {
                  // 只在新增模式下触发联动
                  if (!isEdit) {
                    const applyYearValue = form.getFieldValue('applyYear');
                    // 如果数据有效年(开始年份)没有值，则联动设置为发布年份
                    if (!applyYearValue) {
                      form.setFieldValue('applyYear', value);
                    }
                  }
                }}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name='publishDate' label='发布日期'>
              <DatePicker style={{ width: '100%' }} placeholder='请选择' />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name='applyYear'
              label='数据有效年(开始年份)'
              rules={[{ required: true, message: '请选择数据有效年' }]}
            >
              <Select
                // mode='multiple'
                placeholder='请选择'
                options={yearOptions}
                showSearch
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name='applyYearEnd'
              label='数据有效年(结束年份)'
              rules={[{ required: true, message: '请选择数据有效年' }]}
            >
              <Select
                // mode='multiple'
                placeholder='请选择'
                options={validYearOptions}
                showSearch
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name='documentType' label='来源文件类型'>
              <Select
                placeholder='请选择'
                options={menuList.documentType || []}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name='sourceLevel' label='来源类别'>
              <Select
                placeholder='请选择'
                options={menuList.sourceLevel || []}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              />
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item
              name='level'
              label='来源级别'
              rules={[{ required: true, message: '请选择来源级别' }]}
            >
              <Select
                placeholder='请选择'
                options={sourceLevelOptions || []}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name='source'
              label='来源文件名称'
              rules={[{ required: true, message: '请输入来源文件名称' }]}
            >
              <Input placeholder='请输入' />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name='gwp' label='GWP转化标准'>
              <Select
                placeholder='请选择'
                options={menuList.gwpVersion || []}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name='url' label='网址资源'>
              <Input placeholder='请输入' />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Form.Item
              name='sourceFileList'
              label='源文件'
              rules={[{ required: true, message: '请上传源文件' }]}
            >
              <Upload
                fileList={fileList as any}
                action={`${
                  import.meta.env.REACT_APP_API_URL || ''
                }/system/file/uploadImg`}
                headers={{
                  Authorization: getToken(),
                }}
                accept='.pdf,.jpg,.png,.jpeg,.docx,.pdf,.doc,.zip,.rar,.jpe,.xls,.xlsx'
                beforeUpload={file => {
                  const isLt50M = file.size / 1024 / 1024 < 50;
                  if (!isLt50M) {
                    Toast('error', '文件大小不能超过50MB');
                    return false;
                  }
                  return true;
                }}
                onChange={info => {
                  let newFileList = [...info.fileList];

                  // 更新文件列表状态
                  newFileList = newFileList.map(file => {
                    if (file.response) {
                      // 上传成功，处理服务器响应
                      if (file.response.code === 200) {
                        return {
                          uid: file.uid,
                          name: file.name,
                          status: 'done' as const,
                          url: file.response.data?.url || file.response.data,
                          sourceUrl:
                            file.response.data?.url || file.response.data,
                          sourceUrlName: file.name,
                        };
                      }
                      // 服务器返回错误
                      Toast('error', file.response.msg || '上传失败');
                      return {
                        ...file,
                        status: 'error' as const,
                      };
                    }
                    return file;
                  });

                  setFileList(newFileList);

                  // 显示上传状态提示
                  const { status } = info.file;
                  if (status === 'done') {
                    if (info.file.response?.code === 200) {
                      Toast('success', `${info.file.name} 上传成功`);
                    }
                  } else if (status === 'error') {
                    Toast('error', `${info.file.name} 上传失败`);
                  }
                }}
                onRemove={file => {
                  const newFileList = fileList.filter(
                    item => item.uid !== file.uid,
                  );
                  setFileList(newFileList);
                }}
              >
                <Button icon={<UploadOutlined />}>上传源文件</Button>
                <div className={styles.uploadTip}>
                  源文件仅支持PDF、JPG、JPE、PNG、WORD、ZIP、RAR、xls、xlsx格式，最大50M
                </div>
              </Upload>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default AddDataVersionModal;

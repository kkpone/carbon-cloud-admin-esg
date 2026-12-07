/*
 * @@description:发票管理
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-20 15:12:39
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-09 14:47:07
 */

import { UploadOutlined } from '@ant-design/icons';
import { Button, Col, Form, FormProps, Modal, Radio, Row, Upload } from 'antd';
import { AxiosResponse } from 'axios';
import moment from 'dayjs';
import { useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';

import SearchFormUtil from '@/components/SearchForm';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import { TableRef } from '@/components/TableUtil/types/common';
import { getToken } from '@/utils/cookie';
import { Toast } from '@/utils/verifty';
import { UploadFiles } from '@/views/emission/utils/index-type';

import './index.less';
import {
  invoiceManagementListColumns,
  invoiceManagementSearch,
} from './module';
import { getInvoiceManagementList, postInvoiceManagementAdd } from './service';
import {
  InvoiceManagementAddData,
  InvoiceManagementData,
  InvoiceManagementList,
  InvoiceManagementSearch,
} from './type';

import Permission from '@/utils/permission';

const BaseInvoiceManagement = () => {
  const history = useHistory();
  const childRef = useRef<TableRef>();
  const [searchForm] = Form.useForm();
  /** 搜索返回值 */
  const [searchParams, setSearchParams] = useState<InvoiceManagementSearch>({
    page: 1,
    size: 10,
  });
  /** 当前选中的开票管理列表 */
  const [invoiceManagementInfo, setInvoiceManagementInfo] =
    useState<InvoiceManagementList>();
  /** 上传发票 */
  const [fileList, setFileList] = useState<UploadFiles[]>();
  /** 开发票弹框 */
  const [uploadInvoiceVisible, setUploadInvoiceVisible] =
    useState<boolean>(false);
  /** 开票状态 */
  const [uploadInvoiceStatus, setUploadInvoiceStatus] = useState<number>(1);
  /** 提交弹框的loading */
  const [subModalLoading, setSubModalLoading] = useState<boolean>(false);

  const searchFormProps: FormProps = {
    layout: 'inline',
    form: searchForm,
  };

  /**
   * 重置Api
   * @param back
   * @returns
   */
  const returnFetchApi = (back: AxiosResponse<InvoiceManagementData>) => ({
    data: back.data.data.rows,
    count: back.data.data.total,
  });

  // 获取后缀名
  const getFileSuffix = (fileName: string) => {
    // 获取最后一个.的位置
    const index = fileName.lastIndexOf('.');
    // 获取后缀
    const suffix = fileName.slice(index + 1);
    return suffix;
  };
  /**
   * 搜索的回调
   */
  const searchSub = () => {
    const searchData: InvoiceManagementSearch = searchForm.getFieldsValue();
    if (searchData.applyForTime) {
      searchData.startTime = moment(searchData.applyForTime[0]).format(
        'YYYY-MM-DD',
      );
      searchData.endTime = moment(searchData.applyForTime[1]).format(
        'YYYY-MM-DD',
      );
      delete searchData.applyForTime;
    }
    setSearchParams(searchData);
  };
  /** 搜索回调 */
  const resetBack = () => {
    setSearchParams({
      page: 1,
      size: 10,
    });
  };
  /** 表头 */
  const columns = [
    ...invoiceManagementListColumns(),
    {
      title: '操作',
      dataIndex: 'set',
      render: (val: string, item: InvoiceManagementList) => (
        <div>
          {item.status === 1 ? (
            <Permission flag='saas:invoice:uploadInvoice'>
              <span
                onClick={() => {
                  const fileBack = JSON.parse(item.filePath);
                  setInvoiceManagementInfo(item);
                  setFileList([fileBack]);
                  setUploadInvoiceStatus(item.status);
                  setUploadInvoiceVisible(true);
                }}
                style={{ color: '#09C199' }}
                className='textBule'
              >
                重新上传
              </span>
            </Permission>
          ) : (
            <Permission flag='saas:invoice:uploadInvoice'>
              <span
                onClick={() => {
                  setUploadInvoiceStatus(item.status);
                  setUploadInvoiceVisible(true);
                  setInvoiceManagementInfo(item);
                }}
                className='textBule'
              >
                上传发票
              </span>
            </Permission>
          )}
          <Permission flag='saas:invoice:info'>
            <span
              className='textBule'
              onClick={() => {
                history.push(
                  `/basic-admin/invoiceManagement/detail/${item.id}`,
                );
              }}
            >
              详情
            </span>
          </Permission>
        </div>
      ),
    },
  ];
  /**
   * 上传发票
   */
  const subInvoiceManagement = async () => {
    /** 开票中 - 已开票 */
    if (uploadInvoiceStatus === 1 && !fileList) {
      return Toast('error', '开票状态为已开票，请上传发票');
    }
    const subData: InvoiceManagementAddData = {
      status: uploadInvoiceStatus,
      filePath: fileList ? JSON.stringify(fileList[0]) : undefined,
      id: invoiceManagementInfo?.id,
    };
    setSubModalLoading(true);
    try {
      const back = await postInvoiceManagementAdd(subData);
      if (back.data.code === 200) {
        childRef.current?.reset();
        setInvoiceManagementInfo(undefined);
        setFileList(undefined);
        setUploadInvoiceVisible(false);
      }
    } catch {
      setSubModalLoading(false);
    }
    setSubModalLoading(false);
  };
  return (
    <div className='baseInvoiceManagement'>
      <SearchFormUtil
        antdFormProps={searchFormProps}
        formItems={invoiceManagementSearch}
        searchSub={searchSub}
        resetBack={resetBack}
      />
      <div style={{ marginTop: 20 }}>
        <CommonTable<InvoiceManagementList, any>
          bordered
          cRef={childRef}
          pageSize={10}
          fetchApi={getInvoiceManagementList}
          returnFetchApi={returnFetchApi}
          columns={columns}
          searchParams={searchParams}
          rowKey='id'
        />
      </div>
      <Modal
        open={uploadInvoiceVisible}
        title='上传发票'
        getContainer={false}
        className='uploadInvoiceManagement'
        onCancel={() => {
          setInvoiceManagementInfo(undefined);
          setFileList(undefined);
          setUploadInvoiceVisible(false);
        }}
        okButtonProps={{
          loading: subModalLoading,
        }}
        onOk={() => {
          subInvoiceManagement();
        }}
      >
        <div className='addMain'>
          <Row>
            <Col span={6}>开票金额:</Col>
            <Col span={18}>{invoiceManagementInfo?.money}</Col>
          </Row>
          <Row style={{ marginTop: 16 }}>
            <Col span={6}>申请人:</Col>
            <Col span={18}>{invoiceManagementInfo?.createBy}</Col>
          </Row>
          <Row style={{ marginTop: 16 }}>
            <Col span={6}>联系方式:</Col>
            <Col span={18}>{invoiceManagementInfo?.phone}</Col>
          </Row>
          <Row style={{ marginTop: 16 }}>
            <Col span={6}>组织名称:</Col>
            <Col span={18}>{invoiceManagementInfo?.companyName}</Col>
          </Row>
          <Row style={{ marginTop: 16 }}>
            <Col span={6}>开票状态:</Col>
            <Col span={18}>
              <Radio.Group
                defaultValue={uploadInvoiceStatus}
                onChange={e => {
                  setUploadInvoiceStatus(e.target.value);
                }}
              >
                <Radio value={0}> 开票中 </Radio>
                <Radio value={1}> 已开票 </Radio>
              </Radio.Group>
            </Col>
          </Row>

          <Row style={{ marginTop: 16 }}>
            <Col span={6}>上传发票:</Col>
            <Col span={18}>
              <Upload
                aria-label='upload-img'
                maxCount={5}
                fileList={fileList}
                action={`${
                  import.meta.env.REACT_APP_API_URL || ''
                }/system/file/uploadImg`}
                headers={{
                  Authorization: getToken(),
                }}
                accept='.pdf,.PDF'
                beforeUpload={file => {
                  if (file.size > 50 * 1024 * 1024) {
                    Toast('error', `文件太大`);
                    return Upload.LIST_IGNORE;
                  }
                  const suffx = getFileSuffix(file.name).toLowerCase();
                  if (!(['pdf', 'PDF'].indexOf(suffx) >= 0)) {
                    Toast('error', `文件格式不支持`);
                    return Upload.LIST_IGNORE;
                  }
                  return true;
                }}
                onChange={target => {
                  const { file } = target;
                  if (file.status === 'done') {
                    setFileList([file.response.data]);
                  }
                  if (file.status === 'removed') {
                    setFileList(undefined);
                  }
                }}
              >
                <Button
                  disabled={!!fileList}
                  icon={<UploadOutlined />}
                  loading={false}
                >
                  上传文件
                </Button>
              </Upload>
            </Col>
          </Row>
        </div>
      </Modal>
    </div>
  );
};

export default BaseInvoiceManagement;

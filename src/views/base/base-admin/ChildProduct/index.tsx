/* eslint-disable no-param-reassign */
import {
  Col,
  Row,
  Form,
  Input,
  Select,
  Tree,
  Button,
  InputNumber,
  Switch,
} from 'antd';
import { FC, useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { isNil } from 'lodash-es';
import { TreeItemType } from '../../service';

import styles from './index.module.less';
import { RouteMaps } from '@/router';
import { ChildProduct as ChildProductType, ProductSku } from './type';
import {
  addChildProduct,
  editChildProduct,
  getChildProduct,
  getParentPermissions,
  getProductSkuList,
} from './service';
import { Toast } from '@/utils/verifty';

const { Item } = Form;

type ChildProductProps = {
  id?: number | string;
  parentProductId: number | string;
  isEdit: boolean;
};

const ChildProduct: FC<ChildProductProps> = ({
  id,
  parentProductId,
  isEdit,
}) => {
  const [form] = Form.useForm();

  const [permissionMenu, setPermissionMenu] = useState<TreeItemType[]>([]);

  const [halfCheckedKeys, setHalfCheckedKeys] = useState<(number | string)[]>(
    [],
  );

  const productSkuList = Form.useWatch<ProductSku[]>('productSkuList', form);

  const history = useHistory();

  const isAdd = isNil(id);

  useEffect(() => {
    const formatToTree = (treeData: TreeItemType[], key?: number | string) => {
      return treeData
        ?.filter(item => {
          if (!item.parentId) {
            item.parentId = 0;
          }
          return !key ? item.parentId === 0 : item.parentId === key;
        })
        .map(item => {
          item.title = item.permissionName;
          item.key = item.permissionId;
          item.children = formatToTree(treeData, item.permissionId);
          item.children.sort((prev, curr) => prev.orderNum - curr.orderNum);
          return item;
        });
    };

    getParentPermissions({ productId: parentProductId }).then(({ data }) => {
      setPermissionMenu(formatToTree(data.data));
    });
  }, [parentProductId]);

  useEffect(() => {
    (async () => {
      let allProductSkuList: ProductSku[] = [];
      try {
        const { data } = await getProductSkuList({
          productId: parentProductId,
        });
        allProductSkuList = data.data;
      } finally {
        if (!isNil(id)) {
          const { data } = await getChildProduct({ id });
          setHalfCheckedKeys(data.data.half);

          form.setFieldsValue({
            ...data.data,
            productSkuList: allProductSkuList.map(skuOption => {
              const skuOptionInProduct = data.data.productSkuList?.find(
                ({ skuType }) => skuType === skuOption.skuType,
              );

              return skuOptionInProduct
                ? {
                    ...skuOption,
                    id: skuOptionInProduct.id,
                    skuCount: skuOptionInProduct.skuCount,
                    skuLimit: skuOptionInProduct.skuLimit,
                  }
                : skuOption;
            }),
          });
        } else {
          form.setFieldsValue({
            productSkuList: allProductSkuList,
          });
        }
      }
    })();
  }, [id, parentProductId, form]);

  const goBack = () => {
    history.push(
      RouteMaps.childProductManage.replace(
        ':parentProductId',
        `${parentProductId}`,
      ),
    );
  };

  const submit = async (value: Omit<ChildProductType, 'id'>) => {
    if (isAdd) {
      await addChildProduct({
        ...value,
        parentId: parentProductId,
        half: halfCheckedKeys,
      });
      Toast('success', '添加成功');
    } else {
      await editChildProduct({ ...value, id, half: halfCheckedKeys });
      Toast('success', '编辑成功');
    }
    goBack();
  };

  return (
    <div>
      <Form
        form={form}
        layout='vertical'
        size='middle'
        disabled={!isEdit}
        onFinish={submit}
      >
        <Row gutter={24}>
          <Col span={8}>
            <Item
              name='productName'
              label='子产品名称'
              labelAlign='right'
              rules={[
                { required: true, message: '子产品名称不能为空' },
                { max: 50, message: '最多可输入50个字符' },
              ]}
            >
              <Input placeholder='请输入子产品名称' />
            </Item>
          </Col>
          <Col span={8}>
            <Item
              name='productId'
              label='子产品ID'
              labelAlign='right'
              rules={[
                { required: true, message: '子产品ID不能为空' },
                { max: 50, message: '最多可输入50个字符' },
                {
                  pattern: /^[^\u4e00-\u9fa5]+$/,
                  message: '不可包含中文',
                },
              ]}
            >
              <Input placeholder='请输入子产品名称' disabled={!isAdd} />
            </Item>
          </Col>
          <Col span={8}>
            <Item
              name='status'
              label='子产品状态'
              labelAlign='right'
              rules={[{ required: true, message: '请选择子产品状态' }]}
            >
              <Select
                placeholder='请选择子产品状态'
                options={[
                  { value: '0', label: '启用' },
                  { value: '1', label: '禁用' },
                ]}
              />
            </Item>
          </Col>
          <Col span={8}>
            <Item
              name='priority'
              label='排序'
              labelAlign='right'
              rules={[{ required: true, message: '请输入排序' }]}
            >
              <InputNumber
                style={{ width: '100%' }}
                placeholder='请输入排序'
                precision={0}
                min={0}
                max={1000}
                controls={false}
              />
            </Item>
          </Col>
          <Col span={8}>
            <Item
              name='auth'
              label='是否上线'
              labelAlign='right'
              rules={[{ required: true, message: '请选择是否上线' }]}
            >
              <Select
                placeholder='请选择是否上线'
                options={[
                  { value: '0', label: '否' },
                  { value: '1', label: '是' },
                ]}
              />
            </Item>
          </Col>
          <Col span={16}>
            <Item
              name='productInfo'
              label='子产品简介'
              labelAlign='right'
              rules={[
                { required: true, message: '请填写子产品简介' },
                { max: 500, message: '最多可输入500个字符' },
              ]}
            >
              <Input.TextArea
                placeholder='请输入子产品简介'
                maxLength={500}
                showCount
              />
            </Item>
          </Col>
          <Col span={24}>
            <div className={styles.productCount}>商品包含数量</div>
            <Form.List name='productSkuList'>
              {fields =>
                fields.map(({ key, name, ...restField }) => {
                  return (
                    <Row gutter={24} key={key}>
                      <Item {...restField} hidden name={[name, 'id']} />
                      <Item
                        {...restField}
                        hidden
                        name={[name, 'productType']}
                      />
                      <Item {...restField} hidden name={[name, 'productId']} />
                      <Item {...restField} hidden name={[name, 'skuType']} />
                      <Item {...restField} hidden name={[name, 'skuLabel']} />
                      <Col span={8}>
                        <Item
                          className={styles.countRow}
                          {...restField}
                          name={[name, 'skuCount']}
                          label={productSkuList?.[name]?.skuLabel}
                          colon={false}
                          initialValue={null}
                          labelCol={{ span: 8 }}
                          wrapperCol={{ span: 16 }}
                          labelAlign='left'
                        >
                          <InputNumber
                            controls={false}
                            disabled={
                              !isEdit || !!productSkuList?.[name]?.skuLimit
                            }
                            placeholder='请输入内容'
                            precision={0}
                            // 仅新账号额度允许设为 0；其他 SKU 保持原来的最小值。
                            min={
                              productSkuList?.[name]?.skuType ===
                              'supplierAccount'
                                ? 0
                                : 1
                            }
                            max={999999}
                            addonAfter='个'
                          />
                        </Item>
                      </Col>
                      <Item
                        className={styles.countRow}
                        {...restField}
                        name={[name, 'skuLimit']}
                        label='不限'
                        colon={false}
                        initialValue={0}
                        labelCol={{ span: 16 }}
                        wrapperCol={{ span: 8 }}
                        valuePropName='checked'
                        getValueFromEvent={val => Number(val)}
                      >
                        <Switch
                          onChange={() =>
                            form.setFieldValue(
                              ['productSkuList', name, 'skuCount'],
                              null,
                            )
                          }
                        />
                      </Item>
                    </Row>
                  );
                })
              }
            </Form.List>
          </Col>
          <Col span={16}>
            <Item
              name='permissionIds'
              label='权限'
              labelAlign='right'
              valuePropName='checkedKeys'
              trigger='onCheck'
              getValueFromEvent={checkedPermissions => checkedPermissions}
              rules={[
                {
                  validator: (_, value: number[]) => {
                    return value?.length > 0
                      ? Promise.resolve()
                      : Promise.reject(new Error('请选择权限'));
                  },
                },
              ]}
            >
              <Tree
                disabled={!isEdit}
                checkable
                height={500}
                treeData={permissionMenu}
                onCheck={(_, e) => setHalfCheckedKeys(e.halfCheckedKeys ?? [])}
              />
            </Item>
          </Col>
        </Row>
        <div className={styles.childProductFooter}>
          <Button disabled={false} onClick={goBack}>
            取消
          </Button>
          {isEdit && (
            <Button
              className={styles.submitBtn}
              type='primary'
              htmlType='submit'
            >
              提交
            </Button>
          )}
        </div>
      </Form>
    </div>
  );
};

export default ChildProduct;

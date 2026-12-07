import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import {
  Button,
  Cascader,
  Col,
  Drawer,
  Form,
  Input,
  InputNumber,
  Radio,
  Row,
  Select,
  Space,
} from 'antd';
import { isNil } from 'lodash-es';
import { FC, useEffect, useMemo, useState } from 'react';

import {
  EsgDimension,
  FrameworkIndicator,
  FrameworkIndicatorNature,
  FrameworkNodeType,
} from '../../FrameworkLib/type';
import {
  DISCLOSURE_LEVEL_OPTIONS,
  ESG_DIMENSION,
  ESG_DIMENSION_OPTIONS,
  FRAMEWORK_INDICATOR_CATEGORY_OPTIONS,
  FRAMEWORK_INDICATOR_NATURE,
  FRAMEWORK_INDICATOR_NATURE_OPTIONS,
  FRAMEWORK_NODE_TYPE,
} from '../../constant';

type ExtraAttrRow = {
  key?: string;
  value?: string;
};

type IndicatorFormValues = {
  nodeType: FrameworkNodeType;
  parentIds?: number[];
  number: string;
  name: string;
  nameEn?: string;
  esgDimension?: EsgDimension;
  nature?: FrameworkIndicatorNature;
  indicatorCategory?: string;
  disclosureLevel?: string;
  disclosureDesc?: string;
  disclosureDescEn?: string;
  orderNum: number;
  extraAttrList?: ExtraAttrRow[];
};

type FrameworkIndicatorModalProps = {
  open: boolean;
  treeData: FrameworkIndicator[];
  editingNode?: FrameworkIndicator;
  defaultParentId?: number;
  defaultNodeType?: FrameworkNodeType;
  allowNodeTypeSwitch?: boolean;
  onCancel: () => void;
  onConfirm: (val: Partial<FrameworkIndicator>) => void | Promise<void>;
};

type CategoryTreeOption = {
  label: string;
  value: number;
  disabled?: boolean;
  children?: CategoryTreeOption[];
};

const buildCategoryTreeOptions = (
  nodes: FrameworkIndicator[],
  excludeId?: number,
): CategoryTreeOption[] => {
  const res: CategoryTreeOption[] = [];
  nodes.forEach(node => {
    const isCategory =
      node.nodeType === FRAMEWORK_NODE_TYPE.CATEGORY ||
      (node.children && node.children.length > 0);
    if (!isCategory) {
      return;
    }
    const disabled = excludeId === node.id;
    const children = node.children
      ? buildCategoryTreeOptions(node.children, excludeId)
      : [];
    res.push({
      label: `${node.number ? `${node.number} - ` : ''}${node.name}`,
      value: node.id,
      disabled,
      children: children.length > 0 ? children : undefined,
    });
  });
  return res;
};

const findPathByNodeId = (
  nodes: FrameworkIndicator[],
  targetId?: number,
  trail: number[] = [],
): number[] | undefined => {
  if (!targetId) {
    return undefined;
  }
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    const nextTrail = [...trail, node.id];
    if (node.id === targetId) {
      return nextTrail;
    }
    if (node.children?.length) {
      const found = findPathByNodeId(node.children, targetId, nextTrail);
      if (found) {
        return found;
      }
    }
  }
  return undefined;
};

const FrameworkIndicatorModal: FC<FrameworkIndicatorModalProps> = ({
  open,
  treeData,
  editingNode,
  defaultParentId,
  defaultNodeType = FRAMEWORK_NODE_TYPE.INDICATOR,
  allowNodeTypeSwitch = false,
  onCancel,
  onConfirm,
}) => {
  const [form] = Form.useForm<IndicatorFormValues>();
  const [loading, setLoading] = useState(false);
  const [selectedNodeType, setSelectedNodeType] =
    useState<FrameworkNodeType>(defaultNodeType);

  const isEdit = !isNil(editingNode?.id);
  let activeNodeType: FrameworkNodeType = defaultNodeType;
  if (isEdit && editingNode?.nodeType) {
    activeNodeType = editingNode.nodeType;
  } else if (allowNodeTypeSwitch) {
    activeNodeType = selectedNodeType;
  }

  const isIndicator = activeNodeType !== FRAMEWORK_NODE_TYPE.CATEGORY;
  let drawerTitle = `新增${isIndicator ? '指标' : '议题'}`;
  if (isEdit) {
    drawerTitle = `编辑${isIndicator ? '指标' : '议题'}`;
  } else if (allowNodeTypeSwitch) {
    drawerTitle = `新增下级${isIndicator ? '指标' : '议题'}`;
  }

  const categoryOptions = useMemo(
    () => buildCategoryTreeOptions(treeData, editingNode?.id),
    [treeData, editingNode?.id],
  );

  useEffect(() => {
    if (!open) {
      return;
    }
    const initialNodeType = editingNode?.nodeType || defaultNodeType;
    setSelectedNodeType(initialNodeType);
    if (editingNode) {
      const extraAttrList: ExtraAttrRow[] = Object.entries(
        editingNode.extraAttrs || {},
      ).map(([key, value]) => ({ key, value }));
      const parentIds =
        editingNode.parentId && editingNode.parentId !== 0
          ? findPathByNodeId(treeData, editingNode.parentId)
          : undefined;
      form.setFieldsValue({
        nodeType: initialNodeType,
        parentIds,
        number: editingNode.number,
        name: editingNode.name,
        nameEn: editingNode.nameEn,
        esgDimension: editingNode.esgDimension || ESG_DIMENSION.GENERAL,
        nature: editingNode.nature || FRAMEWORK_INDICATOR_NATURE.QUALITATIVE,
        indicatorCategory: editingNode.indicatorCategory,
        disclosureLevel: editingNode.disclosureLevel,
        disclosureDesc: editingNode.disclosureDesc,
        disclosureDescEn: editingNode.disclosureDescEn,
        orderNum: editingNode.orderNum ?? 1,
        extraAttrList,
      });
      return;
    }
    const defaultParentIds = defaultParentId
      ? findPathByNodeId(treeData, defaultParentId)
      : undefined;
    form.setFieldsValue({
      nodeType: initialNodeType,
      parentIds: defaultParentIds,
      number: '',
      name: '',
      nameEn: '',
      esgDimension: ESG_DIMENSION.E,
      nature: FRAMEWORK_INDICATOR_NATURE.QUALITATIVE,
      indicatorCategory: '管理方法',
      disclosureLevel: undefined,
      disclosureDesc: '',
      disclosureDescEn: '',
      orderNum: 1,
      extraAttrList: [],
    });
  }, [open, editingNode, defaultParentId, defaultNodeType, treeData, form]);

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const extraAttrs: Record<string, string> = {};
    (values.extraAttrList || []).forEach(item => {
      const k = item?.key?.trim();
      if (k) {
        extraAttrs[k] = (item.value || '').trim();
      }
    });
    const parentId =
      values.parentIds && values.parentIds.length > 0
        ? values.parentIds[values.parentIds.length - 1]
        : 0;
    try {
      setLoading(true);
      await onConfirm({
        id: editingNode?.id,
        nodeType: activeNodeType,
        parentId,
        number: values.number.trim(),
        name: values.name.trim(),
        nameEn: values.nameEn?.trim(),
        esgDimension: values.esgDimension,
        nature: values.nature,
        indicatorCategory: values.indicatorCategory,
        disclosureLevel: values.disclosureLevel,
        disclosureDesc: values.disclosureDesc?.trim(),
        disclosureDescEn: values.disclosureDescEn?.trim(),
        extraAttrs,
        orderNum: values.orderNum ?? 1,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      open={open}
      width={680}
      destroyOnClose
      title={drawerTitle}
      onClose={onCancel}
      extra={
        <Space>
          <Button onClick={onCancel}>取消</Button>
          <Button type='primary' loading={loading} onClick={handleSubmit}>
            保存
          </Button>
        </Space>
      }
    >
      <Form form={form} layout='vertical'>
        {!isEdit && allowNodeTypeSwitch && (
          <Form.Item
            name='nodeType'
            label='下级类型'
            rules={[{ required: true, message: '请选择下级类型' }]}
          >
            <Radio.Group
              optionType='button'
              buttonStyle='solid'
              value={selectedNodeType}
              onChange={e => {
                const nextType = e.target.value as FrameworkNodeType;
                setSelectedNodeType(nextType);
                form.setFieldValue('nodeType', nextType);
              }}
              options={[
                {
                  label: '新增议题',
                  value: FRAMEWORK_NODE_TYPE.CATEGORY,
                },
                {
                  label: '新增指标',
                  value: FRAMEWORK_NODE_TYPE.INDICATOR,
                },
              ]}
            />
          </Form.Item>
        )}

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name='number'
              label={isIndicator ? '指标编码' : '议题编码'}
              rules={[
                {
                  required: true,
                  message: isIndicator ? '请输入指标编码' : '请输入议题编码',
                },
              ]}
            >
              <Input
                maxLength={80}
                placeholder={isIndicator ? '请输入指标编码' : '请输入议题编码'}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name='name'
              label={isIndicator ? '指标名称' : '议题名称'}
              rules={[
                {
                  required: true,
                  message: isIndicator ? '请输入指标名称' : '请输入议题名称',
                },
              ]}
            >
              <Input
                maxLength={200}
                placeholder={isIndicator ? '请输入指标名称' : '请输入议题名称'}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name='parentIds'
              label={isIndicator ? '所属议题' : '上级议题'}
              rules={
                isIndicator && categoryOptions.length > 0
                  ? [{ required: true, message: '请选择所属议题' }]
                  : undefined
              }
            >
              <Cascader
                allowClear
                showSearch
                changeOnSelect
                expandTrigger='hover'
                disabled={isEdit}
                placeholder={isIndicator ? '请选择所属议题' : '请选择上级议题'}
                options={categoryOptions}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name='nameEn'
              label={isIndicator ? '指标名称-英文' : '议题名称-英文'}
            >
              <Input maxLength={240} placeholder='请输入英文名称' />
            </Form.Item>
          </Col>
        </Row>

        {!isIndicator && (
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name='orderNum'
                label='排序'
                rules={[{ required: true, message: '请输入排序' }]}
              >
                <InputNumber
                  min={0}
                  max={9999}
                  controls={false}
                  style={{ width: '100%' }}
                  placeholder='请输入排序'
                />
              </Form.Item>
            </Col>
          </Row>
        )}

        {isIndicator && (
          <>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name='esgDimension'
                  label='ESG维度'
                  rules={[{ required: true, message: '请选择ESG维度' }]}
                >
                  <Select
                    options={ESG_DIMENSION_OPTIONS}
                    placeholder='请选择ESG维度'
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name='nature'
                  label='指标性质'
                  rules={[{ required: true, message: '请选择指标性质' }]}
                >
                  <Select
                    options={FRAMEWORK_INDICATOR_NATURE_OPTIONS}
                    placeholder='请选择指标性质'
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name='indicatorCategory' label='指标类型'>
                  <Select
                    allowClear
                    options={FRAMEWORK_INDICATOR_CATEGORY_OPTIONS}
                    placeholder='请选择指标类型'
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name='disclosureLevel' label='披露要求'>
                  <Select
                    allowClear
                    showSearch
                    options={DISCLOSURE_LEVEL_OPTIONS}
                    placeholder='请选择披露要求'
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name='orderNum'
                  label='排序'
                  rules={[{ required: true, message: '请输入排序' }]}
                >
                  <InputNumber
                    min={0}
                    max={9999}
                    controls={false}
                    style={{ width: '100%' }}
                    placeholder='请输入排序'
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item name='disclosureDesc' label='披露内容与释义说明'>
              <Input.TextArea
                rows={4}
                maxLength={2000}
                showCount
                placeholder='请输入披露内容与释义说明'
              />
            </Form.Item>

            <Form.Item name='disclosureDescEn' label='披露内容与释义说明-英文'>
              <Input.TextArea
                rows={3}
                maxLength={2000}
                showCount
                placeholder='请输入英文披露内容与释义说明'
              />
            </Form.Item>

            <Form.Item label='扩展属性'>
              <Form.List name='extraAttrList'>
                {(fields, { add, remove }) => (
                  <Space direction='vertical' style={{ width: '100%' }}>
                    {fields.map(field => (
                      <Space key={field.key} align='baseline' style={{ width: '100%' }}>
                        <Form.Item name={[field.name, 'key']} noStyle>
                          <Input placeholder='属性名' style={{ width: 200 }} />
                        </Form.Item>
                        <Form.Item name={[field.name, 'value']} noStyle>
                          <Input placeholder='属性值' style={{ width: 320 }} />
                        </Form.Item>
                        <MinusCircleOutlined onClick={() => remove(field.name)} />
                      </Space>
                    ))}
                    <Button
                      type='dashed'
                      block
                      icon={<PlusOutlined />}
                      onClick={() => add()}
                    >
                      新增扩展属性
                    </Button>
                  </Space>
                )}
              </Form.List>
            </Form.Item>
          </>
        )}
      </Form>
    </Drawer>
  );
};

export default FrameworkIndicatorModal;

import { Form, Input, InputNumber, Select } from 'antd';
import '../index.scss';
import {
  modelMaterialsadd,
  modelMaterialsEdit,
  modelMaterialsqueryFactorDic,
} from '@/api/api';
import VerifyUtils from '@/utils/verifty';
import { SideBar } from '../../utils';

const { Option } = Select;

export const selectDetial = [
  { name: '输入物', id: '1-1' },
  { name: '主产品', id: '1-2' },
  { name: '副产品', id: '1-3' },
  { name: '废弃物', id: '1-4' },
];
const SideBarCon = {
  '0_原材料自身': {
    url: '/product/index/ProcessFlowConfiguration/Edit/addlist',
  }, // 原材料-产品原材料-原材料本身
  '0_运输': {
    url: '/product/index/ProcessFlowConfiguration/Edit/addlist',
  }, // 原材料-产品原材料-运输
  '0_储存': {
    url: '/product/index/ProcessFlowConfiguration/Edit/addlist',
  }, // 原材料- 产品原材料-储存
  '0_生产能耗': {
    url: '/product/index/ProcessFlowConfiguration/Edit/addlist',
  }, // 生产制造-分类-生产消耗
  // '0_过程排放': <ConfigModal />, // 生产制造-分类-过程排放
  // '0_逸散排放': <ConfigModal />, // 生产制造-分类-逸散排放
  '0_废弃处置': {
    url: '/product/index/ProcessFlowConfiguration/Edit/addlist',
  }, // 生产制造-分类-废弃处置
  // '1-1': <ConfigModal />, // 生产制造-产率计算-输入物
  // '1-2': <ConfigModal />, // 生产制造-产率计算-主产品
  // '1-3': <ConfigModal />, // 生产制造-产率计算-副产品
  // '1-4': <ConfigModal />, // 生产制造-产率计算-废弃物
};
export const SelectBar = (
  title: string | any,
  index: never,
  page: number | string | any,
  operation: () => void,
  data: any[],
) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return index && index !== ''
    ? SideBar(page, operation, data)[index]
    : // @ts-ignore
      SideBar(page, operation, data)[title];
};
export const SelectCon = (title: any, index: any) => {
  // @ts-ignore
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return index && index !== '' ? SideBarCon[index] : SideBarCon[title];
};
export const chanageUmit = (e: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return e;
};
// = =========================编辑测试===========================
// const weightList = [
//   '质量单位',
//   '长度单位',
//   '体积单位',
//   '能量单位',
//   '面积单位',
//   '计数单位',
//   '时间单位',
//   '货币单位',
//   '复合单位',
// ];
const AddMsg = (data: any[], selectDate: any[], weightList: any[]) => {
  return {
    '0_原材料自身': [
      {
        label: '原材料名称',
        name: 'materialName',
        type: (
          <Form.Item
            name='materialName'
            rules={[{ required: true, message: '原料名称不能为空' }]}
          >
            <Input
              placeholder='原材料名称'
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '原料名称不能为空' }],
        span: '6',
      },
      {
        label: '数量',
        name: 'weight',
        type: (
          <Form.Item
            name='weight'
            rules={[{ required: true, message: '数量不能为空' }]}
          >
            <InputNumber
              placeholder='数量'
              min={0}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        rules: [{ required: true, message: '数量不能为空' }],
        list: [],
        span: '6',
      },
      {
        label: '单位',
        name: 'maMeasure',
        rules: [{ required: true, message: '请选择单位' }],
        type: (
          <Form.Item
            name='maMeasure'
            rules={[{ required: true, message: '请选择单位' }]}
          >
            <span className='flex_between'>
              <Form.Item
                name='measurement'
                style={{
                  display: 'inline-block',
                  marginRight: '3%',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select
                  placeholder='请选择'
                  className='unit_margin'
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                  onChange={e => chanageUmit(e)}
                >
                  {weightList.length > 0
                    ? weightList.map((item: any) => {
                        return (
                          <Option key={item.dictLabel} value={item.dictValue}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>

              <Form.Item
                name='maMeasure'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select placeholder='请选择' style={{ width: '100%' }}>
                  {data.length > 0
                    ? data.map(item => {
                        return (
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                          <Option key={item.dictValue} value={item.dictLabel}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>
            </span>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
    ],
    '0_运输': [
      {
        label: '原材料名称',
        name: 'materialName',
        type: (
          <Form.Item
            name='materialName'
            rules={[{ required: true, message: '原料名称不能为空' }]}
          >
            <Select placeholder='请选择' style={{ width: '100%' }}>
              {selectDate?.length > 0
                ? selectDate.map(item => {
                    return <Option value={item}>{item} </Option>;
                  })
                : ''}
            </Select>
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '原料名称不能为空' }],
        span: '6',
      },
      {
        label: '数量',
        name: 'weight',
        type: (
          <Form.Item
            name='weight'
            rules={[{ required: true, message: '数量不能为空' }]}
          >
            <InputNumber
              placeholder='数量'
              min={0}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        rules: [{ required: true, message: '数量不能为空' }],
        list: [],
        span: '6',
      },
      {
        label: '单位',
        name: 'maMeasure',
        rules: [{ required: true, message: '请选择单位' }],
        type: (
          <Form.Item
            name='maMeasure'
            rules={[{ required: true, message: '请选择单位' }]}
          >
            <span className='flex_between'>
              <Form.Item
                name='measurement'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  marginRight: '3%',
                  width: '100%',
                }}
              >
                <Select
                  placeholder='请选择'
                  className='unit_margin'
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                  onChange={e => chanageUmit(e)}
                >
                  {weightList.length > 0
                    ? weightList.map((item: any) => {
                        return (
                          <Option key={item.dictLabel} value={item.dictValue}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>

              <Form.Item
                name='maMeasure'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select placeholder='请选择' style={{ width: '100%' }}>
                  {data.length > 0
                    ? data.map(item => {
                        return (
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                          <Option key={item.dictValue} value={item.dictLabel}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>
            </span>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },

      {
        label: '货运工具',
        name: 'transportMachine',
        rules: [{ required: true, message: '货运工具不能为空' }],
        type: (
          <Form.Item
            name='transportMachine'
            rules={[{ required: true, message: '货运工具不能为空' }]}
          >
            <Input placeholder='货运工具' minLength={0} maxLength={50} />
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
      {
        label: '运输距离（km）',
        name: 'distance',
        rules: [{ required: true, message: '运输距离不能为空' }],
        type: (
          <Form.Item
            name='distance'
            rules={[{ required: true, message: '运输距离不能为空' }]}
          >
            <InputNumber
              placeholder='运输距离'
              min={0}
              minLength={0}
              maxLength={50}
              max={99999999.9999}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
    ],
    '0_储存': [
      {
        label: '储存物名称',
        name: 'materialName',
        type: (
          <Form.Item
            name='materialName'
            rules={[{ required: true, message: '储存物名称不能为空' }]}
          >
            <Select placeholder='请选择' style={{ width: '100%' }}>
              {selectDate?.length > 0
                ? selectDate.map(item => {
                    return <Option value={item}>{item} </Option>;
                  })
                : ''}
            </Select>
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '储存物名称不能为空' }],
        span: '6',
      },
      {
        label: '原料占比（%）',
        name: 'percentage',
        type: (
          <Form.Item
            name='percentage'
            rules={[{ required: true, message: '原料占比不能为空' }]}
          >
            <InputNumber
              placeholder='原料占比'
              min={0}
              max={100}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        rules: [{ required: true, message: '原料占比不能为空' }],
        list: [],
        span: '6',
      },
      {
        label: '消耗方式',
        name: 'expend',
        type: (
          <Form.Item
            name='expend'
            rules={[{ required: true, message: '请选择消耗方式' }]}
          >
            <Select placeholder='请选择消耗方式' className='unit_margin'>
              <Option value={1}>照明</Option>
              <Option value={2}>取暖</Option>
              <Option value={3}>制冷</Option>
              <Option value={4}>其他</Option>
            </Select>
          </Form.Item>
        ),
        rules: [{ required: true, message: '请选择消耗方式' }],
        list: [],
        span: '6',
      },
      {
        label: '能源类型',
        name: 'transportMachine',
        rules: [{ required: true, message: '能源类型不能为空' }],
        type: (
          <Form.Item
            name='transportMachine'
            rules={[{ required: true, message: '能源类型不能为空' }]}
          >
            <Input placeholder='请输入能源类型' minLength={0} maxLength={50} />
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
      {
        label: '消耗量',
        name: 'weight',
        rules: [{ required: true, message: '消耗量不能为空' }],
        type: (
          <Form.Item
            name='weight'
            rules={[{ required: true, message: '消耗量不能为空' }]}
          >
            <InputNumber
              placeholder='消耗量'
              min={0}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
      {
        label: '单位',
        name: 'maMeasure',
        rules: [{ required: true, message: '请选择单位' }],
        type: (
          <Form.Item
            name='maMeasure'
            rules={[{ required: true, message: '请选择单位' }]}
          >
            <span className='flex_between'>
              <Form.Item
                name='measurement'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  marginRight: '3%',
                  width: '100%',
                }}
              >
                <Select
                  placeholder='请选择'
                  className='unit_margin'
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                  onChange={e => chanageUmit(e)}
                >
                  {weightList.length > 0
                    ? weightList.map((item: any) => {
                        return (
                          <Option key={item.dictLabel} value={item.dictValue}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>

              <Form.Item
                name='maMeasure'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select placeholder='请选择' style={{ width: '100%' }}>
                  {data.length > 0
                    ? data.map(item => {
                        return (
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                          <Option key={item.dictValue} value={item.dictLabel}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>
            </span>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
    ],
    '1_运输': [
      {
        label: '原材料名称',
        name: 'materialName',
        type: (
          <Form.Item
            name='materialName'
            rules={[{ required: true, message: '原料名称不能为空' }]}
          >
            <Input maxLength={50} placeholder='请输入原料名称' />
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '原料名称不能为空' }],
        span: '6',
      },
      {
        label: '数量',
        name: 'weight',
        type: (
          <Form.Item
            name='weight'
            rules={[{ required: true, message: '数量不能为空' }]}
          >
            <InputNumber
              placeholder='数量'
              min={0}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        rules: [{ required: true, message: '数量不能为空' }],
        list: [],
        span: '6',
      },
      {
        label: '单位',
        name: 'maMeasure',
        rules: [{ required: true, message: '请选择单位' }],
        type: (
          <Form.Item
            name='maMeasure'
            rules={[{ required: true, message: '请选择单位' }]}
          >
            <span className='flex_between'>
              <Form.Item
                name='measurement'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  marginRight: '3%',
                  width: '100%',
                }}
              >
                <Select
                  placeholder='请选择'
                  className='unit_margin'
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                  onChange={e => chanageUmit(e)}
                >
                  {weightList.length > 0
                    ? weightList.map((item: any) => {
                        return (
                          <Option key={item.dictLabel} value={item.dictValue}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>

              <Form.Item
                name='maMeasure'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select placeholder='请选择' style={{ width: '100%' }}>
                  {data.length > 0
                    ? data.map(item => {
                        return (
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                          <Option key={item.dictValue} value={item.dictLabel}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>
            </span>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },

      {
        label: '货运工具',
        name: 'transportMachine',
        rules: [{ required: true, message: '货运工具不能为空' }],
        type: (
          <Form.Item
            name='transportMachine'
            rules={[{ required: true, message: '货运工具不能为空' }]}
          >
            <Input placeholder='货运工具' minLength={0} maxLength={50} />
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
      {
        label: '运输距离（km）',
        name: 'distance',
        rules: [{ required: true, message: '运输距离不能为空' }],
        type: (
          <Form.Item
            name='distance'
            rules={[{ required: true, message: '运输距离不能为空' }]}
          >
            <InputNumber
              placeholder='运输距离'
              min={0}
              minLength={0}
              maxLength={50}
              max={99999999.9999}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
    ],
    '1_储存': [
      {
        label: '储存物名称',
        name: 'materialName',
        type: (
          <Form.Item
            name='materialName'
            rules={[{ required: true, message: '储存物名称不能为空' }]}
          >
            <Input maxLength={50} placeholder='请输入储存物名称' />
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '储存物名称不能为空' }],
        span: '6',
      },
      {
        label: '原料占比（%）',
        name: 'percentage',
        type: (
          <Form.Item
            name='percentage'
            rules={[{ required: true, message: '原料占比不能为空' }]}
          >
            <InputNumber
              placeholder='原料占比'
              min={0}
              max={100}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        rules: [{ required: true, message: '原料占比不能为空' }],
        list: [],
        span: '6',
      },
      {
        label: '消耗方式',
        name: 'expend',
        type: (
          <Form.Item
            name='expend'
            rules={[{ required: true, message: '请选择消耗方式' }]}
          >
            <Select placeholder='请选择消耗方式' className='unit_margin'>
              <Option value={1}>照明</Option>
              <Option value={2}>取暖</Option>
              <Option value={3}>制冷</Option>
              <Option value={4}>其他</Option>
            </Select>
          </Form.Item>
        ),
        rules: [{ required: true, message: '请选择消耗方式' }],
        list: [],
        span: '6',
      },
      {
        label: '能源类型',
        name: 'transportMachine',
        rules: [{ required: true, message: '能源类型不能为空' }],
        type: (
          <Form.Item
            name='transportMachine'
            rules={[{ required: true, message: '能源类型不能为空' }]}
          >
            <Input placeholder='请输入能源类型' minLength={0} maxLength={50} />
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
      {
        label: '消耗量',
        name: 'weight',
        rules: [{ required: true, message: '消耗量不能为空' }],
        type: (
          <Form.Item
            name='weight'
            rules={[{ required: true, message: '消耗量不能为空' }]}
          >
            <InputNumber
              placeholder='消耗量'
              min={0}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
      {
        label: '单位',
        name: 'maMeasure',
        rules: [{ required: true, message: '请选择单位' }],
        type: (
          <Form.Item
            name='maMeasure'
            rules={[{ required: true, message: '请选择单位' }]}
          >
            <span className='flex_between'>
              <Form.Item
                name='measurement'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  marginRight: '3%',
                  width: '100%',
                }}
              >
                <Select
                  placeholder='请选择'
                  className='unit_margin'
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                  onChange={e => chanageUmit(e)}
                >
                  {weightList.length > 0
                    ? weightList.map((item: any) => {
                        return (
                          <Option key={item.dictLabel} value={item.dictValue}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>

              <Form.Item
                name='maMeasure'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select placeholder='请选择' style={{ width: '100%' }}>
                  {data.length > 0
                    ? data.map(item => {
                        return (
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                          <Option key={item.dictValue} value={item.dictLabel}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>
            </span>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
    ],
    '0_生产能耗': [
      {
        label: '能耗名称',
        name: 'materialName',
        type: (
          <Form.Item
            name='materialName'
            rules={[{ required: true, message: '能耗名称不能为空' }]}
          >
            <Input
              placeholder='能耗名称'
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '原料名称不能为空' }],
        span: '6',
      },
      {
        label: '数量',
        name: 'weight',
        type: (
          <Form.Item
            name='weight'
            rules={[{ required: true, message: '数量不能为空' }]}
          >
            <InputNumber
              placeholder='数量'
              min={0}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        rules: [{ required: true, message: '数量不能为空' }],
        list: [],
        span: '6',
      },
      {
        label: '单位',
        name: 'maMeasure',
        rules: [{ required: true, message: '请选择单位' }],
        type: (
          <Form.Item
            name='maMeasure'
            rules={[{ required: true, message: '请选择单位' }]}
          >
            <span className='flex_between'>
              <Form.Item
                name='measurement'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  marginRight: '3%',
                  width: '100%',
                }}
              >
                <Select
                  placeholder='请选择'
                  className='unit_margin'
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                  onChange={e => chanageUmit(e)}
                >
                  {weightList.length > 0
                    ? weightList.map((item: any) => {
                        return (
                          <Option key={item.dictLabel} value={item.dictValue}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>

              <Form.Item
                name='maMeasure'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select placeholder='请选择' style={{ width: '100%' }}>
                  {data.length > 0
                    ? data.map(item => {
                        return (
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                          <Option key={item.dictValue} value={item.dictLabel}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>
            </span>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
    ],
    '0_过程排放': [
      {
        label: '过程名称',
        name: 'transportMachine',
        type: (
          <Form.Item
            name='transportMachine'
            label='过程名称'
            rules={[{ required: true, message: '过程名称不能为空' }]}
          >
            <Input
              placeholder='过程名称'
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '原料名称不能为空' }],
        span: '6',
      },
      {
        label: '药品名称',
        name: 'materialName',
        type: (
          <Form.Item
            name='materialName'
            label='药品名称'
            rules={[{ required: true, message: '药品名称不能为空' }]}
          >
            <Input
              placeholder='药品名称'
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '药品名称不能为空' }],
        span: '6',
      },
      {
        label: '药品消耗量',
        name: 'weight',
        type: (
          <Form.Item
            name='weight'
            label='药品消耗量'
            rules={[{ required: true, message: '药品消耗量不能为空' }]}
          >
            <InputNumber
              placeholder='药品消耗量'
              min={0}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        rules: [{ required: true, message: '药品消耗量不能为空' }],
        list: [],
        span: '6',
      },
      {
        label: '单位',
        name: 'maMeasure',
        rules: [{ required: true, message: '请选择单位' }],
        type: (
          <Form.Item
            name='measurement'
            label='单位'
            rules={[{ required: true, message: '请选择单位' }]}
          >
            <span className='flex_between'>
              <Form.Item
                name='measurement'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  marginRight: '3%',
                  width: '100%',
                }}
              >
                <Select
                  placeholder='请选择'
                  className='unit_margin'
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                  onChange={e => chanageUmit(e)}
                >
                  {weightList.length > 0
                    ? weightList.map((item: any) => {
                        return (
                          <Option key={item.dictLabel} value={item.dictValue}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>

              <Form.Item
                name='maMeasure'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select placeholder='请选择' style={{ width: '100%' }}>
                  {data.length > 0
                    ? data.map(item => {
                        return (
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                          <Option key={item.dictValue} value={item.dictLabel}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>
            </span>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },

      {
        label: '排放系数',
        name: 'proportion',
        rules: [{ required: true, message: '排放系数不能为空' }],
        type: (
          <Form.Item
            name='proportion'
            label='排放系数'
            rules={[{ required: true, message: '排放系数不能为空' }]}
          >
            <InputNumber
              placeholder='排放系数'
              min={-99999.9999}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
    ],
    '0_废弃处置': [
      {
        label: '废弃物名称',
        name: 'materialName',
        type: (
          <Form.Item
            name='materialName'
            rules={[{ required: true, message: '废弃物名称不能为空' }]}
          >
            <Input
              placeholder='废弃物名称'
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '废弃物名称不能为空' }],
        span: '6',
      },
      {
        label: '数量',
        name: 'weight',
        type: (
          <Form.Item
            name='weight'
            rules={[{ required: true, message: '数量不能为空' }]}
          >
            <InputNumber
              placeholder='数量'
              min={0}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        rules: [{ required: true, message: '数量不能为空' }],
        list: [],
        span: '6',
      },
      {
        label: '单位',
        name: 'maMeasure',
        rules: [{ required: true, message: '请选择单位' }],
        type: (
          <Form.Item name='maMeasure'>
            <span className='flex_between'>
              <Form.Item
                name='measurement'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  marginRight: '3%',
                  width: '100%',
                }}
              >
                <Select
                  placeholder='请选择'
                  className='unit_margin'
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                  onChange={e => chanageUmit(e)}
                >
                  {weightList.length > 0
                    ? weightList.map((item: any) => {
                        return (
                          <Option key={item.dictLabel} value={item.dictValue}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>

              <Form.Item
                name='maMeasure'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select placeholder='请选择' style={{ width: '100%' }}>
                  {data.length > 0
                    ? data.map(item => {
                        return (
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                          <Option key={item.dictValue} value={item.dictLabel}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>
            </span>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },

      {
        label: '处理方式',
        name: 'transportMachine',
        rules: [{ required: true, message: '处理方式不能为空' }],
        type: (
          <Form.Item
            name='transportMachine'
            rules={[{ required: true, message: '处理方式不能为空' }]}
          >
            <Select placeholder='请选择处理方式' className='unit_margin'>
              <Option value='1'>焚烧</Option>
              <Option value='2'>填埋</Option>
              <Option value='3'>堆肥</Option>
              <Option value='4'>其他</Option>
            </Select>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
    ],
    '0_逸散排放': [
      {
        label: '逸散物名称',
        name: 'materialName',
        type: (
          <Form.Item
            name='materialName'
            label='逸散物名称'
            rules={[{ required: true, message: '逸散物名称不能为空' }]}
          >
            <Input
              placeholder='逸散物名称'
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '逸散物名称不能为空' }],
        span: '6',
      },
      {
        label: '逸散物数量',
        name: 'weight',
        type: (
          <Form.Item
            name='weight'
            label='逸散物数量'
            rules={[{ required: true, message: '逸散物数量不能为空' }]}
          >
            <InputNumber
              placeholder='逸散物数量'
              min={0}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        rules: [{ required: true, message: '逸散物数量不能为空' }],
        list: [],
        span: '6',
      },
      {
        label: '单位',
        name: 'maMeasure',
        rules: [{ required: true, message: '请选择单位' }],
        type: (
          <Form.Item
            name='measurement'
            label='单位'
            rules={[{ required: true, message: '请选择单位' }]}
          >
            <span className='flex_between'>
              <Form.Item
                name='measurement'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  marginRight: '3%',
                  width: '100%',
                }}
              >
                <Select
                  placeholder='请选择'
                  className='unit_margin'
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                  onChange={e => chanageUmit(e)}
                >
                  {weightList.length > 0
                    ? weightList.map((item: any) => {
                        return (
                          <Option key={item.dictLabel} value={item.dictValue}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>

              <Form.Item
                name='maMeasure'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select placeholder='请选择' style={{ width: '100%' }}>
                  {data.length > 0
                    ? data.map(item => {
                        return (
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                          <Option key={item.dictValue} value={item.dictLabel}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>
            </span>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },

      {
        label: '逸散比例（%）',
        name: 'percentage',
        rules: [{ required: true, message: '逸散比例不能为空' }],
        type: (
          <Form.Item
            name='percentage'
            label='逸散比例(%)'
            rules={[{ required: true, message: '逸散比例不能为空' }]}
          >
            <InputNumber
              placeholder='逸散比例'
              min={0}
              max={100}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
      {
        label: '排放系数',
        name: 'proportion',
        rules: [{ required: true, message: '排放系数不能为空' }],
        type: (
          <Form.Item
            name='proportion'
            label='排放系数'
            rules={[{ required: true, message: '排放系数不能为空' }]}
          >
            <InputNumber
              placeholder='排放系数'
              min={-99999.9999}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
    ],
    '0_1-1': [
      {
        label: '输入物名称',
        name: 'materialName',
        type: (
          <Form.Item
            name='materialName'
            label='输入物名称'
            rules={[{ required: true, message: '输入物名称不能为空' }]}
          >
            <Input
              placeholder='输入物名称'
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '逸散物名称不能为空' }],
        span: '6',
      },
      {
        label: '输入物数量',
        name: 'weight',
        type: (
          <Form.Item
            name='weight'
            label='输入物数量'
            rules={[{ required: true, message: '输入物数量不能为空' }]}
          >
            <InputNumber
              placeholder='输入物数量'
              min={0}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        rules: [{ required: true, message: '逸散物数量不能为空' }],
        list: [],
        span: '6',
      },
      {
        label: '单位',
        name: 'maMeasure',
        rules: [{ required: true, message: '请选择单位' }],
        type: (
          <Form.Item
            name='maMeasure'
            label='单位'
            rules={[{ required: true, message: '请选择单位' }]}
          >
            <span className='flex_between'>
              <Form.Item
                name='measurement'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  marginRight: '3%',
                  width: '100%',
                }}
              >
                <Select
                  placeholder='请选择'
                  className='unit_margin'
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                  onChange={e => chanageUmit(e)}
                >
                  {weightList.length > 0
                    ? weightList.map((item: any) => {
                        return (
                          <Option key={item.dictLabel} value={item.dictValue}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>

              <Form.Item
                name='maMeasure'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select placeholder='请选择' style={{ width: '100%' }}>
                  {data.length > 0
                    ? data.map(item => {
                        return (
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                          <Option key={item.dictValue} value={item.dictLabel}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>
            </span>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
    ],
    '0_1-2': [
      {
        label: '主产品名称',
        name: 'materialName',
        type: (
          <Form.Item
            name='materialName'
            label='主产品名称'
            rules={[{ required: true, message: '主产品名称不能为空' }]}
          >
            <Input
              placeholder='主产品名称'
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '主产品名称不能为空' }],
        span: '6',
      },
      {
        label: '主产品数量',
        name: 'weight',
        type: (
          <Form.Item
            name='weight'
            label='主产品数量'
            rules={[{ required: true, message: '主产品数量不能为空' }]}
          >
            <InputNumber
              placeholder='主产品数量'
              min={0}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        rules: [{ required: true, message: '主产品数量不能为空' }],
        list: [],
        span: '6',
      },
      {
        label: '单位',
        name: 'maMeasure',
        rules: [{ required: true, message: '请选择单位' }],
        type: (
          <Form.Item
            name='measurement'
            label='单位'
            rules={[{ required: true, message: '请选择单位' }]}
          >
            <span className='flex_between'>
              <Form.Item
                name='measurement'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  marginRight: '3%',
                  width: '100%',
                }}
              >
                <Select
                  placeholder='请选择'
                  className='unit_margin'
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                  onChange={e => chanageUmit(e)}
                >
                  {weightList.length > 0
                    ? weightList.map((item: any) => {
                        return (
                          <Option key={item.dictLabel} value={item.dictValue}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>

              <Form.Item
                name='maMeasure'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select placeholder='请选择' style={{ width: '100%' }}>
                  {data.length > 0
                    ? data.map(item => {
                        return (
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                          <Option key={item.dictValue} value={item.dictLabel}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>
            </span>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
    ],
    '0_1-3': [
      {
        label: '副产品名称',
        name: 'materialName',
        type: (
          <Form.Item
            name='materialName'
            label='副产品名称'
            rules={[{ required: true, message: '副产品名称不能为空' }]}
          >
            <Input
              placeholder='副产品名称'
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '副产品名称不能为空' }],
        span: '6',
      },
      {
        label: '副产品数量',
        name: 'weight',
        type: (
          <Form.Item
            name='weight'
            label='副产品数量'
            rules={[{ required: true, message: '副产品数量不能为空' }]}
          >
            <InputNumber
              placeholder='副产品数量'
              min={0}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        rules: [{ required: true, message: '副产品数量不能为空' }],
        list: [],
        span: '6',
      },
      {
        label: '单位',
        name: 'maMeasure',
        rules: [{ required: true, message: '请选择单位' }],
        type: (
          <Form.Item
            name='measurement'
            label='单位'
            rules={[{ required: true, message: '请选择单位' }]}
          >
            <span className='flex_between'>
              <Form.Item
                name='measurement'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  marginRight: '3%',
                  width: '100%',
                }}
              >
                <Select
                  placeholder='请选择'
                  className='unit_margin'
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                  onChange={e => chanageUmit(e)}
                >
                  {weightList.length > 0
                    ? weightList.map((item: any) => {
                        return (
                          <Option key={item.dictLabel} value={item.dictValue}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>

              <Form.Item
                name='maMeasure'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select placeholder='请选择' style={{ width: '100%' }}>
                  {data.length > 0
                    ? data.map(item => {
                        return (
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                          <Option key={item.dictValue} value={item.dictLabel}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>
            </span>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
    ],
    '0_1-4': [
      {
        label: '废弃物名称',
        name: 'materialName',
        type: (
          <Form.Item
            name='materialName'
            label='废弃物名称'
            rules={[{ required: true, message: '废弃物名称不能为空' }]}
          >
            <Input
              placeholder='废弃物名称'
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        list: [],
        rules: [{ required: true, message: '废弃物名称不能为空' }],
        span: '6',
      },
      {
        label: '废弃物数量',
        name: 'weight',
        type: (
          <Form.Item
            name='weight'
            label='废弃物数量'
            rules={[{ required: true, message: '废弃物数量不能为空' }]}
          >
            <InputNumber
              placeholder='废弃物数量'
              min={0}
              max={99999999.9999}
              minLength={0}
              maxLength={50}
              className='AddInput'
            />
          </Form.Item>
        ),
        rules: [{ required: true, message: '废弃物数量不能为空' }],
        list: [],
        span: '6',
      },
      {
        label: '单位',
        name: 'maMeasure',
        rules: [{ required: true, message: '请选择单位' }],
        type: (
          <Form.Item
            name='measurement'
            label='单位'
            rules={[{ required: true, message: '请选择单位' }]}
          >
            <span className='flex_between'>
              <Form.Item
                name='measurement'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  marginRight: '3%',
                  width: '100%',
                }}
              >
                <Select
                  placeholder='请选择'
                  className='unit_margin'
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                  onChange={e => chanageUmit(e)}
                >
                  {weightList.length > 0
                    ? weightList.map((item: any) => {
                        return (
                          <Option key={item.dictLabel} value={item.dictValue}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>

              <Form.Item
                name='maMeasure'
                style={{
                  display: 'inline-block',
                  marginBottom: '0px',
                  width: '100%',
                }}
              >
                <Select placeholder='请选择' style={{ width: '100%' }}>
                  {data.length > 0
                    ? data.map(item => {
                        return (
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                          <Option key={item.dictValue} value={item.dictLabel}>
                            {item.dictLabel}
                          </Option>
                        );
                      })
                    : ''}
                </Select>
              </Form.Item>
            </span>
          </Form.Item>
        ),
        list: [],
        span: '6',
      },
    ],
  };
};
export const selectAdd = (
  title: never,
  data: any,
  selectDate?: any,
  weightLists?: any,
) => {
  let objname: any = '';
  if (title === '运输' || title === '储存' || title === '产率计算') {
    if (
      JSON.parse(sessionStorage.getItem('recordSelect') as string).grandpaId !==
      1
    ) {
      objname = `1_`;
    } else {
      objname = `0_`;
    }
  } else {
    objname = `0_`;
  }

  // eslint-disable-next-line
  return (
    AddMsg(data, selectDate, weightLists || [])[`${objname}${title}`] || []
  );
};

// 筛选框区域
export const selectAddSearch = (
  data: any,
  selectArea: (str: string, type: string) => void,
) => {
  return [
    {
      name: '国家',
      type: (
        <Select
          placeholder='请选择'
          className='searchSelect'
          onChange={e => selectArea(e as string, 'countries')}
        >
          {/* eslint-disable-next-line  */}
          {data.country.map((item: any) => {
            return (
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
              <Option key={item.dictValue} value={item.dictValue}>
                {item.dictLabel}
              </Option>
            );
          })}
        </Select>
      ),
    },
    {
      name: '年份',
      type: (
        <Select
          placeholder='请选择'
          className='searchSelect'
          onChange={e => selectArea(e as string, 'year')}
        >
          {/* eslint-disable-next-line  */}
          {data.year.map((item: any) => {
            return (
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
              <Option key={item.val} value={item.val}>
                {item.text}
              </Option>
            );
          })}
        </Select>
      ),
    },
  ];
};

export const filterList = () => {
  return (
    Promise.all([
      modelMaterialsqueryFactorDic({ type: 1 }),
      modelMaterialsqueryFactorDic({ type: 2 }),
      modelMaterialsqueryFactorDic({ type: 3 }),
    ])
      // eslint-disable-next-line consistent-return
      .then(res => {
        let goon = {
          show: true,
          msg: '',
        };
        res.forEach((item: any) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          if (item.data.code && item.data.code !== 200) {
            goon = {
              show: false,
              // eslint-disable-next-line
              msg: item.data.data,
            };
          }
        });
        if (goon.show) return res;
        VerifyUtils.Toast('info', goon.msg);
      })
      .catch(() => {})
  );
};

// = ========================= LCA数据编辑or新增or删除0r复制=============================
export const addLcaMsg = (
  type: string,
  selectIndex: string,
  form: any,
  Urltype: any,
  MmaterialsId?: any,
) => {
  let productivityType = 0;
  if (type !== '') {
    if (type === '产率计算') {
      if (selectIndex === '1-1') {
        productivityType = 1;
      }
      if (selectIndex === '1-2') {
        productivityType = 2;
      }
      if (selectIndex === '1-3') {
        productivityType = 3;
      }
      if (selectIndex === '1-4') {
        productivityType = 4;
      }
    } else {
      productivityType = 0;
    }
  } else {
    productivityType = 0;
  }
  // eslint-disable-next-line
  const sendForm = {
    ...form,
    type: 0,
    productivityType,
    // eslint-disable-next-line
    industryId: JSON.parse(sessionStorage.getItem('record') as string)
      .industryId,
    // eslint-disable-next-line
    classifyId: JSON.parse(sessionStorage.getItem('record') as string)
      .classifyId,
    // eslint-disable-next-line
    processId: JSON.parse(sessionStorage.getItem('recordSelect') as string)
      .modelId,
    // eslint-disable-next-line
    parentId: JSON.parse(sessionStorage.getItem('recordSelect') as string)
      .parentId,
    // eslint-disable-next-line
    grandpaId: JSON.parse(sessionStorage.getItem('recordSelect') as string)
      .grandpaId,
    // eslint-disable-next-line
    moduleIds: JSON.parse(sessionStorage.getItem('hasModuleIds') as string),
  };

  return new Promise(resolve => {
    if (Urltype === 'add') {
      modelMaterialsadd({
        ...sendForm,
      })
        .then((res: any) => {
          if (res.data.code && res.data.code !== 200) {
            VerifyUtils.Toast('info', res.data.data);
          } else {
            VerifyUtils.Toast('success', res.data.msg);
            resolve('success');
          }
        })
        .catch(() => {});
    } else {
      modelMaterialsEdit({
        ...sendForm,
        id: sessionStorage.getItem('edit'),
        // eslint-disable-next-line
        materialsId: MmaterialsId,
      })
        .then((res: any) => {
          if (res.data.code && res.data.code !== 200)
            VerifyUtils.Toast('info', res.data.data);
          else {
            VerifyUtils.Toast('success', res.data.msg);
            resolve('success');
          }
        })
        .catch(() => {});
    }
  });
  // eslint-disable-next-line
};

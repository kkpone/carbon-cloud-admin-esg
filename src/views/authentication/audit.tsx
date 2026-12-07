import { Radio, Input, Form } from 'antd';
import style from './index.module.scss';

interface prop {
  status: string;
}
const Auditproject = (Props: prop) => {
  const { TextArea } = Input;
  const { status } = Props;
  return (
    <div className={`${style.verification}`}>
      <div className={` ${style.verification_title}`}>
        <div className={style.auitTitle}>审核结果</div>
        <Form.Item name='status'>
          <Radio.Group>
            <Radio value='3'>审核通过</Radio>
            <Radio value='2'>审核驳回</Radio>
          </Radio.Group>
        </Form.Item>

        <div
          className={style.auitTitle}
          style={{ display: status === '3' ? '' : 'none' }}
        >
          {' '}
          <span className={style.requireColor}>*</span>
          实际服务费用
        </div>
        <Form.Item
          name='actualExpenses'
          style={{ display: status === '3' ? '' : 'none' }}
          rules={[
            {
              required: status === '3',
              message: '实际服务费用不能为空',
            },
            () => ({
              validator(_, value) {
                if (value) {
                  const reg = /^(\d+)(.\d{0,2})?$/;
                  if (Number.isNaN(value)) {
                    return Promise.reject(new Error('请输入数字'));
                  }
                  if (!reg.test(value)) {
                    return Promise.reject(new Error('请输入小数点后两位'));
                  }
                  return Promise.resolve();
                }
                return Promise.resolve();
              },
            }),
          ]}
        >
          <Input placeholder='请输入费用金额，支持小数点后两位' />
        </Form.Item>
        <div className={style.auitTitle}>
          <span
            className={style.requireColor}
            style={{ display: status === '2' ? '' : 'none' }}
          >
            *
          </span>
          审核说明
        </div>
        <Form.Item
          name='operatingMsg'
          rules={[
            {
              required: status === '2',
              message: '审核说明不能为空',
            },
          ]}
        >
          <TextArea
            showCount
            maxLength={300}
            style={{ height: '100px' }}
            placeholder='请输入审核说明，最多300字'
            rows={4}
          />
        </Form.Item>
      </div>
    </div>
  );
};
export default Auditproject;

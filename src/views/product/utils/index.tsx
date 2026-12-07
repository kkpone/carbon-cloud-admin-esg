import { Button, Tooltip } from 'antd';
import { tableMergeCellsRender } from '../views/TableMerge';

export const SideBar = (
  page: string | number,
  operation: (e: any, b: any) => void,
  data: any[],
) => {
  return {
    '0_原材料自身': [
      {
        title: '编号',
        fixed: 'left',
        dataIndex: 'operName',
        key: 'operName',
        render: (text: string, record: any, index: number) => {
          return <span>{(Number(page) - 1) * 10 + index + 1}</span>;
        },
      },
      {
        title: '原材料名称',
        dataIndex: 'materialName',
        key: 'materialName',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '数量',
        dataIndex: 'weight',
        key: 'weight',
        render: (text: string, record: any) => {
          return (
            // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
            <Tooltip placement='topLeft' title={`${text}${record.maMeasure}`}>
              {text}
              {record.maMeasure}
            </Tooltip>
          );
        },
        // width: '200px',
      },
      {
        title: '排放因子',
        dataIndex: 'divisor',
        key: 'divisor',
        render: (text: string, record: any) => {
          return (
            // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
            <Tooltip placement='topLeft' title={`${text}${record.diMeasure}`}>
              {text}
              {record.diMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: (
          <Tooltip
            placement='topLeft'
            title={
              <span>
                排放量（kgCO<sub>2</sub>e)
              </span>
            }
          >
            排放量（kgCO<sub>2</sub>e)
          </Tooltip>
        ),
        dataIndex: 'discharge',
        key: 'discharge',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '操作',
        dataIndex: 'operLogFormat',
        key: 'operLogFormat',
        width: '250px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <div>
              <Button type='link' onClick={() => operation(record, '编辑')}>
                编辑
              </Button>
              <Button type='link' onClick={() => operation(record, '复制')}>
                复制
              </Button>
              <Button type='link' onClick={() => operation(record, '删除')}>
                删除
              </Button>
            </div>
          );
        },
      },
    ], // 原材料-产品原材料-原材料本身
    '0_运输': [
      {
        title: '编号',
        fixed: 'left',
        dataIndex: 'operName',
        key: 'operName',
        render: (text: string, record: any, index: number) => {
          return <span>{(Number(page) - 1) * 10 + index + 1}</span>;
        },
      },
      {
        title: '原材料名称',
        dataIndex: 'materialName',
        key: 'materialName',
        // width: '150px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '数量',
        dataIndex: 'weight',
        key: 'weight',
        render: (text: string, record: any) => {
          return (
            // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
            <Tooltip placement='topLeft' title={`${text}${record.maMeasure}`}>
              {text}
              {record.maMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: '货运工具',
        dataIndex: 'transportMachine',
        key: 'transportMachine',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: (
          <Tooltip placement='topLeft' title='运输距离（km）'>
            运输距离（km）
          </Tooltip>
        ),
        dataIndex: 'distance',
        key: 'distance',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '排放因子',
        dataIndex: 'divisor',
        key: 'divisor',
        render: (text: string, record: any) => {
          return (
            // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
            <Tooltip placement='topLeft' title={`${text}${record.diMeasure}`}>
              {text}
              {record.diMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: (
          <Tooltip
            placement='topLeft'
            title={
              <span>
                排放量（kgCO<sub>2</sub>e)
              </span>
            }
          >
            排放量（kgCO<sub>2</sub>e)
          </Tooltip>
        ),
        dataIndex: 'discharge',
        key: 'discharge',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '操作',
        dataIndex: 'operLogFormat',
        key: 'operLogFormat',
        width: '250px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <div>
              <Button type='link' onClick={() => operation(record, '编辑')}>
                编辑
              </Button>
              <Button type='link' onClick={() => operation(record, '复制')}>
                复制
              </Button>
              <Button type='link' onClick={() => operation(record, '删除')}>
                删除
              </Button>
            </div>
          );
        },
      },
    ], // 原材料-产品原材料-运输
    '0_数据统计': [
      {
        title: '排放分类',
        dataIndex: 'parentname',
        key: 'parentname',
        align: 'center',
        render: (text: string, record: any, index: number) => {
          const r = tableMergeCellsRender({
            tableData: data,
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            record,
            index,
            objname: 'parentname',
            text,
          });
          if (index !== data.length - 1) {
            return r || '-';
          }
          return {
            children: <b>合计</b>,

            props: { colSpan: 4 },
          };
        },
      },
      {
        title: '排放过程',
        dataIndex: 'modelName',
        key: 'modelName',
        render: (text: string, record: any, index: number) => {
          if (index !== data.length - 1) {
            return text;
          }
          return {
            children: <b>合计</b>,

            props: { colSpan: 0 },
          };
        },
      },
      {
        title: (
          <Tooltip
            placement='topLeft'
            title={
              <span>
                总排放量（kgCO<sub>2</sub>e)
              </span>
            }
          >
            排放量（kgCO<sub>2</sub>e)
          </Tooltip>
        ),
        dataIndex: 'discharge',
        key: 'discharge',
        render: (text: any, record: any, index: number) => {
          if (index !== data.length - 1) {
            // eslint-disable-next-line
            return text !== null ? text : '-';
          }
          return {
            children: <b>合计</b>,

            props: { colSpan: 0 },
          };
        },
      },
      {
        title: '有效排放率（%）',
        dataIndex: 'rate',
        key: 'rate',
        render: (text: any, record: any, index: number) => {
          if (index !== data.length - 1) {
            // eslint-disable-next-line
            return text || '-';
          }
          return {
            children: <b>合计</b>,

            props: { colSpan: 0 },
          };
        },
      },
      {
        title: (
          <Tooltip
            placement='topLeft'
            title={
              <span>
                实际排放量（kgCO<sub>2</sub>e)
              </span>
            }
          >
            实际排放量（kgCO<sub>2</sub>e)
          </Tooltip>
        ),
        dataIndex: 'realDischarge',
        key: 'realDischarge',
        render: (text: string, record: any, index: number) => {
          if (index < data.length - 1) {
            // eslint-disable-next-line
            return text !== null ? text : '-';
          }
          return {
            children: text,

            props: { colSpan: 1 },
          };
        },
      },
      {
        title: '排放量占比（%）',
        dataIndex: 'stageRate',
        key: 'stageRate',
        render: (text: any, record: any, index: number) => {
          if (index < data.length - 1) {
            // eslint-disable-next-line
            return text || '-';
          }
          return {
            children: <span>100</span>,

            props: { colSpan: 1 },
          };
        },
      },
    ],
    '0_储存': [
      {
        title: '编号',
        fixed: 'left',
        dataIndex: 'operName',
        key: 'operName',
        render: (text: string, record: any, index: number) => {
          return <span>{(Number(page) - 1) * 10 + index + 1}</span>;
        },
      },
      {
        title: '储存物名称',
        dataIndex: 'materialName',
        key: 'materialName',
        // width: '150px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '原料占比（%）',
        dataIndex: 'percentage',
        key: 'percentage',
        // width: '200px',
      },
      {
        title: '消耗方式',
        dataIndex: 'expend',
        key: 'expend',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: number) => {
          let restext = '';
          // eslint-disable-next-line
          switch (Number(text)) {
            case 1:
              restext = '照明';
              break;
            case 2:
              restext = '取暖';
              break;
            case 3:
              restext = '制冷';
              break;
            default:
              restext = '其他';
              break;
          }
          return (
            <Tooltip placement='topLeft' title={restext}>
              {restext}
            </Tooltip>
          );
        },
      },
      {
        title: '能源类型',
        dataIndex: 'transportMachine',
        key: 'transportMachine',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '消耗量',
        dataIndex: 'weight',
        key: 'weight',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <Tooltip placement='topLeft' title={`${text}${record.maMeasure}`}>
              {text}
              {record.maMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: '排放因子',
        dataIndex: 'divisor',
        key: 'divisor',
        render: (text: string, record: any) => {
          return (
            <Tooltip placement='topLeft' title={`${text}${record.diMeasure}`}>
              {text}
              {record.diMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: (
          <Tooltip
            placement='topLeft'
            title={
              <span>
                排放量（kgCO<sub>2</sub>e)
              </span>
            }
          >
            排放量（kgCO<sub>2</sub>e)
          </Tooltip>
        ),
        dataIndex: 'discharge',
        key: 'discharge',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '操作',
        dataIndex: 'operLogFormat',
        key: 'operLogFormat',
        width: '250px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <div>
              <Button type='link' onClick={() => operation(record, '编辑')}>
                编辑
              </Button>
              <Button type='link' onClick={() => operation(record, '复制')}>
                复制
              </Button>
              <Button type='link' onClick={() => operation(record, '删除')}>
                删除
              </Button>
            </div>
          );
        },
      },
    ],
    '0_生产能耗': [
      {
        title: '编号',
        fixed: 'left',
        dataIndex: 'operName',
        key: 'operName',
        render: (text: string, record: any, index: number) => {
          return <span>{(Number(page) - 1) * 10 + index + 1}</span>;
        },
        // width: '50px',
      },
      {
        title: '能耗名称',
        dataIndex: 'materialName',
        key: 'materialName',
        // width: '150px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '消耗量',
        dataIndex: 'weight',
        key: 'weight',
        render: (text: string, record: any) => {
          return (
            <Tooltip placement='topLeft' title={`${text}${record.maMeasure}`}>
              {text}
              {record.maMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: '排放因子',
        dataIndex: 'divisor',
        key: 'divisor',
        render: (text: string, record: any) => {
          return (
            <Tooltip placement='topLeft' title={`${text}${record.diMeasure}`}>
              {text}
              {record.diMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: (
          <Tooltip
            placement='topLeft'
            title={
              <span>
                排放量（kgCO<sub>2</sub>e)
              </span>
            }
          >
            排放量（kgCO<sub>2</sub>e)
          </Tooltip>
        ),
        dataIndex: 'discharge',
        key: 'discharge',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '操作',
        dataIndex: 'operLogFormat',
        key: 'operLogFormat',
        width: '250px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <div>
              <Button type='link' onClick={() => operation(record, '编辑')}>
                编辑
              </Button>
              <Button type='link' onClick={() => operation(record, '复制')}>
                复制
              </Button>
              <Button type='link' onClick={() => operation(record, '删除')}>
                删除
              </Button>
            </div>
          );
        },
      },
    ], // 生产制造-分类-生产消耗
    '0_过程排放': [
      {
        title: '编号',
        fixed: 'left',
        dataIndex: 'operName',
        key: 'operName',
        render: (text: string, record: any, index: number) => {
          return <span>{(Number(page) - 1) * 10 + index + 1}</span>;
        },
        // width: '50px',
      },
      {
        title: '过程名称',
        dataIndex: 'transportMachine',
        key: 'transportMachine',
        // width: '150px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '药品名称',
        dataIndex: 'materialName',
        key: 'materialName',
        // width: '200px',
      },
      {
        title: '药品消耗量',
        dataIndex: 'weight',
        key: 'weight',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '排放系数',
        dataIndex: 'proportion',
        key: 'proportion',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: (
          <span>
            排放量（kgCO<sub>2</sub>e)
          </span>
        ),
        dataIndex: 'discharge',
        key: 'discharge',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '操作',
        dataIndex: 'operLogFormat',
        key: 'operLogFormat',
        width: '250px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <div>
              <Button type='link' onClick={() => operation(record, '编辑')}>
                编辑
              </Button>
              <Button type='link' onClick={() => operation(record, '复制')}>
                复制
              </Button>
              <Button type='link' onClick={() => operation(record, '删除')}>
                删除
              </Button>
            </div>
          );
        },
      },
    ], // 生产制造-分类-过程排放
    '0_逸散排放': [
      {
        title: '编号',
        fixed: 'left',
        dataIndex: 'operName',
        key: 'operName',
        render: (text: string, record: any, index: number) => {
          return <span>{(Number(page) - 1) * 10 + index + 1}</span>;
        },
        // width: '50px',
      },
      {
        title: '逸散物名称',
        dataIndex: 'materialName',
        key: 'materialName',
        // width: '150px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '数量',
        dataIndex: 'weight',
        key: 'weight',
        render: (text: string, record: any) => {
          return (
            <Tooltip placement='topLeft' title={`${text}${record.maMeasure}`}>
              {text}
              {record.maMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: '逸散比例（%）',
        dataIndex: 'percentage',
        key: 'percentage',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '排放系数',
        dataIndex: 'proportion',
        key: 'proportion',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: (
          <span>
            排放量（kgCO<sub>2</sub>e)
          </span>
        ),
        dataIndex: 'discharge',
        key: 'discharge',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '操作',
        dataIndex: 'operLogFormat',
        key: 'operLogFormat',
        width: '250px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <div>
              <Button type='link' onClick={() => operation(record, '编辑')}>
                编辑
              </Button>
              <Button type='link' onClick={() => operation(record, '复制')}>
                复制
              </Button>
              <Button type='link' onClick={() => operation(record, '删除')}>
                删除
              </Button>
            </div>
          );
        },
      },
    ], // 生产制造-分类-逸散排放
    '0_废弃处置': [
      {
        title: '编号',
        fixed: 'left',
        dataIndex: 'operName',
        key: 'operName',
        render: (text: string, record: any, index: number) => {
          return <span>{(Number(page) - 1) * 10 + index + 1}</span>;
        },
        // width: '50px',
      },
      {
        title: '废弃物名称',
        dataIndex: 'materialName',
        key: 'materialName',
        // width: '150px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '处理方式',
        dataIndex: 'transportMachine',
        key: 'transportMachine',
        render: (text: string) => {
          switch (String(text)) {
            case '1':
              return '焚烧';
            case '2':
              return '填埋';
            case '3':
              return '堆肥';
            case '4':
              return '其他';
            default:
              return '';
          }
        },
      },
      {
        title: '数量',
        dataIndex: 'weight',
        key: 'weight',
        render: (text: string, record: any) => {
          return (
            <Tooltip placement='topLeft' title={`${text}${record.maMeasure}`}>
              {text}
              {record.maMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: '排放因子',
        dataIndex: 'divisor',
        key: 'divisor',
        render: (text: string, record: any) => {
          return (
            <Tooltip placement='topLeft' title={`${text}${record.diMeasure}`}>
              {text}
              {record.diMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: (
          <Tooltip
            placement='topLeft'
            title={
              <span>
                排放量（kgCO<sub>2</sub>e)
              </span>
            }
          >
            排放量（kgCO<sub>2</sub>e)
          </Tooltip>
        ),
        dataIndex: 'discharge',
        key: 'discharge',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '操作',
        dataIndex: 'operLogFormat',
        key: 'operLogFormat',
        width: '250px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <div>
              <Button type='link' onClick={() => operation(record, '编辑')}>
                编辑
              </Button>
              <Button type='link' onClick={() => operation(record, '复制')}>
                复制
              </Button>
              <Button type='link' onClick={() => operation(record, '删除')}>
                删除
              </Button>
            </div>
          );
        },
      },
    ], // 生产制造-分类-废弃处置
    '0_产率计算': [
      {
        title: '编号',
        fixed: 'left',
        dataIndex: 'operName',
        key: 'operName',
        render: (text: string, record: any, index: number) => {
          return <span>{(Number(page) - 1) * 10 + index + 1}</span>;
        },
        // width: '50px',
      },
      {
        title: '储存物名称',
        dataIndex: 'materialName',
        key: 'materialName',
        // width: '150px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '原料占比（%）',
        dataIndex: 'percentage',
        key: 'percentage',
        // width: '200px',
      },
      {
        title: '消耗方式',
        dataIndex: 'expend',
        key: 'expend',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '能源类型',
        dataIndex: 'transportMachine',
        key: 'transportMachine',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '消耗量',
        dataIndex: 'weight',
        key: 'weight',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <Tooltip placement='topLeft' title={`${text}${record.maMeasure}`}>
              {text}
              {record.maMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: '排放因子',
        dataIndex: 'divisor',
        key: 'divisor',
        width: '250px',
        render: (text: string, record: any) => {
          return (
            <Tooltip placement='topLeft' title={`${text}${record.diMeasure}`}>
              {text}
              {record.diMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: (
          <Tooltip
            placement='topLeft'
            title={
              <span>
                排放量（kgCO<sub>2</sub>e)
              </span>
            }
          >
            排放量（kgCO<sub>2</sub>e)
          </Tooltip>
        ),
        dataIndex: 'discharge',
        key: 'discharge',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '操作',
        dataIndex: 'operLogFormat',
        key: 'operLogFormat',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <div>
              <Button type='link' onClick={() => operation(record, '编辑')}>
                编辑
              </Button>
              <Button type='link' onClick={() => operation(record, '复制')}>
                复制
              </Button>
              <Button type='link' onClick={() => operation(record, '删除')}>
                删除
              </Button>
            </div>
          );
        },
      },
    ], // 生产制造-分类-产率计算
    '1-1': [
      {
        title: '编号',
        fixed: 'left',
        dataIndex: 'operName',
        key: 'operName',
        render: (text: string, record: any, index: number) => {
          return <span>{(Number(page) - 1) * 10 + index + 1}</span>;
        },
        // width: '50px',
      },
      {
        title: '输入物名称',
        dataIndex: 'materialName',
        key: 'materialName',
        // width: '150px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '数量',
        dataIndex: 'weight',
        key: 'weight',
        render: (text: string, record: any) => {
          return (
            <Tooltip placement='topLeft' title={`${text}${record.maMeasure}`}>
              {text}
              {record.maMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: '操作',
        dataIndex: 'operLogFormat',
        key: 'operLogFormat',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <div>
              <Button type='link' onClick={() => operation(record, '编辑')}>
                编辑
              </Button>
              <Button type='link' onClick={() => operation(record, '复制')}>
                复制
              </Button>
              <Button type='link' onClick={() => operation(record, '删除')}>
                删除
              </Button>
            </div>
          );
        },
      },
    ], // 生产制造-产率计算-输入物
    '1-2': [
      {
        title: '编号',
        fixed: 'left',
        dataIndex: 'operName',
        key: 'operName',
        render: (text: string, record: any, index: number) => {
          return <span>{(Number(page) - 1) * 10 + index + 1}</span>;
        },
        // width: '50px',
      },
      {
        title: '主产品名称',
        dataIndex: 'materialName',
        key: 'materialName',
        // width: '150px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '数量',
        dataIndex: 'weight',
        key: 'weight',
        render: (text: string, record: any) => {
          return (
            <Tooltip placement='topLeft' title={`${text}${record.maMeasure}`}>
              {text}
              {record.maMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: '操作',
        dataIndex: 'operLogFormat',
        key: 'operLogFormat',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <div>
              <Button type='link' onClick={() => operation(record, '编辑')}>
                编辑
              </Button>
              <Button type='link' onClick={() => operation(record, '复制')}>
                复制
              </Button>
              <Button type='link' onClick={() => operation(record, '删除')}>
                删除
              </Button>
            </div>
          );
        },
      },
    ], // 生产制造-产率计算-主产品
    '1-3': [
      {
        title: '编号',
        fixed: 'left',
        dataIndex: 'operName',
        key: 'operName',
        // width: '50px',
        render: (text: string, record: any, index: number) => {
          return <span>{(Number(page) - 1) * 10 + index + 1}</span>;
        },
      },
      {
        title: '副产品名称',
        dataIndex: 'materialName',
        key: 'materialName',
        // width: '150px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '数量',
        dataIndex: 'weight',
        key: 'weight',
        render: (text: string, record: any) => {
          return (
            <Tooltip placement='topLeft' title={`${text}${record.maMeasure}`}>
              {text}
              {record.maMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: '操作',
        dataIndex: 'operLogFormat',
        key: 'operLogFormat',
        // width: '200px',    j
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <div>
              <Button type='link' onClick={() => operation(record, '编辑')}>
                编辑
              </Button>
              <Button type='link' onClick={() => operation(record, '复制')}>
                复制
              </Button>
              <Button type='link' onClick={() => operation(record, '删除')}>
                删除
              </Button>
            </div>
          );
        },
      },
    ], // 生产制造-产率计算-副产品
    '1-4': [
      {
        title: '编号',
        fixed: 'left',
        dataIndex: 'operName',
        key: 'operName',
        render: (text: string, record: any, index: number) => {
          return <span>{(Number(page) - 1) * 10 + index + 1}</span>;
        },
        // width: '50px',
      },
      {
        title: '废弃物名称',
        dataIndex: 'materialName',
        key: 'materialName',
        // width: '150px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string) => {
          return (
            <Tooltip placement='topLeft' title={text}>
              {text}
            </Tooltip>
          );
        },
      },
      {
        title: '数量',
        dataIndex: 'weight',
        key: 'weight',
        render: (text: string, record: any) => {
          return (
            <Tooltip placement='topLeft' title={`${text}${record.maMeasure}`}>
              {text}
              {record.maMeasure}
            </Tooltip>
          );
        },
      },
      {
        title: '操作',
        dataIndex: 'operLogFormat',
        key: 'operLogFormat',
        width: '200px',
        ellipsis: {
          showTitle: false,
        },
        render: (text: string, record: any) => {
          return (
            <div>
              <Button type='link' onClick={() => operation(record, '编辑')}>
                编辑
              </Button>
              <Button type='link' onClick={() => operation(record, '复制')}>
                复制
              </Button>
              <Button type='link' onClick={() => operation(record, '删除')}>
                删除
              </Button>
            </div>
          );
        },
      },
    ], // 生产制造-产率计算-废弃物
  };
};

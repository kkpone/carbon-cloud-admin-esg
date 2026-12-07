import { ISchema } from '@formily/react';
import { Cascader } from 'antd';

import { Dict, getFactorLabelSearchText } from '../../service';

export const transportSchemaProperties: ISchema['properties'] = {
  transportType: {
    type: 'string',
    title: '运输方式',
    required: true,
    'x-decorator': 'FormItem',
    'x-component': 'Select',
    'x-component-props': {
      notFoundContent: '请先选择标签分类',
    },
    'x-reactions': [
      {
        dependencies: ['.labelType'],
        when: '{{$deps[0]}}',
        fulfill: {
          state: {
            dataSource: '{{getTransportTypeDataSource($deps[0])}}',
          },
        },
      },
      // {
      //   dependencies: ['.labelType'],
      //   when: '{{$deps[0]}}',
      //   fulfill: {
      //     state: {
      //       value: '',
      //     },
      //   },
      // },
    ],
  },
  computeType: {
    type: 'string',
    title: '计算方式',
    required: true,
    'x-decorator': 'FormItem',
    'x-component': 'Select',
    'x-component-props': {
      notFoundContent: '请先选择运输方式',
    },
    'x-reactions': [
      {
        dependencies: ['.labelType', '.transportType'],
        fulfill: {
          state: {
            dataSource: '{{getComputeTypeDataSource($deps[0], $deps[1])}}',
          },
        },
      },
      // {
      //   dependencies: ['.labelType', '.transportType'],
      //   fulfill: {
      //     state: {
      //       value: '',
      //     },
      //   },
      // },
    ],
  },
  transportFuel: {
    type: 'string',
    title: '运输燃料',
    'x-decorator': 'FormItem',
    'x-component': 'Select',
    'x-component-props': {
      mode: 'multiple',
    },
    'x-reactions': ['{{useAsyncDataSource(getFuel)}}'],
  },
  transportTool: {
    type: 'string',
    title: '运输工具',
    'x-decorator': 'FormItem',
    'x-component': 'Select',
    'x-component-props': {
      mode: 'multiple',
    },
    'x-reactions': [
      {
        dependencies: ['.labelType', '.transportType'],
        when: '{{$deps[0] && $deps[1]}}',
        fulfill: {
          state: {
            dataSource: '{{getTransportToolDataSource($deps[0], $deps[1])}}',
          },
        },
      },
      // {
      //   dependencies: ['.labelType', '.transportType'],
      //   fulfill: {
      //     state: {
      //       value: [],
      //     },
      //   },
      // },
    ],
  },
  transportModel: {
    type: 'string',
    title: '运输工具规格型号',
    'x-decorator': 'FormItem',
    'x-component': 'Input',
    'x-validator': [
      (value: string) => (value?.length > 200 ? '长度不能大于200' : ''),
    ],
  },
  coldStorageStatus: {
    type: 'string',
    title: '是否冷藏',
    required: true,
    'x-decorator': 'FormItem',
    'x-component': 'Radio.Group',
    default: '0',
    enum: [
      {
        label: '冷藏',
        value: '1',
      },
      {
        label: '非冷藏',
        value: '0',
      },
    ],
  },
};

export const genCarbonFootprintSchemaProperties = (params: {
  discardTypeList: Dict[];
}) => {
  return {
    lifeCycle: {
      type: 'string',
      title: '生命周期阶段',
      'x-decorator': 'FormItem',
      'x-component': 'DropdownInput',
      'x-component-props': {
        getDropdownOptions: async (content: string) => {
          try {
            const { data } = await getFactorLabelSearchText({
              searchType: '2',
              content,
            });
            return data.data;
          } catch {
            return [];
          }
        },
      },
    },
    discardType: {
      type: 'string',
      title: '废弃处置方式',
      'x-decorator': 'FormItem',
      'x-component': 'Select',
      'x-component-props': {
        mode: 'multiple',
        options: params.discardTypeList,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
    },
  };
};

export const genEnterpriseSchemaProperties = (params: {
  ghgTypeList: Dict[];
}) => {
  return {
    ghgType: {
      type: 'string',
      title: 'GHG分类',
      required: true,
      'x-decorator': 'FormItem',
      'x-component': 'Cascader',
      'x-component-props': {
        multiple: true,
        showCheckedStrategy: Cascader.SHOW_CHILD,
        options: params.ghgTypeList,
        displayRender: (label: string[]) => {
          return (label || []).join('：');
        },
      },
    },
  };
};

export const genTravelSchemaProperties = (params: {
  travelSceneList: Dict[];
}) => {
  return {
    travelScene: {
      type: 'string',
      title: '场景',
      required: true,
      'x-decorator': 'FormItem',
      'x-component': 'Select',
      'x-component-props': {
        options: params.travelSceneList,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
    },
  };
};

export const genEnergyConsumptionSchemaProperties = (params: {
  energyTypeList: Dict[];
  energyStageList: Dict[];
}) => {
  return {
    energyType: {
      type: 'string',
      title: '能耗类型',
      required: true,
      'x-decorator': 'FormItem',
      'x-component': 'Select',
      'x-component-props': {
        options: params.energyTypeList,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
    },
    energyFuelType: {
      type: 'string',
      title: '燃料类型',
      'x-decorator': 'FormItem',
      'x-component': 'DropdownInput',
      'x-component-props': {
        getDropdownOptions: async (content: string) => {
          try {
            const { data } = await getFactorLabelSearchText({
              searchType: '1',
              content,
            });
            return data.data;
          } catch {
            return [];
          }
        },
      },
      'x-reactions': {
        dependencies: ['.energyType'],
        fulfill: {
          schema: {
            'x-visible': '{{$deps[0] === "3" || $deps[0] === "4"}}',
          },
        },
      },
    },
    energyStage: {
      type: 'string',
      title: '阶段',
      'x-decorator': 'FormItem',
      'x-component': 'Select',
      'x-component-props': {
        options: params.energyStageList,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
      'x-reactions': {
        dependencies: ['.energyType'],
        fulfill: {
          schema: {
            'x-visible': '{{$deps[0] === "3" || $deps[0] === "4"}}',
          },
        },
      },
    },
    energyArea: {
      type: 'string',
      title: '区域',
      'x-decorator': 'FormItem',
      'x-component': 'Input',
    },
  };
};

export const genWaterConsumptionSchemaProperties = (params: {
  waterTypeList: Dict[];
}) => {
  return {
    waterType: {
      type: 'string',
      title: '水耗类型',
      required: true,
      'x-decorator': 'FormItem',
      'x-component': 'Select',
      'x-component-props': {
        options: params.waterTypeList,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
    },
  };
};

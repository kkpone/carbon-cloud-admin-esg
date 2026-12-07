import { ISchema } from '@formily/react';
import {
  renderFormItemSchema,
  renderFromGridSchema,
  renderEmptySchema,
} from '@/views/website/utils';

export const schema = ({
  onClickFlowSelect,
}: {
  /** 选择参考流的方法 */
  onClickFlowSelect: () => void;
}): ISchema => ({
  type: 'object',
  properties: {
    layout: {
      type: 'void',
      'x-component': 'FormLayout',
      'x-component-props': { layout: 'vertical' },
      properties: {
        grid: {
          ...renderFromGridSchema(),
          properties: {
            infoTitle1: {
              type: 'void',
              'x-decorator': 'FormItem',
              'x-component': 'SectionTitle',
              'x-component-props': { title: '因子信息' },
              'x-decorator-props': { gridSpan: 3 },
            },
            factorName: renderFormItemSchema({
              title: '因子名称',
              'x-component': 'Input',
            }),
            processName: renderFormItemSchema({
              title: '过程名称',
              'x-component': 'Input',
            }),
            uuid: renderFormItemSchema({
              title: 'UUID',
              required: false,
              'x-component': 'Input',
              'x-disabled': true,
            }),
            treatmentStandardsRoutes: renderFormItemSchema({
              title: '技术说明',
              required: true,
              'x-component': 'Input',
              'x-component-props': { maxLength: 40 },
              'x-validator': { required: true, maxLength: 40 },
            }),
            mixNLocationTypes: renderFormItemSchema({
              title: '混合类型位置类型说明',
              required: true,
              'x-component': 'Input',
              'x-component-props': { maxLength: 40 },
              'x-validator': { required: true, maxLength: 40 },
            }),
            functionalUnitFlowProperties: renderFormItemSchema({
              title: '定量技术说明',
              required: false,
              'x-component': 'Input',
            }),
            typeOfDataset: renderFormItemSchema({
              title: '因子（过程）类型',
              required: false,
              'x-component': 'Input',
              'x-disabled': true,
            }),
            sourceDatabase: renderFormItemSchema({
              title: '因子（过程）的来源库',
              required: false,
              'x-component': 'Input',
              'x-disabled': true,
            }),
            oriUuid: renderFormItemSchema({
              title: '原数据库的UUID',
              required: false,
              'x-component': 'Input',
              'x-disabled': true,
            }),
            systemBoundary: renderFormItemSchema({
              title: '数据集边界',
              required: true,
              'x-component': 'Input',
              'x-component-props': { maxLength: 100 },
              'x-validator': { required: true, maxLength: 100 },
            }),
            includedActivitiesStart: renderFormItemSchema({
              title: '活动过程开始边界',
              required: true,
              'x-component': 'Input',
              'x-component-props': { maxLength: 200 },
              'x-validator': { required: true, maxLength: 200 },
            }),
            includedActivitiesEnd: renderFormItemSchema({
              title: '活动过程结束边界',
              required: true,
              'x-component': 'Input',
              'x-component-props': { maxLength: 200 },
              'x-validator': { required: true, maxLength: 200 },
            }),
            classification: renderFormItemSchema({
              title: '分类信息',
              'x-component': 'Input',
            }),
            synonyms: renderFormItemSchema({
              title: '别名',
              required: false,
              'x-component': 'Input',
            }),
            generalComment: renderFormItemSchema({
              title: '备注',
              required: true,
              'x-component': 'Input',
              'x-component-props': { maxLength: 500 },
              'x-validator': { required: true, maxLength: 500 },
            }),
            referenceToExternalDocumentation: renderFormItemSchema({
              title: '参考文献',
              required: false,
              'x-component': 'Input',
            }),
            // 暂时去掉选择流的按钮
            // referenceFlowUuid: renderFormItemSchema({
            //   title: '参考流',
            //   required: false,
            //   'x-component': 'FormilySelectAndButton',
            //   'x-component-props': {
            //     allowClear: true,
            //     showSearch: true,
            //     optionFilterProp: 'label',
            //     onClick: onClickFlowSelect,
            //     buttonText: '选择流',
            //   },
            //   'x-reactions': [
            //     {
            //       fulfill: {
            //         schema: {
            //           'x-visible': `{{ (!$form.readPretty) }}`,
            //         },
            //       },
            //     },
            //   ],
            // }),
            referenceFlowUuidName: renderFormItemSchema({
              title: '参考流',
              required: false,
              'x-component': 'Input',
              'x-disabled': true,
            }),
            emptyOne: renderEmptySchema(),
            infoTitle2: {
              type: 'void',
              'x-decorator': 'FormItem',
              'x-component': 'SectionTitle',
              'x-component-props': { title: '时间代表性' },
              'x-decorator-props': { gridSpan: 3 },
            },
            validStartYear: renderFormItemSchema({
              title: '有效期起始年',
              required: false,
              'x-component': 'DatePicker',
              'x-component-props': { picker: 'year', format: 'YYYY' },
            }),
            validUntilYear: renderFormItemSchema({
              title: '有效期终止年',
              required: false,
              'x-component': 'DatePicker',
              'x-component-props': { picker: 'year', format: 'YYYY' },
            }),
            timeRepresentativenessDescription: renderFormItemSchema({
              title: '时间代表性描述',
              required: false,
              'x-component': 'Input',
            }),
            infoTitle3: {
              type: 'void',
              'x-decorator': 'FormItem',
              'x-component': 'SectionTitle',
              'x-component-props': { title: '地理代表性' },
              'x-decorator-props': { gridSpan: 3 },
            },
            location: renderFormItemSchema({
              title: '地理位置',
              'x-component': 'Input',
            }),
            latitude: renderFormItemSchema({
              title: '纬度',
              required: false,
              'x-component': 'Input',
            }),
            longitude: renderFormItemSchema({
              title: '经度',
              required: false,
              'x-component': 'Input',
            }),
            sublocation: renderFormItemSchema({
              title: '地理子单元',
              required: false,
              'x-component': 'Input',
            }),
            descriptionOfRestrictions: renderFormItemSchema({
              title: '地理代表性描述',
              required: false,
              'x-component': 'Input',
              'x-decorator-props': { gridSpan: 2 },
            }),
            infoTitle4: {
              type: 'void',
              'x-decorator': 'FormItem',
              'x-component': 'SectionTitle',
              'x-component-props': { title: '技术代表性' },
              'x-decorator-props': { gridSpan: 3 },
            },
            technologyDescription: renderFormItemSchema({
              title: '技术代表性描述',
              'x-component': 'Input.TextArea',
              'x-component-props': { rows: 3 },
              'x-decorator-props': { gridSpan: 2 },
            }),
            emptyTwo: renderEmptySchema(),
            referenceToIncludedProcesses: renderFormItemSchema({
              title: '包含的子数据集',
              required: false,
              'x-component': 'Input',
            }),
            technologicalApplicability: renderFormItemSchema({
              title: '用途描述',
              required: true,
              'x-component': 'Input',
              'x-component-props': { maxLength: 200 },
              'x-validator': { required: true, maxLength: 200 },
            }),
            emptyThree: renderEmptySchema(),
            referenceToTechnologyPictogramme: renderFormItemSchema({
              title: '技术图谱',
              required: false,
              'x-component': 'FormilyPictureCardUpload',
              'x-component-props': {
                fileType: '.jpg,.JPG,.jpeg,.JPEG,.png,.PNG,.gif,.GIF',
                maxCount: 1,
                maxSize: 5,
              },
            }),
            referenceToTechnologyFlowDiagrammOrPicture: renderFormItemSchema({
              title: '工艺流程图',
              required: false,
              'x-component': 'FormilyPictureCardUpload',
              'x-component-props': {
                fileType: '.jpg,.JPG,.jpeg,.JPEG,.png,.PNG,.gif,.GIF',
                maxCount: 1,
                maxSize: 5,
              },
            }),
            emptyFour: renderEmptySchema(),
            infoTitle5: {
              type: 'void',
              'x-decorator': 'FormItem',
              'x-component': 'SectionTitle',
              'x-component-props': { title: '管理信息' },
              'x-decorator-props': { gridSpan: 3 },
            },
            commissionerContactId: renderFormItemSchema({
              title: '数据集委托方的联系信息ID',
              required: false,
              'x-component': 'Input',
            }),
            projectName: renderFormItemSchema({
              title: '当前数据集建模所属的项目名称',
              required: false,
              'x-component': 'Input',
            }),
            intendedApplications: renderFormItemSchema({
              title: '数据集建模的预期应用场景',
              required: true,
              'x-component': 'Input',
              'x-component-props': { maxLength: 200 },
              'x-validator': { required: true, maxLength: 200 },
            }),
            modelerContactId: renderFormItemSchema({
              title: '数据集建模人员或机构的联系信息ID',
              required: false,
              'x-component': 'Input',
            }),
            datasetFormat: renderFormItemSchema({
              title: '数据集使用的ILCD格式及扩展命名空间',
              required: false,
              'x-component': 'Input',
            }),
            convertedFrom: renderFormItemSchema({
              title: '原始数据集来源（如果为格式转换所得）',
              required: false,
              'x-component': 'Input',
            }),
            producerApprovalContactId: renderFormItemSchema({
              title: '数据集所代表产品的生产方是否官方批准及其联系信息',
              required: false,
              'x-component': 'Input',
            }),
            lastRevisionDate: renderFormItemSchema({
              title: '数据集上次修订日期',
              required: false,
              'x-disabled': true,
              'x-component': 'Input',
            }),
            datasetVersion: renderFormItemSchema({
              title: '数据集的版本号（主版本号.次版本号.内部编号）',
              required: false,
              'x-component': 'Input',
            }),
            previousDatasetVersion: renderFormItemSchema({
              title: '被本版本取代的数据集版本',
              required: false,
              'x-component': 'Input',
            }),
            permanentUri: renderFormItemSchema({
              title: '数据集的永久唯一资源标识符（URI）',
              required: false,
              'x-component': 'Input',
            }),
            publicationStatus: renderFormItemSchema({
              title: '数据集的发布状态及工作流阶段',
              required: false,
              'x-component': 'Select',
              'x-component-props': {
                allowClear: true,
                showSearch: true,
                optionFilterProp: 'label',
              },
            }),
            republishedFrom: renderFormItemSchema({
              title: '如果为原样再发布，记录原始数据集来源',
              required: false,
              'x-component': 'Input',
            }),
            registrationNumber: renderFormItemSchema({
              title: '数据集的唯一注册编号',
              required: false,
              'x-component': 'Input',
            }),
            hasCopyright: renderFormItemSchema({
              title: '是否存在版权（是/否）',
              required: false,
              'x-component': 'Radio.Group',
              enum: [
                { label: '是', value: '是' },
                { label: '否', value: '否' },
              ],
            }),
            licenseType: renderFormItemSchema({
              title: '数据集的许可协议类型',
              required: false,
              'x-component': 'Select',
              'x-component-props': {
                allowClear: true,
                showSearch: true,
                optionFilterProp: 'label',
              },
            }),
            factorType: renderFormItemSchema({
              title: '因子类型',
              required: false,
              'x-component': 'Select',
              enum: [
                { label: '公开', value: '公开' },
                { label: '自研', value: '自研' },
              ],
            }),
            emptyFive: renderEmptySchema(),
            accessRestrictions: renderFormItemSchema({
              title: '数据集的使用和访问限制条件',
              required: false,
              'x-component': 'Input.TextArea',
              'x-component-props': { rows: 3 },
              'x-decorator-props': { gridSpan: 2 },
            }),
            emptySix: renderEmptySchema(),
            createByName: renderFormItemSchema({
              title: '创建人',
              required: false,
              'x-component': 'Input',
              'x-disabled': true,
            }),
            createTime: renderFormItemSchema({
              title: '创建时间',
              required: false,
              'x-component': 'Input',
              'x-disabled': true,
            }),
            updateByName: renderFormItemSchema({
              title: '修改人',
              required: false,
              'x-component': 'Input',
              'x-disabled': true,
            }),
            lastSavedAt: renderFormItemSchema({
              title: '数据集最后保存时间',
              required: false,
              'x-component': 'Input',
              'x-disabled': true,
            }),
          },
        },
      },
    },
  },
});

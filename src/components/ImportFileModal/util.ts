// 上传核查材料时根据不同类型的文本显示不同的icon
export const filterIcon = (type?: string) => {
  switch (type) {
    case 'doc':
    case 'DOCX':
    case 'docx':
    case 'DOC':
      return 'icon-icon-word-1';
    case 'xls':
    case 'XLS':
    case 'xlsx':
    case 'XLSX':
      return 'icon-icon-excel-1';
    case 'PDF':
    case 'pdf':
      return 'icon-icon-pdf-2';
    default:
      return 'icon-icon-tupian-3';
  }
};

export const commonFileType = [
  'png',
  'PNG',
  'jpg',
  'JPG',
  'JPEG',
  'jpeg',
  'xlsx',
  'XLSX',
  'XLS',
  'xls',
  'doc',
  'DOC',
  'docx',
  'DOCX',
  'pdf',
  'PDF',
  'rar',
  'RAR',
  'zip',
  'ZIP',
];

/** 切换成antd上传文件组件的属性 */
export const commonAcceptFileByType = commonFileType
  .map(file => {
    return `.${file}`;
  })
  .join(',');

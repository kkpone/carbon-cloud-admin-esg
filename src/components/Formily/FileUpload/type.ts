/** 上传文件默认完整信息 */
export interface AddFileData {
  suffix: string;
  name: string;
  url: string;
  uid: string;
}

export interface AddFileDataExtends extends AddFileData {
  id?: string;
}

export interface AddFileDataAndUid extends Omit<AddFileData, 'suffix'> {
  uid: string;
  id?: string;
}

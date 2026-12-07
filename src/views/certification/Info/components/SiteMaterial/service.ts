import { request } from '@/api/request';

export type SiteMaterialFileType = 'IMAGE' | 'VIDEO';

export interface SiteMaterialFile {
  name: string;
  size: string;
  sizeUnit: string;
  url: string;
  uploadTime: string;
}

export interface SiteMaterialCard {
  id: number;
  authId: number;
  certId: number;
  authType: number;
  title: string;
  content: string;
  allowedFileTypes: SiteMaterialFileType[];
  requiredFlag: number;
  exampleFiles?: SiteMaterialFile[];
  files?: SiteMaterialFile[];
  sort?: number;
  remarked?: number;
  locked?: boolean;
}

export interface SiteMaterialSaveData {
  id?: number;
  authId: number;
  title: string;
  content: string;
  allowedFileTypes: SiteMaterialFileType[];
  requiredFlag: number;
  exampleFiles: SiteMaterialFile[];
  sort?: number;
}

export interface SiteMaterialAnnotationData {
  authFileId: number;
  authId: number;
  type: 'site_file';
  title: string;
  content: string;
  file?: SiteMaterialFile[];
}

export const getSiteMaterialList = (authId: number) =>
  request<{ data: SiteMaterialCard[] }>({
    method: 'GET',
    url: '/carbonAuth/authSiteMaterial/list',
    params: { authId },
  });

export const addSiteMaterial = (data: SiteMaterialSaveData) =>
  request<{ data: number }>({
    method: 'POST',
    url: '/carbonAuth/authSiteMaterial/add',
    data,
  });

export const editSiteMaterial = (data: SiteMaterialSaveData) =>
  request<{ data: boolean }>({
    method: 'POST',
    url: '/carbonAuth/authSiteMaterial/edit',
    data,
  });

export const deleteSiteMaterial = (data: { id: number; authId: number }) =>
  request<{ data: boolean }>({
    method: 'POST',
    url: '/carbonAuth/authSiteMaterial/delete',
    data,
  });

export const addSiteMaterialAnnotation = (data: SiteMaterialAnnotationData) =>
  request<{ data: boolean }>({
    method: 'POST',
    url: '/carbonAuth/authFileRemark/add',
    data,
  });

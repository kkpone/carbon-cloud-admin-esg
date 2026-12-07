/*
 * @Author: 张明尧
 * @Date: 2022-09-13 16:47:49
 */
// 对查询关键字中的特殊字符进行编码
export const encodeSearchKey = (key?: string) => {
  const encodeArr = [
    {
      code: '%',
      encode: '%25',
    },
    {
      code: '?',
      encode: '%3F',
    },
    {
      code: '#',
      encode: '%23',
    },
    {
      code: '&',
      encode: '%26',
    },
    {
      code: '=',
      encode: '%3D',
    },
  ];
  if (!key) return key;
  return key.replace(/[%?#&=]/g, match => {
    let text = '';
    encodeArr.forEach(arr => {
      if (arr.code === match) {
        text = arr.encode;
      }
    });
    return text;
  });
};
/**
 * 根据当前名称获取路径上的参数
 * @param name 当前名称
 * @returns 返回对应的参数
 */
export const utilGetUrlParams = (name: string): string => {
  const { href } = document.location;
  const arrHref = href.split('?');
  let back: any = '';
  // 如果不存在参数直接返回
  if (arrHref.length <= 1) return back;
  const urlData = arrHref[1].split('&');
  urlData.forEach(data => {
    const dataArr = data.split('=');
    if (dataArr[0] === name) {
      back = decodeURI(dataArr[1]);
    }
  });
  return back;
};

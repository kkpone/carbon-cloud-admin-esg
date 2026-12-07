import { useContext, useState } from 'react';
import { Button, Tree } from 'antd';
import { AppContact } from '../EditLca';
import '../index.scss';
import { countInAndOutSystem } from '@/api/api';

function SideBar() {
  // @ts-ignore
  const { state, setState } = useContext(AppContact);
  const [showNothing, setshowNothing] = useState(false);
  const [radioList, setRadioList] = useState<any>({});

  return (
    <div>
      {state.treeList?.length > 0 ? (
        <Tree
          fieldNames={{
            title: 'modelName',
            key: 'modelId',
          }}
          defaultExpandAll
          selectedKeys={[state.treeSelect.modelId]}
          onSelect={(e, b) => {
            if (state.treeSelect.modelName !== '产率计算') {
              if (e.length > 0) {
                sessionStorage.setItem('recordSelect', JSON.stringify(b.node));
                // eslint-disable-next-line @typescript-eslint/no-unsafe-call
                setState({ ...state, treeSelect: b.node });
              }
            } else {
              countInAndOutSystem({
                industryId: JSON.parse(
                  sessionStorage.getItem('record') as string,
                ).industryId,
                moduleId: JSON.parse(
                  sessionStorage.getItem('hasModuleIds') as string,
                )[0],
                processId: state.treeSelect.modelId,
                classifyId: JSON.parse(
                  sessionStorage.getItem('record') as string,
                ).classifyId,
              }).then((res: any) => {
                if (res.data.data) {
                  setState({ ...state, treeSelect: { ...b.node } });
                  sessionStorage.setItem(
                    'recordSelect',
                    JSON.stringify(b.node),
                  );
                } else {
                  setshowNothing(true);
                  setRadioList(b.node);
                }
              });
            }
          }}
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          treeData={state.treeList}
        />
      ) : (
        ''
      )}
      {showNothing ? (
        <div className='RootsModel'>
          <div className='content'>
            <div className='con_title'>
              <span className='con_title_name'>提示</span>
              {/* <IconFont type='icon-icon-guanbi-2' className='con_title_icon' /> */}
            </div>
            <div>检测到输入物与输出物质量不相等，是否依旧离开？</div>
            <div className='otherSubmit'>
              <Button
                onClick={() => {
                  setState({ ...state, treeSelect: radioList });
                  sessionStorage.setItem(
                    'recordSelect',
                    JSON.stringify(radioList),
                  );
                  setshowNothing(false);
                }}
              >
                依旧离开
              </Button>
              <Button
                type='primary'
                onClick={() => {
                  setshowNothing(false);
                }}
              >
                回去检查一下
              </Button>
            </div>
          </div>
        </div>
      ) : (
        ''
      )}
    </div>
  );
}
export default SideBar;

/**
 * @description ILCD 因子审核/复核 - 详情操作页
 */
import { Descriptions, Radio, Spin } from 'antd';
import { Toast } from '@/utils/verifty';
import { compact } from 'lodash-es';
import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { RouteMaps } from '@/router';
import { FormActions } from '@/components/FormActions';
import styles from './index.module.less';
import { FACTOR_INFO_TAB_ENUM, FACTOR_INFO_TABS } from './constant';
import { BasicInfo } from './BasicInfo';
import { ModelingAndVerification } from './ModelingAndVerification';
import { UprData } from './UprData';
import { LciaResult } from './LciaResult';
import { AuditModal } from './AuditModal';
import type { AuditModalRef, AuditModalType } from './AuditModal';
import {
  apiGetILCDFactorDetail,
  apiSubmitILCDAudit,
  apiSubmitILCDReview,
  apiValidateILCDFactorSaasCompleteness,
} from '../service';
import { CompletenessPromptModal } from '../components/CompletenessPromptModal';
import { IlcdReview } from '../type';

const { BASIC_INFO, MODELING_AND_VERIFICATION, UPR_DATA, LCIA_RESULT } =
  FACTOR_INFO_TAB_ENUM;

/** 从 URL search 中获取指定参数值 */
const getQueryParam = (search: string, param: string): string | null => {
  const urlParams = new URLSearchParams(search);
  return urlParams.get(param);
};

const ILCDFactorReviewDetail: FC = () => {
  const location = useLocation();
  const history = useHistory();

  /** 审核/复核弹窗 ref */
  const auditModalRef = useRef<AuditModalRef>(null);

  /** URL 中的记录 id */
  const id = getQueryParam(location.search, 'id');

  /**
   * URL 中的操作类型
   * - audit    审核列表 → 详情（只读）
   * - auditOp  审核列表 → 操作（可编辑）
   * - review   复核列表 → 详情（只读）
   * - reviewOp 复核列表 → 操作（可编辑）
   */
  const type = getQueryParam(location.search, 'type');

  /** 头部详情数据加载状态 */
  const [loading, setLoading] = useState(false);

  /** 头部详情数据（提交编号/因子名称/提交单位/提交时间） */
  const [detail, setDetail] = useState<IlcdReview | null>(null);

  /** 完整性提示弹窗 */
  const [completenessPromptOpen, setCompletenessPromptOpen] = useState(false);
  const [completenessPromptItems, setCompletenessPromptItems] = useState<
    string[]
  >([]);

  /** 当前激活的 Tab */
  const [currentTab, setCurrentTab] = useState(BASIC_INFO);

  /** 是否为复核流程（复核列表进入） */
  const isReviewType = type === 'review' || type === 'reviewOp';

  /** 是否为可编辑状态（从操作入口进入才可编辑） */
  const isEditable = type === 'auditOp' || type === 'reviewOp';

  /** 弹窗类型：传给 AuditModal 用于控制文案 */
  const auditModalType: AuditModalType = isReviewType ? 'review' : 'audit';

  /** 底部主操作按钮文案 */
  const auditButtonText = isReviewType ? '复核' : '审核';

  /** 审核接口 */
  const auditApi = isReviewType ? apiSubmitILCDReview : apiSubmitILCDAudit;

  /** 获取头部详情；silent 时不触发全页 loading（用于审核前拉最新 isComplete） */
  const fetchDetail = useCallback(
    (options?: { silent?: boolean }): Promise<IlcdReview | null> => {
      if (!id) return Promise.resolve(null);
      const silent = options?.silent ?? false;
      if (!silent) setLoading(true);
      return apiGetILCDFactorDetail({ id })
        .then(({ data }) => {
          if (data?.code !== 200) {
            Toast('error', data?.msg || '获取详情失败');
            return null;
          }
          const next = data?.data ?? null;
          setDetail(next);
          return next;
        })
        .finally(() => {
          if (!silent) setLoading(false);
        });
    },
    [id],
  );

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  /** 点击「审核/复核」按钮：直接打开审核弹窗 */
  const handleAuditButtonClick = async () => {
    auditModalRef.current?.open();
  };

  /**
   * 选择「通过」时校验字段完整性；
   * isComplete === 1 或 factorId 为空时直接放行；
   * 完整性不满足则关闭审核弹窗并弹出提示。
   * 返回 true 表示可继续提交，false 表示已拦截。
   */
  const checkCompleteness = async (): Promise<boolean> => {
    const latest = await fetchDetail({ silent: true });
    if (!latest) return false;
    if (latest.isComplete === 1 || latest.factorId == null) return true;
    try {
      const { data: body } = await apiValidateILCDFactorSaasCompleteness({
        factorId: latest.factorId,
      });
      if (body?.code !== 200) {
        Toast('error', body?.msg || '完整性校验失败');
        return false;
      }
      const raw = body?.data;
      const str = typeof raw === 'string' ? raw.trim() : '';
      const items = str
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
      if (items.length > 0) {
        setCompletenessPromptItems(items);
        setCompletenessPromptOpen(true);
        return false;
      }
      return true;
    } catch {
      Toast('error', '完整性校验失败');
      return false;
    }
  };

  /** 提交审核/复核结果：选择通过时先校验字段完整性 */
  const handleAuditOk = async (values: { result: string; remark?: string }) => {
    if (values.result === '1') {
      const canProceed = await checkCompleteness();
      if (!canProceed) throw new Error('completeness check failed');
    }
    const payload = {
      id: Number(id),
      reviewOpinion: Number(values.result),
      reviewRemark: values.remark,
    };
    const res = await auditApi(payload);
    if (res?.data?.code !== 200) {
      Toast('error', res?.data?.msg || '提交失败');
      throw new Error(res?.data?.msg || '提交失败');
    }
    const tab = isReviewType ? 'review' : 'audit';
    history.push(`${RouteMaps.ilcdFactorReview}?tab=${tab}`);
  };

  if (loading && !detail) {
    return (
      <div
        style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}
      >
        <Spin />
      </div>
    );
  }

  /** 传递给各 Tab 子组件的底层因子 id */
  const factorId = detail?.factorId ?? undefined;

  return (
    <div className={styles.wrapper}>
      {/* 公共头部信息（只读） */}
      <div className={styles.headerInfo}>
        <Descriptions column={4}>
          <Descriptions.Item label='提交编号'>
            {detail?.submitNo ?? '-'}
          </Descriptions.Item>
          <Descriptions.Item label='因子名称'>
            {detail?.factorName ?? '-'}
          </Descriptions.Item>
          <Descriptions.Item label='提交单位'>
            {detail?.submitUnitName ?? '-'}
          </Descriptions.Item>
          <Descriptions.Item label='提交时间'>
            {detail?.submitTime ?? '-'}
          </Descriptions.Item>
        </Descriptions>
      </div>

      {/* Tab 切换按钮 */}
      <div className={styles.tabRow}>
        <Radio.Group
          options={FACTOR_INFO_TABS}
          onChange={e => setCurrentTab(e.target.value)}
          value={currentTab}
          optionType='button'
          buttonStyle='solid'
        />
      </div>

      {/* Tab 内容区 */}
      <div className={styles.tabContent}>
        {currentTab === BASIC_INFO && (
          <BasicInfo
            id={factorId}
            auditId={id ? Number(id) : undefined}
            isDetail={!isEditable}
            handleSaveSuccess={() => setCurrentTab(MODELING_AND_VERIFICATION)}
          />
        )}
        {currentTab === MODELING_AND_VERIFICATION && (
          <ModelingAndVerification
            id={factorId}
            auditId={id ? Number(id) : undefined}
            isDetail={!isEditable}
            handleSaveSuccess={() => setCurrentTab(UPR_DATA)}
          />
        )}
        {currentTab === UPR_DATA && (
          <UprData id={factorId} isDetail={!isEditable} />
        )}
        {currentTab === LCIA_RESULT && (
          <LciaResult
            id={factorId}
            auditId={id ? Number(id) : undefined}
            isDetail={!isEditable}
          />
        )}
      </div>

      {/* 底部固定操作栏：审核/复核（可编辑时展示）+ 返回 */}
      <FormActions
        buttons={compact([
          isEditable && {
            title: auditButtonText,
            type: 'primary' as const,
            tip: '',
            onClick: handleAuditButtonClick,
          },
          {
            title: '返回',
            tip: '',
            onClick: async () => {
              history.push(RouteMaps.ilcdFactorReview);
            },
          },
        ])}
      />

      {/* 审核/复核操作弹窗 */}
      <AuditModal
        ref={auditModalRef}
        type={auditModalType}
        onOk={handleAuditOk}
      />

      <CompletenessPromptModal
        open={completenessPromptOpen}
        items={completenessPromptItems}
        onOk={() => setCompletenessPromptOpen(false)}
      />
    </div>
  );
};

export default ILCDFactorReviewDetail;

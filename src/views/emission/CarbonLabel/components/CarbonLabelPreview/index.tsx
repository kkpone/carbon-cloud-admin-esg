import { FC } from 'react';
import { WaterMark } from '@ant-design/pro-components';
import icon_tree from '@src/assets/icon/carbonLabel/icon_tree.svg';
import icon_dian from '@src/assets/icon/carbonLabel/icon_dian.svg';
import icon_car from '@src/assets/icon/carbonLabel/icon_car.svg';
import icon_phone from '@src/assets/icon/carbonLabel/icon_phone.svg';
import icon_gas from '@src/assets/icon/carbonLabel/icon_gas.svg';
import icon_subway from '@src/assets/icon/carbonLabel/icon_subway.svg';
import offsetIcon from '@src/assets/icon/carbonLabel/offsetIcon.png';
import classNames from 'classnames';
import { StageObj, VersionDiffInfo } from './type';
import style from './index.module.less';
import { LabelTypeImg } from './LabelTypeImg';
import { calcTextWidthUseFontSize } from '@/utils';
import { ApplyForLabelType, AuditForSourceDetailText } from '../../constant';
import TextWidthOverflow from '@/views/components/byWidth';

type Props = {
  info: VersionDiffInfo;
  source: number;
};

const getFootprintNumWidth = (num?: number) => {
  if (!num) return 20;
  return calcTextWidthUseFontSize(String(num), {
    fontSize: 34,
  });
};

const equalListImg = [
  icon_tree,
  icon_dian,
  icon_car,
  icon_phone,
  icon_gas,
  icon_subway,
];

const { ACCOUNT, REDUCE, OFFSET } = ApplyForLabelType;

export const CarbonLabelPreview: FC<Props> = ({ info, source }) => {
  const { accountObj } = info;

  const accountNum =
    info?.labelType === ACCOUNT ? info?.accountObj?.perEmission : undefined;
  const reduceNum =
    info?.labelType === REDUCE ? info?.reduceObj?.perEmission : undefined;

  /** 中和范围判断 */
  const offsetScope = () => {
    if (!info) return '-';
    if (info?.offsetObj?.scopeType === '1') {
      return `${info.offsetObj?.startTime}至${info.offsetObj?.endTime}`;
    }

    if (info.offsetObj?.scopeType === '2') {
      return info.offsetObj?.offsetBatch;
    }

    if (info.offsetObj?.scopeType === '3') {
      return info.offsetObj?.offsetCodes;
    }

    return '-';
  };

  /**
   * 判断是否显示 “规格型号”
   */
  const specsShowFunc = () => {
    if (info?.specsShow === 1) {
      return true;
    }
    if (info?.specsChange || info?.specsChange === 0) {
      return true;
    }

    return false;
  };

  /**
   * 判断是否显示 "核算周期"
   */
  const accountPeriodShowFunc = () => {
    if (info?.periodShow === 1) {
      return true;
    }
    if (info?.accountPeriodChange || info?.accountPeriodChange === 0) {
      return true;
    }

    return false;
  };

  /**
   * 判断是否显示 “相当于”
   */
  const contrastShowFunc = () => {
    if (info?.contrastShow === 1) {
      return true;
    }
    if (info?.contrastChange || info?.contrastChange === 0) {
      return true;
    }

    return false;
  };

  /**
   * 获取碳排放类别
   */
  const getEqualListNode = () => {
    if (!info?.accountObj?.equalList || !info?.contrastValues)
      return (
        <div className={style.aboutContent}>
          <div className={style.every}>
            <div className={style.noDataIcon} />
            <div className={style.iconDetail}>
              <span className={style.num}>-</span>
            </div>
          </div>
          <div className={style.every}>
            <div className={style.noDataIcon} />
            <div className={style.iconDetail}>
              <span className={style.num}>-</span>
            </div>
          </div>
          <div className={style.every}>
            <div className={style.noDataIcon} />
            <div className={style.iconDetail}>
              <span className={style.num}>-</span>
            </div>
          </div>
        </div>
      );

    const contrastValuesArr = info?.contrastValues.split(',');

    return (
      <div className={style.aboutContent}>
        {info?.accountObj?.equalList.map(equalInfo =>
          contrastValuesArr.includes(String(equalInfo.code)) ? (
            <div className={style.every} key={equalInfo.code}>
              <div className={style.icon}>
                <img src={equalListImg[equalInfo.code]} alt='自定义图标' />
              </div>
              <div className={classNames(style.iconDetail)}>
                <span className={style.num}>
                  {equalInfo.amount || '-'}
                  {equalInfo.unitName}
                </span>
                <span className={style.numDetail}>{equalInfo.name}</span>
              </div>
            </div>
          ) : undefined,
        )}
      </div>
    );
  };

  return (
    <WaterMark gapX={100} gapY={150} content='碳阻迹'>
      <div className={style.content}>
        <div className={style.main}>
          <img
            className={style.productImg}
            src={info.productPic}
            alt='产品图片'
          />
          <div className={style.carbonIsoMain}>
            <span>产品碳足迹</span>
            <span style={{ marginLeft: 8 }}>（ISO 14067、PAS 2050）</span>
          </div>
          <div className={style.productInfo}>
            <div
              className={classNames(style.title, {
                [style.versionChange]: info?.productChange === 1,
              })}
            >
              <TextWidthOverflow width={300} value={info?.productName} />
            </div>
            <div
              className={classNames({
                [style.versionChange]: info?.brandChange === 1,
              })}
            >
              <span className={style.pinpai}>品牌：</span>
              <span className={style.name}>{info?.brand || '-'}</span>
            </div>
            {specsShowFunc() && (
              <div
                className={classNames({
                  [style.versionChange]:
                    info?.specsChange || info?.specsChange === 0,
                  [style.versionTextHiden]: info?.specsChange === 0,
                })}
              >
                <span className={style.pinpai}>型号：</span>
                <span className={style.name}>{info?.specs || '-'}</span>
              </div>
            )}
          </div>

          <div className={style.carbonFootprintMain}>
            <div className={style.labelMain}>
              <LabelTypeImg
                brand={info?.brand || '无名称'}
                type={info?.labelType || 0}
                num={accountNum || reduceNum}
                unitName={info?.accountObj?.unitName}
              />
            </div>
            <div className={style.footprintMain}>
              <div className={style.footprintTitle}>产品碳足迹</div>
              <div className={style.footprintNum}>
                <span
                  className={classNames(style.footprintNumText, {
                    [style.versionChange]: info?.perEmissionChange === 1,
                  })}
                >
                  {accountObj?.perEmission}
                </span>
                <div
                  className={classNames(style.footprintNumBorder)}
                  style={{
                    width: accountObj?.perEmission
                      ? getFootprintNumWidth(Number(accountObj.perEmission)) ||
                        0
                      : '100%',
                  }}
                />
              </div>
              <div
                className={style.footprintUnit}
              >{`${info?.accountObj?.unitName}/${info?.unitName}`}</div>
              {info?.labelType === OFFSET && (
                <div className={classNames(style.footprintTime)}>
                  {`中和范围：${offsetScope()}`}
                </div>
              )}
              {accountPeriodShowFunc() && info?.labelType !== OFFSET && (
                <div
                  className={classNames(style.footprintTime, {
                    [style.versionChange]:
                      info?.accountPeriodChange ||
                      info?.accountPeriodChange === 0,
                    [style.versionTextHiden]: info?.accountPeriodChange === 0,
                  })}
                >
                  {`核算周期：${info?.startTime}至${info?.endTime}`}
                </div>
              )}
            </div>
            {info?.labelType === OFFSET ? (
              <div className={style.footprintAboutMain}>
                <div className={style.offsetMain}>
                  <img
                    className={style.offsetIcon}
                    src={offsetIcon}
                    alt='碳中和'
                  />
                  <span className={style.offsetText}>已认证为碳中和产品</span>
                </div>
              </div>
            ) : (
              contrastShowFunc() && (
                <div className={style.footprintAboutMain}>
                  <div
                    className={classNames(style.title, {
                      [style.versionChange]:
                        info?.contrastChange || info?.contrastChange === 0,
                      [style.versionTextHiden]: info?.contrastChange === 0,
                    })}
                  >
                    相当于
                  </div>
                  {getEqualListNode()}
                </div>
              )
            )}
          </div>
          <div className={style.dataMain}>
            <div
              className={classNames(style.title, {
                [style.versionChange]: info?.stageChange === 1,
              })}
            >
              碳排放分布
            </div>
            {info?.labelType && info?.labelType !== ACCOUNT ? (
              <div className={style.labelTypeMain}>
                <div
                  className={classNames(
                    style.everyLabel,
                    style.everyLabelAccount,
                  )}
                >
                  <span className={style.title}>原碳排放</span>
                  <span className={style.val}>
                    {info?.accountObj?.perEmission || '-'}
                  </span>
                </div>
                {info?.reduceObj?.perEmission ? (
                  <div
                    className={classNames(
                      style.everyLabel,
                      style.everyLabelReduce,
                    )}
                  >
                    <span className={style.title}>主动减碳</span>
                    <span className={style.val}>
                      {info?.reduceObj?.perEmission || '-'}
                    </span>
                  </div>
                ) : undefined}

                {info?.labelType === OFFSET && info?.offsetObj?.perEmission ? (
                  <div
                    className={classNames(
                      style.everyLabel,
                      style.everyLabelOffset,
                    )}
                  >
                    <span className={style.title}>碳信用抵消</span>
                    <span className={style.val}>
                      {info?.offsetObj?.perEmission || '-'}
                    </span>
                  </div>
                ) : undefined}
              </div>
            ) : undefined}
            {accountObj?.stageList &&
              accountObj.stageList.map((stage: StageObj) => {
                if (stage.rateAccount === 0) return undefined;
                return (
                  <div className={style.cycleMain}>
                    <div className={style.titleMain}>
                      <span>{stage.stageName}</span>
                      <span
                        className={
                          stage?.change === 1 ? style.versionChange : ''
                        }
                      >
                        {stage.rateAccount}%
                      </span>
                    </div>
                    <div
                      className={classNames(style.progress, {
                        [style.accountProgress]: info?.labelType === ACCOUNT,
                      })}
                    >
                      {info?.labelType === ACCOUNT ? (
                        <div
                          className={classNames(style.every, style.account, {
                            [style.rate100]: stage.rateOffset === 100,
                          })}
                          style={{ width: `${stage.rateAccount}%` }}
                        />
                      ) : undefined}

                      {stage.rateLeft ? (
                        <div
                          className={classNames(style.every, style.old)}
                          style={{ width: `${stage.rateLeft}%` }}
                        >
                          <div className={style.everyText}>
                            {stage.rateLeft}%
                          </div>
                          <div className={style.everyRight} />
                        </div>
                      ) : undefined}

                      {stage.rateReduce ? (
                        <div
                          className={classNames(style.every, style.reduce, {
                            [style.offsetReduce]: stage.rateOffset,
                            [style.rate100]: stage.rateReduce === 100,
                          })}
                          style={{ width: `${stage.rateReduce}%` }}
                        >
                          <div className={style.everyText}>
                            {stage.rateReduce}%
                          </div>
                          <div className={style.everyRight} />
                        </div>
                      ) : undefined}

                      {stage.rateOffset ? (
                        <div
                          className={classNames(style.every, style.offset, {
                            [style.rate100]: stage.rateOffset === 100,
                          })}
                          style={{ width: `${stage.rateOffset}%` }}
                        >
                          <div className={style.everyText}>
                            {stage.rateOffset}%
                          </div>
                          <div className={style.everyRight} />
                        </div>
                      ) : undefined}
                    </div>
                  </div>
                );
              })}

            {info?.reduceObj?.reduceDesc ? (
              <div className={style.explain}>
                {info?.reduceObj?.reduceDesc || '-'}
              </div>
            ) : undefined}
          </div>
          <div className={style.bottomDetail}>
            {AuditForSourceDetailText[source]}
          </div>
        </div>
      </div>
    </WaterMark>
  );
};

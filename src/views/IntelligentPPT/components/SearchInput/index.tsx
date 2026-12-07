import I18N from '@src/lang/I18N';
import { Input, ConfigProvider, Checkbox, Select, Divider } from 'antd';
import { FC, useState } from 'react';

import styles from './index.module.less';
import searchSvg from './search.svg';

interface FilterOption {
  code: string;
  name: string;
}

interface ISearchInputProps {
  initValue?: string;
  search?: (value: string, type?: string) => void;
  autoFocus?: boolean;
  placeholder?: string;
  // 筛选相关
  industryOptions?: FilterOption[];
  businessOptions?: FilterOption[];
  selectedIndustry?: string;
  selectedBusiness?: string;
  onIndustryChange?: (value: string | undefined, code: string) => void;
  onBusinessChange?: (value: string | undefined, code: string) => void;
  onIndustryFocus?: () => void;
  onBusinessFocus?: () => void;
  loadingIndustry?: boolean;
  loadingBusiness?: boolean;
}

const { Search } = Input;

export const SearchInput: FC<ISearchInputProps> = props => {
  const {
    initValue = '',
    search,
    autoFocus = true,
    placeholder = '请输入关键词，如：产品碳足迹',
    industryOptions = [],
    businessOptions = [],
    selectedIndustry,
    selectedBusiness,
    onIndustryChange,
    onBusinessChange,
    onIndustryFocus,
    onBusinessFocus,
    loadingIndustry,
    loadingBusiness,
  } = props;
  const [value, setValue] = useState(initValue);

  const [typeArray, setTypeArray] = useState<string[]>([]);

  const onSearch = (e: string) => {
    if (typeArray.length === 1) {
      search?.(e, typeArray[0]);
    } else {
      search?.(e, '0');
    }
  };

  return (
    <div>
      <ConfigProvider
        theme={{
          token: {
            borderRadius: 8,
            controlHeightLG: 46,
          },
          components: {
            Button: {
              // colorPrimary: '#00b96b',
            },
            Input: {
              // colorPrimary: '#eb2f96',
            },
          },
        }}
      >
        <div className={styles.checkboxGroupWrapper}>
          <Checkbox.Group
            options={[
              { label: 'AI语义', value: '1' },
              { label: '关键词检索', value: '2' },
            ]}
            value={typeArray}
            onChange={currentTypes => {
              setTypeArray(currentTypes);
            }}
          />
        </div>
        <div className={styles.searchWrapper}>
          {/* 行业筛选 */}
          <Select
            className={styles.filterSelect}
            placeholder='行业'
            value={selectedIndustry || undefined}
            onChange={val => {
              const option = industryOptions.find(item => item.name === val);
              onIndustryChange?.(val, option?.code || '');
            }}
            onFocus={onIndustryFocus}
            loading={loadingIndustry}
            allowClear
            showSearch
            optionFilterProp='label'
            bordered={false}
            dropdownMatchSelectWidth={180}
            suffixIcon={<span className={styles.selectArrow}>▼</span>}
          >
            {industryOptions.map(item => (
              <Select.Option
                key={item.code}
                value={item.name}
                label={item.name}
              >
                {item.name}
              </Select.Option>
            ))}
          </Select>
          <Divider type='vertical' className={styles.divider} />
          {/* 业务类型筛选 */}
          <Select
            className={styles.filterSelect}
            placeholder='业务'
            value={selectedBusiness || undefined}
            onChange={val => {
              const option = businessOptions.find(item => item.name === val);
              onBusinessChange?.(val, option?.code || '');
            }}
            onFocus={onBusinessFocus}
            loading={loadingBusiness}
            allowClear
            showSearch
            optionFilterProp='label'
            bordered={false}
            dropdownMatchSelectWidth={180}
            suffixIcon={<span className={styles.selectArrow}>▼</span>}
          >
            {businessOptions.map(item => (
              <Select.Option
                key={item.code}
                value={item.name}
                label={item.name}
              >
                {item.name}
              </Select.Option>
            ))}
          </Select>
          <Divider type='vertical' className={styles.divider} />
          {/* 搜索输入框 */}
          <Search
            className={styles.searchInput}
            autoFocus={autoFocus}
            placeholder={placeholder}
            allowClear
            value={value}
            onChange={e => {
              setValue(e.target.value);
            }}
            enterButton={
              <div className={styles.searchBtn}>
                <img src={searchSvg} alt='' />
                {I18N.components.search}
              </div>
            }
            size='large'
            onSearch={onSearch}
            bordered={false}
          />
        </div>
      </ConfigProvider>
    </div>
  );
};

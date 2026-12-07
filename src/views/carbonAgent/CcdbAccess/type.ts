export type OAuthClientStatus = 'DRAFT' | 'ENABLED' | 'DISABLED';

export interface AgentOAuthClientItem {
  registrationSource?: 'MANUAL' | 'DCR';
  applicationType?: string;
  metadataTrust?: string;
  id: number;
  clientId: string;
  clientName: string;
  clientDescription?: string;
  logoUrl?: string;
  clientType: string;
  channelType: string;
  channelId?: string;
  grantTypes: string[];
  allowedScopes: string[];
  deviceCodeEnabled: boolean;
  status: OAuthClientStatus;
  ownerName?: string;
  contact?: string;
  reviewNote?: string;
  rateLimitPolicyId?: number;
  createTime?: string;
  updateTime?: string;
  redirectUris: string[];
}

export interface AgentOAuthClientPayload
  extends Omit<
    AgentOAuthClientItem,
    'id' | 'clientId' | 'createTime' | 'updateTime'
  > {
  id?: number;
  clientId?: string;
}

export interface CcdbAccessPolicyItem {
  id: number;
  policyCode: string;
  policyName: string;
  resourceCode: string;
  authType: string;
  subjectType: string;
  subjectId?: string;
  priority: number;
  qpsLimit?: number;
  burstCapacity?: number;
  dailyLimit?: number;
  maxResults?: number;
  minQueryLength?: number;
  maxQueryLength?: number;
  counterDimensions?: string;
  hardCap: number;
  status: number;
  remark?: string;
  createTime?: string;
  updateTime?: string;
}

export type CcdbAccessPolicyPayload = Omit<
  CcdbAccessPolicyItem,
  'id' | 'createTime' | 'updateTime'
> & {
  id?: number;
};

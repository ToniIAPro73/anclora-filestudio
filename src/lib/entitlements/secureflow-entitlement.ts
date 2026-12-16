export type SecureFlowPlanId =
  | 'filestudio'
  | 'purgedoc'
  | 'tableextract'
  | 'cleansheet'
  | 'pack-2'
  | 'pack-3'
  | 'complete';

export type FileStudioEntitlementTier = 'core-free' | 'pro-desktop' | 'business' | 'api';

export interface FileStudioCapabilities {
  /** Free Core capabilities (always enabled, no login or license required). */
  coreLocalConversions: true;
  coreBrowserTools: true;
  coreRuntimePacks: true;
  /** Future Pro / SecureFlow pack capabilities (prepared, not gated yet). */
  advancedBatch: boolean;
  watchFolders: boolean;
  cliAutomation: boolean;
  extendedLimits: boolean;
}

export interface FileStudioEntitlement {
  tier: FileStudioEntitlementTier;
  anonymous: boolean;
  billingActive: false;
  source: 'default-free-core' | 'secureflow-entitlement';
  secureFlowPlan?: SecureFlowPlanId;
  externalOrderId?: string;
  capabilities: FileStudioCapabilities;
}

/**
 * Default FileStudio Core entitlement: always free, anonymous, and open in both
 * Web (`vercel-web`) and Local/Desktop modes. Billing is intentionally inactive.
 */
export function resolveDefaultEntitlement(): FileStudioEntitlement {
  return {
    tier: 'core-free',
    anonymous: true,
    billingActive: false,
    source: 'default-free-core',
    capabilities: {
      coreLocalConversions: true,
      coreBrowserTools: true,
      coreRuntimePacks: true,
      advancedBatch: false,
      watchFolders: false,
      cliAutomation: false,
      extendedLimits: false,
    },
  };
}

/**
 * Resolve future Pro rights from a SecureFlow entitlement payload without
 * activating billing or gating Core features.
 */
export function resolveSecureFlowEntitlement(input?: {
  plan?: SecureFlowPlanId;
  filestudioProEligible?: boolean;
  externalOrderId?: string;
  status?: 'active' | 'revoked' | 'expired';
} | null): FileStudioEntitlement {
  const base = resolveDefaultEntitlement();
  if (!input || input.status !== 'active' || !input.filestudioProEligible) {
    return base;
  }
  return {
    tier: 'pro-desktop',
    anonymous: true,
    billingActive: false,
    source: 'secureflow-entitlement',
    ...(input.plan ? { secureFlowPlan: input.plan } : {}),
    ...(input.externalOrderId ? { externalOrderId: input.externalOrderId } : {}),
    capabilities: {
      ...base.capabilities,
      advancedBatch: true,
      watchFolders: true,
      cliAutomation: true,
      extendedLimits: true,
    },
  };
}

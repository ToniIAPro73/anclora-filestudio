import { describe, expect, it } from 'vitest';
import {
  resolveDefaultEntitlement,
  resolveSecureFlowEntitlement,
} from '../../src/lib/entitlements/secureflow-entitlement';

describe('FileStudio SecureFlow entitlement contract', () => {
  it('keeps Core free, anonymous, and with billing inactive by default', () => {
    const ent = resolveDefaultEntitlement();
    expect(ent.tier).toBe('core-free');
    expect(ent.anonymous).toBe(true);
    expect(ent.billingActive).toBe(false);
    expect(ent.capabilities.coreLocalConversions).toBe(true);
    expect(ent.capabilities.coreBrowserTools).toBe(true);
    expect(ent.capabilities.coreRuntimePacks).toBe(true);
    expect(ent.capabilities.advancedBatch).toBe(false);
  });

  it('resolves future Pro rights when an active SecureFlow pack includes FileStudio', () => {
    const ent = resolveSecureFlowEntitlement({
      plan: 'pack-3',
      filestudioProEligible: true,
      status: 'active',
    });
    expect(ent.tier).toBe('pro-desktop');
    expect(ent.anonymous).toBe(true);
    expect(ent.billingActive).toBe(false);
    expect(ent.capabilities.advancedBatch).toBe(true);
    expect(ent.capabilities.watchFolders).toBe(true);
  });

  it('falls back to free Core when entitlement is revoked or ineligible', () => {
    const ent = resolveSecureFlowEntitlement({
      plan: 'pack-2',
      filestudioProEligible: false,
      status: 'active',
    });
    expect(ent.tier).toBe('core-free');
    expect(ent.capabilities.coreLocalConversions).toBe(true);
  });
});

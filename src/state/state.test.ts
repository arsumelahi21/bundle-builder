import catalogJson from '../../data/catalog.json';
import type { BundleState, Catalog } from '../types';
import { createBundleReducer } from './bundleReducer';
import { sanitizeState } from './sanitize';
import { STORAGE_KEY, loadSavedSystem, saveSystem } from './persistence';

const catalog = catalogJson as Catalog;
const reducer = createBundleReducer(catalog);
const seed = (): BundleState => sanitizeState(catalog, catalog.initialState);

describe('bundleReducer', () => {
  it('tracks each variant independently; selecting a color never changes counts', () => {
    let s = seed();
    s = reducer(s, { type: 'setQuantity', key: 'floodlight-v2:white', quantity: 2 });
    s = reducer(s, { type: 'selectVariant', productId: 'floodlight-v2', variantId: 'black' });
    expect(s.activeVariants['floodlight-v2']).toBe('black');
    expect(s.quantities['floodlight-v2:white']).toBe(2);
    expect(s.quantities['floodlight-v2:black']).toBeUndefined();
    s = reducer(s, { type: 'setQuantity', key: 'floodlight-v2:black', quantity: 1 });
    expect(s.quantities).toMatchObject({ 'floodlight-v2:white': 2, 'floodlight-v2:black': 1 });
  });

  it('removes a line at zero and clamps to the product max', () => {
    let s = reducer(seed(), { type: 'setQuantity', key: 'cam-v4:white', quantity: 0 });
    expect('cam-v4:white' in s.quantities).toBe(false);
    s = reducer(s, { type: 'setQuantity', key: 'cam-v4:white', quantity: 500 });
    expect(s.quantities['cam-v4:white']).toBe(10);
  });

  it('ignores changes to required items and unknown products/variants', () => {
    const s = seed();
    expect(reducer(s, { type: 'setQuantity', key: 'sense-hub', quantity: 0 })).toBe(s);
    expect(reducer(s, { type: 'setQuantity', key: 'nope', quantity: 1 })).toBe(s);
    expect(reducer(s, { type: 'selectVariant', productId: 'cam-v4', variantId: 'red' })).toBe(s);
  });

  it('opens one step at a time and toggles closed', () => {
    let s = seed();
    expect(s.openStepId).toBe('cameras');
    s = reducer(s, { type: 'toggleStep', stepId: 'plan' });
    expect(s.openStepId).toBe('plan');
    s = reducer(s, { type: 'toggleStep', stepId: 'plan' });
    expect(s.openStepId).toBeNull();
  });

  it('selects and clears the plan', () => {
    let s = reducer(seed(), { type: 'selectPlan', planId: 'cam-plus' });
    expect(s.planId).toBe('cam-plus');
    s = reducer(s, { type: 'selectPlan', planId: null });
    expect(s.planId).toBeNull();
  });
});

describe('sanitizeState', () => {
  it('drops unknown products/variants, clamps values and restores required items', () => {
    const s = sanitizeState(catalog, {
      openStepId: 'bogus',
      quantities: {
        'cam-v4:white': 3.7,
        'cam-v4:purple': 2,
        'ghost-product': 1,
        'duo-doorbell:white': 1,
        'battery-cam-pro:black': 1000,
        'microsd-256': 'two',
      },
      activeVariants: { 'cam-v4': 'purple' },
      planId: 'gold',
    });
    expect(s.quantities).toEqual({ 'cam-v4:white': 3, 'battery-cam-pro:black': 10, 'sense-hub': 1 });
    expect(s.activeVariants['cam-v4']).toBe('white');
    expect(s.openStepId).toBeNull();
    expect(s.planId).toBeNull();
  });

  it('survives garbage input', () => {
    expect(() => sanitizeState(catalog, null)).not.toThrow();
    expect(() => sanitizeState(catalog, 'x')).not.toThrow();
  });
});

describe('persistence', () => {
  it('round-trips a configuration through localStorage', () => {
    let s = seed();
    s = reducer(s, { type: 'setQuantity', key: 'cam-v4:black', quantity: 4 });
    s = reducer(s, { type: 'selectVariant', productId: 'cam-v4', variantId: 'black' });
    s = reducer(s, { type: 'openStep', stepId: 'sensors' });
    expect(saveSystem(s)).toBe(true);
    expect(loadSavedSystem(catalog)?.state).toEqual(s);
  });

  it('returns null when nothing or something unreadable is stored', () => {
    expect(loadSavedSystem(catalog)).toBeNull();
    localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadSavedSystem(catalog)).toBeNull();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 999, state: {} }));
    expect(loadSavedSystem(catalog)).toBeNull();
  });
});

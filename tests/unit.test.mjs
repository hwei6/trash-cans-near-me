import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {
  CATEGORY_META,
  classifyFeature,
  compactProperties,
  compactFeature,
  isSnapshotFeature,
  filterLiveFeaturesForCache,
  hasSnapshotOverlap,
  filterPersistedCompletedCells,
  parseSnapshotManifest,
  expandSnapshotItem,
  expandSnapshotPayload,
  findIntersectingSnapshotRegions,
  isBBoxCoveredByRegions,
  featureKey,
  mergeDedup,
  mergeSnapshotFeatures,
  escapeHtml,
  slugify,
  damerauLevenshtein,
  rankPlaces,
  parsePhotonFeatures,
  scorePhotonResult,
  isPhotonResultRelevant,
  dedupeSuggestions,
  haversineMeters,
  formatDistance,
  formatAccuracy,
  buildCirclePolygon,
  pruneExpiredCells,
  trimFeatureListToBudget,
  countByCategoryInBounds,
  filterAndSortNearest,
  isExpectedNetworkNoise,
  classifyTileError,
  shouldShowGeoLink,
  buildWalkingDirectionsUrl,
  bboxesIntersect,
  extractTrailingStateCode,
  createQueueState,
  buildCellsForBounds,
  shouldSkipCellEntry,
  canScheduleFollowupBatch,
  createFollowupBatchScheduler,
  recordCompletedSubBox,
  cancelQueuedCells,
  cancelCoveredCellsInQueue,
  enqueueCellEntries,
  beginActiveCell,
  settleActiveCell,
  OVERPASS_ENDPOINTS,
  loadStickyMirrorIndex,
  saveStickyMirrorIndex,
  createOverpassMirrorState,
  getAvailableOverpassMirrors,
  getEarliestOverpassRetryMs,
  relaxOverpassCooldownsForManualAction,
  isFailoverEligibleError,
  isExpectedExhaustionError,
  shouldLogCellFetchError,
  formatOverpassBackoffMessage,
  buildOverpassQuery,
  buildCenterSubBox,
  buildSubBoxCellId,
  computeAdaptiveRetryCell,
  recordOverpassFailure,
  recordOverpassSuccess,
  resetOverpassMirrorState,
  fetchOverpassWithFailover
} from '../main.js';
import { SNAPSHOT_REGIONS } from '../scripts/snapshot-regions.mjs';
import {
  SNAPSHOT_OVERPASS_ENDPOINTS,
  SNAPSHOT_USER_AGENT,
  resolveSnapshotEndpoints,
  formatNetworkError,
  fetchOverpassTile,
  chunkBBox,
  serializeSnapshotItem,
  normalizeSnapshotItems,
  validateOverpassPayload,
  runSnapshotBuild
} from '../scripts/build-snapshots.mjs';

test('classification, deduplication, and escaping', () => {
  assert.equal(classifyFeature({ amenity: 'waste_basket' }), 'trash');
  assert.equal(classifyFeature({ amenity: 'recycling' }), 'recycling');
  assert.equal(classifyFeature({ amenity: 'waste_disposal' }), 'waste_disposal');
  assert.equal(classifyFeature({ amenity: 'vending_machine', vending: 'excrement_bags' }), 'bag');
  assert.equal(classifyFeature({ vending: 'excrement_bags' }), 'bag');
  assert.equal(classifyFeature({ 'vending:excrement_bags': 'yes' }), 'bag');
  assert.equal(CATEGORY_META.recycling.plural, 'recycling bins');
  assert.equal(featureKey({ properties: { '@id': 'node/42' } }), 'node/42');
  assert.equal(featureKey({ geometry: { coordinates: [-71.057, 42.3601] } }), 'xy:-7105700:4236010');

  const md = mergeDedup(
    [{ properties: { '@id': 'node/1' } }],
    [{ properties: { '@id': 'node/1', name: 'Updated' } }, { properties: { '@id': 'node/2' } }]
  );
  assert.equal(md.added, 1);
  assert.equal(md.merged.length, 2);
  assert.equal(escapeHtml('<script>"&\''), '&lt;script&gt;&quot;&amp;&#39;');
  assert.equal(slugify('Boston, MA'), 'bostonma');
});

test('Damerau-Levenshtein fuzzy ranking and strict rejection', () => {
  assert.equal(damerauLevenshtein('bosotn', 'boston'), 1);
  assert.equal(damerauLevenshtein('sanfransico', 'sanfrancisco'), 2);
  assert.equal(damerauLevenshtein('chciago', 'chicago'), 1);

  assert.equal(rankPlaces('Boston')[0].place.name, 'Boston, MA');
  assert.equal(rankPlaces('Boston')[0].score, 400);

  const bosTypo = rankPlaces('bosotn');
  assert.equal(bosTypo[0].place.name, 'Boston, MA');
  assert.ok(bosTypo[0].score >= 215 && bosTypo[0].score < 390);

  const sfTypo = rankPlaces('san fransico');
  assert.equal(sfTypo[0].place.name, 'San Francisco, CA');
  assert.ok(sfTypo[0].score >= 215 && sfTypo[0].score < 390);

  const nyTypo = rankPlaces('new yrk');
  assert.equal(nyTypo[0].place.name, 'New York City, NY');
  assert.ok(nyTypo[0].score >= 215 && nyTypo[0].score < 390);

  assert.equal(rankPlaces('dtla')[0].place.name, 'Los Angeles, CA');
  assert.equal(rankPlaces('phila')[0].place.name, 'Philadelphia, PA');
  assert.equal(rankPlaces('salt lake')[0].place.name, 'Salt Lake City, UT');

  assert.equal(rankPlaces('zxqjvkwp').length, 0);
  assert.equal(rankPlaces('asdfghjkl').length, 0);
  assert.equal(rankPlaces('bostxx').length, 0);
  assert.equal(rankPlaces('new zzz').length, 0);
  assert.equal(rankPlaces('boston common').length, 0);
  assert.equal(rankPlaces('portland me').length, 0);
  assert.equal(rankPlaces('portland or')[0].place.name, 'Portland, OR');
});

test('Photon parsing, relevance gating, and suggestion dedupe', () => {
  const parsed = parsePhotonFeatures({
    features: [
      {
        geometry: { coordinates: [-71.057, 42.3601] },
        properties: { name: 'Boston', state: 'Massachusetts', country: 'United States', countrycode: 'US', extent: [-71.2, 42.2, -70.9, 42.5] }
      },
      {
        geometry: { coordinates: [-71.06, 42.35] },
        properties: { housenumber: '123', street: 'Main St', city: 'Boston', state: 'Massachusetts', country: 'United States', countrycode: 'US', postcode: '02108' }
      },
      {
        geometry: { coordinates: [10.0, 50.0] },
        properties: { name: 'Randomdorf', country: 'Germany', countrycode: 'DE' }
      },
      {
        geometry: { coordinates: [-70.2568, 43.6591] },
        properties: { name: 'Portland', state: 'Maine', country: 'United States', countrycode: 'US' }
      },
      {
        geometry: { coordinates: [0.1218, 52.2053] },
        properties: { name: 'Cambridge', state: 'England', country: 'United Kingdom', countrycode: 'GB' }
      }
    ]
  });

  assert.equal(parsed.length, 5);
  assert.equal(parsed[0].countrycode, 'us');
  assert.equal(parsed[1].postcode, '02108');
  assert.ok(isPhotonResultRelevant('Boston', parsed[0]));
  assert.ok(scorePhotonResult('123 Main St Boston', parsed[1]).exact);
  assert.ok(isPhotonResultRelevant('02108', parsed[1]));
  assert.equal(isPhotonResultRelevant('zxqjvkwp', parsed[2]), false);
  assert.equal(isPhotonResultRelevant('portland or', parsed[3]), false);
  assert.ok(isPhotonResultRelevant('portland me', parsed[3]));
  assert.equal(isPhotonResultRelevant('cambridge ma', parsed[4]), false);
  assert.equal(isPhotonResultRelevant('boston common', parsed[0]), false);

  const dedupedBos = dedupeSuggestions(
    [{ place: { name: 'Boston, MA', center: [-71.057, 42.3601] }, score: 400 }],
    [parsed[0]]
  );
  assert.equal(dedupedBos.length, 1);

  const dedupedPort = dedupeSuggestions(
    [{ place: { name: 'Portland, OR', center: [-122.6765, 45.5234] }, score: 400 }],
    [parsed[3]]
  );
  assert.equal(dedupedPort.length, 2);
});

test('distance, accuracy, geometry, and cache helpers', () => {
  assert.equal(formatDistance(100, 'metric'), '100 m');
  assert.equal(formatDistance(2400, 'metric'), '2.4 km');
  assert.equal(formatDistance(100, 'imperial'), '328 ft');
  assert.equal(formatDistance(1609.344, 'imperial'), '1.0 mi');
  assert.equal(formatDistance(20000, 'imperial'), '12 mi');
  assert.equal(formatAccuracy(10, 'metric'), '10 m');
  assert.equal(formatAccuracy(10, 'imperial'), '33 ft');
  assert.ok(haversineMeters([-71.057, 42.3601], [-71.059, 42.362]) > 200);

  const poly = buildCirclePolygon([-71.05, 42.36], 50);
  assert.equal(poly.geometry.type, 'Polygon');
  assert.equal(poly.geometry.coordinates[0].length, 37);

  const pruned = pruneExpiredCells({ a: 1000, b: 9500 }, 10000, 2000);
  assert.deepEqual(pruned.activeCells, { b: 9500 });
  assert.ok(pruned.expiredIds.has('a'));

  const trimmed = trimFeatureListToBudget(
    [
      { properties: { '@id': '1', __cell: 'a' } },
      { properties: { '@id': '2', __cell: 'b' } },
      { properties: { '@id': '3', __cell: 'b' } }
    ],
    new Map([['a', 1]]),
    2
  );
  assert.equal(trimmed.features.length, 2);
  assert.equal(trimmed.cells.has('a'), false);
});

test('viewport counts, nearest sorting, offline noise, and geo link detection', () => {
  const sampleBins = [
    { properties: { '@id': '1', __class: 'trash' }, geometry: { coordinates: [-71.057, 42.3601] } },
    { properties: { '@id': '2', __class: 'recycling' }, geometry: { coordinates: [-71.058, 42.3605] } },
    { properties: { '@id': '3', __class: 'trash' }, geometry: { coordinates: [-71.2, 42.5] } },
    { properties: { '@id': '4', __class: 'bag' }, geometry: { coordinates: [-122.33, 47.6] } }
  ];
  const viewBounds = { west: -71.08, south: 42.34, east: -71.03, north: 42.38 };

  assert.deepEqual(countByCategoryInBounds(sampleBins, viewBounds), {
    all: 2, trash: 1, recycling: 1, waste_disposal: 0, bag: 0, other: 0
  });

  const nearestAll = filterAndSortNearest(sampleBins, 'all', [-71.0571, 42.3601], viewBounds);
  assert.equal(nearestAll.items.length, 2);
  assert.equal(nearestAll.usingFallback, false);
  assert.equal(nearestAll.items[0].feature.properties['@id'], '1');

  const nearestBag = filterAndSortNearest(sampleBins, 'bag', [-71.0571, 42.3601], viewBounds);
  assert.equal(nearestBag.items.length, 0);
  assert.equal(nearestBag.totalAllInBounds, 2);
  assert.equal(nearestBag.totalCachedForFilter, 1);

  const fallback = filterAndSortNearest(sampleBins, 'trash', [-71.2, 42.5], { west: -71.0, south: 42.0, east: -70.9, north: 42.1 });
  assert.equal(fallback.usingFallback, true);
  assert.equal(fallback.items[0].feature.properties['@id'], '3');

  assert.equal(isExpectedNetworkNoise({ name: 'AbortError' }, true), true);
  assert.equal(isExpectedNetworkNoise({ message: 'Failed to fetch' }, false), true);
  assert.equal(isExpectedNetworkNoise({ status: 503, message: 'Offline' }, true), true);
  assert.equal(isExpectedNetworkNoise({ status: 503, message: 'Service Unavailable' }, true), false);
  assert.equal(isExpectedNetworkNoise({ status: 500, message: 'Internal Server Error' }, true), false);

  assert.equal(shouldShowGeoLink({ userAgentData: { mobile: true } }, null), true);
  assert.equal(shouldShowGeoLink({ userAgentData: { mobile: false } }, null), false);
  assert.equal(shouldShowGeoLink({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64)', maxTouchPoints: 0 }, { matchMedia: () => ({ matches: false }) }), false);
  assert.equal(shouldShowGeoLink({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)', maxTouchPoints: 5 }, { matchMedia: () => ({ matches: true }) }), true);

  assert.equal(
    buildWalkingDirectionsUrl(42.362, -71.059),
    'https://www.google.com/maps/dir/?api=1&destination=42.362,-71.059&travelmode=walking'
  );
  assert.equal(
    buildWalkingDirectionsUrl('42.36&x=1', '-71.05'),
    'https://www.google.com/maps/dir/?api=1&destination=42.36%26x%3D1,-71.05&travelmode=walking'
  );
});

test('bboxesIntersect accepts array and object bounds shapes', () => {
  const cell = [-71.2, 42.2, -71.0, 42.4];
  assert.equal(bboxesIntersect(cell, [-71.3, 42.1, -71.1, 42.3]), true);
  assert.equal(bboxesIntersect(cell, { west: -71.3, south: 42.1, east: -71.1, north: 42.3 }), true);
  assert.equal(bboxesIntersect({ west: -71.2, south: 42.2, east: -71.0, north: 42.4 }, [-71.15, 42.25, -70.9, 42.5]), true);
  assert.equal(bboxesIntersect(cell, [-72.5, 42.2, -72.0, 42.4]), false);
  assert.equal(bboxesIntersect(cell, { west: -71.2, south: 43.0, east: -71.0, north: 43.2 }), false);
  assert.equal(bboxesIntersect(cell, null), false);
  assert.equal(bboxesIntersect(cell, [-71.2, 42.2, NaN, 42.4]), false);
});

test('extractTrailingStateCode ignores street suffixes and directional tokens', () => {
  for (const suffix of ['ct', 'ne', 'nw', 'se', 'sw', 'st', 'rd', 'ave', 'blvd', 'dr', 'ln', 'pl', 'way', 'CT', 'NE']) {
    assert.equal(extractTrailingStateCode(['main', suffix]), '', `Expected '${suffix}' to be excluded`);
  }
  assert.equal(extractTrailingStateCode(['portland', 'or']), 'or');
  assert.equal(extractTrailingStateCode(['portland', 'me']), 'me');
  assert.equal(extractTrailingStateCode(['cambridge', 'MA']), 'ma');
  assert.equal(extractTrailingStateCode(['downtown', 'la']), '');
  assert.equal(extractTrailingStateCode(['walk', 'in']), '');
  assert.equal(extractTrailingStateCode(['ma']), '');

  const maCourt = { name: '123 Main Ct', streetLine: '123 Main Ct', subtitle: 'Boston, Massachusetts, United States', state: 'Massachusetts', countrycode: 'us' };
  const dcAveNe = { name: '1600 Pennsylvania Ave NE', streetLine: '1600 Pennsylvania Ave NE', subtitle: 'Washington, District of Columbia, United States', state: 'District of Columbia', countrycode: 'us' };
  assert.equal(isPhotonResultRelevant('123 Main Ct', maCourt), true);
  assert.equal(isPhotonResultRelevant('1600 Pennsylvania Ave NE', dcAveNe), true);
});

test('street-address scoring strips unit designators and following identifiers', () => {
  const building = {
    name: '123 Main St',
    streetLine: '123 Main St',
    subtitle: 'Boston, Massachusetts, United States',
    state: 'Massachusetts',
    countrycode: 'us',
    postcode: '02108'
  };
  const queries = [
    '123 Main St Apt 12',
    '123 Main St, Apt. #12B, Boston, MA',
    '123 Main St Suite 400',
    '123 Main St Ste 2B',
    '123 Main St Unit B',
    '123 Main St Bldg 3 Apt 12',
    '123 Main St Fl 2',
    '123 Main St Floor 5',
    '123 Main St #4',
    '123 Main St, # 4B, Boston, MA',
    '123 Main St Apt 12-A',
    '123 Main St Unit CA'
  ];
  for (const query of queries) {
    const scored = scorePhotonResult(query, building);
    assert.equal(scored.isStreetAddress, true, `Expected street address match for '${query}'`);
    assert.equal(scored.exact, true, `Expected exact match for '${query}'`);
    assert.equal(isPhotonResultRelevant(query, building), true, `Expected relevance for '${query}'`);
  }

  // Ensure explicit mismatched states and different streets remain rejected.
  assert.equal(isPhotonResultRelevant('123 Main St Apt 12, CA', building), false);
  assert.equal(isPhotonResultRelevant('123 Oak St Apt 12', building), false);
});

test('queue coordinator handles repeat searches, rapid re-queue, bounds filtering, and generation bumps', () => {
  const boston = { id: 'bos:0', bbox: [-71.1, 42.3, -71.0, 42.4] };
  const bostonAdj = { id: 'bos:1', bbox: [-71.0, 42.3, -70.9, 42.4] };
  const seattle = { id: 'sea:0', bbox: [-122.4, 47.55, -122.3, 47.65] };

  // Repeat search in the same area keeps the active fetch and avoids duplicate enqueue.
  const state = createQueueState();
  const c1 = new AbortController();
  assert.equal(enqueueCellEntries(state, [boston, bostonAdj], { prioritize: true, force: false }), 2);
  const first = state.queue.shift();
  const tok1 = beginActiveCell(state, first, c1);
  assert.equal(tok1.id, 'bos:0');
  assert.equal(tok1.force, false);

  const repeatRes = cancelQueuedCells(state, {
    includeForced: true,
    abortActive: true,
    keepCellIds: new Set(['bos:0', 'bos:1'])
  });
  assert.deepEqual(repeatRes, { keptActive: true, abortedActive: false });
  assert.equal(c1.signal.aborted, false);
  assert.equal(tok1.force, true);
  assert.equal(state.activeToken, tok1);
  assert.equal(state.requestedCells.has('bos:0'), true);
  assert.equal(enqueueCellEntries(state, [boston, bostonAdj], { prioritize: true, force: true }), 1);
  assert.equal(state.queue.length, 1);
  assert.equal(state.queue[0].id, 'bos:1');

  // Rapid Boston -> Seattle -> Boston before tok1 settles never drops replacement bos:0.
  const c2 = new AbortController();
  const seaRes = cancelQueuedCells(state, {
    includeForced: true,
    abortActive: true,
    keepCellIds: new Set(['sea:0'])
  });
  assert.deepEqual(seaRes, { keptActive: false, abortedActive: true });
  assert.equal(c1.signal.aborted, true);
  assert.equal(tok1.aborted, true);
  assert.equal(state.requestedCells.has('bos:0'), false);
  assert.equal(state.activeToken, null);
  assert.equal(enqueueCellEntries(state, [seattle], { prioritize: true, force: true }), 1);
  const tok2 = beginActiveCell(state, state.queue.shift(), c2);

  const c3 = new AbortController();
  cancelQueuedCells(state, {
    includeForced: true,
    abortActive: true,
    keepCellIds: new Set(['bos:0'])
  });
  assert.equal(c2.signal.aborted, true);
  assert.equal(enqueueCellEntries(state, [boston], { prioritize: true, force: true }), 1);
  const tok3 = beginActiveCell(state, state.queue.shift(), c3);

  assert.equal(settleActiveCell(state, tok1), false);
  assert.equal(settleActiveCell(state, tok2), false);
  assert.equal(state.activeToken, tok3);
  assert.equal(state.requestedCells.has('bos:0'), true);
  assert.equal(c3.signal.aborted, false);

  assert.equal(settleActiveCell(state, tok3), true);
  assert.equal(state.activeToken, null);
  assert.equal(state.requestedCells.has('bos:0'), false);

  // moveend with includeForced: false keeps forced fetches outside keepBounds,
  // keeps non-forced fetches intersecting keepBounds, and aborts non-forced fetches outside keepBounds.
  const forcedState = createQueueState();
  const fc = new AbortController();
  enqueueCellEntries(forcedState, [boston], { prioritize: true, force: true });
  beginActiveCell(forcedState, forcedState.queue.shift(), fc);
  cancelQueuedCells(forcedState, { includeForced: false, keepBounds: seattle.bbox });
  assert.equal(fc.signal.aborted, false);
  assert.ok(forcedState.activeToken);

  const panState = createQueueState();
  const pc = new AbortController();
  enqueueCellEntries(panState, [boston], { prioritize: true, force: false });
  beginActiveCell(panState, panState.queue.shift(), pc);
  cancelQueuedCells(panState, { includeForced: false, keepBounds: { west: -71.05, south: 42.32, east: -70.95, north: 42.38 } });
  assert.equal(pc.signal.aborted, false);
  cancelQueuedCells(panState, { includeForced: false, keepBounds: seattle.bbox });
  assert.equal(pc.signal.aborted, true);
  assert.equal(panState.activeToken, null);

  // Generation bump on cache clear prevents stale token settlement from mutating replacement state.
  const clearState = createQueueState();
  const oldCtrl = new AbortController();
  enqueueCellEntries(clearState, [boston], { prioritize: true, force: true });
  const oldTok = beginActiveCell(clearState, clearState.queue.shift(), oldCtrl);
  clearState.generation += 1;
  cancelQueuedCells(clearState, { includeForced: true, abortActive: true });
  assert.equal(oldCtrl.signal.aborted, true);
  enqueueCellEntries(clearState, [boston], { prioritize: true, force: true });
  const newTok = beginActiveCell(clearState, clearState.queue.shift(), new AbortController());
  assert.equal(settleActiveCell(clearState, oldTok), false);
  assert.equal(clearState.activeToken, newTok);
  assert.equal(clearState.requestedCells.has('bos:0'), true);
});

test('single-character street names are preserved and matched strictly', () => {
  const kStreet = {
    name: '1600 K St NW',
    streetLine: '1600 K St NW',
    subtitle: 'Washington, District of Columbia, United States',
    state: 'District of Columbia',
    countrycode: 'us'
  };
  const mStreet = {
    name: '1600 M St NW',
    streetLine: '1600 M St NW',
    subtitle: 'Washington, District of Columbia, United States',
    state: 'District of Columbia',
    countrycode: 'us'
  };

  for (const query of ['1600 K St NW', '1600 K St', '1600 K St NW, Apt 5', '1600 K St NW Washington DC']) {
    const scored = scorePhotonResult(query, kStreet);
    assert.equal(scored.isStreetAddress, true, `Expected street match for '${query}'`);
    assert.equal(scored.exact, true, `Expected exact match for '${query}'`);
    assert.equal(isPhotonResultRelevant(query, kStreet), true, `Expected relevance for '${query}'`);
  }

  assert.equal(isPhotonResultRelevant('1600 M St NW', kStreet), false);
  assert.equal(isPhotonResultRelevant('1600 K St NW Washington DC', mStreet), false);
  assert.equal(isPhotonResultRelevant('1600 4 St', { name: '1600 4 St', streetLine: '1600 4 St', state: 'DC', countrycode: 'us' }), false);
});

test('dedupeSuggestions keeps distinct nearby branches with different addresses', () => {
  const branchA = {
    name: 'Starbucks',
    streetLine: '100 Main St',
    subtitle: '100 Main St, Boston, Massachusetts, United States',
    state: 'Massachusetts',
    postcode: '02108',
    center: [-71.057, 42.3601]
  };
  const branchB = {
    name: 'Starbucks',
    streetLine: '250 Boylston St',
    subtitle: '250 Boylston St, Boston, Massachusetts, United States',
    state: 'Massachusetts',
    postcode: '02116',
    center: [-71.069, 42.352]
  };
  assert.equal(dedupeSuggestions([{ place: branchA, score: 300 }], [branchB]).length, 2);

  // Adjacent storefronts with explicit housenumber/street fields stay distinct.
  const adjacentA = { name: 'Cafe', housenumber: '100', street: 'Main St', state: 'Massachusetts', center: [-71.0570, 42.3601] };
  const adjacentB = { name: 'Cafe', housenumber: '102', street: 'Main St', state: 'Massachusetts', center: [-71.05715, 42.3601] };
  assert.equal(dedupeSuggestions([{ place: adjacentA, score: 300 }], [adjacentB]).length, 2);

  // Same normalized address within 1 km collapses even with suffix variation.
  const sameBranchAlt = {
    name: 'Starbucks',
    streetLine: '100 Main Street',
    state: 'Massachusetts',
    postcode: '02108',
    center: [-71.05715, 42.3601]
  };
  assert.equal(dedupeSuggestions([{ place: branchA, score: 300 }], [sameBranchAlt]).length, 1);

  // Same streetLine in different postcodes within 15 km stays distinct.
  const otherZip = {
    name: 'Starbucks',
    streetLine: '100 Main St',
    state: 'Massachusetts',
    postcode: '02139',
    center: [-71.095, 42.365]
  };
  assert.equal(dedupeSuggestions([{ place: branchA, score: 300 }], [otherZip]).length, 2);

  // Asymmetric address: kept distinct at ~400 m, collapsed when overlapping (< 50 m).
  const noAddrFar = { name: 'Starbucks', state: 'Massachusetts', center: [-71.057, 42.3637] };
  const noAddrNear = { name: 'Starbucks', state: 'Massachusetts', center: [-71.0571, 42.3602] };
  assert.equal(dedupeSuggestions([{ place: branchA, score: 300 }], [noAddrFar]).length, 2);
  assert.equal(dedupeSuggestions([{ place: branchA, score: 300 }], [noAddrNear]).length, 1);

  // Local city preset still collapses with Photon city result, not with a nearby addressed venue.
  const bostonPreset = { name: 'Boston, MA', subtitle: 'Back Bay & Beacon Hill', center: [-71.057, 42.3601] };
  const bostonCity = { name: 'Boston', state: 'Massachusetts', center: [-71.059, 42.358] };
  const bostonVenue = { name: 'Boston', streetLine: '100 State St', state: 'Massachusetts', center: [-71.055, 42.359] };
  assert.equal(dedupeSuggestions([{ place: bostonPreset, score: 400 }], [bostonCity]).length, 1);
  assert.equal(dedupeSuggestions([{ place: bostonPreset, score: 400 }], [bostonVenue]).length, 2);
});

test('Overpass mirror selection, cooldown caps, manual relaxation, sticky index, and reset', () => {
  assert.deepEqual(OVERPASS_ENDPOINTS, [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.private.coffee/api/interpreter'
  ]);

  const endpoints = ['https://m1.example/api', 'https://m2.example/api', 'https://m3.example/api'];
  const state = createOverpassMirrorState(endpoints);
  const t0 = 100000;
  assert.deepEqual(getAvailableOverpassMirrors(state, t0), endpoints);
  assert.equal(getEarliestOverpassRetryMs(state, t0), 0);

  // 429 honors Retry-After (capped at 60s) and rotates starting mirror.
  const d1 = recordOverpassFailure(state, endpoints[0], { status: 429, retryAfterMs: 12000 }, t0);
  assert.equal(d1, 12000);
  assert.deepEqual(getAvailableOverpassMirrors(state, t0 + 5000), [endpoints[1], endpoints[2]]);

  // Connection refusal starts at 20s and caps at 60s.
  const connErr = new TypeError('Failed to fetch');
  connErr.cause = { code: 'ECONNREFUSED' };
  assert.equal(recordOverpassFailure(state, endpoints[1], connErr, t0), 20000);
  assert.equal(recordOverpassFailure(state, endpoints[1], connErr, t0 + 20000), 40000);
  assert.equal(recordOverpassFailure(state, endpoints[1], connErr, t0 + 60000), 60000);
  assert.equal(recordOverpassFailure(state, endpoints[1], connErr, t0 + 120000), 60000);
  assert.deepEqual(getAvailableOverpassMirrors(state, t0 + 5000), [endpoints[2]]);

  // Timeout / 504 starts at 8s and caps at 30s.
  assert.equal(recordOverpassFailure(state, endpoints[2], { name: 'AbortError', timedOut: true }, t0), 8000);
  assert.equal(recordOverpassFailure(state, endpoints[2], { status: 504 }, t0 + 8000), 16000);
  assert.equal(recordOverpassFailure(state, endpoints[2], { status: 408 }, t0 + 24000), 30000);
  assert.equal(recordOverpassFailure(state, endpoints[2], { status: 504 }, t0 + 54000), 30000);
  assert.deepEqual(getAvailableOverpassMirrors(state, t0 + 1000), []);
  assert.equal(getEarliestOverpassRetryMs(state, t0 + 1000), 11000);

  // 429 without Retry-After starts at 15s and caps at 60s; Retry-After > 60s clamps to 60s.
  const rlState = createOverpassMirrorState(['https://rl.example/api']);
  assert.equal(recordOverpassFailure(rlState, 'https://rl.example/api', { status: 429 }, t0), 15000);
  assert.equal(recordOverpassFailure(rlState, 'https://rl.example/api', { status: 429 }, t0), 30000);
  assert.equal(recordOverpassFailure(rlState, 'https://rl.example/api', { status: 429 }, t0), 60000);
  assert.equal(recordOverpassFailure(rlState, 'https://rl.example/api', { status: 429 }, t0), 60000);
  assert.equal(recordOverpassFailure(rlState, 'https://rl.example/api', { status: 429, retryAfterMs: 180000 }, t0), 60000);

  // Manual retry relaxation refuses mirrors cooled < 5s and unlocks mirrors cooled >= 5s.
  const relaxState = createOverpassMirrorState(['https://a.example/api', 'https://b.example/api']);
  recordOverpassFailure(relaxState, 'https://a.example/api', { status: 504 }, 10000);
  recordOverpassFailure(relaxState, 'https://b.example/api', connErr, 10000);
  assert.equal(relaxOverpassCooldownsForManualAction(relaxState, { minElapsedMs: 5000, now: 14999 }), false);
  assert.equal(relaxOverpassCooldownsForManualAction(relaxState, { minElapsedMs: 5000, now: 15000 }), true);
  assert.deepEqual(getAvailableOverpassMirrors(relaxState, 15000), ['https://a.example/api', 'https://b.example/api']);

  // Once mirror 1 cooldown expires it becomes available again; success clears failure tracking and invokes onHealthy.
  assert.deepEqual(getAvailableOverpassMirrors(state, t0 + 12000), [endpoints[0]]);
  let healthyIdx = -1;
  recordOverpassSuccess(state, endpoints[0], { onHealthy: (idx) => { healthyIdx = idx; } });
  assert.equal(healthyIdx, 0);
  assert.equal(state.failures.has(endpoints[0]), false);
  assert.equal(state.cooldownUntil.has(endpoints[0]), false);
  assert.equal(state.lastFailureAt.has(endpoints[0]), false);

  resetOverpassMirrorState(state);
  assert.equal(state.nextIndex, 0);
  assert.deepEqual(getAvailableOverpassMirrors(state, t0), endpoints);

  // Sticky mirror sessionStorage persistence validates index and age, and ignores throwing storage.
  const mem = new Map();
  const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  saveStickyMirrorIndex(storage, 1, t0);
  assert.equal(loadStickyMirrorIndex(storage, 2, t0 + 1000), 1);
  assert.equal(loadStickyMirrorIndex(storage, 2, t0 + 1000 * 60 * 31), 0);
  assert.equal(loadStickyMirrorIndex(storage, 1, t0 + 1000), 0);
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  saveStickyMirrorIndex(broken, 1, t0);
  assert.equal(loadStickyMirrorIndex(broken, 2, t0), 0);

  assert.equal(isFailoverEligibleError({ status: 429 }), true);
  assert.equal(isFailoverEligibleError({ status: 503 }), true);
  assert.equal(isFailoverEligibleError({ status: 400 }), false);
  assert.equal(isFailoverEligibleError({ name: 'AbortError' }), false);
  assert.equal(isFailoverEligibleError({ name: 'AbortError', timedOut: true }), true);
  assert.equal(isFailoverEligibleError({ message: 'net::ERR_CONNECTION_REFUSED' }), true);
  assert.equal(isFailoverEligibleError({ isInvalidPayload: true }), true);

  assert.equal(isExpectedExhaustionError({ status: 429 }), true);
  assert.equal(isExpectedExhaustionError({ status: 504 }), true);
  assert.equal(isExpectedExhaustionError({ status: 408 }), true);
  assert.equal(isExpectedExhaustionError({ name: 'AbortError', timedOut: true }), true);
  assert.equal(isExpectedExhaustionError({ message: 'net::ERR_CONNECTION_REFUSED' }), true);
  assert.equal(isExpectedExhaustionError({ status: 500 }), false);
  assert.equal(isExpectedExhaustionError({ status: 400 }), false);

  assert.equal(shouldLogCellFetchError({ status: 429 }), false);
  assert.equal(shouldLogCellFetchError({ name: 'AbortError' }), false);
  assert.equal(shouldLogCellFetchError({ offline: true }), false);
  assert.equal(shouldLogCellFetchError({ allMirrorsUnavailable: true, allRateLimited: true }), false);
  assert.equal(shouldLogCellFetchError({ allMirrorsUnavailable: true, allExpectedFailures: true }), false);
  assert.equal(shouldLogCellFetchError({ allMirrorsUnavailable: true, coolingDown: true }), false);
  assert.equal(shouldLogCellFetchError({ allMirrorsUnavailable: true, allRateLimited: false, allExpectedFailures: false }), true);
  assert.equal(shouldLogCellFetchError({ status: 400 }), true);
  assert.equal(shouldLogCellFetchError({ status: 500 }), true);
});

test('compact merged Overpass QL covers all 4 bin categories and adaptive sub-box shrinks on 504/timeout', () => {
  const q = buildOverpassQuery([-71.08, 42.34, -71.04, 42.38], 12, 4194304);
  assert.ok(q.startsWith('[out:json][timeout:12][maxsize:4194304][bbox:42.34,-71.08,42.38,-71.04];'), q);
  assert.ok(q.endsWith('out body qt;'), q);
  assert.equal((q.match(/\[bbox:/g) || []).length, 1);

  const amenityMatch = q.match(/node\["amenity"~"([^"]+)"\];/);
  const vendingMatch = q.match(/node\["vending"~"([^"]+)"\];/);
  assert.ok(amenityMatch, q);
  assert.ok(vendingMatch, q);
  assert.ok(q.includes('node["vending:excrement_bags"="yes"];'), q);
  const amenityRe = new RegExp(amenityMatch[1]);
  const vendingRe = new RegExp(vendingMatch[1]);
  for (const val of ['waste_basket', 'recycling', 'waste_disposal']) {
    assert.equal(amenityRe.test(val), true, val);
  }
  assert.equal(amenityRe.test('bench'), false);
  for (const val of ['excrement_bags', 'dog_excrement_bags', 'dog_waste_bags', 'pet_waste_bags', 'waste_bags', 'drinks; excrement_bags']) {
    assert.equal(vendingRe.test(val), true, val);
  }
  assert.equal(vendingRe.test('drinks'), false);

  // Adaptive sub-box shrinks 0.04° -> 0.02° around viewport center (including near a cell edge).
  const cell = { id: '-1777:1058', bbox: [-71.08, 42.34, -71.04, 42.38], force: true, retries: 0 };
  const sub = buildCenterSubBox(cell.bbox, 0.02, [-71.055, 42.3401]);
  assert.ok(sub);
  assert.ok(Math.abs((sub[2] - sub[0]) - 0.02) < 1e-6);
  assert.ok(Math.abs((sub[3] - sub[1]) - 0.02) < 1e-6);
  assert.ok(sub[0] >= cell.bbox[0] && sub[2] <= cell.bbox[2]);
  assert.ok(sub[1] >= cell.bbox[1] && sub[3] <= cell.bbox[3]);
  assert.equal(buildCenterSubBox(sub, 0.02), null);

  const retrySub = computeAdaptiveRetryCell(cell, { allMirrorsUnavailable: true, lastStatus: 504 }, [-71.055, 42.361]);
  assert.equal(retrySub.isSubBox, true);
  assert.equal(retrySub.parentId, cell.id);
  assert.equal(retrySub.id, buildSubBoxCellId(cell.id, retrySub.bbox));
  assert.notEqual(retrySub.id, cell.id);
  assert.ok(retrySub.id.startsWith(`${cell.id}:sub:`));
  assert.equal(retrySub.retries, 1);
  assert.ok(Math.abs((retrySub.bbox[2] - retrySub.bbox[0]) - 0.02) < 1e-6);

  // Distinct sub-box ID never collides with parent cell ID in queue state and does not mark parent complete.
  const qState = createQueueState();
  assert.equal(enqueueCellEntries(qState, [cell], { prioritize: true }), 1);
  const parentToken = beginActiveCell(qState, qState.queue.shift(), new AbortController());
  settleActiveCell(qState, parentToken);
  assert.equal(enqueueCellEntries(qState, [retrySub], { prioritize: true, force: true }), 1);
  assert.equal(qState.requestedCells.has(retrySub.id), true);
  assert.equal(qState.requestedCells.has(cell.id), false);
  // Auto-enqueue (e.g. moveend) skips parent cell while its sub-box retry is queued.
  assert.equal(enqueueCellEntries(qState, [cell], { prioritize: true }), 0);

  const subToken = beginActiveCell(qState, qState.queue.shift(), new AbortController());
  // Auto-enqueue also skips parent cell while its sub-box retry is active.
  assert.equal(enqueueCellEntries(qState, [cell], { prioritize: true }), 0);
  // Repeat search targeting parent ID keeps the active sub-box running without double-fetching.
  assert.equal(cancelQueuedCells(qState, { includeForced: true, abortActive: true, keepCellIds: new Set([cell.id]) }).keptActive, true);
  settleActiveCell(qState, subToken);
  assert.equal(qState.requestedCells.has(retrySub.id), false);
  const t0 = 1000000;
  qState.completedCells.set(retrySub.id, t0);
  recordCompletedSubBox(qState, cell.id, retrySub.bbox, t0);
  assert.equal(qState.completedCells.has(cell.id), false);

  // Auto-re-enqueue while centered inside the recent sub-box skips the parent cell (avoids immediate refetch loop).
  const insideCenter = [(retrySub.bbox[0] + retrySub.bbox[2]) / 2, (retrySub.bbox[1] + retrySub.bbox[3]) / 2];
  assert.equal(enqueueCellEntries(qState, [cell], { viewCenter: insideCenter, now: t0 + 1000 }), 0);

  // Panning to the unqueried portion of the parent 0.04° cell, waiting past hold, or forcing allows refetch.
  assert.equal(enqueueCellEntries(qState, [cell], { viewCenter: [-71.075, 42.375], now: t0 + 1000 }), 1);
  qState.queue.length = 0;
  qState.requestedCells.clear();
  assert.equal(enqueueCellEntries(qState, [cell], { viewCenter: insideCenter, now: t0 + 61000 }), 1);
  qState.queue.length = 0;
  qState.requestedCells.clear();
  recordCompletedSubBox(qState, cell.id, retrySub.bbox, t0);
  assert.equal(enqueueCellEntries(qState, [cell], { force: true, viewCenter: insideCenter, now: t0 + 1000 }), 1);

  // Already-shrunk sub-box does not loop or shrink again.
  assert.equal(computeAdaptiveRetryCell(retrySub, { allMirrorsUnavailable: true, lastStatus: 504 }), null);

  // Non-timeout mirror exhaustion still allows one regular retry.
  const retrySame = computeAdaptiveRetryCell(cell, { allMirrorsUnavailable: true, allRateLimited: true });
  assert.equal(retrySame.isSubBox, undefined);
  assert.equal(retrySame.retries, 1);
  assert.deepEqual(retrySame.bbox, cell.bbox);
});

test('buildCellsForBounds stays bounded on world-scale boxes and handles edge inputs', () => {
  const worldCells = buildCellsForBounds([-180, -85, 180, 85], [-71.057, 42.3601]);
  assert.equal(worldCells.length, 4);
  // Closest cell must be centered around Boston (-71.057, 42.3601).
  const [cw, cs, ce, cn] = worldCells[0].bbox;
  assert.ok(-71.057 >= cw && -71.057 <= ce, worldCells[0]);
  assert.ok(42.3601 >= cs && 42.3601 <= cn, worldCells[0]);

  const continental = buildCellsForBounds({ west: -130, south: 20, east: -60, north: 55 });
  assert.equal(continental.length, 4);

  assert.deepEqual(buildCellsForBounds(null), []);
  assert.deepEqual(buildCellsForBounds([NaN, 0, 1, 1]), []);
});

test('buildCellsForBounds excludes completed, requested, and sub-box-held cells before slicing', () => {
  const bostonWide = [-71.22, 42.27, -70.90, 42.45]; // 9 x 6 = 54 cells at 0.04°
  const center = [-71.06, 42.36];
  const all54 = buildCellsForBounds(bostonWide, center, { maxCells: 100 });
  assert.equal(all54.length, 54);

  const state = createQueueState();
  const skip = (cell) => shouldSkipCellEntry(state, cell, { force: false, viewCenter: center, now: 1000 });

  const batch1 = buildCellsForBounds(bostonWide, center, { shouldSkipCell: skip });
  assert.deepEqual(batch1.map((c) => c.id), all54.slice(0, 4).map((c) => c.id));

  // Mark batch 1 completed; batch 2 must advance to cells 5-8 rather than repeating 1-4.
  for (const cell of batch1) state.completedCells.set(cell.id, 1000);
  const batch2 = buildCellsForBounds(bostonWide, center, { shouldSkipCell: skip });
  assert.deepEqual(batch2.map((c) => c.id), all54.slice(4, 8).map((c) => c.id));

  // Mark batch 2 requested; batch 3 must advance to cells 9-12.
  for (const cell of batch2) state.requestedCells.add(cell.id);
  const batch3 = buildCellsForBounds(bostonWide, center, { shouldSkipCell: skip });
  assert.deepEqual(batch3.map((c) => c.id), all54.slice(8, 12).map((c) => c.id));

  // Sub-box-held parent is skipped before slicing on auto-fetch, but eligible when forced.
  const heldCell = batch3[0];
  const [hw, hs, he, hn] = heldCell.bbox;
  const heldCenter = [(hw + he) / 2, (hs + hn) / 2];
  recordCompletedSubBox(state, heldCell.id, heldCell.bbox, 1000);
  const skipAutoHeld = (cell) => shouldSkipCellEntry(state, cell, { force: false, viewCenter: heldCenter, now: 2000 });
  const skipForcedHeld = (cell) => shouldSkipCellEntry(state, cell, { force: true, viewCenter: heldCenter, now: 2000 });
  const autoWithoutHeld = buildCellsForBounds(bostonWide, center, { shouldSkipCell: skipAutoHeld });
  assert.equal(autoWithoutHeld.some((c) => c.id === heldCell.id), false);
  assert.deepEqual(autoWithoutHeld.map((c) => c.id), all54.slice(9, 13).map((c) => c.id));
  const forcedWithHeld = buildCellsForBounds(bostonWide, center, { shouldSkipCell: skipForcedHeld });
  assert.equal(forcedWithHeld[0].id, heldCell.id);

  // World-scale bounds with filtering remain capped to the 5x5 center window (25 cells total).
  const worldDone = new Set();
  let totalWorldPicked = 0;
  for (let i = 0; i < 10; i++) {
    const next = buildCellsForBounds([-180, -85, 180, 85], center, {
      shouldSkipCell: (c) => worldDone.has(c.id)
    });
    if (!next.length) break;
    next.forEach((c) => worldDone.add(c.id));
    totalWorldPicked += next.length;
  }
  assert.equal(totalWorldPicked, 25);
});

test('follow-up batch scheduler paces healthy views and stops on error, cooldown, zoom-out, or generation bump', () => {
  const base = {
    online: true,
    zoom: 13,
    minFetchZoom: 12,
    backoffUntilMs: 0,
    earliestMirrorRetryMs: 0,
    now: 5000,
    activeToken: null,
    queueLength: 0,
    hadError: false,
    expectedGen: 1,
    currentGen: 1,
    followupCount: 0,
    maxFollowupBatches: 3
  };
  assert.equal(canScheduleFollowupBatch(base), true);
  assert.equal(canScheduleFollowupBatch({ ...base, online: false }), false);
  assert.equal(canScheduleFollowupBatch({ ...base, zoom: 11.9 }), false);
  assert.equal(canScheduleFollowupBatch({ ...base, backoffUntilMs: 5001 }), false);
  assert.equal(canScheduleFollowupBatch({ ...base, earliestMirrorRetryMs: 250 }), false);
  assert.equal(canScheduleFollowupBatch({ ...base, activeToken: { id: 'a' } }), false);
  assert.equal(canScheduleFollowupBatch({ ...base, queueLength: 1 }), false);
  assert.equal(canScheduleFollowupBatch({ ...base, hadError: true }), false);
  assert.equal(canScheduleFollowupBatch({ ...base, expectedGen: 1, currentGen: 2 }), false);
  assert.equal(canScheduleFollowupBatch({ ...base, followupCount: 3 }), false);

  let nextId = 1;
  const timers = new Map();
  const scheduler = createFollowupBatchScheduler({
    delayMs: 600,
    maxBatches: 3,
    setTimer: (fn) => {
      const id = nextId++;
      timers.set(id, fn);
      return id;
    },
    clearTimer: (id) => {
      timers.delete(id);
    }
  });
  const fireAll = () => {
    const callbacks = [...timers.values()];
    timers.clear();
    callbacks.forEach((fn) => fn());
  };

  let currentGen = 1;
  let healthy = true;
  let fired = 0;

  // Schedules up to maxBatches (3), deduplicating concurrent schedule calls.
  for (let i = 0; i < 3; i++) {
    assert.equal(scheduler.schedule({
      canContinue: () => healthy,
      expectedGen: currentGen,
      getCurrentGen: () => currentGen,
      onFire: () => { fired += 1; }
    }), true);
    assert.equal(scheduler.schedule({
      canContinue: () => healthy,
      expectedGen: currentGen,
      getCurrentGen: () => currentGen,
      onFire: () => { fired += 1; }
    }), false);
    assert.equal(scheduler.isPending(), true);
    fireAll();
    assert.equal(scheduler.isPending(), false);
  }
  assert.equal(fired, 3);
  assert.equal(scheduler.getCount(), 3);
  assert.equal(scheduler.schedule({
    canContinue: () => healthy,
    expectedGen: currentGen,
    getCurrentGen: () => currentGen,
    onFire: () => { fired += 1; }
  }), false);

  // Resetting for a new view or Retry re-enables scheduling; mid-delay error prevents firing.
  scheduler.cancel({ resetCount: true });
  assert.equal(scheduler.getCount(), 0);
  assert.equal(scheduler.schedule({
    canContinue: () => healthy,
    expectedGen: currentGen,
    getCurrentGen: () => currentGen,
    onFire: () => { fired += 1; }
  }), true);
  healthy = false;
  fireAll();
  assert.equal(fired, 3);
  assert.equal(scheduler.getCount(), 0);

  // Mid-delay generation bump prevents firing.
  healthy = true;
  assert.equal(scheduler.schedule({
    canContinue: () => healthy,
    expectedGen: currentGen,
    getCurrentGen: () => currentGen,
    onFire: () => { fired += 1; }
  }), true);
  currentGen += 1;
  fireAll();
  assert.equal(fired, 3);
  assert.equal(scheduler.getCount(), 0);

  // Explicit cancel clears pending timer immediately.
  assert.equal(scheduler.schedule({
    canContinue: () => healthy,
    expectedGen: currentGen,
    getCurrentGen: () => currentGen,
    onFire: () => { fired += 1; }
  }), true);
  assert.equal(timers.size, 1);
  scheduler.cancel();
  assert.equal(timers.size, 0);
  assert.equal(scheduler.isPending(), false);
});

test('fetchOverpassWithFailover rotates on 429/network/timeout and suppresses expected exhaustions', async () => {
  const bbox = [-71.08, 42.34, -71.04, 42.38];
  const makeOk = (id, lat, lon) => ({
    ok: true,
    status: 200,
    headers: new Headers(),
    json: async () => ({ elements: [{ type: 'node', id, lat, lon, tags: { amenity: 'waste_basket' } }] })
  });
  const makeStatus = (status, retryAfter) => ({
    ok: false,
    status,
    headers: new Headers(retryAfter ? { 'Retry-After': String(retryAfter) } : {})
  });

  // Failover: 429 on mirror 1, ERR_CONNECTION_REFUSED on mirror 2, success on mirror 3.
  const mirrors = ['https://m1.example/api', 'https://m2.example/api', 'https://m3.example/api'];
  let now = 500000;
  const state = createOverpassMirrorState(mirrors);
  const seen = [];
  let capturedBody = '';
  let healthyIndex = -1;
  const features = await fetchOverpassWithFailover(bbox, {
    state,
    timeoutMs: 15000,
    nowFn: () => now,
    isOnline: () => true,
    onHealthy: (idx) => { healthyIndex = idx; },
    fetchImpl: async (url, init) => {
      seen.push(url);
      capturedBody = String(init?.body || '');
      if (url === mirrors[0]) return makeStatus(429, 20);
      if (url === mirrors[1]) {
        throw new TypeError('ERR_CONNECTION_REFUSED');
      }
      return makeOk(77, 42.3601, -71.0572);
    }
  });
  assert.deepEqual(seen, mirrors);
  assert.equal(healthyIndex, 2);
  const decodedBody = decodeURIComponent(capturedBody.replace(/\+/g, ' '));
  assert.ok(decodedBody.includes('[timeout:12]'), capturedBody);
  assert.ok(decodedBody.includes('[maxsize:4194304]'), capturedBody);
  assert.ok(decodedBody.includes('[bbox:42.34,-71.08,42.38,-71.04]'), capturedBody);
  assert.ok(decodedBody.includes('out body qt;'), capturedBody);
  assert.equal(features.length, 1);
  assert.equal(features[0].properties['@id'], 'node/77');

  // Subsequent fetch stays on healthy mirror 3 without probing cooled-down mirrors.
  const seen2 = [];
  let capturedBody2 = '';
  await fetchOverpassWithFailover(bbox, {
    state,
    timeoutMs: 12000,
    nowFn: () => now + 1000,
    isOnline: () => true,
    fetchImpl: async (url, init) => {
      seen2.push(url);
      capturedBody2 = String(init?.body || '');
      return makeOk(78, 42.3602, -71.0573);
    }
  });
  assert.deepEqual(seen2, [mirrors[2]]);
  assert.ok(decodeURIComponent(capturedBody2).includes('[timeout:9]'), capturedBody2);

  // Timeout on mirror 1 fails over to mirror 2 without aborting parent controller.
  const timeoutState = createOverpassMirrorState();
  const timeoutCalls = [];
  const timeoutRes = await fetchOverpassWithFailover(bbox, {
    state: timeoutState,
    timeoutMs: 15,
    nowFn: () => now,
    isOnline: () => true,
    fetchImpl: async (url, opts) => {
      timeoutCalls.push(url);
      if (url === OVERPASS_ENDPOINTS[0]) {
        return new Promise((_, reject) => {
          opts.signal.addEventListener('abort', () => {
            const err = new Error('The operation was aborted.');
            err.name = 'AbortError';
            reject(err);
          }, { once: true });
        });
      }
      return makeOk(88, 42.361, -71.058);
    }
  });
  assert.deepEqual(timeoutCalls, [OVERPASS_ENDPOINTS[0], OVERPASS_ENDPOINTS[1]]);
  assert.equal(timeoutRes[0].properties['@id'], 'node/88');

  // Mixed 429 + 504 exhaustion is marked allExpectedFailures so console warning is suppressed.
  const expectedState = createOverpassMirrorState();
  await assert.rejects(
    () => fetchOverpassWithFailover(bbox, {
      state: expectedState,
      nowFn: () => now,
      isOnline: () => true,
      fetchImpl: async (url) => url === OVERPASS_ENDPOINTS[0] ? makeStatus(429, 10) : makeStatus(504)
    }),
    (err) => err.allMirrorsUnavailable === true &&
      err.allRateLimited === false &&
      err.allExpectedFailures === true &&
      shouldLogCellFetchError(err) === false
  );

  // Exhaustion containing HTTP 500 remains loggable.
  const serverErrState = createOverpassMirrorState();
  await assert.rejects(
    () => fetchOverpassWithFailover(bbox, {
      state: serverErrState,
      nowFn: () => now,
      isOnline: () => true,
      fetchImpl: async (url) => url === OVERPASS_ENDPOINTS[0] ? makeStatus(429, 10) : makeStatus(500)
    }),
    (err) => err.allMirrorsUnavailable === true &&
      err.allExpectedFailures === false &&
      shouldLogCellFetchError(err) === true
  );

  // All mirrors returning 429 yields allMirrorsUnavailable + allRateLimited + shortest Retry-After.
  const rlState = createOverpassMirrorState();
  await assert.rejects(
    () => fetchOverpassWithFailover(bbox, {
      state: rlState,
      nowFn: () => now,
      isOnline: () => true,
      fetchImpl: async (url) => makeStatus(429, url === OVERPASS_ENDPOINTS[1] ? 10 : 60)
    }),
    (err) => err.allMirrorsUnavailable === true && err.allRateLimited === true && err.allExpectedFailures === true && err.retryAfterMs === 10000
  );

  // Calling again while all mirrors are cooling down makes zero network calls.
  let calledWhileCooling = false;
  await assert.rejects(
    () => fetchOverpassWithFailover(bbox, {
      state: rlState,
      nowFn: () => now + 2000,
      isOnline: () => true,
      fetchImpl: async () => {
        calledWhileCooling = true;
        return makeOk(99, 42.36, -71.05);
      }
    }),
    (err) => err.allMirrorsUnavailable === true && err.coolingDown === true && err.retryAfterMs === 8000
  );
  assert.equal(calledWhileCooling, false);

  // Offline skips network and avoids putting mirrors on cooldown.
  const offState = createOverpassMirrorState();
  await assert.rejects(
    () => fetchOverpassWithFailover(bbox, {
      state: offState,
      isOnline: () => false,
      fetchImpl: async () => {
        throw new Error('should not fetch');
      }
    }),
    (err) => err.offline === true
  );
  assert.equal(offState.cooldownUntil.size, 0);

  // Parent AbortController cancels immediately without cooling down any mirror.
  const abortState = createOverpassMirrorState();
  const parentCtrl = new AbortController();
  const abortCalls = [];
  await assert.rejects(
    () => fetchOverpassWithFailover(bbox, {
      state: abortState,
      controller: parentCtrl,
      isOnline: () => true,
      fetchImpl: async (url) => {
        abortCalls.push(url);
        parentCtrl.abort();
        const err = new Error('The operation was aborted.');
        err.name = 'AbortError';
        throw err;
      }
    }),
    (err) => err.name === 'AbortError' && !err.timedOut
  );
  assert.deepEqual(abortCalls, [OVERPASS_ENDPOINTS[0]]);
  assert.equal(abortState.cooldownUntil.size, 0);

  // Non-transient 400 error surfaces immediately without burning fallback mirrors.
  const badState = createOverpassMirrorState();
  const badCalls = [];
  await assert.rejects(
    () => fetchOverpassWithFailover(bbox, {
      state: badState,
      isOnline: () => true,
      fetchImpl: async (url) => {
        badCalls.push(url);
        return makeStatus(400);
      }
    }),
    (err) => err.status === 400 && shouldLogCellFetchError(err) === true
  );
  assert.deepEqual(badCalls, [OVERPASS_ENDPOINTS[0]]);
  assert.equal(badState.cooldownUntil.size, 0);

  // Explicit lat,lon walking directions URL check.
  assert.equal(
    buildWalkingDirectionsUrl(42.3601, -71.0572),
    'https://www.google.com/maps/dir/?api=1&destination=42.3601,-71.0572&travelmode=walking'
  );
});

test('compactProperties whitelists rendered tags and keeps legacy classification compatible', () => {
  const raw = {
    '@id': 'node/555',
    __cell: '-711:423',
    source: 'OpenStreetMap',
    name: 'Park Bin',
    amenity: 'recycling',
    operator: 'City DPW',
    access: 'yes',
    note: 'Near fountain',
    'recycling:cans': 'yes',
    'recycling:plastic_bottles': '1',
    'recycling:glass_bottles': 'no',
    'vending:excrement_bags': 'no',
    check_date: '2026-01-01',
    'survey:date': '2025-12-10',
    'addr:street': 'Main St',
    colour: 'green',
    material: 'metal',
    'brand:wikidata': 'Q12345',
    empty_tag: ''
  };
  const compacted = compactProperties(raw);
  assert.deepEqual(compacted, {
    '@id': 'node/555',
    __cell: '-711:423',
    __class: 'recycling',
    source: 'OpenStreetMap',
    name: 'Park Bin',
    amenity: 'recycling',
    operator: 'City DPW',
    access: 'yes',
    note: 'Near fountain',
    'recycling:cans': 'yes',
    'recycling:plastic_bottles': '1'
  });

  // Legacy feature classified from a non-whitelisted category tag preserves __class.
  const legacy = compactFeature({
    type: 'Feature',
    properties: { '@id': 'node/9', __cell: '0:0', category: 'bag', colour: 'pink', 'vending:excrement_bags': 'yes' },
    geometry: { type: 'Point', coordinates: [-71.05, 42.36] }
  });
  assert.equal(legacy.properties.__class, 'bag');
  assert.equal(legacy.properties['vending:excrement_bags'], 'yes');
  assert.equal(legacy.properties.colour, undefined);
  assert.equal(legacy.properties.category, undefined);
  assert.deepEqual(legacy.geometry.coordinates, [-71.05, 42.36]);
});

test('classifyTileError classifies OSM 429 and 403 tile responses only', () => {
  assert.equal(classifyTileError({ sourceId: 'osm', error: { status: 429 } }).kind, 'rate_limit');
  assert.equal(classifyTileError({ error: { status: 403, url: 'https://tile.openstreetmap.org/14/1/2.png' } }).kind, 'forbidden');
  assert.equal(classifyTileError({ sourceId: 'bins', error: { status: 500 } }), null);
  assert.equal(classifyTileError({ sourceId: 'osm', error: { status: 500 } }), null);
  assert.equal(classifyTileError(null), null);
});

test('fetchOverpassWithFailover recovers cleanly after transient ERR_INSUFFICIENT_RESOURCES cooldown', async () => {
  const bbox = [-71.1, 42.3, -71.0, 42.4];
  const state = createOverpassMirrorState();
  let now = 1000000;

  // Both mirrors transiently hit resource pressure -> cools down for 45s (not permanent).
  await assert.rejects(
    () => fetchOverpassWithFailover(bbox, {
      state,
      nowFn: () => now,
      isOnline: () => true,
      fetchImpl: async () => {
        throw new TypeError('net::ERR_INSUFFICIENT_RESOURCES');
      }
    }),
    (err) => err.allMirrorsUnavailable === true && err.allExpectedFailures === true && shouldLogCellFetchError(err) === false
  );

  // While cooling down, zero probes run.
  let probeCount = 0;
  await assert.rejects(
    () => fetchOverpassWithFailover(bbox, {
      state,
      nowFn: () => now + 5000,
      isOnline: () => true,
      fetchImpl: async () => {
        probeCount += 1;
        return { ok: true, status: 200, headers: new Headers(), json: async () => ({ elements: [] }) };
      }
    }),
    (err) => err.coolingDown === true && err.retryAfterMs > 0
  );
  assert.equal(probeCount, 0);

  // Once cooldown elapses, request succeeds and clears failure tracking.
  const recovered = await fetchOverpassWithFailover(bbox, {
    state,
    nowFn: () => now + 200000,
    isOnline: () => true,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ elements: [{ type: 'node', id: 404, lat: 42.36, lon: -71.05, tags: { amenity: 'waste_basket' } }] })
    })
  });
  assert.equal(recovered.length, 1);
  assert.equal(state.cooldownUntil.has(OVERPASS_ENDPOINTS[0]), false);
  assert.equal(state.failures.has(OVERPASS_ENDPOINTS[0]), false);
  assert.deepEqual(getAvailableOverpassMirrors(state, now + 200000), OVERPASS_ENDPOINTS);
});

test('formatOverpassBackoffMessage reports retry reason and rounded seconds', () => {
  assert.equal(formatOverpassBackoffMessage('rate_limit', 12000), 'Overpass servers are rate limited. Retrying in 12s.');
  assert.equal(formatOverpassBackoffMessage('timeout', 4100), 'Overpass servers timed out. Retrying in 5s.');
  assert.equal(formatOverpassBackoffMessage('unavailable', 0), 'All Overpass servers are unavailable. Retrying in 1s.');
  assert.equal(formatOverpassBackoffMessage('failed', 9500), 'Overpass fetch failed. Retrying in 10s.');
  assert.equal(formatOverpassBackoffMessage(null, 2500), 'Overpass fetch failed. Retrying in 3s.');
});

test('service-worker caches only app shell (tcnm-shell-v8) and bypasses OSM tiles, Photon, Overpass, and other cross-origin requests', async () => {
  const swSource = fs.readFileSync(new URL('../service-worker.js', import.meta.url), 'utf8');

  function createSwHarness({
    cacheThrows = false,
    cachesMissing = false,
    openError = null,
    putError = null,
    initialCaches = {}
  } = {}) {
    const listeners = new Map();
    const store = new Map();
    for (const [k, v] of Object.entries(initialCaches)) {
      store.set(k, new Map(Object.entries(v)));
    }
    const stats = { fetchCalls: 0, putCalls: 0, skipWaitingCalls: 0, deletedCaches: [] };

    function getCache(name) {
      if (!store.has(name)) store.set(name, new Map());
      const map = store.get(name);
      return {
        async match(key) {
          if (cacheThrows) throw new Error('QuotaExceededError');
          return map.get(typeof key === 'string' ? key : key.url);
        },
        async put(key, resp) {
          if (putError) throw putError;
          if (cacheThrows) throw new Error('QuotaExceededError');
          stats.putCalls += 1;
          map.set(typeof key === 'string' ? key : key.url, resp);
        },
        async addAll() {
          if (cacheThrows) throw new Error('QuotaExceededError');
        }
      };
    }

    let fetchImpl = async () => new Response('ok', { status: 200 });
    const sandbox = {
      self: {
        location: { origin: 'https://example.test' },
        addEventListener(type, fn) { listeners.set(type, fn); },
        skipWaiting() { stats.skipWaitingCalls += 1; },
        clients: { claim() {} }
      },
      caches: cachesMissing ? undefined : {
        async open(name) {
          if (openError) throw openError;
          if (cacheThrows) throw new Error('CacheStorage unavailable');
          return getCache(name);
        },
        async match(key) {
          if (cacheThrows) throw new Error('CacheStorage unavailable');
          const k = typeof key === 'string' ? key : key.url;
          for (const map of store.values()) {
            if (map.has(k)) return map.get(k);
          }
          return undefined;
        },
        async keys() {
          if (cacheThrows) throw new Error('CacheStorage unavailable');
          return [...store.keys()];
        },
        async delete(name) {
          if (cacheThrows) throw new Error('CacheStorage unavailable');
          stats.deletedCaches.push(name);
          return store.delete(name);
        }
      },
      fetch: (...args) => {
        stats.fetchCalls += 1;
        return fetchImpl(...args);
      },
      Response,
      URL,
      Set,
      Map,
      Promise,
      console
    };
    vm.runInNewContext(swSource, sandbox);
    const onInstall = listeners.get('install');
    const onFetch = listeners.get('fetch');
    const onActivate = listeners.get('activate');

    async function install() {
      const waits = [];
      onInstall({ waitUntil(p) { waits.push(p); } });
      await Promise.all(waits);
    }

    async function dispatch(url, { method = 'GET', mode = 'cors', signal = null } = {}) {
      let syncOpen = true;
      let respPromise = null;
      const waits = [];
      const evt = {
        request: { url, method, mode, ...(signal ? { signal } : {}) },
        respondWith(p) {
          assert.equal(syncOpen, true);
          respPromise = p;
        },
        waitUntil(p) {
          assert.equal(syncOpen, true);
          waits.push(p);
        }
      };
      onFetch(evt);
      syncOpen = false;
      if (!respPromise) return null;
      try {
        const resp = await respPromise;
        await Promise.all(waits);
        return resp;
      } catch (err) {
        await Promise.all(waits);
        throw err;
      }
    }

    async function activate() {
      const waits = [];
      onActivate({ waitUntil(p) { waits.push(p); } });
      await Promise.all(waits);
    }

    return { store, stats, install, dispatch, activate, setFetch: (fn) => { fetchImpl = fn; } };
  }

  // (a) OSM tiles, Photon, Overpass, and other cross-origin requests bypass SW completely (no respondWith, no SW fetch).
  const bypass = createSwHarness();
  const bypassUrls = [
    'https://tile.openstreetmap.org/14/4958/6055.png',
    'https://photon.komoot.io/api/?q=Boston',
    'https://overpass-api.de/api/interpreter',
    'https://overpass.private.coffee/api/interpreter',
    'https://other.example/resource.json'
  ];
  for (const url of bypassUrls) {
    assert.equal(await bypass.dispatch(url), null, `expected bypass for ${url}`);
  }
  assert.equal(bypass.stats.fetchCalls, 0);
  assert.equal(bypass.store.size, 0);

  // (b) Activate cleans legacy shell and runtime caches while keeping tcnm-shell-v8.
  const cleanup = createSwHarness({
    initialCaches: {
      'tcnm-shell-v6': { 'https://example.test/index.html': new Response('old') },
      'tcnm-runtime-v3': { 'https://tile.openstreetmap.org/14/1/1.png': new Response('tile') },
      'tcnm-shell-v8': { 'https://example.test/index.html': new Response('new') }
    }
  });
  await cleanup.activate();
  assert.deepEqual(cleanup.stats.deletedCaches.sort(), ['tcnm-runtime-v3', 'tcnm-shell-v6']);
  assert.equal(cleanup.store.has('tcnm-shell-v8'), true);

  // (c) Shell assets cache in tcnm-shell-v8 and fall back to Cache Storage or 503 Offline when disconnected.
  const shell = createSwHarness();
  shell.setFetch(async (reqOrUrl) => {
    const u = typeof reqOrUrl === 'string' ? reqOrUrl : reqOrUrl.url;
    return new Response(`fresh:${u}`, { status: 200 });
  });
  const htmlResp = await shell.dispatch('https://example.test/index.html', { mode: 'navigate' });
  assert.equal(htmlResp.status, 200);
  assert.equal(await htmlResp.text(), 'fresh:https://example.test/index.html');
  assert.equal(shell.store.get('tcnm-shell-v8').has('https://example.test/index.html'), true);

  const mlUrl = 'https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.js';
  const mlResp = await shell.dispatch(mlUrl);
  assert.equal(mlResp.status, 200);
  assert.equal(shell.store.get('tcnm-shell-v8').has(mlUrl), true);

  // Second request for pinned MapLibre asset serves from shell cache without fetching.
  const fetchesBefore = shell.stats.fetchCalls;
  assert.equal((await shell.dispatch(mlUrl)).status, 200);
  assert.equal(shell.stats.fetchCalls, fetchesBefore);

  // Offline serves cached shell HTML and returns 503 Offline for uncached same-origin asset.
  shell.setFetch(async () => { throw new TypeError('Failed to fetch'); });
  const offlineHtml = await shell.dispatch('https://example.test/index.html', { mode: 'navigate' });
  assert.equal(offlineHtml.status, 200);
  const offlineMiss = await shell.dispatch('https://example.test/icons/missing.png');
  assert.equal(offlineMiss.status, 503);
  assert.equal(offlineMiss.statusText, 'Offline');

  // (d) Cache API failures degrade to live network fetch without 503 (Offline).
  const throwing = createSwHarness({ cacheThrows: true });
  throwing.setFetch(async () => new Response('live', { status: 200 }));
  assert.equal((await throwing.dispatch('https://example.test/index.html')).status, 200);
  assert.equal((await throwing.dispatch(mlUrl)).status, 200);

  // (e) Aborted same-origin and pinned external requests propagate AbortError cleanly.
  const aborted = createSwHarness();
  const preCtrl = new AbortController();
  preCtrl.abort();
  await assert.rejects(
    () => aborted.dispatch('https://example.test/main.js', { signal: preCtrl.signal }),
    (err) => err.name === 'AbortError'
  );
  await assert.rejects(
    () => aborted.dispatch(mlUrl, { signal: preCtrl.signal }),
    (err) => err.name === 'AbortError'
  );
  assert.equal(aborted.stats.fetchCalls, 0);

  const liveCtrl = new AbortController();
  aborted.setFetch(async (_req, init) => new Promise((_, reject) => {
    init.signal.addEventListener('abort', () => {
      const e = new Error('The operation was aborted.');
      e.name = 'AbortError';
      reject(e);
    }, { once: true });
  }));
  const pending = aborted.dispatch(mlUrl, { signal: liveCtrl.signal });
  setTimeout(() => liveCtrl.abort(), 10);
  await assert.rejects(() => pending, (err) => err.name === 'AbortError');

  // (f) Install rejects and skips skipWaiting() on any APP_SHELL network failure or non-OK response.
  const makeNamedError = (name, message = name) => {
    const err = new Error(message);
    err.name = name;
    return err;
  };

  const netFailInstall = createSwHarness();
  netFailInstall.setFetch(async (url) => {
    if (url === './main.js') throw new TypeError('Failed to fetch');
    return new Response('ok', { status: 200 });
  });
  await assert.rejects(() => netFailInstall.install(), /Failed to fetch/);
  assert.equal(netFailInstall.stats.skipWaitingCalls, 0);

  const http500Install = createSwHarness();
  http500Install.setFetch(async (url) => new Response('err', { status: url === './styles.css' ? 500 : 200 }));
  await assert.rejects(() => http500Install.install(), /App shell fetch failed \(500\): \.\/styles\.css/);
  assert.equal(http500Install.stats.skipWaitingCalls, 0);

  const http404Install = createSwHarness();
  http404Install.setFetch(async (url) => new Response('missing', { status: url === './icons/icon-32.png' ? 404 : 200 }));
  await assert.rejects(() => http404Install.install(), /App shell fetch failed \(404\): \.\/icons\/icon-32\.png/);
  assert.equal(http404Install.stats.skipWaitingCalls, 0);

  // (g) Storage-restriction errors after successful downloads still complete install and call skipWaiting().
  for (const opts of [
    { cachesMissing: true },
    { openError: makeNamedError('SecurityError') },
    { putError: makeNamedError('QuotaExceededError') },
    { putError: makeNamedError('SecurityError') },
    { putError: makeNamedError('InvalidStateError') }
  ]) {
    const restricted = createSwHarness(opts);
    restricted.setFetch(async () => new Response('ok', { status: 200 }));
    await restricted.install();
    assert.equal(restricted.stats.skipWaitingCalls, 1, `expected install to finish for ${JSON.stringify(opts)}`);
  }

  // Unexpected non-storage write errors still reject install without calling skipWaiting().
  const badWrite = createSwHarness({ putError: new Error('Unexpected cache failure') });
  badWrite.setFetch(async () => new Response('ok', { status: 200 }));
  await assert.rejects(() => badWrite.install(), /Unexpected cache failure/);
  assert.equal(badWrite.stats.skipWaitingCalls, 0);

  // Successful install stores all APP_SHELL assets + external MapLibre assets and calls skipWaiting().
  const okInstall = createSwHarness();
  okInstall.setFetch(async (url) => new Response(`body:${url}`, { status: 200 }));
  await okInstall.install();
  assert.equal(okInstall.stats.skipWaitingCalls, 1);
  const okShellCache = okInstall.store.get('tcnm-shell-v8');
  assert.equal(okShellCache.has('./index.html'), true);
  assert.equal(okShellCache.has('./main.js'), true);
  assert.equal(okShellCache.has(mlUrl), true);
  assert.equal(okShellCache.size, 11);

  // (h) Same-origin data/snapshots/* requests pass through network-first without polluting tcnm-shell-v8.
  const snapSw = createSwHarness();
  let snapSeq = 0;
  snapSw.setFetch(async (reqOrUrl) => {
    snapSeq += 1;
    const u = typeof reqOrUrl === 'string' ? reqOrUrl : reqOrUrl.url;
    return new Response(`snap:${snapSeq}:${u}`, { status: 200 });
  });
  const idxUrl = 'https://example.test/data/snapshots/index.json';
  const bosUrl = 'https://example.test/data/snapshots/boston.json';
  const r1 = await snapSw.dispatch(idxUrl);
  const r2 = await snapSw.dispatch(bosUrl);
  const r3 = await snapSw.dispatch(bosUrl);
  assert.equal(r1.status, 200);
  assert.equal(await r1.text(), `snap:1:${idxUrl}`);
  assert.equal(await r2.text(), `snap:2:${bosUrl}`);
  assert.equal(await r3.text(), `snap:3:${bosUrl}`);
  assert.equal(snapSw.store.size, 0);

  snapSw.setFetch(async () => { throw new TypeError('Failed to fetch'); });
  const offSnap = await snapSw.dispatch(bosUrl);
  assert.equal(offSnap.status, 503);
  assert.equal(snapSw.store.size, 0);
});

test('snapshot regions cover all 20 requested metros with valid bounding boxes', () => {
  const expectedIds = [
    'boston', 'nyc', 'los-angeles', 'san-francisco', 'silicon-valley',
    'orlando', 'chicago', 'madison', 'austin', 'washington-dc',
    'seattle', 'philadelphia', 'miami', 'san-diego', 'denver',
    'atlanta', 'portland', 'las-vegas', 'new-orleans', 'honolulu'
  ];
  assert.equal(SNAPSHOT_REGIONS.length, 20);
  assert.deepEqual(SNAPSHOT_REGIONS.map((r) => r.id), expectedIds);
  for (const r of SNAPSHOT_REGIONS) {
    assert.ok(r.name && r.name.length > 0);
    assert.equal(r.bbox.length, 4);
    const [w, s, e, n] = r.bbox;
    assert.ok(w < e && s < n, `invalid bbox for ${r.id}`);
    assert.ok(w >= -180 && e <= 180 && s >= -85 && n <= 85, `out-of-range bbox for ${r.id}`);
  }
  const boston = SNAPSHOT_REGIONS.find((r) => r.id === 'boston');
  const [bw, bs, be, bn] = boston.bbox;
  const mustCover = [
    ['Newton', -71.2092, 42.3370],
    ['Brookline', -71.1212, 42.3318],
    ['Cambridge', -71.1097, 42.3736],
    ['Somerville', -71.0995, 42.3876],
    ['Boston', -71.0589, 42.3601],
    ['Quincy', -71.0023, 42.2529]
  ];
  for (const [label, lon, lat] of mustCover) {
    assert.ok(lon >= bw && lon <= be && lat >= bs && lat <= bn, `${label} must lie inside boston bbox`);
  }
});

test('build-snapshots chunks bboxes, dedupes, serializes compactly, skips unchanged rewrites, and preserves failures', async () => {
  const tiles = chunkBBox([-71.27, 42.21, -70.95, 42.44], 0.13);
  assert.equal(tiles.length, 6);
  const minW = Math.min(...tiles.map((t) => t[0]));
  const maxE = Math.max(...tiles.map((t) => t[2]));
  const minS = Math.min(...tiles.map((t) => t[1]));
  const maxN = Math.max(...tiles.map((t) => t[3]));
  assert.equal(minW, -71.27);
  assert.equal(maxE, -70.95);
  assert.equal(minS, 42.21);
  assert.equal(maxN, 42.44);

  // Compact serialization: rounds coords to 6 decimals, strips internal/source keys, omits empty props.
  assert.deepEqual(
    serializeSnapshotItem({ type: 'node', id: 42, lon: -71.05712349, lat: 42.36019876, tags: {} }),
    [42, -71.057123, 42.360199, 'other']
  );
  assert.deepEqual(
    serializeSnapshotItem({
      type: 'node',
      id: 7,
      lon: -71.05,
      lat: 42.36,
      tags: { amenity: 'recycling', 'recycling:cans': 'yes', ignored_tag: 'x', name: 'Corner Bin', source: 'OSM' }
    }),
    [7, -71.05, 42.36, 'recycling', { amenity: 'recycling', name: 'Corner Bin', 'recycling:cans': 'yes' }]
  );
  assert.equal(serializeSnapshotItem({ type: 'way', id: 1, lon: -71.05, lat: 42.36, tags: { amenity: 'waste_basket' } }), null);

  // Deterministic ID sort + deduplication.
  const normalized = normalizeSnapshotItems([
    { type: 'node', id: 20, lon: -71.05, lat: 42.36, tags: { amenity: 'waste_basket' } },
    { type: 'node', id: 5, lon: -71.06, lat: 42.35, tags: { vending: 'excrement_bags' } },
    { type: 'node', id: 20, lon: -71.05, lat: 42.36, tags: { amenity: 'waste_basket', name: 'Updated' } }
  ]);
  assert.equal(normalized.length, 2);
  assert.equal(normalized[0][0], 5);
  assert.equal(normalized[0][3], 'bag');
  assert.equal(normalized[1][0], 20);
  assert.equal(normalized[1][4].name, 'Updated');

  // Verify temp-dir build, adaptive 504 subdivision, unchanged skip, and failure preservation.
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tcnm-snap-test-'));
  try {
    const regions = [
      { id: 'alpha', name: 'Alpha', bbox: [-71.10, 42.30, -71.00, 42.40] },
      { id: 'beta', name: 'Beta', bbox: [-72.10, 42.30, -72.00, 42.40] }
    ];
    let nowMs = Date.parse('2026-12-01T06:00:00.000Z');
    const quietLogger = { log: () => {}, warn: () => {} };

    let subdividedOnce = false;
    const okFetch = async (url, init) => {
      const queryStr = new URLSearchParams(init.body).get('data') || '';
      if (queryStr.includes('bbox:42.3,-71.1,42.4,-71]') && !subdividedOnce) {
        subdividedOnce = true;
        return new Response('timeout', { status: 504 });
      }
      if (queryStr.includes('-71.')) {
        return new Response(JSON.stringify({
          elements: [
            { type: 'node', id: 100, lon: -71.05, lat: 42.35, tags: { amenity: 'waste_basket' } },
            { type: 'node', id: 50, lon: -71.04, lat: 42.34, tags: { amenity: 'recycling' } }
          ]
        }), { status: 200 });
      }
      return new Response(JSON.stringify({
        elements: [{ type: 'node', id: 200, lon: -72.05, lat: 42.35, tags: { amenity: 'waste_disposal' } }]
      }), { status: 200 });
    };

    const run1 = await runSnapshotBuild({
      regions,
      outDir: tmpDir,
      endpoints: ['https://overpass-1.example/api'],
      fetchImpl: okFetch,
      tileSizeDeg: 0.13,
      minTileSizeDeg: 0.03,
      delayMs: 0,
      maxRetries: 0,
      sleepFn: async () => {},
      nowFn: () => nowMs,
      logger: quietLogger
    });
    assert.equal(run1.succeeded, 2);
    assert.equal(run1.failed, 0);
    assert.equal(run1.anyChanged, true);
    assert.equal(run1.indexChanged, true);
    assert.equal(subdividedOnce, true);

    const alphaPath = path.join(tmpDir, 'alpha.json');
    const alphaData1 = JSON.parse(fs.readFileSync(alphaPath, 'utf8'));
    assert.equal(alphaData1.version, 1);
    assert.equal(alphaData1.count, 2);
    assert.deepEqual(alphaData1.items.map((x) => x[0]), [50, 100]);
    const index1 = JSON.parse(fs.readFileSync(path.join(tmpDir, 'index.json'), 'utf8'));
    assert.equal(index1.regions.length, 2);
    const origAlphaStat = fs.statSync(alphaPath).mtimeMs;

    // Re-running with identical items at a later time skips rewriting alpha.json and keeps updatedAt unchanged.
    nowMs = Date.parse('2027-01-01T06:00:00.000Z');
    const run2 = await runSnapshotBuild({
      regions,
      outDir: tmpDir,
      endpoints: ['https://overpass-1.example/api'],
      fetchImpl: async (_url, init) => {
        const bodyStr = init.body.toString();
        if (bodyStr.includes('-71.')) {
          return new Response(JSON.stringify({
            elements: [
              { type: 'node', id: 50, lon: -71.04, lat: 42.34, tags: { amenity: 'recycling' } },
              { type: 'node', id: 100, lon: -71.05, lat: 42.35, tags: { amenity: 'waste_basket' } }
            ]
          }), { status: 200 });
        }
        return new Response(JSON.stringify({
          elements: [{ type: 'node', id: 200, lon: -72.05, lat: 42.35, tags: { amenity: 'waste_disposal' } }]
        }), { status: 200 });
      },
      delayMs: 0,
      maxRetries: 0,
      sleepFn: async () => {},
      nowFn: () => nowMs,
      logger: quietLogger
    });
    assert.equal(run2.succeeded, 2);
    assert.equal(run2.anyChanged, false);
    assert.equal(run2.indexChanged, false);
    assert.equal(JSON.parse(fs.readFileSync(alphaPath, 'utf8')).generatedAt, '2026-12-01T06:00:00.000Z');
    assert.equal(fs.statSync(alphaPath).mtimeMs, origAlphaStat);
    assert.equal(JSON.parse(fs.readFileSync(path.join(tmpDir, 'index.json'), 'utf8')).updatedAt, '2026-12-01T06:00:00.000Z');

    // Upstream failure on beta preserves previous beta.json and manifest entry while updating alpha.
    nowMs = Date.parse('2027-02-01T06:00:00.000Z');
    const run3 = await runSnapshotBuild({
      regions,
      outDir: tmpDir,
      endpoints: ['https://overpass-1.example/api'],
      fetchImpl: async (_url, init) => {
        if (init.body.toString().includes('-72.')) {
          return new Response('unavailable', { status: 503 });
        }
        return new Response(JSON.stringify({
          elements: [{ type: 'node', id: 300, lon: -71.05, lat: 42.35, tags: { amenity: 'waste_basket' } }]
        }), { status: 200 });
      },
      delayMs: 0,
      maxRetries: 0,
      sleepFn: async () => {},
      nowFn: () => nowMs,
      logger: quietLogger
    });
    assert.equal(run3.succeeded, 1);
    assert.equal(run3.failed, 1);
    const betaAfter = JSON.parse(fs.readFileSync(path.join(tmpDir, 'beta.json'), 'utf8'));
    assert.equal(betaAfter.count, 1);
    assert.equal(betaAfter.items[0][0], 200);
    const indexAfter = JSON.parse(fs.readFileSync(path.join(tmpDir, 'index.json'), 'utf8'));
    assert.equal(indexAfter.regions.length, 2);
    assert.equal(indexAfter.regions.find((r) => r.id === 'beta').count, 1);
    assert.equal(indexAfter.regions.find((r) => r.id === 'alpha').count, 1);
    assert.equal(indexAfter.regions.find((r) => r.id === 'alpha').generatedAt, '2027-02-01T06:00:00.000Z');

    // Total failure still preserves existing files and reports succeeded === 0.
    const run4 = await runSnapshotBuild({
      regions: [regions[1]],
      regionSlug: 'beta',
      outDir: tmpDir,
      endpoints: ['https://overpass-1.example/api'],
      fetchImpl: async () => new Response('down', { status: 503 }),
      delayMs: 0,
      maxRetries: 0,
      sleepFn: async () => {},
      nowFn: () => nowMs,
      logger: quietLogger
    });
    assert.equal(run4.succeeded, 0);
    assert.equal(run4.failed, 1);
    assert.equal(JSON.parse(fs.readFileSync(path.join(tmpDir, 'beta.json'), 'utf8')).count, 1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('client snapshot manifest, containment skip, expansion parity, and live-only cache filter', () => {
  const manifest = parseSnapshotManifest({
    version: 1,
    updatedAt: '2026-12-01T06:00:00.000Z',
    regions: [
      { id: 'boston', name: 'Greater Boston', bbox: [-71.27, 42.21, -70.95, 42.44], file: 'boston.json', count: 120 },
      { id: 'empty', name: 'Empty Metro', bbox: [-75, 40, -74, 41], file: 'empty.json', count: 0 },
      { id: 'evil', name: 'Traversal', bbox: [-75, 40, -74, 41], file: '../secret.json', count: 10 },
      { id: 'ext', name: 'External', bbox: [-75, 40, -74, 41], file: 'https://evil.test/a.json', count: 10 },
      { id: 'badbox', name: 'BadBox', bbox: [-70, 42, -71, 43], file: 'bad.json', count: 10 }
    ]
  });
  assert.equal(manifest.regions.length, 1);
  assert.equal(manifest.regions[0].id, 'boston');
  assert.equal(manifest.regions[0].file, './data/snapshots/boston.json');

  // Empty-manifest fixture returns zero active regions cleanly.
  assert.deepEqual(
    parseSnapshotManifest({ version: 1, updatedAt: null, regions: [] }),
    { version: 1, updatedAt: null, regions: [] }
  );

  // Committed data/snapshots/index.json must stay schema-valid whether empty or populated.
  const committedIndex = JSON.parse(fs.readFileSync(new URL('../data/snapshots/index.json', import.meta.url), 'utf8'));
  assert.equal(committedIndex.version, 1);
  assert.ok(committedIndex.updatedAt === null || typeof committedIndex.updatedAt === 'string');
  assert.equal(Array.isArray(committedIndex.regions), true);
  const parsedCommitted = parseSnapshotManifest(committedIndex);
  const expectedActive = committedIndex.regions.filter((r) => r && Number(r.count) > 0).length;
  assert.equal(parsedCommitted.regions.length, expectedActive);
  for (const r of parsedCommitted.regions) {
    assert.ok(r.id && r.name && r.file.startsWith('./data/snapshots/') && r.count > 0);
    assert.ok(r.bbox[0] < r.bbox[2] && r.bbox[1] < r.bbox[3]);
    assert.ok(r.generatedAt === null || typeof r.generatedAt === 'string');
  }

  // Intersection & strict containment.
  const boston = manifest.regions[0];
  assert.equal(findIntersectingSnapshotRegions(manifest.regions, [-71.08, 42.34, -71.04, 42.38]).length, 1);
  assert.equal(findIntersectingSnapshotRegions(manifest.regions, [-71.30, 42.34, -71.26, 42.38]).length, 1);
  assert.equal(findIntersectingSnapshotRegions(manifest.regions, [-74.10, 40.70, -73.90, 40.80]).length, 0);

  const insideCell = { id: 'in', bbox: [-71.12, 42.32, -71.08, 42.36] };
  const edgeCell = { id: 'edge', bbox: [-70.96, 42.32, -70.92, 42.36] };
  const outsideCell = { id: 'out', bbox: [-74.04, 40.72, -74.00, 40.76] };
  assert.equal(isBBoxCoveredByRegions(insideCell.bbox, manifest.regions), true);
  assert.equal(isBBoxCoveredByRegions(edgeCell.bbox, manifest.regions), false);
  assert.equal(isBBoxCoveredByRegions(outsideCell.bbox, manifest.regions), false);

  const state = createQueueState();
  assert.equal(shouldSkipCellEntry(state, insideCell, { force: true, coveringRegions: manifest.regions }), true);
  assert.equal(shouldSkipCellEntry(state, edgeCell, { force: true, coveringRegions: manifest.regions }), false);
  assert.equal(shouldSkipCellEntry(state, outsideCell, { force: false, coveringRegions: manifest.regions }), false);

  // Build -> expand parity and compaction preserves __source / __snapshot.
  const compact = serializeSnapshotItem({
    type: 'node',
    id: 999,
    lon: -71.057,
    lat: 42.3601,
    tags: { amenity: 'recycling', 'recycling:paper': 'yes', name: 'Copley Bin' }
  });
  const expanded = expandSnapshotPayload({ version: 1, items: [compact, [1000, -71.05, 42.35, 'trash'], ['bad']] }, 'boston');
  assert.equal(expanded.length, 2);
  assert.equal(isSnapshotFeature(expanded[0]), true);
  assert.equal(expanded[0].properties['@id'], 'node/999');
  assert.equal(expanded[0].properties.__class, 'recycling');
  assert.equal(expanded[0].properties.__snapshot, 'boston');
  assert.equal(expanded[0].properties.name, 'Copley Bin');
  assert.equal(expanded[1].properties.__class, 'trash');
  assert.equal(expandSnapshotPayload({ version: 2, items: [] }, 'boston'), null);
  assert.equal(expandSnapshotItem([1, 200, 42, 'trash'], 'boston'), null);

  const reCompacted = compactFeature(expanded[0]);
  assert.equal(isSnapshotFeature(reCompacted), true);
  assert.equal(reCompacted.properties.__snapshot, 'boston');

  // saveCache helper excludes snapshot features while keeping live features.
  const liveFeature = {
    type: 'Feature',
    properties: { '@id': 'node/1', __class: 'trash', __cell: 'out:1' },
    geometry: { type: 'Point', coordinates: [-74.0, 40.7] }
  };
  const liveOnly = filterLiveFeaturesForCache([expanded[0], liveFeature, expanded[1]]);
  assert.equal(liveOnly.length, 1);
  assert.equal(liveOnly[0].properties['@id'], 'node/1');
});

test('build-snapshots rejects HTTP 200 Overpass runtime-error remarks and preserves existing files', async () => {
  // Missing elements array fails validation.
  assert.throws(
    () => validateOverpassPayload({ remark: 'no array' }, 'https://overpass-1.example/api'),
    (err) => err.isInvalidPayload === true
  );
  // Timeout and out-of-memory remarks classify as timeout/subdivision-eligible.
  assert.throws(
    () => validateOverpassPayload({ elements: [], remark: 'runtime error: Query timed out in "query" after 25 seconds.' }, 'https://overpass-1.example/api'),
    (err) => err.isInvalidPayload === true && err.isRuntimeRemark === true && err.timedOut === true && err.status === 504
  );
  assert.throws(
    () => validateOverpassPayload({ elements: [], remark: 'runtime error: Query run out of memory.' }, 'https://overpass-1.example/api'),
    (err) => err.isInvalidPayload === true && err.timedOut === true && err.status === 504
  );
  // Quota remarks classify as 429 without requesting subdivision.
  assert.throws(
    () => validateOverpassPayload({ elements: [], remark: 'runtime error: quota exceeded' }, 'https://overpass-1.example/api'),
    (err) => err.isInvalidPayload === true && err.status === 429 && !err.timedOut
  );
  // Clean payload succeeds.
  assert.deepEqual(validateOverpassPayload({ elements: [{ type: 'node', id: 1, lon: -71, lat: 42 }] }), [
    { type: 'node', id: 1, lon: -71, lat: 42 }
  ]);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tcnm-snap-remark-'));
  try {
    const region = { id: 'alpha', name: 'Alpha', bbox: [-71.10, 42.30, -71.00, 42.40] };
    const quietLogger = { log: () => {}, warn: () => {} };
    const seed = await runSnapshotBuild({
      regions: [region],
      outDir: tmpDir,
      endpoints: ['https://overpass-1.example/api'],
      fetchImpl: async () => new Response(JSON.stringify({
        elements: [{ type: 'node', id: 10, lon: -71.05, lat: 42.35, tags: { amenity: 'waste_basket' } }]
      }), { status: 200 }),
      delayMs: 0,
      maxRetries: 0,
      sleepFn: async () => {},
      nowFn: () => Date.parse('2026-12-01T06:00:00.000Z'),
      logger: quietLogger
    });
    assert.equal(seed.succeeded, 1);

    // HTTP 200 timeout remark triggers quadrant subdivision and recovers cleanly when sub-tiles succeed.
    let subdivided = false;
    const recover = await runSnapshotBuild({
      regions: [region],
      outDir: tmpDir,
      endpoints: ['https://overpass-1.example/api'],
      fetchImpl: async (_url, init) => {
        const queryStr = new URLSearchParams(init.body).get('data') || '';
        if (queryStr.includes('bbox:42.3,-71.1,42.4,-71]') && !subdivided) {
          subdivided = true;
          return new Response(JSON.stringify({
            elements: [],
            remark: 'runtime error: Query timed out in "query" at line 1 after 25 seconds.'
          }), { status: 200 });
        }
        return new Response(JSON.stringify({
          elements: [{ type: 'node', id: 10, lon: -71.05, lat: 42.35, tags: { amenity: 'waste_basket' } }]
        }), { status: 200 });
      },
      delayMs: 0,
      maxRetries: 0,
      sleepFn: async () => {},
      nowFn: () => Date.parse('2027-01-01T06:00:00.000Z'),
      logger: quietLogger
    });
    assert.equal(subdivided, true);
    assert.equal(recover.succeeded, 1);
    assert.equal(recover.failed, 0);

    // Persistent HTTP 200 runtime error remark fails the region and preserves the previous snapshot file.
    const failed = await runSnapshotBuild({
      regions: [region],
      outDir: tmpDir,
      endpoints: ['https://overpass-1.example/api'],
      fetchImpl: async () => new Response(JSON.stringify({
        elements: [],
        remark: 'runtime error: Query run out of memory.'
      }), { status: 200 }),
      delayMs: 0,
      maxRetries: 0,
      sleepFn: async () => {},
      nowFn: () => Date.parse('2027-02-01T06:00:00.000Z'),
      logger: quietLogger
    });
    assert.equal(failed.succeeded, 0);
    assert.equal(failed.failed, 1);
    const preserved = JSON.parse(fs.readFileSync(path.join(tmpDir, 'alpha.json'), 'utf8'));
    assert.equal(preserved.count, 1);
    assert.equal(preserved.items[0][0], 10);
    assert.equal(preserved.generatedAt, '2026-12-01T06:00:00.000Z');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('mergeSnapshotFeatures upgrades 100%-overlapping live features to snapshot ownership', () => {
  const existingLive = [
    {
      type: 'Feature',
      properties: { '@id': 'node/1001', __class: 'trash', __cell: '-1777:1059', amenity: 'waste_basket', operator: 'City DPW' },
      geometry: { type: 'Point', coordinates: [-71.057, 42.3601] }
    },
    {
      type: 'Feature',
      properties: { '@id': 'node/1002', __class: 'recycling', __cell: '-1777:1059', amenity: 'recycling' },
      geometry: { type: 'Point', coordinates: [-71.062, 42.3555] }
    },
    {
      type: 'Feature',
      properties: { '@id': 'node/1003', __class: 'trash', __cell: '', amenity: 'waste_basket' },
      geometry: { type: 'Point', coordinates: [-71.065, 42.356] }
    },
    {
      type: 'Feature',
      properties: { '@id': 'node/9001', __class: 'trash', __cell: '-1800:1060', amenity: 'waste_basket' },
      geometry: { type: 'Point', coordinates: [-72.0, 42.4] }
    }
  ];
  const incomingSnap = expandSnapshotPayload({
    version: 1,
    items: [
      [1001, -71.057, 42.3601, 'trash', { amenity: 'waste_basket', name: 'City Hall Bin' }],
      [1002, -71.062, 42.3555, 'recycling', { amenity: 'recycling', 'recycling:cans': 'yes' }],
      [1003, -71.065, 42.356, 'trash', { amenity: 'waste_basket' }],
      [1004, -71.068, 42.357, 'trash', { amenity: 'waste_basket' }]
    ]
  }, 'boston');

  const res = mergeSnapshotFeatures(existingLive, incomingSnap);
  assert.equal(res.added, 1);
  assert.equal(res.upgraded, 3);
  assert.deepEqual([...res.invalidatedCells], ['-1777:1059']);
  assert.equal(res.merged.length, 5);
  for (const id of ['node/1001', 'node/1002', 'node/1003', 'node/1004']) {
    const f = res.merged.find((item) => item.properties['@id'] === id);
    assert.equal(isSnapshotFeature(f), true);
    assert.equal(f.properties.__snapshot, 'boston');
    assert.equal(f.properties.__cell, undefined);
  }
  const f1 = res.merged.find((f) => f.properties['@id'] === 'node/1001');
  assert.equal(f1.properties.name, 'City Hall Bin');
  assert.equal(f1.properties.operator, 'City DPW');

  // Unrelated live feature stays live; deleting invalidatedCells leaves zero orphaned markers.
  const completedCells = new Map([
    ['-1777:1059', 1000],
    ['-1800:1060', 2000]
  ]);
  for (const cellId of res.invalidatedCells) completedCells.delete(cellId);
  assert.deepEqual([...completedCells.keys()], ['-1800:1060']);
  const liveOnly = filterLiveFeaturesForCache(res.merged);
  assert.deepEqual(liveOnly.map((f) => f.properties['@id']), ['node/9001']);
  assert.equal(liveOnly.every((f) => completedCells.has(f.properties.__cell)), true);

  // Upgraded features survive clearCachedData() retention filter.
  assert.equal(res.merged.filter(isSnapshotFeature).length, 4);

  // Brand-new snapshot features produce empty invalidatedCells.
  const brandNew = mergeSnapshotFeatures([], incomingSnap.slice(0, 1));
  assert.equal(brandNew.added, 1);
  assert.equal(brandNew.upgraded, 0);
  assert.equal(brandNew.invalidatedCells.size, 0);

  // Re-merging identical snapshot features reports added === 0, upgraded === 0, and empty invalidatedCells.
  const repeat = mergeSnapshotFeatures(res.merged, incomingSnap);
  assert.equal(repeat.added, 0);
  assert.equal(repeat.upgraded, 0);
  assert.equal(repeat.invalidatedCells.size, 0);
});

test('hasSnapshotOverlap and filterPersistedCompletedCells keep snapshot-overlapping edge cells session-only', () => {
  const bostonRegion = { id: 'boston', bbox: [-71.27, 42.21, -70.95, 42.44] };
  const snapBin = expandSnapshotPayload({
    version: 1,
    items: [[2001, -70.955, 42.34, 'trash', { amenity: 'waste_basket', name: 'Harbor Edge Bin' }]]
  }, 'boston')[0];
  const liveOutsideBin = {
    type: 'Feature',
    properties: { '@id': 'node/2002', __class: 'trash', __cell: '-1774:1058', amenity: 'waste_basket' },
    geometry: { type: 'Point', coordinates: [-70.93, 42.34] }
  };
  const liveSameIdAsSnap = {
    type: 'Feature',
    properties: { '@id': 'node/2001', __class: 'trash', amenity: 'waste_basket' },
    geometry: { type: 'Point', coordinates: [-70.955, 42.34] }
  };
  const edgeBBox = [-70.96, 42.32, -70.92, 42.36];
  const farBBox = [-72.04, 42.32, -72.00, 42.36];

  // Full overlap (added === 0): matches snapshot feature ID even without loaded region bbox.
  assert.equal(hasSnapshotOverlap([snapBin], [liveSameIdAsSnap], farBBox, []), true);
  // Partial overlap (added > 0): incoming contains both snapshot ID and a new outside live ID.
  assert.equal(hasSnapshotOverlap([snapBin], [liveSameIdAsSnap, liveOutsideBin], edgeBBox, [bostonRegion]), true);
  // BBox overlap alone (e.g., empty edge response intersecting a loaded snapshot region).
  assert.equal(hasSnapshotOverlap([], [], edgeBBox, [bostonRegion]), true);
  // Completely outside live cell with no matching snapshot IDs stays persistable.
  assert.equal(hasSnapshotOverlap([snapBin], [liveOutsideBin], farBBox, [bostonRegion]), false);

  // filterPersistedCompletedCells omits session-only edge cells while preserving unrelated live cells.
  const completed = new Map([
    ['-1774:1058', 1000],
    ['-1800:1060', 2000]
  ]);
  const sessionOnly = new Set(['-1774:1058']);
  assert.deepEqual(filterPersistedCompletedCells(completed, sessionOnly), { '-1800:1060': 2000 });
  // In-memory COMPLETED_CELLS stays unchanged so the active session does not refetch the edge cell.
  assert.equal(completed.has('-1774:1058'), true);
});

test('mergeDedup preserves snapshot ownership when a live batch partially overlaps', () => {
  const existingSnapshot = expandSnapshotPayload({
    version: 1,
    items: [[2001, -70.955, 42.34, 'trash', { amenity: 'waste_basket', name: 'Harbor Edge Bin', note: 'By pier' }]]
  }, 'boston');
  const incomingLive = [
    {
      type: 'Feature',
      properties: {
        '@id': 'node/2001',
        __class: 'trash',
        __cell: '-1774:1058',
        __snapshot: 'other',
        amenity: 'waste_basket',
        name: 'Updated Harbor Bin'
      },
      geometry: { type: 'Point', coordinates: [-70.955, 42.34] }
    },
    {
      type: 'Feature',
      properties: { '@id': 'node/2002', __class: 'recycling', __cell: '-1774:1058', amenity: 'recycling' },
      geometry: { type: 'Point', coordinates: [-70.93, 42.34] }
    }
  ];

  const res = mergeDedup(existingSnapshot, incomingLive);
  assert.equal(res.added, 1);
  assert.equal(res.merged.length, 2);

  const snapMerged = res.merged.find((f) => f.properties['@id'] === 'node/2001');
  const liveAdded = res.merged.find((f) => f.properties['@id'] === 'node/2002');

  assert.equal(isSnapshotFeature(snapMerged), true);
  assert.equal(snapMerged.properties.__snapshot, 'boston');
  assert.equal(snapMerged.properties.__cell, undefined);
  assert.equal(snapMerged.properties.name, 'Updated Harbor Bin');
  assert.equal(snapMerged.properties.note, 'By pier');

  assert.equal(isSnapshotFeature(liveAdded), false);
  assert.equal(liveAdded.properties.__cell, '-1774:1058');

  // Cache clear keeps only snapshot-backed bins; localStorage save excludes snapshot-backed bins.
  assert.deepEqual(res.merged.filter(isSnapshotFeature).map((f) => f.properties['@id']), ['node/2001']);
  assert.deepEqual(filterLiveFeaturesForCache(res.merged).map((f) => f.properties['@id']), ['node/2002']);

  // Also preserves snapshot ownership when incoming feature has no __snapshot and prev snapshot had none.
  const bareSnap = {
    type: 'Feature',
    properties: { '@id': 'node/3001', __class: 'trash', __source: 'snapshot' },
    geometry: { type: 'Point', coordinates: [-71.0, 42.3] }
  };
  const bareLive = {
    type: 'Feature',
    properties: { '@id': 'node/3001', __class: 'trash', __cell: 'c1', __snapshot: 'stray' },
    geometry: { type: 'Point', coordinates: [-71.0, 42.3] }
  };
  const bareRes = mergeDedup([bareSnap], [bareLive]);
  assert.equal(bareRes.added, 0);
  assert.equal(isSnapshotFeature(bareRes.merged[0]), true);
  assert.equal(bareRes.merged[0].properties.__snapshot, undefined);
  assert.equal(bareRes.merged[0].properties.__cell, undefined);
});

test('cancelCoveredCellsInQueue aborts covered active cell and signals resume for remaining uncovered cells', () => {
  const bostonRegion = { id: 'boston', bbox: [-71.27, 42.21, -70.95, 42.44] };
  const coveredActive = { id: '-1775:1058', bbox: [-71.00, 42.32, -70.96, 42.36] };
  const coveredQueued = { id: '-1776:1058', bbox: [-71.04, 42.32, -71.00, 42.36] };
  const uncoveredOutside = { id: '-1773:1058', bbox: [-70.92, 42.32, -70.88, 42.36] };

  const state = createQueueState();
  assert.equal(enqueueCellEntries(state, [coveredActive, uncoveredOutside, coveredQueued]), 3);
  const first = state.queue.shift();
  const c1 = new AbortController();
  const tok1 = beginActiveCell(state, first, c1);

  const res = cancelCoveredCellsInQueue(state, [bostonRegion]);
  assert.deepEqual(res, { cancelledQueued: 1, abortedActive: true, shouldResume: true });
  assert.equal(c1.signal.aborted, true);
  assert.equal(tok1.aborted, true);
  assert.equal(state.activeToken, null);
  assert.equal(state.requestedCells.has(coveredActive.id), false);
  assert.equal(state.requestedCells.has(coveredQueued.id), false);
  assert.equal(state.requestedCells.has(uncoveredOutside.id), true);
  assert.deepEqual(state.queue.map((c) => c.id), [uncoveredOutside.id]);

  // Simulate immediate queue restart on uncoveredOutside; late settle of aborted tok1 must not interfere.
  const c2 = new AbortController();
  const tok2 = beginActiveCell(state, state.queue.shift(), c2);
  assert.equal(settleActiveCell(state, tok1), false);
  assert.equal(state.activeToken, tok2);
  assert.equal(state.requestedCells.has(uncoveredOutside.id), true);
  assert.equal(c2.signal.aborted, false);
  assert.equal(settleActiveCell(state, tok2), true);
  assert.equal(state.activeToken, null);

  // Forced cells are preserved; cancelling when only covered cells exist yields shouldResume: false.
  const forcedState = createQueueState();
  enqueueCellEntries(forcedState, [coveredActive], { force: true });
  const forcedTok = beginActiveCell(forcedState, forcedState.queue.shift(), new AbortController());
  const forcedRes = cancelCoveredCellsInQueue(forcedState, [bostonRegion]);
  assert.deepEqual(forcedRes, { cancelledQueued: 0, abortedActive: false, shouldResume: false });
  assert.equal(forcedState.activeToken, forcedTok);

  const allCoveredState = createQueueState();
  enqueueCellEntries(allCoveredState, [coveredActive, coveredQueued], { force: false });
  const c3 = new AbortController();
  beginActiveCell(allCoveredState, allCoveredState.queue.shift(), c3);
  const allRes = cancelCoveredCellsInQueue(allCoveredState, [bostonRegion]);
  assert.deepEqual(allRes, { cancelledQueued: 1, abortedActive: true, shouldResume: false });
  assert.equal(c3.signal.aborted, true);
  assert.equal(allCoveredState.activeToken, null);
  assert.equal(allCoveredState.queue.length, 0);
});

test('build-snapshots sends headers, formats nested error causes, and falls back to maps.mail.ru', async () => {
  // Browser endpoints stay unchanged while builder adds maps.mail.ru.
  assert.equal(OVERPASS_ENDPOINTS.length, 2);
  assert.equal(OVERPASS_ENDPOINTS.some((u) => u.includes('maps.mail.ru')), false);
  assert.deepEqual(SNAPSHOT_OVERPASS_ENDPOINTS, [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.private.coffee/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
  ]);
  assert.equal(
    SNAPSHOT_USER_AGENT,
    'trash-cans-near-me-snapshots/1.0 (+https://github.com/hwei6/trash-cans-near-me)'
  );

  assert.deepEqual(
    resolveSnapshotEndpoints(' https://a.example/api , invalid , https://b.example/api '),
    ['https://a.example/api', 'https://b.example/api']
  );
  assert.deepEqual(resolveSnapshotEndpoints(''), SNAPSHOT_OVERPASS_ENDPOINTS);
  assert.deepEqual(resolveSnapshotEndpoints('ftp://not-http.example'), SNAPSHOT_OVERPASS_ENDPOINTS);

  // Nested cause formatting covers host, status, timeout, cause code/message, and AggregateError items.
  const resetErr = new TypeError('fetch failed', {
    cause: { code: 'ECONNRESET', message: 'socket hang up' }
  });
  const resetMsg = formatNetworkError(resetErr, 'https://overpass-api.de/api/interpreter');
  assert.ok(resetMsg.includes('overpass-api.de'));
  assert.ok(resetMsg.includes('fetch failed'));
  assert.ok(resetMsg.includes('cause=ECONNRESET'));
  assert.ok(resetMsg.includes('causeMessage=socket hang up'));

  const aggErr = new TypeError('fetch failed', {
    cause: { errors: [{ code: 'ETIMEDOUT' }, { code: 'ECONNREFUSED' }, { message: 'no route' }, { code: 'IGNORED' }] }
  });
  const aggMsg = formatNetworkError(aggErr, 'https://overpass.private.coffee/api/interpreter');
  assert.ok(aggMsg.includes('overpass.private.coffee'));
  assert.ok(aggMsg.includes('nested=ETIMEDOUT,ECONNREFUSED,no route'));
  assert.equal(aggMsg.includes('IGNORED'), false);

  const httpTimeoutErr = new Error('Overpass timeout');
  httpTimeoutErr.status = 504;
  httpTimeoutErr.timedOut = true;
  httpTimeoutErr.endpoint = 'https://maps.mail.ru/osm/tools/overpass/api/interpreter';
  assert.equal(
    formatNetworkError(httpTimeoutErr),
    'maps.mail.ru | HTTP 504 | timeout | Overpass timeout'
  );

  // Fallback across primary and secondary ECONNRESET to maps.mail.ru, checking headers and query timeout.
  const seenCalls = [];
  const warnLines = [];
  const testLogger = { log: () => {}, warn: (line) => warnLines.push(String(line)) };
  const mirrorState = createOverpassMirrorState(SNAPSHOT_OVERPASS_ENDPOINTS);
  const elements = await fetchOverpassTile([-71.10, 42.30, -71.00, 42.40], {
    mirrorState,
    fetchImpl: async (url, init) => {
      seenCalls.push({ url, headers: init.headers, data: new URLSearchParams(init.body).get('data') || '' });
      if (url.includes('overpass-api.de') || url.includes('overpass.private.coffee')) {
        throw new TypeError('fetch failed', { cause: { code: 'ECONNRESET' } });
      }
      return new Response(JSON.stringify({
        elements: [{ type: 'node', id: 77, lon: -71.05, lat: 42.35, tags: { amenity: 'waste_basket' } }]
      }), { status: 200 });
    },
    maxRetries: 0,
    sleepFn: async () => {},
    logger: testLogger
  });

  assert.equal(elements.length, 1);
  assert.equal(elements[0].id, 77);
  assert.deepEqual(seenCalls.map((c) => c.url), SNAPSHOT_OVERPASS_ENDPOINTS);
  for (const call of seenCalls) {
    assert.equal(call.headers['User-Agent'], SNAPSHOT_USER_AGENT);
    assert.equal(call.headers.Accept, 'application/json');
    assert.ok(call.data.includes('[timeout:25]'));
  }
  assert.equal(warnLines.length, 2);
  assert.ok(warnLines[0].includes('overpass-api.de'));
  assert.ok(warnLines[0].includes('ECONNRESET'));
  assert.ok(warnLines[1].includes('overpass.private.coffee'));
  assert.ok(warnLines[1].includes('ECONNRESET'));

  // Non-TypeError transient network errors (UND_ERR_CONNECT_TIMEOUT, ETIMEDOUT) also retry/fail over.
  const transientCalls = [];
  const transientState = createOverpassMirrorState(SNAPSHOT_OVERPASS_ENDPOINTS);
  const transientElements = await fetchOverpassTile([-71.10, 42.30, -71.00, 42.40], {
    mirrorState: transientState,
    fetchImpl: async (url) => {
      transientCalls.push(url);
      if (url.includes('overpass-api.de')) {
        throw new Error('connect failed', { cause: { code: 'UND_ERR_CONNECT_TIMEOUT' } });
      }
      if (url.includes('overpass.private.coffee')) {
        throw new Error('socket closed', { cause: { code: 'ETIMEDOUT' } });
      }
      return new Response(JSON.stringify({ elements: [] }), { status: 200 });
    },
    maxRetries: 0,
    sleepFn: async () => {},
    logger: { log: () => {}, warn: () => {} }
  });
  assert.deepEqual(transientElements, []);
  assert.deepEqual(transientCalls, SNAPSHOT_OVERPASS_ENDPOINTS);

  // All mirrors failing preserves previous snapshot file and surfaces host + ECONNRESET in failures and logs.
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tcnm-snap-net-'));
  try {
    const region = { id: 'boston', name: 'Greater Boston', bbox: [-71.10, 42.30, -71.00, 42.40] };
    const snapPath = path.join(tmpDir, 'boston.json');
    const prev = {
      version: 1,
      id: 'boston',
      name: 'Greater Boston',
      bbox: region.bbox,
      generatedAt: '2026-12-01T06:00:00.000Z',
      count: 1,
      items: [[10, -71.05, 42.35, 'trash']]
    };
    fs.writeFileSync(snapPath, `${JSON.stringify(prev)}\n`);

    const buildWarns = [];
    const buildRes = await runSnapshotBuild({
      regions: [region],
      outDir: tmpDir,
      endpoints: SNAPSHOT_OVERPASS_ENDPOINTS,
      fetchImpl: async () => {
        throw new TypeError('fetch failed', { cause: { code: 'ECONNRESET' } });
      },
      delayMs: 0,
      maxRetries: 0,
      sleepFn: async () => {},
      logger: { log: () => {}, warn: (line) => buildWarns.push(String(line)) }
    });
    assert.equal(buildRes.succeeded, 0);
    assert.equal(buildRes.failed, 1);
    assert.ok(buildRes.failures[0].message.includes('maps.mail.ru'));
    assert.ok(buildRes.failures[0].message.includes('ECONNRESET'));
    assert.ok(buildWarns.some((line) => line.includes('boston: failed') && line.includes('ECONNRESET')));
    assert.deepEqual(JSON.parse(fs.readFileSync(snapPath, 'utf8')), prev);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

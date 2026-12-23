/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import { HAMBURG_AUGUST_MACKE_WEG } from './hamburgAugustMackeWeg';
import { HAMBURG_BAUERBERG } from './hamburgBauerberg';
import { HAMBURG_BERZELIUSSTRASSE } from './hamburgBerzeliusstrasse';
import { HAMBURG_GLINDER_MOELLNER } from './hamburgGlinderMoellner';
import { HAMBURG_HOLZMUEHLENSTRASSE } from './hamburgHolzmuehlenstrasse';
import { HAMBURG_SELGROS_AUSFAHRT } from './hamburgSelgrosAusfahrt';
import type { SpotScene } from './types';

const SCENES: Record<string, SpotScene> = {
  [HAMBURG_GLINDER_MOELLNER.id]: HAMBURG_GLINDER_MOELLNER,
  [HAMBURG_SELGROS_AUSFAHRT.id]: HAMBURG_SELGROS_AUSFAHRT,
  [HAMBURG_AUGUST_MACKE_WEG.id]: HAMBURG_AUGUST_MACKE_WEG,
  [HAMBURG_HOLZMUEHLENSTRASSE.id]: HAMBURG_HOLZMUEHLENSTRASSE,
  [HAMBURG_BERZELIUSSTRASSE.id]: HAMBURG_BERZELIUSSTRASSE,
  [HAMBURG_BAUERBERG.id]: HAMBURG_BAUERBERG,
};

export function getSpotScene(id: string | undefined): SpotScene | undefined {
  return id ? SCENES[id] : undefined;
}

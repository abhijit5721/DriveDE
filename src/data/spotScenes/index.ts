/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import { HAMBURG_GLINDER_MOELLNER } from './hamburgGlinderMoellner';
import type { SpotScene } from './types';

const SCENES: Record<string, SpotScene> = {
  [HAMBURG_GLINDER_MOELLNER.id]: HAMBURG_GLINDER_MOELLNER,
};

export function getSpotScene(id: string | undefined): SpotScene | undefined {
  return id ? SCENES[id] : undefined;
}

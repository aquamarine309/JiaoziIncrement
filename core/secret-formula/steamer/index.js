/** Barrel that groups every steamer-layer config table into `GameDatabase.steamer`. */
import { steamerUpgrades } from './steamer-upgrades.js';
import { mixtureTypes } from './mixture-types.js';
import { tasks } from './tasks.js';

export const steamer = {
  upgrades: steamerUpgrades,
  mixtureTypes,
  tasks,
};

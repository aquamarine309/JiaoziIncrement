/**
 * Simulation upgrades: two upgrade trees paid with Cores and Energy.
 *
 * - "Preview" (知新, `SimulationUpgrade`) are permanent bit upgrades bought
 *   with Cores. Buying one while it would drop you below a reached milestone
 *   asks for confirmation through `Modal.loseMilestone`.
 * - "Review" (温故, `SimulationRebuyable`) are repeatable upgrades bought with
 *   Energy; every purchase raises the price of the other review upgrades.
 *
 * `resetAllSimulationUpgrades()` refunds part of the spent energy and concludes
 * the run.
 */
import {
  BitPurchasableMechanicState,
  RebuyableMechanicState,
} from './game-mechanics/index.js';
import { DC } from './constants.js';

/**
 * Multiplier applied to Energy production.
 * @returns {Decimal}
 */
export function totalEnergyMult() {
  let multiplier = DC.D1;
  multiplier = multiplier.timesEffectOf(SimulationRebuyable.energyBoost);
  return multiplier;
}

/**
 * Energy generated per second by the current Cores.
 * @returns {Decimal}
 */
export function energyPerSecond() {
  return Currency.cores.value.times(GameCache.totalEnergyMult.value);
}

/**
 * One rebuyable review upgrade. Purchased levels are stored in
 * `player.simulation.upgrades.review[id]`; the energy spent is tracked so it
 * can be partially refunded when the tree is reset.
 */
class SimulationRebuyableState extends RebuyableMechanicState {
  constructor(config) {
    super(config);
    this.lastCost = new Lazy(() => this.cost);
  }

  get currency() {
    return Currency.energy;
  }

  get boughtAmount() {
    return player.simulation.upgrades.review[this.id];
  }

  set boughtAmount(value) {
    player.simulation.upgrades.review[this.id] = value;
  }

  onPurchased() {
    player.simulation.spentEnergy = player.simulation.spentEnergy.add(
      this.lastCost.value,
    );
    GameCache.totalSimulationRebuyablesBought.invalidate();
    this.lastCost.invalidate();
  }
}

/**
 * One permanent preview upgrade, stored as a bit in
 * `player.simulation.upgrades.previewBits`.
 */
class SimulationUpgradeState extends BitPurchasableMechanicState {
  get currency() {
    return Currency.cores;
  }

  get isAffordable() {
    return this.currency.gte(this.cost + 15);
  }

  get bits() {
    return player.simulation.upgrades.previewBits;
  }

  set bits(value) {
    player.simulation.upgrades.previewBits = value;
  }

  get bitIndex() {
    return this.id;
  }

  get requirement() {
    return this.config.requirement();
  }

  get isUnlocked() {
    return (
      (player.simulation.upgrades.unlockedBits & (1 << this.bitIndex)) !== 0
    );
  }

  get isAvailableForPurchase() {
    return this.isUnlocked;
  }

  get canUnlock() {
    return this.config.checkRequirement() && !this.isUnlocked;
  }

  tryUnlock() {
    if (!this.canUnlock) return;
    this.unlock();
  }

  unlock() {
    player.simulation.upgrades.unlockedBits |= 1 << this.bitIndex;
  }

  purchase() {
    if (!this.canBeBought) return false;
    if (
      SimulationMilestone.all.some(
        (m) => Currency.cores.value.minus(this.cost).lt(m.cores) && m.isReached,
      )
    ) {
      Modal.loseMilestone.show({
        purchase: () => {
          super.purchase();
          concludeSimulationReset(true);
        },
      });
    } else {
      super.purchase();
    }
  }
}

/** All review (rebuyable) upgrades, keyed by config id. */
export const SimulationRebuyable = mapGameDataToObject(
  GameDatabase.simulation.upgrades.review,
  (config) => new SimulationRebuyableState(config),
);

/** All preview (permanent, bit-based) upgrades, keyed by config id. */
export const SimulationUpgrade = mapGameDataToObject(
  GameDatabase.simulation.upgrades.preview,
  (config) => new SimulationUpgradeState(config),
);

export const SimulationRebuyableGroup = {
  upgrades: SimulationRebuyable.all,

  get totalBought() {
    return GameCache.totalSimulationRebuyablesBought.value;
  },
};

/**
 * Fraction of spent energy refunded by a review-tree reset (at least 0.8).
 * @returns {number}
 */
export function getEnergyConversionEfficiency() {
  return Effects.max(0.8, SimulationMilestone.energyRate);
}

/**
 * Resets every review upgrade, refunds the share of spent energy allowed by
 * the energy-conversion efficiency and concludes the current simulation.
 */
export function resetAllSimulationUpgrades() {
  for (let upgrade of SimulationRebuyableGroup.upgrades) {
    upgrade.boughtAmount = 0;
    upgrade.lastCost.invalidate();
  }
  GameCache.totalSimulationRebuyablesBought.invalidate();
  Currency.energy.add(
    player.simulation.spentEnergy.times(
      GameCache.energyConversionEfficiency.value,
    ),
  );
  player.simulation.spentEnergy = DC.D0;
  concludeSimulationReset(true);
}

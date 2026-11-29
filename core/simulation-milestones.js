/**
 * Simulation milestones: passive bonuses unlocked by holding enough Cores in a
 * run. Milestones are lost when Cores drop below their threshold (for example
 * after buying a preview upgrade), which is why purchases warn when that would
 * happen. Definitions live in `core/secret-formula/simulation/`.
 */
import { GameMechanicState } from './game-mechanics/index.js';

/**
 * One milestone. It is reached while Cores stay at or above its cost, and
 * unlocked either from the start (ids 1-10) or with the `moreMilestone`
 * upgrade.
 */
class SimulationMilestoneState extends GameMechanicState {
  get cores() {
    return this.config.cores;
  }

  get isReached() {
    return this.isUnlocked && Currency.cores.gte(this.cores);
  }

  get isEffectActive() {
    return this.isReached;
  }

  get isUnlocked() {
    if (this.id <= 10) return true;
    return SimulationUpgrade.moreMilestone.isBought;
  }
}

export const SimulationMilestone = mapGameDataToObject(
  GameDatabase.simulation.milestones,
  (config) => new SimulationMilestoneState(config),
);

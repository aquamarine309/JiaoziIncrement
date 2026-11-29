/**
 * Simulation (模拟): the second prestige layer.
 *
 * Concluding a simulation wipes everything from the steamer layer down
 * (currencies, makers, factories, mixtures, steamer coins, tasks, collections)
 * and awards Cores. Cores fill the "preview" (知新) upgrade tree and also
 * generate Energy, which is spent on the rebuyable "review" (温故) upgrades.
 *
 * Unlike steamer resets, simulation upgrades are kept between simulations;
 * only the run itself is reset.
 */
import { DC } from './constants.js';

/** Manual "conclude simulation" entry point. */
export function manualConcludeSimulationRequest() {
  if (!Player.canConclude) return;
  concludeSimulationRequest();
}

/**
 * Requests a simulation reset. On the first unlock the full-screen animation
 * plays first; afterwards the reset happens immediately.
 * @param {boolean} [animation=true]
 */
export function concludeSimulationRequest(animation = true) {
  if (!Player.canConclude) return;
  if (!PlayerProgress.simulationUnlocked() && animation) {
    SimulationAnimation.start();
  } else {
    concludeSimulationReset(false);
  }
}

/**
 * Performs the simulation reset: rewards, stat updates and the full run wipe.
 * @param {boolean} [force=false] reset even when `Player.canConclude` is false
 *   (used by forced resets such as the upgrade reset)
 * @returns {boolean|undefined}
 */
export function concludeSimulationReset(force = false) {
  if (!Player.canConclude && !force) return false;
  EventHub.dispatch(GAME_EVENT.CONCLUDE_SIMULATION_BEFORE);
  if (Player.canConclude) giveSimulationRewards();
  simulationResetValues();
  SimulationAnimation.reverse();
  EventHub.dispatch(GAME_EVENT.CONCLUDE_SIMULATION_AFTER);
}

/**
 * Multiplier applied to Core gain (rebuyable and milestone bonuses).
 * @returns {Decimal}
 */
export function totalCoresMult() {
  let multiplier = DC.D1;
  multiplier = multiplier.timesEffectsOf(
    SimulationRebuyable.coreBoost,
    SimulationMilestone.coreBoost,
  );
  return multiplier;
}

/**
 * Cores awarded for concluding the current run. Based on Steamer Coins
 * (current plus pending steamer reward) on a log10/500 curve, then floored.
 * @returns {Decimal}
 */
export function gainedCores() {
  const sc = Currency.steamerCoins.value.add(gainedSteamerCoins());

  let cores = Decimal.pow(5, sc.log10() / 500 - 0.609324);
  cores = cores.times(GameCache.totalCoresMult.value);
  return cores.floor();
}

/** Number of simulations awarded per conclusion (currently always 1). */
export function gainedSimulations() {
  return DC.D1;
}

function simulationTabChange(first) {
  if (first) Tab.simulation.milestones.show();
}

/** Adds rewards, updates best-run records and advances simulation time. */
function giveSimulationRewards() {
  Currency.cores.add(gainedCores());
  simulationTabChange(!PlayerProgress.simulationUnlocked());
  player.records.bestSimulation.time = Math.min(
    player.records.bestSimulation.time,
    player.records.thisSimulation.time,
  );
  player.records.bestSimulation.realTime = Math.min(
    player.records.bestSteamer.realTime,
    player.records.thisSimulation.realTime,
  );
  Currency.simulations.add(gainedSimulations());
  addSimulationTime(
    player.records.thisSimulation.time,
    player.records.thisSimulation.realTime,
    gainedCores(),
    gainedSimulations(),
  );
}

/**
 * Wipes run progress for a new simulation. Steamer upgrades, cores and
 * simulation upgrades survive; collections and challenges are cleared unless
 * the matching milestones are reached.
 */
function simulationResetValues() {
  simulationUpdateStatistics();
  Currency.jiaozi.reset();
  Currency.money.reset();
  Makers.reset();
  Factories.resetAmount();
  Factories.fullReset();
  Currency.mixtures.reset();
  Currency.steamerCoins.reset();
  resetTasks();
  if (SimulationMilestone.qols2.isReached) {
    player.tasks.collections = 1;
  }
  Collections.fullReset();
  if (!SimulationMilestone.qols.isReached) {
    player.steamerUpgrades = new Set();
    player.break = false;
    Autobuyers.reset();
  }
  if (!SimulationMilestone.keepChall.isReached) {
    player.challenge.normal.completedBits = 0;
  }
  Wrapper.amount = 0;
  Stuffing.amount = 0;
  player.partSteamerCoins = 0;
  player.SCMultPurchases = 0;
  Currency.bigResetCount.reset();
  Currency.steamerCount.reset();
}

/** Clears per-run records and challenge state after a conclusion. */
function simulationUpdateStatistics() {
  player.records.bestBigReset.time = 999999999999;
  player.records.bestBigReset.realTime = 999999999999;
  player.records.thisSimulation.bestCoresMin = DC.D0;
  player.records.thisSimulation.bestCoresMinValue = DC.D0;
  player.records.thisSteamer.bestSCmin = DC.D0;
  player.records.thisSteamer.bestSCminValue = DC.D0;
  player.records.thisBigReset.bestColMin = 0;
  player.records.thisBigReset.bestColMinValue = 0;
  player.records.bestSteamer.time = 999999999999;
  player.records.bestSteamer.realTime = 999999999999;
  player.records.thisSimulation.maxJiaozi = DC.E1;
  player.records.thisSimulation.maxMoney = DC.D0;
  player.records.thisSimulation.maxSC = DC.D0;
  player.records.thisSimulation.time = 0;
  player.records.thisSimulation.realTime = 0;
  player.records.thisSteamer.maxJiaozi = DC.E1;
  player.records.thisSteamer.maxMoney = DC.D0;
  player.records.thisSteamer.maxCols = 0;
  player.records.thisSteamer.time = 0;
  player.records.thisSteamer.realTime = 0;
  player.records.thisBigReset.time = 0;
  player.records.thisBigReset.realTime = 0;
  player.records.thisSale.time = 0;
  player.records.thisSale.realTime = 0;
  player.records.thisBigReset.maxJiaozi = DC.E1;
  player.records.thisBigReset.maxMoney = DC.D0;
  player.maxResetJiaozi = DC.D0;
  resetChallengeStuff();
  if (
    !SimulationMilestone.weakGainedColls.isReached ||
    player.needResetCols ||
    Collections.activeAmount >= 5
  ) {
    resetCollectionsSelect();
  }
  GameCache.makerMultDecrease.invalidate();
  GameCache.energyConversionEfficiency.invalidate();
  player.requirementChecks.simulation.allRare = true;
}

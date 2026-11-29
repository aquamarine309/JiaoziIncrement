import { DC } from '../../constants.js';

export const simulationMilestones = {
  buyingMakerBoost: {
    id: 0,
    key: 'simulation_milestone_buyingMakerBoost_name',
    cores: 1,
    description: () =>
      $t('simulation_milestone_buyingMakerBoost_description', [
        formatPercents(0.1),
      ]),
    effect: 1.1,
  },
  qols: {
    id: 1,
    key: 'simulation_milestone_qols_name',
    cores: 2,
    description: () => $t('simulation_milestone_qols_description'),
  },
  wrapperBoostFactories: {
    id: 2,
    key: 'simulation_milestone_wrapperBoostFactories_name',
    cores: 3,
    description: () =>
      $t('simulation_milestone_wrapperBoostFactories_description'),
    effect: () => Wrapper.power.pow(0.0055),
    formatEffect: (value) => formatX(value, 2, 3),
  },
  keepChall: {
    id: 3,
    key: 'simulation_milestone_keepChall_name',
    cores: 5,
    description: () => $t('simulation_milestone_keepChall_description'),
  },
  autoFactory: {
    id: 4,
    key: 'simulation_milestone_autoFactory_name',
    cores: 10,
    description: () => $t('simulation_milestone_autoFactory_description'),
  },
  upgrades: {
    id: 5,
    key: 'simulation_milestone_upgrades_name',
    cores: 15,
    description: () => $t('simulation_milestone_upgrades_description'),
  },
  qols2: {
    id: 11,
    key: 'simulation_milestone_qols2_name',
    cores: 32,
    description: () => $t('simulation_milestone_qols2_description'),
  },
  energyRate: {
    id: 12,
    key: 'simulation_milestone_energyRate_name',
    cores: 80,
    description: () =>
      $t('simulation_milestone_energyRate_description', [formatPercents(0.95)]),
    effect: 0.95,
  },
  reviewBoost: {
    id: 13,
    key: 'simulation_milestone_reviewBoost_name',
    cores: 1e3,
    description: () =>
      $t('simulation_milestone_reviewBoost_description', [formatPercents(0.2)]),
    effect: 1.2,
  },
  reviewMaker: {
    id: 14,
    key: 'simulation_milestone_reviewMaker_name',
    cores: 3e3,
    description: () =>
      $t('simulation_milestone_reviewMaker_description', [formatX(1.2, 0, 1)]),
    effect: () => Decimal.pow(1.2, SimulationRebuyableGroup.totalBought),
    formatEffect: (value) => formatX(value, 0, 2),
  },
  factoryMaker: {
    id: 15,
    key: 'simulation_milestone_factoryMaker_name',
    cores: 5e3,
    description: () => $t('simulation_milestone_factoryMaker_description'),
    effect: () => Factory(1).productionPerSecond.minus(1).clampMin(0),
    formatEffect: (value) => $t('perSecond', [format(value, 2)]),
  },
  coreBoost: {
    id: 16,
    key: 'simulation_milestone_coreBoost_name',
    cores: 1e4,
    description: () => $t('simulation_milestone_coreBoost_description'),
    effect: () =>
      Math.clamp(1e5 / player.records.recentSimulation[0].realTime, 1, 50),
    formatEffect: (value) => formatX(value, 2, 1),
    cap: 50,
  },
  weakGainedColls: {
    id: 17,
    key: 'simulation_milestone_weakGainedColls_name',
    cores: 1e6,
    description: () =>
      $t('simulation_milestone_weakGainedColls_description', [
        formatPercents(0.5),
      ]),
    effect: () => gainedCols() * 0.5,
    formatEffect: (value) => `+${format(value, 2, 1)}`,
  },
  advancedSimulation: {
    id: 18,
    key: 'simulation_milestone_advancedSimulation_name',
    cores: Number.MAX_VALUE,
    description: () =>
      $t('simulation_milestone_advancedSimulation_description'),
  },
};

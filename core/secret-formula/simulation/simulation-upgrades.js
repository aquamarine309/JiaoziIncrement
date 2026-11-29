import { DC } from '../../constants.js';
import wordShift from '../../word-shift.js';

const formatCost = (value) => format(value, 2);

const rebuyable = (props) => {
  props.cost = () =>
    getHybridCostScaling(
      SimulationRebuyableGroup.totalBought,
      1e30,
      props.initialCost,
      props.costMult,
      props.costMult / 10,
      DC.E309,
      1e3,
      props.initialCost * props.costMult,
    );
  props.effect = () =>
    Decimal.pow(
      props.effectMult * SimulationMilestone.reviewBoost.effectOrDefault(1),
      player.simulation.upgrades.review[props.id],
    );
  props.description = () =>
    $t('reviewTemp', [
      formatX(
        props.effectMult * SimulationMilestone.reviewBoost.effectOrDefault(1),
        2,
        2,
      ),
      pluralize($t(props.purpose), 0, null, ''),
    ]);
  props.formatEffect = (value) => formatX(value, 2, 2);
  props.formatCost = formatCost;
  return props;
};

export const simulationUpgrades = {
  review: {
    makerBoost: rebuyable({
      id: 0,
      purpose: 'maker',
      effectMult: 1e60,
      initialCost: 60,
      costMult: 12,
    }),
    factoryBoost: rebuyable({
      id: 1,
      purpose: 'factory',
      effectMult: 100,
      initialCost: 100,
      costMult: 20,
    }),
    wrapperBoost: rebuyable({
      id: 2,
      purpose: 'wrapper',
      effectMult: 1.23,
      initialCost: 150,
      costMult: 40,
    }),
    coreBoost: rebuyable({
      id: 3,
      purpose: 'core',
      effectMult: 2.5,
      initialCost: 1e3,
      costMult: 56,
    }),
    energyBoost: rebuyable({
      id: 4,
      purpose: 'energy',
      effectMult: 5,
      initialCost: 3.6e3,
      costMult: 64,
    }),
  },
  preview: {
    moneyMaker: {
      id: 0,
      description: () =>
        $t('simulation_upgrade_moneyMaker_description', [
          formatInt(1),
          formatPow(2),
        ]),
      cost: 80,
      effects: {
        startingMaker: DC.D1,
        makerPow: 2,
      },
      formatCost,
      requirement: () => quantify($t('steamerCoin'), DC.E1000, 2),
      checkRequirement: () => Currency.steamerCoins.gt(DC.E1000),
    },
    moreMilestone: {
      id: 1,
      description: () => $t('simulation_upgrade_moreMilestone_description'),
      cost: 200,
      formatCost,
      requirement: () =>
        $t('simulation_upgrade_moreMilestone_requirement', [formatInt(6)]),
      checkRequirement: () => SimulationRebuyableGroup.totalBought >= 6,
    },
    unlockAmplifiedCollection: {
      id: 2,
      description: () =>
        $t('simulation_upgrade_unlockAmplifiedCollection_description'),
      cost: 1e6,
      formatCost,
      requirement: () =>
        $t('simulation_upgrade_unlockAmplifiedCollection_requirement', [
          format(1e18),
        ]),
      checkRequirement: () => player.totalColls >= 1e18,
    },
    unlockBH: {
      id: 3,
      description: () => $t('simulation_upgrade_unlockBH_description'),
      cost: 3e7,
      formatCost,
      requirement: () =>
        $t('simulation_upgrade_unlockBH_requirement', [
          formatInt(5),
          wordShift.wordCycle(['hours', 'days', 'weeks']),
        ]),
      checkRequirement: () => false,
    },
    unlockNewTask: {
      id: 4,
      description: () => $t('simulation_upgrade_unlockNewTask_description'),
      cost: 4e10,
      formatCost,
      requirement: () =>
        $t('simulation_upgrade_unlockNewTask_requirement', [
          formatInt(5),
          wordShift.wordCycle(['months', 'years', 'centuries']),
        ]),
      checkRequirement: () => false,
    },
  },
};

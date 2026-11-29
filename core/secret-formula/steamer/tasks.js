/**
 * Task definitions. Each task supplies:
 * - `goal(count)`: target value for the next completion
 * - `howMany()`: how many completions the current progress is worth
 * - `percents(goal, lastGoal)`: progress bar fill between two goals
 * - `reward`: description plus the effect granted per completion
 */
import { DC } from '../../constants.js';

export const tasks = {
  /** Takeaway task: reach growing Mixture amounts; rewards boost factories. */
  mixtures: {
    id: 1,
    key: 'mixtures',
    descriptionTemp: (value) => $t('takeaway_mixtures', [format(value)]),
    goal: (count) => {
      return DC.E50.times(DC.E25.pow(count));
    },
    howMany: () => {
      return (Currency.mixtures.exponent - 50) / 25;
    },
    percents: (goal, lastGoal = DC.D1) =>
      Currency.mixtures.value.div(lastGoal).pLog10() /
      goal.div(lastGoal).log10(),
    reward: {
      description: () => $t('task_mixtures_reward_description'),
      formatEffect: (value) => formatX(value, 2),
      effectFn: (count) => {
        return DC.E1.pow(count);
      },
    },
  },
  /** Takeaway task: buy wrappers; rewards raise the golden dumpling cap. */
  wrapper: {
    id: 2,
    key: 'wrapper',
    descriptionTemp: (value) => $t('takeaway_wrapper', [format(value, 2)]),
    goal: (count) => 1600 + 240 * count,
    howMany: () => (Wrapper.totalAmount - 1600) / 240,
    percents: (goal, lastGoal = 0) =>
      (Wrapper.totalAmount - lastGoal) / (goal - lastGoal),
    reward: {
      description: () => $t('task_wrapper_reward_description'),
      effectFn: (count) => Math.pow(count + 1, 2),
      formatEffect: (value) => formatX(value, 2),
    },
  },
  /** Takeaway task: earn steamer coins; rewards raise the mangosteen dumpling cap. */
  steamer: {
    id: 3,
    key: 'steamer',
    descriptionTemp: (value) => $t('takeaway_steamer', [format(value)]),
    goal: (count) => DC.E190.times(DC.E20.pow(count)),
    howMany: () => (Currency.steamerCoins.exponent - 190) / 20,
    percents: (goal, lastGoal = DC.D1) =>
      Currency.steamerCoins.value.div(lastGoal).pLog10() /
      goal.div(lastGoal).log10(),
    reward: {
      description: () => $t('task_steamer_reward_description'),
      effectFn: (count) => Math.pow(count + 1, 0.61),
      formatEffect: (value) => formatX(value, 2, 3),
    },
  },
  /** Takeaway task: reach huge Jiaozi counts with fewer than 4 active collections. */
  collections: {
    id: 4,
    key: 'collections',
    descriptionTemp: (value) =>
      $t('takeaway_collections', [formatInt(4), format(value)]),
    goal: (count) => DC.E30000.times(DC.E5000.pow(count)),
    howMany: () => (Currency.jiaozi.exponent - 30000) / 5000,
    percents: (goal, lastGoal = DC.D1) => {
      return (
        Currency.jiaozi.value.div(lastGoal).pLog10() /
        goal.div(lastGoal).log10()
      );
    },
    condition: () => Collections.activeAmount < 4,
    cap: 3,
    reward: {
      description: () => $t('task_collections_reward_description'),
      effectFn: (count) => count,
      formatEffect: (value) => `+${formatInt(value)}`,
    },
  },
};

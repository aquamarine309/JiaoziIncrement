import { DC } from '../../constants.js';

export const normalChallenges = [
  {
    id: 1,
    description: () => $t('challenge_1_description'),
    reward: {
      description: () => $t('challenge_1_reward_description'),
      effect: () => Math.pow(2, NormalChallenges.completed.length + 1) * 9,
      formatEffect: (value) =>
        NormalChallenges.completed.length === 8
          ? $t('challenge_1_reward_format_all')
          : $t('challenge_1_reward_format', [format(value / 9, 2)]),
    },
  },
  {
    id: 2,
    description: () => $t('challenge_2_description'),
    effect: 0.225,
    reward: {
      description: () =>
        $t('challenge_2_reward_description', [formatPercents(0.01)]),
      effect: () => gainedMoney().times(Time.deltaTime / 100),
    },
  },
  {
    id: 3,
    description: () => $t('challenge_3_description'),
    effect: () =>
      Decimal.pow(
        10,
        Decimal.pow(10, Wrapper.base.minus(1.1)).times(
          Decimal.pow(Math.min(Wrapper.totalAmount, 404), 0.95),
        ),
      ),
    reward: {
      description: () => $t('challenge_3_reward_description'),
      effect: () => Math.floor(Wrapper.amount / 6 + 1),
      formatEffect: (value) => formatX(value, 2),
    },
  },
  {
    id: 4,
    description: () =>
      $t('challenge_4_description', [format(1e21, 2), formatPow(0.82, 0, 2)]),
    effect: 0.82,
    reward: {
      description: () =>
        $t('challenge_4_reward_description', [formatPow(1.3, 0, 1)]),
      effect: 1.3,
    },
  },
  {
    id: 5,
    description: () => $t('challenge_5_description', [formatPercents(0.05)]),
    effect: 0.05,
    reward: {
      description: () =>
        $t('challenge_5_reward_description', [format(1.2, 0, 1)]),
      effect: 1.2,
    },
  },
  {
    id: 6,
    description: () => $t('challenge_6_description', [formatInt(1)]),
    effect: () => player.bigResetCount.min(625).pow(15).add(1),
    //625^15+1 approximate to 625^15
    cap: DC.D625P15,
    formatEffect: (value) => formatX(value, 2, 3),
    reward: {
      description: () => $t('challenge_6_reward_description'),
    },
  },
  {
    id: 7,
    description: () => $t('challenge_7_description', [formatInt(1)]),
    reward: {
      description: () => $t('challenge_7_reward_description'),
      effect: () => Decimal.pow(Time.thisSteamer.totalSeconds, 5).clampMin(1),
      formatEffect: (value) => formatX(value, 2, 3),
    },
  },
  {
    id: 8,
    description: () => $t('challenge_8_description', [formatPow(0.725, 2, 2)]),
    effect: 0.725,
    reward: {
      description: () => $t('challenge_8_reward_description'),
      effect: () =>
        Math.pow(player.records.thisSteamer.maxJiaozi.add(1).log10(), 1.5),
      formatEffect: (value) => `+${format(value, 2)}`,
      cap: 3.5e7,
    },
  },
];

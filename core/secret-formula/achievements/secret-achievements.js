export const secretAchievements = [
  {
    id: 11,
    description: () => $t('secret_achievement_11_description'),
    checkEvent: GAME_EVENT.ACHIEVEMENT_EVENT_OTHER,
  },
  {
    id: 12,
    description: () => $t('secret_achievement_12_description'),
    checkEvent: GAME_EVENT.CONCLUDE_SIMULATION_BEFORE,
    checkRequirement: () =>
      player.requirementChecks.simulation.allRare &&
      Player.canConclude &&
      Collections.rare.every((c) => c.isActive),
  },
  {
    id: 13,
    description: () => $t('secret_achievement_13_description'),
    checkEvent: GAME_EVENT.NORMAL_CHALLENGE_START,
    checkRequirement: (id) =>
      id === 3 &&
      !player.auto.autobuyersOn &&
      Autobuyers.unlocked.every((a) => !a.isActive),
  },
  {
    id: 14,
    description: () => $t('placeholder'),
    isPlaceholder: true,
    checkEvent: GAME_EVENT.ACHIEVEMENT_EVENT_OTHER,
  },
  {
    id: 15,
    description: () => $t('placeholder'),
    isPlaceholder: true,
    checkEvent: GAME_EVENT.ACHIEVEMENT_EVENT_OTHER,
  },
  {
    id: 16,
    description: () => $t('placeholder'),
    isPlaceholder: true,
    checkEvent: GAME_EVENT.ACHIEVEMENT_EVENT_OTHER,
  },
  {
    id: 17,
    description: () => $t('placeholder'),
    isPlaceholder: true,
    checkEvent: GAME_EVENT.ACHIEVEMENT_EVENT_OTHER,
  },
  {
    id: 18,
    description: () => $t('placeholder'),
    isPlaceholder: true,
    checkEvent: GAME_EVENT.ACHIEVEMENT_EVENT_OTHER,
  },
];

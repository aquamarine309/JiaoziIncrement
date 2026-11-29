export const confirmationTypes = [
  {
    name: 'confirmation_steamer',
    option: 'steamer',
    isUnlocked: () => PlayerProgress.steamerUnlocked(),
  },
];

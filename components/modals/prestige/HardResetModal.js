import ModalWrapperChoice from '../ModalWrapperChoice.js';

export default {
  name: 'HardResetModal',
  components: {
    ModalWrapperChoice,
  },
  data() {
    return {
      input: '',
    };
  },
  computed: {
    willHardReset() {
      return this.input === 'goodbye';
    },
    hasExtraNG() {
      return player.records.fullGameCompletions > 0;
    },
    hasSpeedrun() {
      return player.speedrun.isUnlocked;
    },
  },
  destroyed() {},
  methods: {
    hardReset() {
      if (this.willHardReset) GameStorage.hardReset();
      this.input = '';
    },
  },
  template: `<ModalWrapperChoice
:show-cancel="!willHardReset"
:show-confirm="willHardReset"
confirm-class="o-primary-btn--width-medium c-modal__confirm-btn c-modal-hard-reset-btn"
@confirm="hardReset"
>
<template #header>
HARD RESET
</template>
<div class="c-modal-message__text">
{{ $t('ui_modal_hard_reset_confirm') }}
<span class="c-modal-hard-reset-danger">{{ $t('ui_modal_hard_reset_nothing_appears') }}</span>
{{ $t('ui_modal_hard_reset_type_goodbye') }}
<div class="c-modal-hard-reset-danger">
{{ $t('ui_modal_hard_reset_will_reset') }}
</div>
</div>
<input
ref="input"
v-model="input"
type="text"
class="c-modal-input c-modal-hard-reset__input"
@keyup.esc="emitClose"
>
<div class="c-modal-hard-reset-info">
<div
v-if="willHardReset"
class="c-modal-hard-reset-danger"
>
{{ $t('ui_modal_hard_reset_destroyed') }}
</div>
<div v-else>
{{ $t('ui_modal_hard_reset_wrong_input') }}
</div>
</div>
<template #confirm-text>
{{ $t('ui_modal_hard_reset_button') }}
</template>
</ModalWrapperChoice>`,
};

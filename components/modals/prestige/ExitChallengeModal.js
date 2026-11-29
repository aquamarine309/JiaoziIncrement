import ModalWrapperChoice from '../ModalWrapperChoice.js';

export default {
  name: 'ExitChallengeModal',
  components: {
    ModalWrapperChoice,
  },
  props: {
    challengeName: {
      type: String,
      required: true,
    },
    normalName: {
      type: String,
      required: true,
    },
    hasHigherLayers: {
      type: Boolean,
      required: true,
    },
    exitFn: {
      type: Function,
      required: true,
    },
  },
  computed: {
    isRestarting() {
      return player.options.retryChallenge;
    },
  },
  methods: {
    handleYesClick() {
      this.exitFn();
      EventHub.ui.offAll(this);
    },
  },
  template: `<ModalWrapperChoice
option="exitChallenge"
@confirm="handleYesClick"
>
<template #header>
{{ isRestarting ? $t('ui_modal_exit_challenge_restart_header', [challengeName]) : $t('ui_modal_exit_challenge_exit_header', [challengeName]) }}
</template>

<div class="c-modal-message__text">
<span v-if="isRestarting">
{{ $t('ui_modal_exit_challenge_restart_body', [challengeName]) }}
</span>
<span v-else>
{{ $t('ui_modal_exit_challenge_exit_body', [normalName]) }}
</span>
</div>
<template #confirm-text>
{{ isRestarting ? $t('ui_modal_exit_challenge_restart') : $t('ui_modal_exit_challenge_exit') }}
</template>
</ModalWrapperChoice>`,
};

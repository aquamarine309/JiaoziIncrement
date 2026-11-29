import ModalWrapperChoice from './ModalWrapperChoice.js';

export default {
  name: 'BreakInfinityModal',
  components: {
    ModalWrapperChoice,
  },
  computed: {
    message() {
      return $t('ui_modal_break_infinity_message', [format(Number.MAX_VALUE)]);
    },
    extend() {
      return $t('extend');
    },
  },
  methods: {
    handleYesClick() {
      breakInfinity();
    },
  },
  template: `
  <ModalWrapperChoice
    :show-cancel="false"
    @confirm="handleYesClick"
  >
    <template #header>
      {{ $t('ui_modal_break_infinity_header') }}
    </template>
    <div class="c-modal-message__text">
      <span>
        {{ message }}
      </span>
    </div>
    <template #confirm-text>
      {{ extend }}
    </template>
  </ModalWrapperChoice>
  `,
};

import ModalWrapperChoice from './ModalWrapperChoice.js';
import PrimaryButton from '../PrimaryButton.js';
const OFFLINE_PROGRESS_TYPE = {
  IMPORTED: 0,
  LOCAL: 1,
  IGNORED: 2,
};
export default {
  name: 'ImportSaveModal',
  components: {
    ModalWrapperChoice,
    PrimaryButton,
  },
  data() {
    return {
      input: '',
      offlineImport: OFFLINE_PROGRESS_TYPE.IMPORTED,
    };
  },
  computed: {
    saveCheckString() {
      const save = GameSaveSerializer.deserialize(this.input);
      const rawString = GameStorage.checkPlayerObject(save);
      // Keep the length bounded; we don't want the modal to be too big for the screen for particularly bad errors
      return rawString.length > 300
        ? `${rawString.slice(0, 297)}...`
        : rawString;
    },
    player() {
      return this.saveCheckString === ''
        ? GameSaveSerializer.deserialize(this.input)
        : undefined;
    },
    fileName() {
      return this.player.options.saveFileName;
    },
    jiaozi() {
      return this.player.jiaozi;
    },
    hasInput() {
      return this.input !== '';
    },
    inputIsValid() {
      return this.inputIsValidSave || this.inputIsSecret;
    },
    inputIsValidSave() {
      return this.player !== undefined;
    },
    inputIsSecret() {
      return isSecretImport(this.input) || Theme.isSecretTheme(this.input);
    },
    isFromFuture() {
      return this.player.lastUpdate > Date.now();
    },
    lastOpened() {
      const ms = Date.now() - this.player.lastUpdate;
      return this.isFromFuture
        ? $t('ui_modal_import_future_save', [
            TimeSpan.fromMilliseconds(-ms).toString(),
          ])
        : $t('ui_modal_import_last_opened', [
            TimeSpan.fromMilliseconds(ms).toString(),
          ]);
    },
    offlineType() {
      // We update here in the computed method instead of elsewhere because otherwise it initializes the text
      // to a wrong or undefined setting
      this.updateOfflineSettings();

      switch (this.offlineImport) {
        case OFFLINE_PROGRESS_TYPE.IMPORTED:
          return $t('ui_modal_import_offline_mode_imported');
        case OFFLINE_PROGRESS_TYPE.LOCAL:
          return $t('ui_modal_import_offline_mode_local');
        case OFFLINE_PROGRESS_TYPE.IGNORED:
          return $t('ui_modal_import_offline_mode_ignored');
        default:
          throw new Error(
            'Unrecognized offline progress setting for importing',
          );
      }
    },
    offlineDetails() {
      if (this.offlineImport === OFFLINE_PROGRESS_TYPE.IGNORED) {
        return $t('ui_modal_import_offline_no_progress');
      }
      if (!GameStorage.offlineEnabled)
        return $t('ui_modal_import_offline_disabled');
      if (this.isFromFuture) return $t('ui_modal_import_offline_clock');

      const durationInMs = Date.now() - this.player.lastUpdate;
      const ticks = GameStorage.maxOfflineTicks(durationInMs);
      return `After importing, will simulate ${formatInt(ticks)} ticks of duration
${TimeSpan.fromMilliseconds(durationInMs / ticks).toStringShort()} each.`;
    },
    importYourSave() {
      return $t('importYourSave');
    },
    fileNameText() {
      return $t('fileName');
    },
    dumpling() {
      return $t('jiaozi', null, true);
    },
    importText() {
      return $t('imp');
    },
  },
  mounted() {
    this.$refs.input.select();
  },
  destroyed() {
    // Explicitly setting this to undefined after closing forces the game to fall-back to the stored settings within
    // the player object if this modal is closed - ie. it makes sure actions in the modal don't persist
    GameStorage.offlineEnabled = undefined;
    GameStorage.offlineTicks = undefined;
  },
  methods: {
    changeOfflineSetting() {
      this.offlineImport = (this.offlineImport + 1) % 3;
    },
    updateOfflineSettings() {
      switch (this.offlineImport) {
        case OFFLINE_PROGRESS_TYPE.IMPORTED:
          // These are default values from a new save, used if importing from pre-reality where these props don't exist
          GameStorage.offlineEnabled =
            this.player.options.offlineProgress ?? true;
          GameStorage.offlineTicks = this.player.options.offlineTicks ?? 1e5;
          break;
        case OFFLINE_PROGRESS_TYPE.LOCAL:
          GameStorage.offlineEnabled = player.options.offlineProgress;
          GameStorage.offlineTicks = player.options.offlineTicks;
          break;
        case OFFLINE_PROGRESS_TYPE.IGNORED:
          GameStorage.offlineEnabled = false;
          break;
      }
    },
    importSave() {
      if (!this.inputIsValid) return;
      this.emitClose();
      GameStorage.import(this.input);
    },
  },
  template: `
  <ModalWrapperChoice
    :show-cancel="!inputIsValid"
    :show-confirm="false"
  >
    <template #header>
      {{ importYourSave }}
    </template>
    <input
    ref="input"
    v-model="input"
    type="text"
    class="c-modal-input c-modal-import__input"
    @keyup.enter="importSave"
    @keyup.esc="emitClose"
  >
    <div class="c-modal-import__save-info">
      <div v-if="inputIsSecret">
        ???
      </div>
      <template v-else-if="inputIsValidSave">
        <div v-if="fileName">
          {{ fileNameText }}: {{ fileName }}
        </div>
        <div>{{ dumpling }}: {{ formatPostBreak(jiaozi, 2, 1) }}</div>
        
        <div class="c-modal-import__warning">
          {{ $t('ui_modal_import_overwrite_warning') }}
        </div>
        <br>
        <div>
          {{ lastOpened }}
          <div
            class="o-primary-btn"
            @click="changeOfflineSetting"
          >
            {{ $t('ui_modal_import_offline_label') }}: {{ offlineType }}
          </div>
          <span v-html="offlineDetails" />
        </div>
      </template>
      <div v-else-if="hasInput">
        {{ $t('ui_modal_import_invalid_save') }}:
        <br>
        {{ saveCheckString }}
      </div>
      <div
        v-if="player"
        class="c-modal-hard-reset-danger"
      >
      </div>
    </div>
    
    <PrimaryButton
      v-if="inputIsValid"
      class="o-primary-btn--width-medium c-modal-message__okay-btn c-modal__confirm-btn"
      @click="importSave"
    >
      {{ importText }}
    </PrimaryButton>
  </ModalWrapperChoice>
  `,
};

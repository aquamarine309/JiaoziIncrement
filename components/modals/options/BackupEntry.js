import PrimaryButton from '../../PrimaryButton.js';

import { BACKUP_SLOT_TYPE } from '../../../core/storage/index.js';

export default {
  name: 'BackupEntry',
  components: {
    PrimaryButton,
  },
  props: {
    slotData: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      currTime: 0,
    };
  },
  computed: {
    save() {
      return GameStorage.loadFromBackup(this.slotData.id);
    },
    progressStr() {
      if (!this.save) return $t('ui_modal_backup_empty');

      // These will be checked in order; the first nonzero resource will be returned
      const resources = [this.save.jiaozi];
      const names = [$t('jiaozi')];

      for (let index = 0; index < resources.length; index++) {
        const val = new Decimal(resources[index]);
        if (val.gt(0)) return `${names[index]}: ${formatPostBreak(val, 2)}`;
      }

      // In practice this should never happen, unless a save triggers on the same tick the very first AD1 is bought
      return $t('ui_modal_backup_no_resources');
    },
    slotType() {
      const formattedTime = this.slotData.intervalStr?.();
      switch (this.slotData.type) {
        case BACKUP_SLOT_TYPE.ONLINE:
          return $t('ui_modal_backup_slot_online', [formattedTime]);
        case BACKUP_SLOT_TYPE.OFFLINE:
          return $t('ui_modal_backup_slot_offline', [formattedTime]);
        case BACKUP_SLOT_TYPE.RESERVE:
          return $t('ui_modal_backup_slot_reserve');
        default:
          throw new Error('Unrecognized backup save type');
      }
    },
    lastSaved() {
      const lastSave = GameStorage.lastBackupTimes[this.slotData.id]?.date ?? 0;
      return lastSave
        ? $t('ui_modal_backup_last_saved', [
            TimeSpan.fromMilliseconds(this.currTime - lastSave).toString(),
          ])
        : $t('ui_modal_backup_slot_unused');
    },
  },
  methods: {
    update() {
      this.currTime = Date.now();
    },
    load() {
      if (!this.save) return;
      // This seems to be the only way to properly hide the modal after the save is properly loaded,
      // since the offline progress modal appears nearly immediately after clicking the button
      Modal.hide();

      // We still save to the reserve slot even if we're loading from it, so we temporarily store the
      // save-to-be-loaded into a string in this scope so that it doesn't get overwritten by the current save
      const toLoad = this.save;
      GameStorage.saveToReserveSlot();

      GameStorage.ignoreBackupTimer = true;
      GameStorage.offlineEnabled = player.options.loadBackupWithoutOffline
        ? false
        : undefined;
      GameStorage.oldBackupTimer = player.backupTimer;
      GameStorage.loadPlayerObject(toLoad);
      GameUI.notify.info($t('ui_modal_backup_saved', [this.slotData.id]));
      GameStorage.loadBackupTimes();
      GameStorage.ignoreBackupTimer = false;
      GameStorage.offlineEnabled = undefined;
      GameStorage.resetBackupTimer();
      GameStorage.save(true);
    },
  },
  template: `<div class="c-bordered-entry">
<h3>Slot #{{ slotData.id }}:</h3>
<span>{{ progressStr }}</span>
<span>
{{ slotType }}
</span>
<span class="c-fixed-height">{{ lastSaved }}</span>
<PrimaryButton
class="o-primary-btn--width-medium"
:class="{ 'o-primary-btn--disabled' : !save }"
@click="load()"
>
{{ $t('ui_modal_backup_load') }}
</PrimaryButton>
</div>`,
};

import { map } from 'nanostores';

export interface SettingsPanelState {
  isOpen: boolean;
  activeTab: string | null;
}

export const settingsPanelStore = map<SettingsPanelState>({
  isOpen: false,
  activeTab: null,
});

export const settingsPanelActions = {
  open: (tabId?: string) => {
    settingsPanelStore.setKey('isOpen', true);
    if (tabId) {
      settingsPanelStore.setKey('activeTab', tabId);
    }
  },

  close: () => {
    settingsPanelStore.setKey('isOpen', false);
    settingsPanelStore.setKey('activeTab', null);
  },

  setActiveTab: (tabId: string) => {
    settingsPanelStore.setKey('activeTab', tabId);
  },
};
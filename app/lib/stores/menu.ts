import { atom } from 'nanostores';

export const menuStore = atom({
  isOpen: false,
});

export const menuActions = {
  open: () => {
    menuStore.set({ isOpen: true });
  },
  close: () => {
    menuStore.set({ isOpen: false });
  },
  toggle: () => {
    const current = menuStore.get();
    menuStore.set({ isOpen: !current.isOpen });
  },
};
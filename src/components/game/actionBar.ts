/**
 * Where every phase's action bar sits: under the mission card, up top with the menu open, away during a chat.
 * On laptop widths the labels the HUD already shows are dropped so the bar clears the icon toolbar.
 */
export const actionBarClass = (menuOpen: boolean, dialogueOpen: boolean) =>
  `fixed left-1/2 z-30 w-max max-w-[calc(100%-1rem)] -translate-x-1/2 items-center gap-2 overflow-x-auto whitespace-nowrap rounded-2xl border border-white/10 bg-[#0B1F19]/92 px-2.5 py-1.5 text-white shadow-2xl backdrop-blur-xl [&>*]:shrink-0 ${
    menuOpen ? 'flex' : dialogueOpen ? 'hidden' : 'bottom-3 flex max-[1365px]:bottom-[68px] max-2xl:[&>span:not([data-keep])]:hidden'
  }`;

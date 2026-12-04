    /**
     * =========================================================================
     * Trip Palette - パステル可愛いカスタムSVGイラストライブラリ
     * すべての絵文字を排除し、統一された手描き風パステルSVGイラストを提供します。
     * =========================================================================
     */
    const SVG_ILLUSTRATIONS = {
      // 買い物リスト用
      shopCart: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 5H6.5L9 17.5H21L23.5 9H7.5" fill="#B5EAD7"/><circle cx="11" cy="22" r="1.8" fill="#FFF"/><circle cx="19.5" cy="22" r="1.8" fill="#FFF"/></svg>`,
      shopVegetable: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 23C8 15 11 10 14 9.5C17 9 19 11 18.5 14C18 17 13 20.5 6 23Z" fill="#FFDAC1"/><path d="M17 11L19 4.5M17.5 11L23.5 9M17 11L23 5" /><path d="M10.5 15L13 16M9 19L11 20"/></svg>`,
      shopFruit: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9.5C10 6.5 5 9 5 14.5C5 20 9 24 11.5 23C13 22.4 15 22.4 16.5 23C19 24 23 20 23 14.5C23 9 18 6.5 14 9.5Z" fill="#FFB7C5"/><path d="M14 9.5C14 7 15 5 17 4"/></svg>`,
      shopMeat: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15C5 9 11 5.5 17 6.5C22 7.5 24 11 22.5 15.5C20.5 21 13 23 8.5 21.5C6 20.5 5 18 5 15Z" fill="#FFD1DC"/><ellipse cx="14" cy="13.5" rx="3.5" ry="2.8" fill="#FFF"/></svg>`,
      shopFish: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14C7 8 15 7 19 14C15 21 7 20 4 14Z" fill="#B5EAD7"/><path d="M19 14L24 9.5V18.5L19 14Z" fill="#B5EAD7"/><circle cx="8.5" cy="12.5" r="1" fill="#5A4A4F"/></svg>`,
      shopMilk: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10L11 5H17L20 10V23.5H8V10Z" fill="#FFF"/><path d="M8 10H20"/><rect x="8" y="14" width="12" height="5" fill="#E0BBE4"/></svg>`,
      shopEgg: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4.5C9.5 4.5 6.5 12 6.5 16C6.5 20.5 9.8 23.5 14 23.5C18.2 23.5 21.5 20.5 21.5 16C21.5 12 18.5 4.5 14 4.5Z" fill="#FFF5BA"/></svg>`,
      shopBread: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 12C4 11 4.5 6.5 9 6H19C23.5 6.5 24 11 21 12V22H7V12Z" fill="#FFDAC1"/></svg>`,
      shopRice: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 13H23.5C23.5 19 19 22.5 14 22.5C9 22.5 4.5 19 4.5 13Z" fill="#E0BBE4"/><path d="M6.5 13C7 8 10 6 14 6C18 6 21 8 21.5 13" fill="#FFF"/></svg>`,
      shopSeasoning: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11 8.5H17L19.5 13V23.5H8.5V13L11 8.5Z" fill="#FFF5BA"/><rect x="11" y="4.5" width="6" height="4" rx="1" fill="#F08098"/><rect x="11" y="15" width="6" height="5" fill="#FFF"/></svg>`,
      shopDrink: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 4.5H16.5V8L19 12V23.5H9V12L11.5 8V4.5Z" fill="#B5EAD7"/><path d="M9 15H19M9 19H19"/></svg>`,
      shopFrozen: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4V24M5.3 9L22.7 19M22.7 9L5.3 19"/><path d="M11.5 5.5L14 8L16.5 5.5M11.5 22.5L14 20L16.5 22.5"/></svg>`,

      // アプリロゴ・スーツケース
      logoSuitcase: `<svg viewBox="0 0 36 36" fill="none" class="w-full h-full"><rect x="7" y="11" width="22" height="19" rx="4.5" fill="#FFF" stroke="#5A4A4F" stroke-width="2"/><path d="M13 11V8C13 6.3 14.3 5 16 5H20C21.7 5 23 6.3 23 8V11" stroke="#5A4A4F" stroke-width="2" stroke-linecap="round"/><rect x="11.5" y="11" width="2.5" height="19" fill="#B5EAD7"/><rect x="22" y="11" width="2.5" height="19" fill="#B5EAD7"/><path d="M15.5 20.5L17.3 22.3L21 18.5" stroke="#F08098" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

      // ナビゲーション・共通UIアイコン
      navHome: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M4.5 13L14 5L23.5 13V22.5C23.5 23.6 22.6 24.5 21.5 24.5H6.5C5.4 24.5 4.5 23.6 4.5 22.5V13Z" fill="#FFE4EC" stroke="#5A4A4F" stroke-width="1.8" stroke-linejoin="round"/><path d="M11 24.5V16.5H17V24.5" fill="#FFF5BA" stroke="#5A4A4F" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
      navChecklist: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="5" y="4" width="18" height="20" rx="4" fill="#E2F8F0" stroke="#5A4A4F" stroke-width="1.8"/><path d="M9.5 11.5L11.5 13.5L15 9.5" stroke="#F08098" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="17" y1="11.5" x2="19.5" y2="11.5" stroke="#5A4A4F" stroke-width="1.8" stroke-linecap="round"/><path d="M9.5 17.5L11.5 19.5L15 15.5" stroke="#6BCB9F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="17" y1="17.5" x2="19.5" y2="17.5" stroke="#5A4A4F" stroke-width="1.8" stroke-linecap="round"/></svg>`,
      gearSettings: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><circle cx="14" cy="14" r="8.5" fill="#F3E5F5" stroke="#5A4A4F" stroke-width="1.8"/><circle cx="14" cy="14" r="3.2" fill="#FFF" stroke="#5A4A4F" stroke-width="1.8"/><path d="M14 3V5.5M14 22.5V25M3 14H5.5M22.5 14H25M6.2 6.2L8 8M20 20L21.8 21.8M21.8 6.2L20 8M8 20L6.2 21.8" stroke="#5A4A4F" stroke-width="2" stroke-linecap="round"/></svg>`,
      phoneApp: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="7" y="3" width="14" height="22" rx="3.5" fill="#FFF" stroke="#5A4A4F" stroke-width="1.8"/><rect x="9.5" y="6.5" width="9" height="14" rx="1.5" fill="#FFE4EC"/><circle cx="14" cy="22.8" r="1" fill="#5A4A4F"/><path d="M12.5 13.5L13.8 14.8L16 12.2" stroke="#F08098" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      saveCloud: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><path d="M6.5 18H17.5C19.7 18 21.5 16.2 21.5 14C21.5 12 20 10.3 18.1 10.1C17.5 7.2 15 5 12 5C9.3 5 7 6.8 6.2 9.3C4.4 9.7 3 11.3 3 13.3C3 15.9 4.6 18 6.5 18Z" fill="#B5EAD7" stroke="#5A4A4F" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 13L11.2 14.7L14.8 11" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      sparkle: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" fill="#FFF5BA" stroke="#F08098" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
      plusWhite: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><path d="M12 5V19M5 12H19" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/></svg>`,
      plusCirclePink: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><circle cx="12" cy="12" r="9.5" fill="#FFE4EC" stroke="#F08098" stroke-width="1.7"/><path d="M12 8V16M8 12H16" stroke="#F08098" stroke-width="2" stroke-linecap="round"/></svg>`,
      clipboardList: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><rect x="5" y="4" width="14" height="17" rx="3" fill="#F3E5F5" stroke="#5A4A4F" stroke-width="1.7"/><path d="M9 4V3C9 2.4 9.4 2 10 2H14C14.6 2 15 2.4 15 3V4" stroke="#5A4A4F" stroke-width="1.7"/><line x1="8.5" y1="9.5" x2="15.5" y2="9.5" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round"/><line x1="8.5" y1="13.5" x2="15.5" y2="13.5" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round"/><line x1="8.5" y1="17.5" x2="12.5" y2="17.5" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round"/></svg>`,
      editPencil: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><path d="M15.5 4.5L19.5 8.5L8.5 19.5H4.5V15.5L15.5 4.5Z" fill="#FFF5BA" stroke="#5A4A4F" stroke-width="1.7" stroke-linejoin="round"/></svg>`,
      trashBin: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><path d="M4 7H20M9 7V4.5C9 4.2 9.2 4 9.5 4H14.5C14.8 4 15 4.2 15 4.5V7M6.5 7L7.5 19.5C7.6 20.3 8.2 21 9 21H15C15.8 21 16.4 20.3 16.5 19.5L17.5 7" fill="#FFE4EC" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      calendarIcon: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="#FFF" stroke="#5A4A4F" stroke-width="1.7"/><path d="M3.5 9.5H20.5" stroke="#5A4A4F" stroke-width="1.7"/><rect x="4.3" y="5.8" width="15.4" height="3.2" fill="#E0BBE4"/><path d="M8 3.5V6.5M16 3.5V6.5" stroke="#5A4A4F" stroke-width="1.8" stroke-linecap="round"/></svg>`,
      starFavorite: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><path d="M12 2.8L14.8 8.6L21.2 9.5L16.6 14L17.7 20.3L12 17.3L6.3 20.3L7.4 14L2.8 9.5L9.2 8.6L12 2.8Z" fill="#FFF5BA" stroke="#5A4A4F" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
      saveDisk: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><rect x="4" y="4" width="16" height="16" rx="3" fill="#B5EAD7" stroke="#5A4A4F" stroke-width="1.7"/><rect x="7.5" y="4" width="9" height="5.5" fill="#FFF" stroke="#5A4A4F" stroke-width="1.5"/><rect x="7" y="13" width="10" height="7" fill="#FFF" stroke="#5A4A4F" stroke-width="1.5"/></svg>`,
      exportUpload: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><path d="M12 15V4M12 4L8 8M12 4L16 8" stroke="#5A4A4F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 15V18C4 19.1 4.9 20 6 20H18C19.1 20 20 19.1 20 18V15" stroke="#5A4A4F" stroke-width="2" stroke-linecap="round"/></svg>`,
      importDownload: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><path d="M12 4V15M12 15L8 11M12 15L16 11" stroke="#5A4A4F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 15V18C4 19.1 4.9 20 6 20H18C19.1 20 20 19.1 20 18V15" stroke="#5A4A4F" stroke-width="2" stroke-linecap="round"/></svg>`,
      refreshSync: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><path d="M4 12C4 7.6 7.6 4 12 4C15.1 4 17.8 5.8 19.1 8.4M20 12C20 16.4 16.4 20 12 20C8.9 20 6.2 18.2 4.9 15.6" stroke="#5A4A4F" stroke-width="2" stroke-linecap="round"/><path d="M19.5 4.5V8.5H15.5M4.5 19.5V15.5H8.5" stroke="#5A4A4F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      warningTriangle: `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full"><path d="M12 3L22 20H2L12 3Z" fill="#FFF5BA" stroke="#B45309" stroke-width="1.8" stroke-linejoin="round"/><line x1="12" y1="9.5" x2="12" y2="14" stroke="#B45309" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1" fill="#B45309"/></svg>`,
      partyPopper: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M5 23L10 9L19 18L5 23Z" fill="#FFB7C5" stroke="#5A4A4F" stroke-width="1.7" stroke-linejoin="round"/><circle cx="17" cy="6" r="1.5" fill="#F4D35E"/><circle cx="22" cy="11" r="1.5" fill="#6BCB9F"/><path d="M14 4L15 6M21 6L19 8M23 15L21 14" stroke="#B388EB" stroke-width="1.8" stroke-linecap="round"/></svg>`,

      // 行き・帰り飛行機イラスト
      plane: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M23 6L4 13.5L11 16L19.5 9.5L13 17.5L16.5 23L23 6Z" fill="#FFD1DC" stroke="#5A4A4F" stroke-width="1.7" stroke-linejoin="round"/></svg>`,
      planeTakeoff: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M4 17.5L9 16L13 9.5L15.5 9L13.5 15L19.5 13.2L21.5 10.5L23.5 10L22 14.5L24 15.5C24.8 16 24.5 17 23.5 17.3L9.5 21.2C7.5 21.7 5.2 20.5 4 17.5Z" fill="#FFB7C5" stroke="#5A4A4F" stroke-width="1.6" stroke-linejoin="round"/><line x1="4" y1="24" x2="24" y2="24" stroke="#F08098" stroke-width="1.8" stroke-linecap="round"/></svg>`,
      planeLanding: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M5 10.5L9.5 12L15.5 7.5L18 8.2L14 13.5L20 15.3L22.8 13.8L24.5 14.5L21.5 17.5L23 19.2C23.5 20 22.8 20.8 21.8 20.5L8 16.5C6 16 4.5 13.8 5 10.5Z" fill="#B5EAD7" stroke="#5A4A4F" stroke-width="1.6" stroke-linejoin="round"/><line x1="4" y1="24" x2="24" y2="24" stroke="#6BCB9F" stroke-width="1.8" stroke-linecap="round"/></svg>`,

      // 9カテゴリ＆持ち物アイテム用パステルSVGイラスト（全32種）
      wallet: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="4" y="7" width="20" height="15" rx="4" fill="#FFD1DC" stroke="#5A4A4F" stroke-width="1.7"/><path d="M4 11H24" stroke="#5A4A4F" stroke-width="1.5"/><rect x="17" y="13" width="7" height="5" rx="2" fill="#FFF" stroke="#5A4A4F" stroke-width="1.5"/><circle cx="19.5" cy="15.5" r="1" fill="#F08098"/></svg>`,
      money: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="3.5" y="7.5" width="21" height="13" rx="2.5" fill="#B5EAD7" stroke="#5A4A4F" stroke-width="1.7"/><circle cx="14" cy="14" r="3" fill="#FFF5BA" stroke="#5A4A4F" stroke-width="1.5"/><circle cx="7" cy="14" r="1" fill="#5A4A4F"/><circle cx="21" cy="14" r="1" fill="#5A4A4F"/></svg>`,
      idCard: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="3.5" y="6.5" width="21" height="15" rx="3" fill="#FFF" stroke="#5A4A4F" stroke-width="1.7"/><circle cx="9.5" cy="12.5" r="2.2" fill="#FFD1DC" stroke="#5A4A4F" stroke-width="1.4"/><path d="M6.5 17.5C7 15.8 12 15.8 12.5 17.5" stroke="#5A4A4F" stroke-width="1.4" stroke-linecap="round"/><line x1="15" y1="11.5" x2="21" y2="11.5" stroke="#B388EB" stroke-width="1.8" stroke-linecap="round"/><line x1="15" y1="15.5" x2="20" y2="15.5" stroke="#5A4A4F" stroke-width="1.6" stroke-linecap="round"/></svg>`,
      insuranceCard: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="3.5" y="6.5" width="21" height="15" rx="3" fill="#E2F8F0" stroke="#5A4A4F" stroke-width="1.7"/><path d="M9.5 11V17M6.5 14H12.5" stroke="#F08098" stroke-width="2.2" stroke-linecap="round"/><line x1="15.5" y1="12" x2="21" y2="12" stroke="#5A4A4F" stroke-width="1.6" stroke-linecap="round"/><line x1="15.5" y1="16" x2="20" y2="16" stroke="#5A4A4F" stroke-width="1.6" stroke-linecap="round"/></svg>`,
      keyItem: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><circle cx="9.5" cy="14" r="4.5" fill="#FFF5BA" stroke="#5A4A4F" stroke-width="1.7"/><circle cx="9.5" cy="14" r="1.5" fill="#FFF" stroke="#5A4A4F" stroke-width="1.3"/><path d="M14 14H23.5M19.5 14V17.5M22.5 14V17" stroke="#5A4A4F" stroke-width="1.8" stroke-linecap="round"/></svg>`,

      electronicsPlug: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M11 4V8.5M17 4V8.5" stroke="#5A4A4F" stroke-width="2" stroke-linecap="round"/><path d="M8 8.5H20V13.5C20 16.8 17.3 19.5 14 19.5C10.7 19.5 8 16.8 8 13.5V8.5Z" fill="#E0BBE4" stroke="#5A4A4F" stroke-width="1.7"/><path d="M14 19.5V24" stroke="#5A4A4F" stroke-width="2" stroke-linecap="round"/></svg>`,
      smartphone: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="7.5" y="3.5" width="13" height="21" rx="3" fill="#F3E5F5" stroke="#5A4A4F" stroke-width="1.7"/><rect x="9.5" y="6.5" width="9" height="14" rx="1" fill="#FFF"/><circle cx="14" cy="22.3" r="1" fill="#5A4A4F"/></svg>`,
      batteryPack: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="7" y="6" width="14" height="18" rx="3" fill="#B5EAD7" stroke="#5A4A4F" stroke-width="1.7"/><path d="M11 6V4.5H17V6" stroke="#5A4A4F" stroke-width="1.7"/><path d="M14.5 10.5L11.5 15H14.5L13.5 19.5L16.5 15H13.5L14.5 10.5Z" fill="#FFF5BA" stroke="#5A4A4F" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
      earphones: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M6 16V14C6 9.6 9.6 6 14 6C18.4 6 22 9.6 22 14V16" stroke="#5A4A4F" stroke-width="2" stroke-linecap="round"/><rect x="4.5" y="14" width="4" height="7" rx="2" fill="#FFB7C5" stroke="#5A4A4F" stroke-width="1.6"/><rect x="19.5" y="14" width="4" height="7" rx="2" fill="#FFB7C5" stroke="#5A4A4F" stroke-width="1.6"/></svg>`,
      cameraItem: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="3.5" y="8" width="21" height="14" rx="3.5" fill="#FFF5BA" stroke="#5A4A4F" stroke-width="1.7"/><path d="M9.5 8L11 5.5H17L18.5 8" fill="#FFD1DC" stroke="#5A4A4F" stroke-width="1.6" stroke-linejoin="round"/><circle cx="14" cy="15" r="4" fill="#FFF" stroke="#5A4A4F" stroke-width="1.7"/><circle cx="14" cy="15" r="1.8" fill="#B5EAD7"/></svg>`,

      tshirt: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M9 5.5L4 9L6.5 13L9 11.5V22.5H19V11.5L21.5 13L24 9L19 5.5C17.5 7 15.8 7.8 14 7.8C12.2 7.8 10.5 7 9 5.5Z" fill="#B5EAD7" stroke="#5A4A4F" stroke-width="1.7" stroke-linejoin="round"/></svg>`,
      underwear: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M5 9H23V13C20.5 13.5 18 16.5 17 20.5H11C10 16.5 7.5 13.5 5 13V9Z" fill="#FFE4EC" stroke="#5A4A4F" stroke-width="1.7" stroke-linejoin="round"/><line x1="5" y1="11.5" x2="23" y2="11.5" stroke="#F08098" stroke-width="1.4"/></svg>`,
      socks: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M12 5H18V15.5C18 17.5 16.8 19.2 15 20L11 21.8C9.2 22.6 7.2 21.6 6.7 19.7C6.2 18 7.2 16.2 8.9 15.6L12 14.5V5Z" fill="#FFF5BA" stroke="#5A4A4F" stroke-width="1.7" stroke-linejoin="round"/><line x1="12" y1="8.5" x2="18" y2="8.5" stroke="#F08098" stroke-width="1.7"/></svg>`,
      pajamas: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M8.5 5.5L4.5 9.5L7 12.5L9.5 10.5V22H18.5V10.5L21 12.5L23.5 9.5L19.5 5.5L14 8L8.5 5.5Z" fill="#E0BBE4" stroke="#5A4A4F" stroke-width="1.7" stroke-linejoin="round"/><line x1="14" y1="8" x2="14" y2="22" stroke="#5A4A4F" stroke-width="1.4"/></svg>`,

      toothbrush: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M6 22L20 8" stroke="#5A4A4F" stroke-width="2.4" stroke-linecap="round"/><path d="M17.5 10.5L20.5 13.5L23.5 10.5L20.5 7.5" fill="#B5EAD7" stroke="#5A4A4F" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
      toothpaste: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M7 18L16 6L22 12L10 21L7 18Z" fill="#FFF" stroke="#5A4A4F" stroke-width="1.7" stroke-linejoin="round"/><path d="M5.5 20.5L8.5 22.5" stroke="#F08098" stroke-width="2.2" stroke-linecap="round"/><path d="M12 11.5L16.5 16" stroke="#B5EAD7" stroke-width="2"/></svg>`,
      cosmetics: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="10" y="13" width="8" height="10.5" rx="2" fill="#FFD1DC" stroke="#5A4A4F" stroke-width="1.7"/><path d="M11.5 13V7.5L16.5 5.5V13" fill="#F08098" stroke="#5A4A4F" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
      towel: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="7" y="5" width="14" height="18" rx="2.5" fill="#FFF5BA" stroke="#5A4A4F" stroke-width="1.7"/><line x1="7" y1="18.5" x2="21" y2="18.5" stroke="#F08098" stroke-width="1.8"/><path d="M9 23V24.5M12.3 23V24.5M15.7 23V24.5M19 23V24.5" stroke="#5A4A4F" stroke-width="1.4" stroke-linecap="round"/></svg>`,

      tissueBox: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="4.5" y="12" width="19" height="10" rx="2.5" fill="#FFDAC1" stroke="#5A4A4F" stroke-width="1.7"/><path d="M10.5 12C10.5 8 12.5 5.5 14.5 5.5C16.5 5.5 17.5 8.5 17.5 12" fill="#FFF" stroke="#5A4A4F" stroke-width="1.6"/></svg>`,
      wetWipes: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="4.5" y="9" width="19" height="12" rx="3" fill="#E2F8F0" stroke="#5A4A4F" stroke-width="1.7"/><ellipse cx="14" cy="15" rx="5" ry="2.8" fill="#FFF" stroke="#5A4A4F" stroke-width="1.4"/></svg>`,
      faceMask: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="7" y="9" width="14" height="10" rx="3" fill="#FFF" stroke="#5A4A4F" stroke-width="1.7"/><path d="M7 10.5C4.5 10.5 4 12.5 4 14C4 15.5 4.5 17.5 7 17.5M21 10.5C23.5 10.5 24 12.5 24 14C24 15.5 23.5 17.5 21 17.5" stroke="#5A4A4F" stroke-width="1.6"/><line x1="10" y1="12.5" x2="18" y2="12.5" stroke="#FFD1DC" stroke-width="1.5" stroke-linecap="round"/><line x1="10" y1="15.5" x2="18" y2="15.5" stroke="#FFD1DC" stroke-width="1.5" stroke-linecap="round"/></svg>`,
      umbrella: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M4.5 14C4.5 8.8 8.8 5 14 5C19.2 5 23.5 8.8 23.5 14H4.5Z" fill="#E0BBE4" stroke="#5A4A4F" stroke-width="1.7" stroke-linejoin="round"/><path d="M14 14V21C14 22.4 12.9 23.5 11.5 23.5C10.4 23.5 9.5 22.6 9.5 21.5" stroke="#5A4A4F" stroke-width="1.8" stroke-linecap="round"/></svg>`,

      medicinePill: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><g transform="rotate(-35 14 14)"><rect x="6" y="10" width="16" height="8" rx="4" fill="#FFF" stroke="#5A4A4F" stroke-width="1.7"/><path d="M14 10H18C20.2 10 22 11.8 22 14C22 16.2 20.2 18 18 18H14V10Z" fill="#FFB7C5" stroke="#5A4A4F" stroke-width="1.7"/></g></svg>`,
      bandage: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><g transform="rotate(-35 14 14)"><rect x="4.5" y="10" width="19" height="8" rx="3.5" fill="#FFDAC1" stroke="#5A4A4F" stroke-width="1.7"/><rect x="11" y="10.5" width="6" height="7" fill="#FFF" stroke="#5A4A4F" stroke-width="1.3"/><circle cx="13" cy="13" r="0.7" fill="#5A4A4F"/><circle cx="15" cy="15" r="0.7" fill="#5A4A4F"/></g></svg>`,

      petPaw: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><ellipse cx="14" cy="17.5" rx="5" ry="4" fill="#FFB7C5" stroke="#5A4A4F" stroke-width="1.6"/><circle cx="8" cy="12" r="2.2" fill="#FFB7C5" stroke="#5A4A4F" stroke-width="1.5"/><circle cx="12" cy="9.5" r="2.2" fill="#FFB7C5" stroke="#5A4A4F" stroke-width="1.5"/><circle cx="16" cy="9.5" r="2.2" fill="#FFB7C5" stroke="#5A4A4F" stroke-width="1.5"/><circle cx="20" cy="12" r="2.2" fill="#FFB7C5" stroke="#5A4A4F" stroke-width="1.5"/></svg>`,
      petBone: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M8.5 11.5C7.1 11.5 6 10.4 6 9C6 7.6 7.1 6.5 8.5 6.5C9.7 6.5 10.7 7.3 10.9 8.5H17.1C17.3 7.3 18.3 6.5 19.5 6.5C20.9 6.5 22 7.6 22 9C22 10.4 20.9 11.5 19.5 11.5C19.5 12.1 19.5 15.9 19.5 16.5C20.9 16.5 22 17.6 22 19C22 20.4 20.9 21.5 19.5 21.5C18.3 21.5 17.3 20.7 17.1 19.5H10.9C10.7 20.7 9.7 21.5 8.5 21.5C7.1 21.5 6 20.4 6 19C6 17.6 7.1 16.5 8.5 16.5V11.5Z" fill="#FFF5BA" stroke="#5A4A4F" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
      petBowl: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M5 14H23L21 21H7L5 14Z" fill="#B5EAD7" stroke="#5A4A4F" stroke-width="1.7" stroke-linejoin="round"/><path d="M8 14C8 11.5 10.5 10 14 10C17.5 10 20 11.5 20 14" fill="#FFDAC1" stroke="#5A4A4F" stroke-width="1.5"/></svg>`,

      giftBox: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><rect x="5" y="11" width="18" height="12.5" rx="2.5" fill="#FFE4EC" stroke="#5A4A4F" stroke-width="1.7"/><rect x="4" y="8" width="20" height="4" rx="1.5" fill="#FFB7C5" stroke="#5A4A4F" stroke-width="1.7"/><line x1="14" y1="8" x2="14" y2="23.5" stroke="#F08098" stroke-width="2.2"/><path d="M14 8C14 8 10 4 8.5 6C7 8 11.5 8 14 8ZM14 8C14 8 18 4 19.5 6C21 8 16.5 8 14 8Z" fill="#FFF5BA" stroke="#5A4A4F" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
      cookieSweet: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><circle cx="14" cy="14" r="9.5" fill="#FFDAC1" stroke="#5A4A4F" stroke-width="1.7"/><circle cx="11" cy="11" r="1.2" fill="#5A4A4F"/><circle cx="17" cy="12" r="1.2" fill="#5A4A4F"/><circle cx="12.5" cy="16.5" r="1.2" fill="#5A4A4F"/><circle cx="16.5" cy="17" r="1" fill="#5A4A4F"/></svg>`,
      shoppingBag: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M6.5 10H21.5L22.5 23H5.5L6.5 10Z" fill="#F3E5F5" stroke="#5A4A4F" stroke-width="1.7" stroke-linejoin="round"/><path d="M10.5 10V8C10.5 6.1 12.1 4.5 14 4.5C15.9 4.5 17.5 6.1 17.5 8V10" stroke="#5A4A4F" stroke-width="1.7" stroke-linecap="round"/></svg>`,
      backpack: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M7.5 12C7.5 8.4 10.4 5.5 14 5.5C17.6 5.5 20.5 8.4 20.5 12V21.5C20.5 22.6 19.6 23.5 18.5 23.5H9.5C8.4 23.5 7.5 22.6 7.5 21.5V12Z" fill="#FFD1DC" stroke="#5A4A4F" stroke-width="1.7"/><rect x="10" y="14.5" width="8" height="6" rx="2" fill="#FFF" stroke="#5A4A4F" stroke-width="1.5"/><path d="M11.5 5.5V4C11.5 3.2 12.2 2.5 13 2.5H15C15.8 2.5 16.5 3.2 16.5 4V5.5" stroke="#5A4A4F" stroke-width="1.6"/></svg>`,
      cardboardBox: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M5 10L14 5.5L23 10V19L14 23.5L5 19V10Z" fill="#FFF5BA" stroke="#5A4A4F" stroke-width="1.7" stroke-linejoin="round"/><path d="M5 10L14 14.5L23 10M14 14.5V23.5" stroke="#5A4A4F" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
      ticketPass: `<svg viewBox="0 0 28 28" fill="none" class="w-full h-full"><path d="M4.5 8.5H23.5V12C22.4 12 21.5 12.9 21.5 14C21.5 15.1 22.4 16 23.5 16V19.5H4.5V16C5.6 16 6.5 15.1 6.5 14C6.5 12.9 5.6 12 4.5 12V8.5Z" fill="#E0BBE4" stroke="#5A4A4F" stroke-width="1.7" stroke-linejoin="round"/><line x1="15.5" y1="9" x2="15.5" y2="19" stroke="#5A4A4F" stroke-width="1.5" stroke-dasharray="2 2"/></svg>`
    };

    // -------------------------------------------------------------------------
    // 1.5. マスタデータ定義（9カテゴリ・初期テンプレート・選択可能アイコン）
    // -------------------------------------------------------------------------
    const CATEGORIES = [
      { id: 'valuables', name: '貴重品', icon: 'wallet', color: '#FFD1DC' },
      { id: 'electronics', name: '電子機器', icon: 'electronicsPlug', color: '#E0BBE4' },
      { id: 'clothes', name: '衣類', icon: 'tshirt', color: '#B5EAD7' },
      { id: 'toiletries', name: '洗面用具', icon: 'toothbrush', color: '#FFF5BA' },
      { id: 'daily', name: '日用品', icon: 'tissueBox', color: '#FFDAC1' },
      { id: 'medical', name: '薬・衛生用品', icon: 'medicinePill', color: '#FFB7C5' },
      { id: 'pets', name: 'ペット用品', icon: 'petPaw', color: '#E2F8F0' },
      { id: 'souvenirs', name: 'お土産', icon: 'giftBox', color: '#FFE4EC' },
      { id: 'others', name: 'その他', icon: 'cardboardBox', color: '#F3E5F5' }
    ];

    const DEFAULT_TEMPLATES = [
      // 貴重品
      { id: 'tpl_1', categoryId: 'valuables', name: '財布', icon: 'wallet' },
      { id: 'tpl_2', categoryId: 'valuables', name: '現金', icon: 'money' },
      { id: 'tpl_3', categoryId: 'valuables', name: '身分証', icon: 'idCard' },
      { id: 'tpl_4', categoryId: 'valuables', name: '保険証', icon: 'insuranceCard' },
      { id: 'tpl_5', categoryId: 'valuables', name: '鍵', icon: 'keyItem' },
      // 電子機器
      { id: 'tpl_6', categoryId: 'electronics', name: 'スマホ', icon: 'smartphone' },
      { id: 'tpl_7', categoryId: 'electronics', name: '充電器', icon: 'electronicsPlug' },
      { id: 'tpl_8', categoryId: 'electronics', name: 'モバイルバッテリー', icon: 'batteryPack' },
      { id: 'tpl_9', categoryId: 'electronics', name: 'イヤホン', icon: 'earphones' },
      // 衣類
      { id: 'tpl_10', categoryId: 'clothes', name: '下着', icon: 'underwear' },
      { id: 'tpl_11', categoryId: 'clothes', name: '靴下', icon: 'socks' },
      { id: 'tpl_12', categoryId: 'clothes', name: '着替え', icon: 'tshirt' },
      { id: 'tpl_13', categoryId: 'clothes', name: 'パジャマ', icon: 'pajamas' },
      // 洗面用具
      { id: 'tpl_14', categoryId: 'toiletries', name: '歯ブラシ', icon: 'toothbrush' },
      { id: 'tpl_15', categoryId: 'toiletries', name: '歯磨き粉', icon: 'toothpaste' },
      { id: 'tpl_16', categoryId: 'toiletries', name: '化粧品', icon: 'cosmetics' },
      { id: 'tpl_17', categoryId: 'toiletries', name: 'タオル', icon: 'towel' },
      // 日用品
      { id: 'tpl_18', categoryId: 'daily', name: 'ティッシュ', icon: 'tissueBox' },
      { id: 'tpl_19', categoryId: 'daily', name: 'ウェットティッシュ', icon: 'wetWipes' },
      { id: 'tpl_20', categoryId: 'daily', name: 'マスク', icon: 'faceMask' },
      // 薬・衛生用品
      { id: 'tpl_21', categoryId: 'medical', name: '常備薬', icon: 'medicinePill' },
      { id: 'tpl_22', categoryId: 'medical', name: '絆創膏', icon: 'bandage' },
      // ペット用品
      { id: 'tpl_23', categoryId: 'pets', name: 'リード', icon: 'petPaw' },
      { id: 'tpl_24', categoryId: 'pets', name: 'フード', icon: 'petBone' },
      { id: 'tpl_25', categoryId: 'pets', name: '水入れ', icon: 'petBowl' },
      { id: 'tpl_26', categoryId: 'pets', name: 'トイレ用品', icon: 'petPaw' },
      // その他
      { id: 'tpl_27', categoryId: 'others', name: '買い物袋', icon: 'shoppingBag' },
      { id: 'tpl_28', categoryId: 'others', name: '旅行用バッグ', icon: 'backpack' }
    ];

    const PICKABLE_ICONS = [
      'wallet', 'money', 'idCard', 'insuranceCard', 'keyItem',
      'smartphone', 'electronicsPlug', 'batteryPack', 'earphones', 'cameraItem',
      'tshirt', 'underwear', 'socks', 'pajamas',
      'toothbrush', 'toothpaste', 'cosmetics', 'towel',
      'tissueBox', 'wetWipes', 'faceMask', 'umbrella',
      'medicinePill', 'bandage',
      'petPaw', 'petBone', 'petBowl',
      'giftBox', 'cookieSweet', 'shoppingBag', 'backpack', 'cardboardBox', 'ticketPass', 'sparkle'
    ];


    // 買い物リスト用のカテゴリと初期テンプレート
    const SHOPPING_CATEGORIES = [
      { id: 'shop_vegetable', name: '野菜・果物', icon: 'shopVegetable', color: '#B5EAD7' },
      { id: 'shop_meat', name: '肉・魚', icon: 'shopMeat', color: '#FFD1DC' },
      { id: 'shop_dairy', name: '乳製品・卵', icon: 'shopMilk', color: '#E0BBE4' },
      { id: 'shop_staple', name: '米・パン・麺', icon: 'shopBread', color: '#FFDAC1' },
      { id: 'shop_seasoning', name: '調味料', icon: 'shopSeasoning', color: '#FFF5BA' },
      { id: 'shop_drink', name: '飲み物', icon: 'shopDrink', color: '#E2F8F0' },
      { id: 'shop_sweets', name: 'お菓子・デザート', icon: 'cookieSweet', color: '#FFE4EC' },
      { id: 'shop_frozen', name: '冷凍食品・惣菜', icon: 'shopFrozen', color: '#E0BBE4' },
      { id: 'shop_daily', name: '日用品・消耗品', icon: 'tissueBox', color: '#F3E5F5' },
      { id: 'shop_others', name: 'その他', icon: 'shoppingBag', color: '#FFF5BA' }
    ];
    const ALL_CATEGORIES = [...CATEGORIES, ...SHOPPING_CATEGORIES];

    const DEFAULT_SHOPPING_TEMPLATES = [
      { id: 'tpl_shop_1', categoryId: 'shop_vegetable', name: 'キャベツ', icon: 'shopVegetable' },
      { id: 'tpl_shop_2', categoryId: 'shop_vegetable', name: 'にんじん', icon: 'shopVegetable' },
      { id: 'tpl_shop_3', categoryId: 'shop_vegetable', name: '玉ねぎ', icon: 'shopVegetable' },
      { id: 'tpl_shop_4', categoryId: 'shop_vegetable', name: 'じゃがいも', icon: 'shopVegetable' },
      { id: 'tpl_shop_5', categoryId: 'shop_vegetable', name: 'バナナ', icon: 'shopFruit' },
      { id: 'tpl_shop_6', categoryId: 'shop_vegetable', name: 'りんご', icon: 'shopFruit' },
      { id: 'tpl_shop_7', categoryId: 'shop_meat', name: '豚肉', icon: 'shopMeat' },
      { id: 'tpl_shop_8', categoryId: 'shop_meat', name: '鶏肉', icon: 'shopMeat' },
      { id: 'tpl_shop_9', categoryId: 'shop_meat', name: 'ひき肉', icon: 'shopMeat' },
      { id: 'tpl_shop_10', categoryId: 'shop_meat', name: '魚の切り身', icon: 'shopFish' },
      { id: 'tpl_shop_11', categoryId: 'shop_dairy', name: '牛乳', icon: 'shopMilk' },
      { id: 'tpl_shop_12', categoryId: 'shop_dairy', name: '卵', icon: 'shopEgg' },
      { id: 'tpl_shop_13', categoryId: 'shop_dairy', name: 'ヨーグルト', icon: 'shopMilk' },
      { id: 'tpl_shop_14', categoryId: 'shop_dairy', name: 'チーズ', icon: 'shopMilk' },
      { id: 'tpl_shop_15', categoryId: 'shop_staple', name: 'お米', icon: 'shopRice' },
      { id: 'tpl_shop_16', categoryId: 'shop_staple', name: '食パン', icon: 'shopBread' },
      { id: 'tpl_shop_17', categoryId: 'shop_staple', name: 'うどん・そば', icon: 'shopRice' },
      { id: 'tpl_shop_18', categoryId: 'shop_staple', name: 'パスタ', icon: 'shopRice' },
      { id: 'tpl_shop_19', categoryId: 'shop_seasoning', name: 'しょうゆ', icon: 'shopSeasoning' },
      { id: 'tpl_shop_20', categoryId: 'shop_seasoning', name: '味噌', icon: 'shopSeasoning' },
      { id: 'tpl_shop_21', categoryId: 'shop_seasoning', name: '砂糖', icon: 'shopSeasoning' },
      { id: 'tpl_shop_22', categoryId: 'shop_seasoning', name: '塩', icon: 'shopSeasoning' },
      { id: 'tpl_shop_23', categoryId: 'shop_seasoning', name: '食用油', icon: 'shopSeasoning' },
      { id: 'tpl_shop_24', categoryId: 'shop_drink', name: 'お茶', icon: 'shopDrink' },
      { id: 'tpl_shop_25', categoryId: 'shop_drink', name: '水', icon: 'shopDrink' },
      { id: 'tpl_shop_26', categoryId: 'shop_drink', name: 'コーヒー', icon: 'shopDrink' },
      { id: 'tpl_shop_27', categoryId: 'shop_drink', name: 'ジュース', icon: 'shopDrink' },
      { id: 'tpl_shop_28', categoryId: 'shop_sweets', name: 'お菓子', icon: 'cookieSweet' },
      { id: 'tpl_shop_29', categoryId: 'shop_sweets', name: 'アイス', icon: 'shopFrozen' },
      { id: 'tpl_shop_30', categoryId: 'shop_frozen', name: '冷凍食品', icon: 'shopFrozen' },
      { id: 'tpl_shop_31', categoryId: 'shop_frozen', name: 'お惣菜', icon: 'shopRice' },
      { id: 'tpl_shop_32', categoryId: 'shop_daily', name: 'トイレットペーパー', icon: 'tissueBox' },
      { id: 'tpl_shop_33', categoryId: 'shop_daily', name: 'ティッシュ', icon: 'tissueBox' },
      { id: 'tpl_shop_34', categoryId: 'shop_daily', name: '洗剤', icon: 'shopSeasoning' },
      { id: 'tpl_shop_35', categoryId: 'shop_daily', name: 'シャンプー', icon: 'cosmetics' },
      { id: 'tpl_shop_36', categoryId: 'shop_daily', name: '歯磨き粉', icon: 'toothpaste' },
      { id: 'tpl_shop_37', categoryId: 'shop_daily', name: 'ゴミ袋', icon: 'shoppingBag' },
      { id: 'tpl_shop_38', categoryId: 'shop_others', name: '電池', icon: 'batteryPack' },
      { id: 'tpl_shop_39', categoryId: 'shop_others', name: 'ペットフード', icon: 'petBone' }
    ];

    const SHOPPING_ICONS = [
      'shopVegetable', 'shopFruit', 'shopMeat', 'shopFish', 'shopMilk', 'shopEgg', 'shopBread', 'shopRice',
      'shopSeasoning', 'shopDrink', 'shopFrozen', 'cookieSweet', 'tissueBox', 'wetWipes', 'toothpaste', 'cosmetics',
      'medicinePill', 'batteryPack', 'petBone', 'giftBox', 'shoppingBag', 'shopCart', 'cardboardBox'
    ];

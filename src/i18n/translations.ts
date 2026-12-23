import {
  BeanProcess,
  BeanRoast,
  BrewMethodId,
  ExtractionBalance,
  GrindLevelId,
  Language,
} from '../types/brew';

export interface Translations {
  appName: string;
  navBrew: string;
  navJournal: string;
  logBrew: string;
  lightDisplay: string;
  darkDisplay: string;
  lightShort: string;
  darkShort: string;
  journalSubtitle: string;
  sectionMethod: string;
  sectionBean: string;
  sectionRecipe: string;
  sectionGrind: string;
  sectionDose: string;
  addBean: string;
  newBeanTitle: string;
  beanNameLabel: string;
  beanNamePlaceholder: string;
  roasterLabel: string;
  roasterPlaceholder: string;
  originLabel: string;
  originPlaceholder: string;
  processLabel: string;
  roastLabel: string;
  tastingNotesLabel: string;
  tastingNotesPlaceholder: string;
  saveBean: string;
  deleteBean: string;
  beanNameRequired: string;
  noBeansYet: string;
  selectedBeanLabel: string;
  beansShelfTitle: string;
  beansShelfCount: (count: number) => string;
  useForBrew: string;
  activeBeanBadge: string;
  signInGoogle: string;
  signOut: string;
  cloudSynced: string;
  cloudSyncBannerTitle: string;
  cloudSyncBannerHint: string;
  journalSubtitleCloud: string;
  journalSubtitleGuest: string;
  profiles: (count: number) => string;
  grinderSetting: string;
  clicksShort: string;
  matchesTarget: string;
  finerThanTarget: (target: string) => string;
  coarserThanTarget: (target: string) => string;
  autoScalesNote: string;
  waterLabel: string;
  yieldLabel: string;
  ratioLabel: string;
  tempLabel: string;
  targetLabel: string;
  stepsCount: (done: number, total: number) => string;
  finalTarget: string;
  stepTarget: (num: string) => string;
  brewCompleteStatus: string;
  readyToBrew: string;
  holdWaitTimer: string;
  addIce: string;
  pourWord: string;
  toWord: string;
  startBrew: string;
  pause: string;
  resume: string;
  brewAgain: string;
  autoNextOn: string;
  autoNextOff: string;
  editSetup: string;
  focusBrew: string;
  upNextLabel: string;
  atWord: string;
  resetLabel: string;
  confirmResetLabel: string;
  tapStepHint: string;
  doneLabel: string;
  stepByStepTitle: string;
  totalSuffix: string;
  scaleWord: string;
  iceWord: string;
  noPour: string;
  holdAt: string;
  savePromptHint: string;
  logThisBrew: string;
  logModalTitle: string;
  coffeeBeanField: string;
  customCoffeeOption: string;
  customCoffeePlaceholder: string;
  actualWaterLabel: string;
  actualYieldLabel: string;
  brewTimeField: string;
  extractionBalanceField: string;
  cupRatingField: string;
  notesField: string;
  notesPlaceholder: string;
  recordedRatio: string;
  cancel: string;
  saveBrewLog: string;
  timeFormatError: string;
  yieldError: string;
  journalTitle: string;
  loggedBrewsSummary: (count: number) => string;
  searchPlaceholder: string;
  allMethods: string;
  noBrewsLogged: string;
  noMatchingLogs: string;
  noBrewsHint: string;
  noMatchingHint: string;
  goToBrewer: string;
  resetFilters: string;
  ratingLabel: string;
  noNotesRecorded: string;
  notesEditPlaceholder: string;
  saveNotes: string;
  loadSetup: string;
  deleteWord: string;
  trendHeading: (method: string) => string;
  trendAllSub: (method: string) => string;
  trendMethodSub: (count: number) => string;
  avgLabel: string;
  rangeLabel: string;
  vsTargetLabel: string;
  actualTimeLegend: string;
  targetTimeLegend: string;
  actualLabel: string;
  grindLabel: string;
  doseYieldLabel: string;
  onTarget: string;
  noMethodBrewsTitle: (method: string) => string;
  noMethodBrewsHint: (method: string) => string;
  logOneMoreHint: (method: string) => string;
  viewAction: string;
  toastLogged: (name: string) => string;
  toastLoaded: (method: string, dose: string) => string;
  toastNotesUpdated: string;
  toastDeleted: string;
  toastBeanAdded: (name: string) => string;
  toastBeanDeleted: string;
  justNow: string;
  minsAgo: (m: number) => string;
  hoursAgo: (h: number) => string;
  yesterday: string;
  balanceShort: Record<ExtractionBalance, string>;
  balanceLong: Record<ExtractionBalance, string>;
  processNames: Record<BeanProcess, string>;
  roastNames: Record<BeanRoast, string>;
  methodNames: Record<BrewMethodId, { name: string; shortName: string; category: string }>;
  grindNames: Record<GrindLevelId, { label: string; shortLabel: string }>;
  // Pinned Methods
  pinMethods: string;
  donePinning: string;
  pinHelper: string;
  pinnedCount: (count: number) => string;
  pinLimitHint: string;
  unpinnedActiveNote: string;
  // Settings Page
  settingsTitle: string;
  settingsSubtitle: string;
  backWord: string;
  accountSection: string;
  signedInAs: string;
  guestAccountTitle: string;
  guestSyncHint: string;
  appearanceSection: string;
  themeLight: string;
  themeLightDesc: string;
  themeSystem: string;
  themeSystemDesc: string;
  themeDark: string;
  themeDarkDesc: string;
  themePastel: string;
  themePastelDesc: string;
  unitsSection: string;
  unitsMetric: string;
  unitsMetricDesc: string;
  unitsImperial: string;
  unitsImperialDesc: string;
  languageSection: string;
  pinnedMethodsSection: string;
  pinnedMethodsDesc: string;
  // Imperial Log Modal Labels
  actualWaterLabelImperial: string;
  actualYieldLabelImperial: string;
  yieldErrorImperial: string;
  // Custom Brew Parameters
  waterTempLabel: string;
  targetTimeLabel: string;
  defaultValueHint: (val: string) => string;
  // Audit Improvements: Bean Editing, Sync States, Accessibility & Copy
  editBeanTitle: string;
  saveChanges: string;
  editBean: string;
  toastBeanUpdated: (name: string) => string;
  untitledCoffee: string;
  signingIn: string;
  signInFailed: string;
  syncingCloud: string;
  recommendedGrindLegend: string;
  recommendedWord: string;
  totalWaterOutputLabel: string;
  targetYieldOutputLabel: string;
  // Bean Archiving
  archiveBean: string;
  restoreBean: string;
  activeBeansTab: (count: number) => string;
  archivedBeansTab: (count: number) => string;
  noArchivedBeansYet: string;
  noActiveBeansHint: string;
  toastBeanArchived: (name: string) => string;
  toastBeanRestored: (name: string) => string;
  // Bar-Flow, Timer States, Overtime, Roast Date & Dial-In Comparison
  timerStateReady: string;
  timerStateRunning: string;
  timerStatePaused: string;
  timerStateOvertime: string;
  timerStateComplete: string;
  overtimeDrawdownSuffix: string;
  overtimeHint: string;
  stopAndLog: string;
  nextStepShort: string;
  pauseToJumpHint: string;
  daysOffRoastShort: (days: number) => string;
  lastBrewLabel: string;
  repeatShort: string;
  quickSelectMethodHint: string;
  roastDateLabel: string;
  brewLogsTab: (count: number) => string;
  beansShelfTab: (count: number) => string;
  filterByBeanLabel: string;
  allBeans: string;
  vsPrevBrew: string;
  mobileTabSetup: string;
  mobileTabTimer: string;
  returnToBrew: string;
  guestMigratedToast: (count: number) => string;
  closeWord: string;
  pwaInstallShort: string;
  pwaInstallBtn: string;
  pwaInstalling: string;
  pwaSection: string;
  pwaCardTitle: string;
  pwaCardDesc: string;
  pwaInstalledTitle: string;
  pwaInstalledDesc: string;
  pwaIosInstallBtn: string;
  pwaBrowserFallbackHint: string;
  pwaIosGuideTitle: string;
  pwaIosGuideSubtitle: string;
  pwaIosStep1: string;
  pwaIosStep2: string;
  pwaGotIt: string;
  pwaInstalledToast: string;
  pwaOfflineNotice: string;
  dataBackupSection: string;
  dataBackupTitle: string;
  dataBackupDesc: string;
  dataBackupCounts: (beansCount: number, logsCount: number) => string;
  exportJsonBtn: string;
  importJsonBtn: string;
  importingJsonBtn: string;
  importPreviewTitle: string;
  importPreviewSummary: (beansCount: number, logsCount: number, hasPrefs: boolean) => string;
  importModeMerge: string;
  importModeMergeDesc: string;
  importModeReplace: string;
  importModeReplaceDesc: string;
  confirmImportBtn: string;
  importInvalidError: string;
  importTooLargeError: string;
  importTooManyRecordsError: string;
  importFailedToast: string;
  exportDoneToast: string;
  importDoneToast: (beansCount: number, logsCount: number) => string;
  footerTagline: string;
  footerCopyrightLicense: string;
  footerLocalFirstNote: string;
  footerLinkMitLicense: string;
  footerLinkGitHub: string;
  footerLinkReportIssue: string;
  grindSubtitleC40: string;
  grindSubtitleRedClix: string;
  grinderSection: string;
  grinderC40Name: string;
  grinderC40Short: string;
  grinderC40Desc: string;
  grinderRedClixName: string;
  grinderRedClixShort: string;
  grinderRedClixDesc: string;
  supportYield: string;
  supportSubtitle: string;
  supportSettingsDesc: string;
  supportTabIran: string;
  supportTabCrypto: string;
  supportReymitBtn: string;
  supportReymitHelper: string;
  supportBscHelper: string;
  supportCopyAddress: string;
  supportCopied: string;
  supportWalletLabel: string;
  supportWarnBep20: string;
  aria: {
    primaryNav: string;
    mobileNav: string;
    activeBrewTimer: string;
    resetBrewTimer: string;
    skipStep: string;
    muteChime: string;
    enableChime: string;
    decreaseClicks: string;
    increaseClicks: string;
    decreaseDose: string;
    increaseDose: string;
    decreaseRatio: string;
    increaseRatio: string;
    decreaseTemp: string;
    increaseTemp: string;
    decreaseTime: string;
    increaseTime: string;
    filterByMethod: string;
    beanShelfFilter: string;
    editNotesFor: (name: string) => string;
    deleteLogFor: (name: string) => string;
    editBeanFor: (name: string) => string;
    archiveBeanFor: (name: string) => string;
    restoreBeanFor: (name: string) => string;
    footerLinks: string;
    selectGrinder: string;
    ratioInput: string;
    supportTabs: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Yield.',
    navBrew: 'Brew',
    navJournal: 'Journal',
    logBrew: 'Log',
    lightDisplay: 'Light Display',
    darkDisplay: 'Dark Display',
    lightShort: 'Light',
    darkShort: 'Dark',
    journalSubtitle: 'Barista Logbook · Synced to cloud',
    sectionMethod: '02. Brew Method',
    sectionBean: '01. Coffee Bean',
    sectionRecipe: '03. Brew Recipe',
    sectionGrind: '04. Grind Size',
    sectionDose: '05. Dose & Parameters',
    addBean: 'Add Bean',
    newBeanTitle: 'Add Coffee Bean',
    beanNameLabel: 'Coffee Name',
    beanNamePlaceholder: 'e.g. El Naranjo, Honduras',
    roasterLabel: 'Roaster',
    roasterPlaceholder: 'e.g. Xav Coffee Works',
    originLabel: 'Origin / Region',
    originPlaceholder: 'e.g. Huila, Colombia',
    processLabel: 'Process',
    roastLabel: 'Roast Level',
    tastingNotesLabel: 'Tasting Notes',
    tastingNotesPlaceholder: 'e.g. Floral, peach, strawberry, honey',
    saveBean: 'Save Bean',
    deleteBean: 'Remove',
    beanNameRequired: 'Enter a coffee bean name.',
    noBeansYet: 'No coffee beans saved yet. Add your first bag.',
    selectedBeanLabel: 'Active bean',
    beansShelfTitle: 'Coffee Beans',
    beansShelfCount: (count) => `${count} ${count === 1 ? 'bag' : 'bags'} saved`,
    useForBrew: 'Brew',
    activeBeanBadge: 'Active',
    signInGoogle: 'Sign in with Google',
    signOut: 'Sign out',
    cloudSynced: 'Cloud Synced',
    cloudSyncBannerTitle: 'Sync your beans & brew notes to the cloud',
    cloudSyncBannerHint: 'Sign in with Google to save your journal, coffee beans, and preferences across devices.',
    journalSubtitleCloud: 'Barista Logbook · Synced to cloud',
    journalSubtitleGuest: 'Barista Logbook · Sign in to save to cloud',
    profiles: (count) => `${count} ${count === 1 ? 'profile' : 'profiles'}`,
    grinderSetting: 'Grinder clicks',
    clicksShort: 'clicks',
    matchesTarget: 'Matches recipe target',
    finerThanTarget: (target) => `Finer than ${target.toLowerCase()} target`,
    coarserThanTarget: (target) => `Coarser than ${target.toLowerCase()} target`,
    autoScalesNote: 'Live-scales recipe steps',
    waterLabel: 'Water',
    yieldLabel: 'Yield',
    ratioLabel: 'Ratio',
    tempLabel: 'Temp',
    targetLabel: 'Target',
    stepsCount: (done, total) => `${done}/${total} steps`,
    finalTarget: 'Final Target',
    stepTarget: (num) => `Step ${num} Target`,
    brewCompleteStatus: 'Brew complete — ready to serve and log',
    readyToBrew: 'Ready to brew',
    holdWaitTimer: 'Hold and wait for timer',
    addIce: 'Add ice',
    pourWord: 'Pour',
    toWord: 'to',
    startBrew: 'Start Brew',
    pause: 'Pause',
    resume: 'Resume',
    brewAgain: 'Brew Again',
    autoNextOn: 'Auto-Next: On',
    autoNextOff: 'Auto-Next: Off',
    editSetup: 'Edit Setup',
    focusBrew: 'Focus Brew',
    upNextLabel: 'Up next',
    atWord: 'at',
    resetLabel: 'Reset',
    confirmResetLabel: 'Reset timer',
    tapStepHint: 'Tap a step to jump timer',
    doneLabel: 'Done',
    stepByStepTitle: 'Step-by-Step Brewing Recipe',
    totalSuffix: 'total',
    scaleWord: 'Scale',
    iceWord: 'Ice',
    noPour: 'No Pour',
    holdAt: 'Hold at',
    savePromptHint: 'Capture drawdown time & taste notes for this cup.',
    logThisBrew: 'Log This Brew',
    logModalTitle: 'Log Brew',
    coffeeBeanField: 'Coffee Bean',
    customCoffeeOption: 'Custom entry...',
    customCoffeePlaceholder: 'e.g. Colombia Huila · Washed',
    actualWaterLabel: 'Actual Water (g)',
    actualYieldLabel: 'Actual Yield (g)',
    brewTimeField: 'Brew Time (MM:SS)',
    extractionBalanceField: 'Extraction Balance',
    cupRatingField: 'Cup Rating',
    notesField: 'Tasting & Dial-In Notes',
    notesPlaceholder: 'Aroma, acidity, sweetness, drawdown behavior, next grind adjustment...',
    recordedRatio: 'Recorded ratio',
    cancel: 'Cancel',
    saveBrewLog: 'Save Brew Log',
    timeFormatError: 'Enter brew time as MM:SS (e.g. 02:55) or seconds.',
    yieldError: 'Enter a valid yield weight in grams.',
    journalTitle: 'Brew Journal',
    loggedBrewsSummary: (count) =>
      `${count} logged ${count === 1 ? 'brew' : 'brews'} · Dial-in history and tasting notes`,
    searchPlaceholder: 'Search coffee, notes, recipe...',
    allMethods: 'All Methods',
    noBrewsLogged: 'No brews logged yet',
    noMatchingLogs: 'No matching brew logs',
    noBrewsHint:
      'Dial in a method, run your step timers, and log the cup to build your extraction history.',
    noMatchingHint: 'Clear your search query or select All Methods to view other entries.',
    goToBrewer: 'Go to Brewer',
    resetFilters: 'Reset Filters',
    ratingLabel: 'Rating',
    noNotesRecorded: 'No tasting notes recorded.',
    notesEditPlaceholder: 'Add tasting notes or grind adjustments...',
    saveNotes: 'Save Notes',
    loadSetup: 'Load Setup',
    deleteWord: 'Delete',
    trendHeading: (method) => `${method} Total Brew Time Trend`,
    trendAllSub: (method) => `Showing ${method} history · Select another method above to compare`,
    trendMethodSub: (count) =>
      `Chronological extraction duration across ${count} logged ${count === 1 ? 'brew' : 'brews'}`,
    avgLabel: 'Avg',
    rangeLabel: 'Range',
    vsTargetLabel: 'Vs Target',
    actualTimeLegend: 'Actual Time',
    targetTimeLegend: 'Target Time',
    actualLabel: 'Actual',
    grindLabel: 'Grind',
    doseYieldLabel: 'Dose / Yield',
    onTarget: 'On target',
    noMethodBrewsTitle: (method) => `No ${method} brews logged yet`,
    noMethodBrewsHint: (method) =>
      `Log a ${method} brew to start tracking total brew time against target extraction duration.`,
    logOneMoreHint: (method) =>
      `Log one more ${method} brew to connect your extraction trend line.`,
    viewAction: 'View',
    toastLogged: (name) => `Logged ${name}`,
    toastLoaded: (method, dose) => `Loaded ${method} · ${dose}`,
    toastNotesUpdated: 'Notes updated',
    toastDeleted: 'Brew entry deleted',
    toastBeanAdded: (name) => `Added ${name}`,
    toastBeanDeleted: 'Coffee bean removed',
    justNow: 'Just now',
    minsAgo: (m) => `${m}m ago`,
    hoursAgo: (h) => `${h}h ago`,
    yesterday: 'Yesterday',
    balanceShort: {
      under: 'Under',
      balanced: 'Balanced',
      over: 'Over',
    },
    balanceLong: {
      under: 'Under-extracted',
      balanced: 'Balanced',
      over: 'Over-extracted',
    },
    processNames: {
      washed: 'Washed',
      natural: 'Natural',
      honey: 'Honey',
      anaerobic: 'Anaerobic',
    },
    roastNames: {
      light: 'Light',
      medium: 'Medium',
      dark: 'Dark',
    },
    methodNames: {
      v60: { name: 'V60', shortName: 'V60', category: 'Conical Percolation' },
      origami: { name: 'Origami', shortName: 'Origami', category: 'Ribbed Conical Drip' },
      chemex: { name: 'Chemex', shortName: 'Chemex', category: 'Bonded Paper Carafe' },
      pulsar: { name: 'Pulsar', shortName: 'Pulsar', category: 'No-Bypass Valve Brewer' },
      espresso: { name: 'Espresso', shortName: 'Espresso', category: '9-Bar Pressure' },
      aeropress: { name: 'AeroPress', shortName: 'AeroPress', category: 'Immersion & Air' },
      clever: { name: 'Clever', shortName: 'Clever', category: 'Steep & Release' },
      kalita: { name: 'Kalita Wave', shortName: 'Kalita', category: 'Flat-Bottom Drip' },
      'french-press': { name: 'French Press', shortName: 'French Press', category: 'Full Immersion' },
    },
    grindNames: {
      'extra-fine': { label: 'Extra Fine', shortLabel: 'Ex-Fine' },
      fine: { label: 'Fine', shortLabel: 'Fine' },
      'medium-fine': { label: 'Medium-Fine', shortLabel: 'Med-Fine' },
      medium: { label: 'Medium', shortLabel: 'Medium' },
      'medium-coarse': { label: 'Medium-Coarse', shortLabel: 'Med-Coarse' },
      coarse: { label: 'Coarse', shortLabel: 'Coarse' },
    },
    pinMethods: 'All 9 Brewers',
    donePinning: 'Done',
    pinHelper: 'Choose up to 3 favorite brewers for your main bar',
    pinnedCount: (count) => `${count}/3 pinned`,
    pinLimitHint: 'Pinning a 4th brewer replaces your oldest pin',
    unpinnedActiveNote: 'Loaded from journal',
    settingsTitle: 'Settings',
    settingsSubtitle: 'Install app, cloud sync & backup, theme, units, grinder, language, and pinned brewers',
    backWord: 'Back',
    accountSection: 'Cloud Sync & Backup',
    signedInAs: 'Signed in & synced to cloud',
    guestAccountTitle: 'Local Browser Storage',
    guestSyncHint: 'Saved on this device. Sign in with Google to sync your journal, coffee beans, and preferences across devices.',
    appearanceSection: 'Theme',
    themeLight: 'Light',
    themeLightDesc: 'Pure white & black monochrome',
    themeSystem: 'System',
    themeSystemDesc: 'Adapts automatically to your device setting',
    themeDark: 'Dark',
    themeDarkDesc: 'Pure black & white monochrome',
    themePastel: 'Pastel',
    themePastelDesc: 'Soft blush snow, dusty rose & charcoal',
    unitsSection: 'Measurement Units',
    unitsMetric: 'Metric',
    unitsMetricDesc: 'Grams (g) & Celsius (°C)',
    unitsImperial: 'Imperial',
    unitsImperialDesc: 'Ounces (oz) & Fahrenheit (°F)',
    languageSection: 'Language',
    pinnedMethodsSection: 'Pinned Brewing Methods',
    pinnedMethodsDesc: 'Pick your 3 go-to brewers to keep the Brew screen clean and focused.',
    actualWaterLabelImperial: 'Actual Water (oz)',
    actualYieldLabelImperial: 'Actual Yield (oz)',
    yieldErrorImperial: 'Enter a valid yield weight in ounces.',
    waterTempLabel: 'Water Temp',
    targetTimeLabel: 'Target Time',
    defaultValueHint: (val) => `Default ${val}`,
    editBeanTitle: 'Edit Coffee Bean',
    saveChanges: 'Save Changes',
    editBean: 'Edit',
    toastBeanUpdated: (name) => `Updated ${name}`,
    untitledCoffee: 'Untitled Coffee',
    signingIn: 'Signing in...',
    signInFailed: 'Google sign-in failed. Please try again.',
    syncingCloud: 'Syncing your cloud journal...',
    recommendedGrindLegend: '* Recommended for recipe',
    recommendedWord: 'Recommended',
    totalWaterOutputLabel: 'Total Water',
    targetYieldOutputLabel: 'Target Yield',
    archiveBean: 'Archive',
    restoreBean: 'Restore',
    activeBeansTab: (count) => `Active (${count})`,
    archivedBeansTab: (count) => `Archived (${count})`,
    noArchivedBeansYet: 'No archived coffee beans yet.',
    noActiveBeansHint:
      'All coffee beans are archived. Restore a bag from Archived or add a new bean.',
    toastBeanArchived: (name) => `${name} archived`,
    toastBeanRestored: (name) => `${name} restored to Coffee Beans`,
    timerStateReady: 'Ready',
    timerStateRunning: 'Brewing',
    timerStatePaused: 'Paused',
    timerStateOvertime: 'Overtime',
    timerStateComplete: 'Complete',
    overtimeDrawdownSuffix: 'drawdown',
    overtimeHint: 'Target reached — timing actual drawdown until you tap Stop & Log.',
    stopAndLog: 'Stop & Log',
    nextStepShort: 'Next',
    pauseToJumpHint: 'Pause timer to jump between steps',
    daysOffRoastShort: (days) => (days === 0 ? 'Roasted today' : `${days}d off roast`),
    lastBrewLabel: 'Last brew',
    repeatShort: 'Repeat',
    quickSelectMethodHint: 'Tap any brewer to use now, or pin up to 3 favorites',
    roastDateLabel: 'Roast Date (optional)',
    brewLogsTab: (count) => `Brew Logs (${count})`,
    beansShelfTab: (count) => `Coffee Beans (${count})`,
    filterByBeanLabel: 'Filter logs by coffee bean',
    allBeans: 'All Beans',
    vsPrevBrew: 'vs prev',
    mobileTabSetup: 'Setup',
    mobileTabTimer: 'Brew Timer',
    returnToBrew: 'Return to Brew',
    guestMigratedToast: (count) =>
      `Synced ${count} local ${count === 1 ? 'record' : 'records'} to cloud`,
    closeWord: 'Close',
    pwaInstallShort: 'Install',
    pwaInstallBtn: 'Install Yield',
    pwaInstalling: 'Installing…',
    pwaSection: 'Install App',
    pwaCardTitle: 'Install Yield. on your device',
    pwaCardDesc:
      'Launch full-screen from your home screen with offline recipes, timers, and local brew logs.',
    pwaInstalledTitle: 'Installed on this device',
    pwaInstalledDesc:
      'Yield is running as a standalone app with offline recipes and local caching.',
    pwaIosInstallBtn: 'How to Install',
    pwaBrowserFallbackHint:
      'Open your browser menu and choose "Install app" or "Add to Home Screen".',
    pwaIosGuideTitle: 'Install on iPhone & iPad',
    pwaIosGuideSubtitle: 'Add Yield. to your Home Screen in Safari',
    pwaIosStep1: 'Tap the Share button in the Safari toolbar.',
    pwaIosStep2: 'Scroll down and tap "Add to Home Screen", then tap Add.',
    pwaGotIt: 'Got it',
    pwaInstalledToast: 'Yield installed on your device',
    pwaOfflineNotice: 'Offline mode — Recipes, timer, and local logs keep working',
    dataBackupSection: 'Data & Backup',
    dataBackupTitle: 'Export or restore JSON backup',
    dataBackupDesc:
      'Download your coffee beans, brew journal, preferences, and dial-in memory as a portable JSON file.',
    dataBackupCounts: (beansCount, logsCount) =>
      `${beansCount} ${beansCount === 1 ? 'coffee' : 'coffees'} · ${logsCount} ${
        logsCount === 1 ? 'brew log' : 'brew logs'
      }`,
    exportJsonBtn: 'Export JSON',
    importJsonBtn: 'Import JSON',
    importingJsonBtn: 'Importing…',
    importPreviewTitle: 'Ready to import',
    importPreviewSummary: (beansCount, logsCount, hasPrefs) =>
      `${beansCount} ${beansCount === 1 ? 'coffee' : 'coffees'} · ${logsCount} ${
        logsCount === 1 ? 'log' : 'logs'
      }${hasPrefs ? ' · Workspace settings' : ''}`,
    importModeMerge: 'Merge with existing',
    importModeMergeDesc: 'Adds new beans and logs, updates matching beans, keeps existing items.',
    importModeReplace: 'Replace all data',
    importModeReplaceDesc: 'Clears current beans and logs before restoring this backup.',
    confirmImportBtn: 'Confirm Import',
    importInvalidError: 'Could not read this file. Please choose a valid Yield JSON backup.',
    importTooLargeError: 'File is too large (max 5 MB).',
    importTooManyRecordsError:
      'Backup exceeds safe limits (max 500 coffees, 2,000 logs, or 1,000 dial-in entries).',
    importFailedToast: 'Import failed — your existing data was kept safe. Please try again.',
    exportDoneToast: 'JSON backup exported',
    importDoneToast: (beansCount, logsCount) =>
      `Imported ${beansCount} ${beansCount === 1 ? 'coffee' : 'coffees'} and ${logsCount} ${
        logsCount === 1 ? 'brew log' : 'brew logs'
      }`,
    footerTagline: 'Coffee Brew Timer and Journal',
    footerCopyrightLicense: '© 2026 Shayan Tabesh · Released under the MIT License',
    footerLocalFirstNote: 'Local-first storage · Data stays on your device',
    footerLinkMitLicense: 'MIT License',
    footerLinkGitHub: 'GitHub',
    footerLinkReportIssue: 'Report an Issue',
    grindSubtitleC40: 'Based on Comandante C40 · 30 μm/click',
    grindSubtitleRedClix: 'Based on Comandante C40 Red Clix · 15 μm/click',
    grinderSection: 'Default Grinder',
    grinderC40Name: 'Comandante C40',
    grinderC40Short: 'C40',
    grinderC40Desc: 'Standard axle · 30 μm per click',
    grinderRedClixName: 'Comandante C40 Red Clix',
    grinderRedClixShort: 'Red Clix',
    grinderRedClixDesc: 'RX35 axle · 15 μm per click (2× precision)',
    supportYield: 'Support Yield',
    supportSubtitle:
      'Yield is free for baristas. If it helps your dial-ins, consider buying the developer an espresso.',
    supportSettingsDesc:
      'Yield is free for baristas. If it helps your dial-ins, consider buying the developer an espresso.',
    supportTabIran: 'Inside Iran (IRT)',
    supportTabCrypto: 'International (Crypto)',
    supportReymitBtn: 'Donate via Reymit (ریمیـت)',
    supportReymitHelper: 'Supports all Iranian bank cards (Shaparak).',
    supportBscHelper: 'Send any asset you prefer on BNB Smart Chain (BNB, USDT, USDC, etc.).',
    supportCopyAddress: 'Copy Address',
    supportCopied: 'Copied!',
    supportWalletLabel: 'Wallet Address',
    supportWarnBep20: 'Send only BNB or BEP-20 tokens on the BNB Smart Chain (BSC) network.',
    aria: {
      primaryNav: 'Primary navigation',
      mobileNav: 'Mobile navigation',
      activeBrewTimer: 'Active brew timer',
      resetBrewTimer: 'Reset brew timer',
      skipStep: 'Complete current step and advance',
      muteChime: 'Mute step chime',
      enableChime: 'Enable step chime',
      decreaseClicks: 'Decrease grinder clicks',
      increaseClicks: 'Increase grinder clicks',
      decreaseDose: 'Decrease coffee dose',
      increaseDose: 'Increase coffee dose',
      decreaseRatio: 'Decrease brew ratio',
      increaseRatio: 'Increase brew ratio',
      decreaseTemp: 'Decrease water temperature',
      increaseTemp: 'Increase water temperature',
      decreaseTime: 'Decrease target brew time',
      increaseTime: 'Increase target brew time',
      filterByMethod: 'Filter logs by method',
      beanShelfFilter: 'Filter coffee beans by status',
      editNotesFor: (name) => `Edit notes for ${name}`,
      deleteLogFor: (name) => `Delete brew log for ${name}`,
      editBeanFor: (name) => `Edit ${name}`,
      archiveBeanFor: (name) => `Archive ${name}`,
      restoreBeanFor: (name) => `Restore ${name}`,
      footerLinks: 'Project links',
      selectGrinder: 'Select Comandante grinder axle',
      ratioInput: 'Brew ratio value',
      supportTabs: 'Donation payment region',
    },
  },
  fa: {
    appName: 'Yield.',
    navBrew: 'دم‌آوری',
    navJournal: 'دفترچه',
    logBrew: 'ثبت',
    lightDisplay: 'حالت روشن',
    darkDisplay: 'حالت تاریک',
    lightShort: 'روشن',
    darkShort: 'تاریک',
    journalSubtitle: 'دفترچه باریستا · ذخیره ابری',
    sectionMethod: '۰۲. روش دم‌آوری',
    sectionBean: '۰۱. دانه قهوه',
    sectionRecipe: '۰۳. دستور دم‌آوری',
    sectionGrind: '۰۴. درجه آسیاب',
    sectionDose: '۰۵. دوز و پارامترها',
    addBean: 'افزودن دانه',
    newBeanTitle: 'افزودن دانه قهوه جدید',
    beanNameLabel: 'نام قهوه',
    beanNamePlaceholder: 'مثلاً ال نارانخو، هندوراس',
    roasterLabel: 'رستر',
    roasterPlaceholder: 'مثلاً زاو کافی ورکس',
    originLabel: 'خاستگاه / منطقه',
    originPlaceholder: 'مثلاً اویلا، کلمبیا',
    processLabel: 'فرآوری',
    roastLabel: 'درجه رُست',
    tastingNotesLabel: 'یادداشت‌های طعمی',
    tastingNotesPlaceholder: 'مثلاً گلی، هلو، توت‌فرنگی، عسل',
    saveBean: 'ذخیره دانه',
    deleteBean: 'حذف',
    beanNameRequired: 'نام دانه قهوه را وارد کنید.',
    noBeansYet: 'هنوز دانه قهوه‌ای ثبت نشده. اولین دانه را اضافه کنید.',
    selectedBeanLabel: 'دانه انتخاب‌شده',
    beansShelfTitle: 'دانه‌های قهوه',
    beansShelfCount: (count) => `${count} دانه ثبت‌شده`,
    useForBrew: 'دم‌آوری',
    activeBeanBadge: 'فعال',
    signInGoogle: 'ورود با گوگل',
    signOut: 'خروج',
    cloudSynced: 'ذخیره ابری فعال',
    cloudSyncBannerTitle: 'ذخیره ابری یادداشت‌ها و دانه‌های قهوه',
    cloudSyncBannerHint: 'برای همگام‌سازی دفترچه دم‌آوری، دانه‌های قهوه و تنظیمات روی ابر وارد حساب گوگل شوید.',
    journalSubtitleCloud: 'دفترچه باریستا · همگام‌سازی ابری',
    journalSubtitleGuest: 'دفترچه باریستا · برای ذخیره ابری وارد شوید',
    profiles: (count) => `${count} دستور`,
    grinderSetting: 'کلیک آسیاب',
    clicksShort: 'کلیک',
    matchesTarget: 'مطابق با هدف دستور',
    finerThanTarget: (target) => `ریزتر از هدف ${target}`,
    coarserThanTarget: (target) => `درشت‌تر از هدف ${target}`,
    autoScalesNote: 'مقیاس‌پذیری خودکار مراحل',
    waterLabel: 'آب',
    yieldLabel: 'خروجی',
    ratioLabel: 'نسبت',
    tempLabel: 'دما',
    targetLabel: 'هدف',
    stepsCount: (done, total) => `${done} از ${total} مرحله`,
    finalTarget: 'هدف نهایی',
    stepTarget: (num) => `هدف مرحله ${num}`,
    brewCompleteStatus: 'دم‌آوری کامل شد — آماده سرو و ثبت',
    readyToBrew: 'آماده دم‌آوری',
    holdWaitTimer: 'صبر کنید تا تایمر پایان یابد',
    addIce: 'افزودن یخ',
    pourWord: 'ریزش',
    toWord: 'تا',
    startBrew: 'شروع دم‌آوری',
    pause: 'توقف',
    resume: 'ادامه',
    brewAgain: 'دم‌آوری مجدد',
    autoNextOn: 'گام خودکار: روشن',
    autoNextOff: 'گام خودکار: خاموش',
    editSetup: 'ویرایش تنظیمات',
    focusBrew: 'حالت تمرکز',
    upNextLabel: 'گام بعدی',
    atWord: 'در',
    resetLabel: 'بازنشانی',
    confirmResetLabel: 'بازنشانی تایمر',
    tapStepHint: 'برای پرش تایمر روی گام بزنید',
    doneLabel: 'انجام شد',
    stepByStepTitle: 'مراحل دم‌آوری گام‌به‌گام',
    totalSuffix: 'کل',
    scaleWord: 'ترازو',
    iceWord: 'یخ',
    noPour: 'بدون ریزش',
    holdAt: 'ثابت روی',
    savePromptHint: 'زمان عصاره‌گیری و یادداشت طعمی این فنجان را ثبت کنید.',
    logThisBrew: 'ثبت این دم‌آوری',
    logModalTitle: 'ثبت دم‌آوری',
    coffeeBeanField: 'دانه قهوه',
    customCoffeeOption: 'ورود دستی نام قهوه...',
    customCoffeePlaceholder: 'مثلاً کلمبیا اویلا · شسته',
    actualWaterLabel: 'وزن آب واقعی (گرم)',
    actualYieldLabel: 'خروجی واقعی (گرم)',
    brewTimeField: 'زمان دم‌آوری (MM:SS)',
    extractionBalanceField: 'تعادل عصاره‌گیری',
    cupRatingField: 'امتیاز فنجان',
    notesField: 'یادداشت‌های طعمی و دیال‌این',
    notesPlaceholder: 'عطر، اسیدیته، شیرینی، روند ریزش و تغییر آسیاب برای دفعه بعد...',
    recordedRatio: 'نسبت ثبت‌شده',
    cancel: 'انصراف',
    saveBrewLog: 'ذخیره در دفترچه',
    timeFormatError: 'زمان را با فرمت MM:SS (مثلاً 02:55) یا به ثانیه وارد کنید.',
    yieldError: 'وزن خروجی معتبر به گرم وارد کنید.',
    journalTitle: 'دفترچه دم‌آوری',
    loggedBrewsSummary: (count) => `${count} دم‌آوری ثبت‌شده · تاریخچه دیال‌این و یادداشت‌ها`,
    searchPlaceholder: 'جستجوی قهوه، یادداشت، دستور...',
    allMethods: 'همه روش‌ها',
    noBrewsLogged: 'هنوز دم‌آوری ثبت نشده',
    noMatchingLogs: 'موردی با این فیلتر پیدا نشد',
    noBrewsHint:
      'یک روش انتخاب کنید، تایمر مراحل را اجرا کنید و فنجان را ثبت کنید تا تاریخچه شکل بگیرد.',
    noMatchingHint: 'عبارت جستجو را پاک کنید یا همه روش‌ها را انتخاب کنید.',
    goToBrewer: 'رفتن به دم‌آوری',
    resetFilters: 'پاک کردن فیلترها',
    ratingLabel: 'امتیاز',
    noNotesRecorded: 'یادداشت طعمی ثبت نشده است.',
    notesEditPlaceholder: 'یادداشت طعمی یا تنظیم آسیاب را بنویسید...',
    saveNotes: 'ذخیره یادداشت',
    loadSetup: 'بارگذاری تنظیمات',
    deleteWord: 'حذف',
    trendHeading: (method) => `روند زمان کل دم‌آوری · ${method}`,
    trendAllSub: (method) => `نمایش تاریخچه ${method} · برای مقایسه روش دیگری را انتخاب کنید`,
    trendMethodSub: (count) => `مدت عصاره‌گیری به ترتیب زمانی در ${count} دم‌آوری ثبت‌شده`,
    avgLabel: 'میانگین',
    rangeLabel: 'بازه',
    vsTargetLabel: 'اختلاف با هدف',
    actualTimeLegend: 'زمان واقعی',
    targetTimeLegend: 'زمان هدف',
    actualLabel: 'واقعی',
    grindLabel: 'آسیاب',
    doseYieldLabel: 'دوز / خروجی',
    onTarget: 'دقیقاً روی هدف',
    noMethodBrewsTitle: (method) => `هنوز دم‌آوری ${method} ثبت نشده`,
    noMethodBrewsHint: (method) =>
      `یک دم‌آوری ${method} ثبت کنید تا روند زمان عصاره‌گیری در مقایسه با هدف نمایش داده شود.`,
    logOneMoreHint: (method) =>
      `یک دم‌آوری ${method} دیگر ثبت کنید تا خط روند عصاره‌گیری ترسیم شود.`,
    viewAction: 'مشاهده',
    toastLogged: (name) => `${name} ثبت شد`,
    toastLoaded: (method, dose) => `تنظیمات ${method} (${dose}) بارگذاری شد`,
    toastNotesUpdated: 'یادداشت به‌روزرسانی شد',
    toastDeleted: 'رکورد حذف شد',
    toastBeanAdded: (name) => `دانه ${name} اضافه شد`,
    toastBeanDeleted: 'دانه قهوه حذف شد',
    justNow: 'هم‌اکنون',
    minsAgo: (m) => `${m} دقیقه پیش`,
    hoursAgo: (h) => `${h} ساعت پیش`,
    yesterday: 'دیروز',
    balanceShort: {
      under: 'کم‌عصاره',
      balanced: 'متعادل',
      over: 'بیش‌عصاره',
    },
    balanceLong: {
      under: 'کم‌عصاره‌گیری',
      balanced: 'عصاره‌گیری متعادل',
      over: 'بیش‌عصاره‌گیری',
    },
    processNames: {
      washed: 'شسته',
      natural: 'طبیعی',
      honey: 'عسلی',
      anaerobic: 'بی‌هوازی',
    },
    roastNames: {
      light: 'روشن',
      medium: 'متوسط',
      dark: 'تیره',
    },
    methodNames: {
      v60: { name: 'V60', shortName: 'V60', category: 'فیلتری مخروطی' },
      origami: { name: 'اوریگامی', shortName: 'اوریگامی', category: 'مخروطی شیاردار' },
      chemex: { name: 'کمکس', shortName: 'کمکس', category: 'کاراف با فیلتر ضخیم' },
      pulsar: { name: 'پولسار', shortName: 'پولسار', category: 'بدون بای‌پس با سوپاپ' },
      espresso: { name: 'اسپرسو', shortName: 'اسپرسو', category: 'فشار ۹ بار' },
      aeropress: { name: 'ائروپرس', shortName: 'ائروپرس', category: 'غوطه‌وری و فشار هوا' },
      clever: { name: 'کلور', shortName: 'کلور', category: 'خیساندن و رهاسازی' },
      kalita: { name: 'کالیتا ویو', shortName: 'کالیتا', category: 'فیلتری کف‌تخت' },
      'french-press': { name: 'فرنچ پرس', shortName: 'فرنچ پرس', category: 'غوطه‌وری کامل' },
    },
    grindNames: {
      'extra-fine': { label: 'خیلی ریز', shortLabel: 'خیلی ریز' },
      fine: { label: 'ریز', shortLabel: 'ریز' },
      'medium-fine': { label: 'متوسط-ریز', shortLabel: 'متوسط-ریز' },
      medium: { label: 'متوسط', shortLabel: 'متوسط' },
      'medium-coarse': { label: 'متوسط-درشت', shortLabel: 'متوسط-درشت' },
      coarse: { label: 'درشت', shortLabel: 'درشت' },
    },
    pinMethods: 'همه ۹ ابزار',
    donePinning: 'تأیید',
    pinHelper: 'تا ۳ روش محبوب خود را برای نمایش در صفحه اصلی پین کنید',
    pinnedCount: (count) => `${count} از ۳ پین‌شده`,
    pinLimitHint: 'پین کردن ابزار چهارم، قدیمی‌ترین پین را جایگزین می‌کند',
    unpinnedActiveNote: 'بارگذاری از دفترچه',
    settingsTitle: 'تنظیمات',
    settingsSubtitle: 'نصب برنامه، همگام‌سازی و پشتیبان‌گیری، پوسته، واحدها، آسیاب، زبان و روش‌های پین‌شده',
    backWord: 'بازگشت',
    accountSection: 'همگام‌سازی ابری و پشتیبان‌گیری',
    signedInAs: 'وارد شده و همگام‌سازی ابری فعال است',
    guestAccountTitle: 'ذخیره محلی در مرورگر',
    guestSyncHint: 'روی همین دستگاه ذخیره می‌شود. برای همگام‌سازی دفترچه، دانه‌های قهوه و تنظیمات روی همه دستگاه‌ها وارد حساب گوگل شوید.',
    appearanceSection: 'پوسته نمایش',
    themeLight: 'روشن',
    themeLightDesc: 'سفید و مشکی خالص',
    themeSystem: 'هماهنگ با دستگاه',
    themeSystemDesc: 'تغییر خودکار بر اساس تنظیم دستگاه شما',
    themeDark: 'تاریک',
    themeDarkDesc: 'مشکی و سفید خالص',
    themePastel: 'پاستلی',
    themePastelDesc: 'پس‌زمینه صورتی روشن، رز ملایم و ذغالی',
    unitsSection: 'واحد اندازه‌گیری',
    unitsMetric: 'متریک',
    unitsMetricDesc: 'گرم (g) و سلسیوس (°C)',
    unitsImperial: 'امپریال',
    unitsImperialDesc: 'اونس (oz) و فارنهایت (°F)',
    languageSection: 'زبان برنامه',
    pinnedMethodsSection: 'روش‌های دم‌آوری پین‌شده',
    pinnedMethodsDesc: '۳ روش دم‌آوری محبوب خود را انتخاب کنید تا صفحه دم‌آوری ساده و خلوت بماند.',
    actualWaterLabelImperial: 'وزن آب واقعی (اونس)',
    actualYieldLabelImperial: 'خروجی واقعی (اونس)',
    yieldErrorImperial: 'وزن خروجی معتبر به اونس وارد کنید.',
    waterTempLabel: 'دمای آب',
    targetTimeLabel: 'زمان هدف',
    defaultValueHint: (val) => `پیش‌فرض ${val}`,
    editBeanTitle: 'ویرایش دانه قهوه',
    saveChanges: 'ذخیره تغییرات',
    editBean: 'ویرایش',
    toastBeanUpdated: (name) => `دانه ${name} به‌روزرسانی شد`,
    untitledCoffee: 'قهوه بدون نام',
    signingIn: 'در حال ورود...',
    signInFailed: 'ورود با گوگل ناموفق بود. دوباره تلاش کنید.',
    syncingCloud: 'در حال همگام‌سازی دفترچه ابری...',
    recommendedGrindLegend: '* پیشنهادی برای دستور',
    recommendedWord: 'پیشنهادی',
    totalWaterOutputLabel: 'آب کل',
    targetYieldOutputLabel: 'خروجی هدف',
    archiveBean: 'بایگانی',
    restoreBean: 'بازیابی',
    activeBeansTab: (count) => `فعال (${count})`,
    archivedBeansTab: (count) => `بایگانی‌شده (${count})`,
    noArchivedBeansYet: 'هنوز دانه قهوه‌ای بایگانی نشده است.',
    noActiveBeansHint:
      'همه دانه‌های قهوه بایگانی شده‌اند. یکی را از بایگانی بازیابی کنید یا دانه جدیدی اضافه کنید.',
    toastBeanArchived: (name) => `دانه ${name} بایگانی شد`,
    toastBeanRestored: (name) => `دانه ${name} به دانه‌های قهوه بازگردانده شد`,
    timerStateReady: 'آماده',
    timerStateRunning: 'در حال دم‌آوری',
    timerStatePaused: 'متوقف',
    timerStateOvertime: 'وقت اضافه',
    timerStateComplete: 'تکمیل شد',
    overtimeDrawdownSuffix: 'تخلیه اضافه',
    overtimeHint: 'زمان هدف تمام شد — ادامه ثبت زمان واقعی تخلیه تا لمس «پایان و ثبت».',
    stopAndLog: 'پایان و ثبت',
    nextStepShort: 'بعدی',
    pauseToJumpHint: 'برای پرش بین مراحل ابتدا تایمر را متوقف کنید',
    daysOffRoastShort: (days) => (days === 0 ? 'رُست امروز' : `${days} روز از رُست`),
    lastBrewLabel: 'آخرین دم‌آوری',
    repeatShort: 'تکرار',
    quickSelectMethodHint: 'برای استفاده فوری هر ابزار را بزنید یا تا ۳ مورد را پین کنید',
    roastDateLabel: 'تاریخ رُست (اختیاری)',
    brewLogsTab: (count) => `ثبت‌ها (${count})`,
    beansShelfTab: (count) => `دانه‌های قهوه (${count})`,
    filterByBeanLabel: 'فیلتر بر اساس دانه قهوه',
    allBeans: 'همه دانه‌ها',
    vsPrevBrew: 'نسبت به قبل',
    mobileTabSetup: 'تنظیمات دم',
    mobileTabTimer: 'تایمر دم‌آوری',
    returnToBrew: 'بازگشت به تایمر',
    guestMigratedToast: (count) => `${count} رکورد محلی به فضای ابری منتقل شد`,
    closeWord: 'بستن',
    pwaInstallShort: 'نصب',
    pwaInstallBtn: 'نصب Yield',
    pwaInstalling: 'در حال نصب…',
    pwaSection: 'نصب اپلیکیشن',
    pwaCardTitle: 'نصب Yield. روی دستگاه شما',
    pwaCardDesc:
      'اجرای تمام‌صفحه از صفحه اصلی با دسترسی آفلاین به دستورها، تایمر و ثبت‌های محلی.',
    pwaInstalledTitle: 'روی این دستگاه نصب شده است',
    pwaInstalledDesc:
      'اپلیکیشن Yield به‌صورت مستقل و با پشتیبانی آفلاین در حال اجراست.',
    pwaIosInstallBtn: 'راهنمای نصب',
    pwaBrowserFallbackHint:
      'منوی مرورگر را باز کنید و گزینه «نصب برنامه» یا «افزودن به صفحه اصلی» را انتخاب کنید.',
    pwaIosGuideTitle: 'نصب روی آیفون و آیپد',
    pwaIosGuideSubtitle: 'افزودن Yield. به صفحه اصلی در سافاری',
    pwaIosStep1: 'دکمه اشتراک‌گذاری (Share) را در نوار ابزار سافاری لمس کنید.',
    pwaIosStep2:
      'به پایین بکشید، گزینه «Add to Home Screen» را لمس کنید و سپس Add را بزنید.',
    pwaGotIt: 'متوجه شدم',
    pwaInstalledToast: 'اپلیکیشن Yield روی دستگاه شما نصب شد',
    pwaOfflineNotice: 'حالت آفلاین — دستورها، تایمر و ثبت‌های محلی همچنان کار می‌کنند',
    dataBackupSection: 'پشتیبان‌گیری و انتقال داده',
    dataBackupTitle: 'خروجی و بازیابی فایل JSON',
    dataBackupDesc:
      'دانه‌های قهوه، ژورنال دم‌آوری، تنظیمات و حافظه کالیبراسیون خود را به‌صورت فایل JSON ذخیره یا بازیابی کنید.',
    dataBackupCounts: (beansCount, logsCount) => `${beansCount} قهوه · ${logsCount} ثبت دم‌آوری`,
    exportJsonBtn: 'خروجی JSON',
    importJsonBtn: 'ورود JSON',
    importingJsonBtn: 'در حال ورود…',
    importPreviewTitle: 'آماده بازیابی',
    importPreviewSummary: (beansCount, logsCount, hasPrefs) =>
      `${beansCount} قهوه · ${logsCount} ثبت${hasPrefs ? ' · تنظیمات محیط کار' : ''}`,
    importModeMerge: 'ادغام با داده‌های فعلی',
    importModeMergeDesc: 'موارد جدید را اضافه و قهوه‌های مشابه را به‌روزرسانی می‌کند؛ داده‌های فعلی حفظ می‌شوند.',
    importModeReplace: 'جایگزینی کامل داده‌ها',
    importModeReplaceDesc: 'تمام قهوه‌ها و ثبت‌های فعلی پاک شده و نسخه پشتیبان جایگزین می‌شود.',
    confirmImportBtn: 'تأیید و بازیابی',
    importInvalidError: 'فایل معتبر نیست. لطفاً یک فایل پشتیبان JSON مربوط به Yield انتخاب کنید.',
    importTooLargeError: 'حجم فایل بیش از حد مجاز است (حداکثر ۵ مگابایت).',
    importTooManyRecordsError:
      'تعداد رکوردهای فایل پشتیبان از حد مجاز بیشتر است (حداکثر ۵۰۰ قهوه، ۲٬۰۰۰ ثبت یا ۱٬۰۰۰ تنظیم دیال‌این).',
    importFailedToast: 'ورود اطلاعات ناموفق بود — داده‌های قبلی شما حفظ شدند. لطفاً دوباره تلاش کنید.',
    exportDoneToast: 'فایل پشتیبان JSON ذخیره شد',
    importDoneToast: (beansCount, logsCount) => `${beansCount} قهوه و ${logsCount} ثبت وارد شد`,
    footerTagline: 'تایمر و دفترچه دم‌آوری قهوه',
    footerCopyrightLicense: '© 2026 شایان تابش · منتشرشده تحت مجوز MIT',
    footerLocalFirstNote: 'ذخیره‌سازی محلی · داده‌ها روی دستگاه شما می‌مانند',
    footerLinkMitLicense: 'مجوز MIT',
    footerLinkGitHub: 'گیت‌هاب',
    footerLinkReportIssue: 'گزارش خطا',
    grindSubtitleC40: 'بر اساس کوماندانته C40 · ۳۰ میکرومتر به ازای هر کلیک',
    grindSubtitleRedClix: 'بر اساس کوماندانته C40 Red Clix · ۱۵ میکرومتر به ازای هر کلیک',
    grinderSection: 'آسیاب پیش‌فرض',
    grinderC40Name: 'Comandante C40',
    grinderC40Short: 'C40',
    grinderC40Desc: 'شفت استاندارد · ۳۰ میکرومتر به ازای هر کلیک',
    grinderRedClixName: 'Comandante C40 Red Clix',
    grinderRedClixShort: 'Red Clix',
    grinderRedClixDesc: 'شفت RX35 · ۱۵ میکرومتر به ازای هر کلیک (دقت ۲ برابر)',
    supportYield: 'حمایت از Yield',
    supportSubtitle:
      'Yield برای باریستاها رایگان است. اگر در دیال‌این به شما کمک می‌کند، می‌توانید توسعه‌دهنده را مهمان یک اسپرسو کنید.',
    supportSettingsDesc:
      'Yield برای باریستاها رایگان است. اگر در دیال‌این به شما کمک می‌کند، می‌توانید توسعه‌دهنده را مهمان یک اسپرسو کنید.',
    supportTabIran: 'داخل ایران (تومان)',
    supportTabCrypto: 'بین‌المللی (رمزارز)',
    supportReymitBtn: 'حمایت از طریق ریمیـت (Reymit)',
    supportReymitHelper: 'پشتیبانی از تمام کارت‌های بانکی عضو شتاب (شاپرک).',
    supportBscHelper: 'هر دارایی دلخواه خود را روی شبکه BNB Smart Chain ارسال کنید (BNB، USDT، USDC و غیره).',
    supportCopyAddress: 'کپی آدرس',
    supportCopied: 'کپی شد!',
    supportWalletLabel: 'آدرس کیف پول',
    supportWarnBep20: 'فقط BNB یا توکن‌های BEP-20 را روی شبکه BNB Smart Chain (BSC) ارسال کنید.',
    aria: {
      primaryNav: 'ناوبری اصلی',
      mobileNav: 'ناوبری موبایل',
      activeBrewTimer: 'تایمر فعال دم‌آوری',
      resetBrewTimer: 'بازنشانی تایمر دم‌آوری',
      skipStep: 'اتمام مرحله فعلی و رفتن به بعدی',
      muteChime: 'قطع صدای زنگ مرحله',
      enableChime: 'فعال کردن صدای زنگ مرحله',
      decreaseClicks: 'کاهش کلیک آسیاب',
      increaseClicks: 'افزایش کلیک آسیاب',
      decreaseDose: 'کاهش دوز قهوه',
      increaseDose: 'افزایش دوز قهوه',
      decreaseRatio: 'کاهش نسبت دم‌آوری',
      increaseRatio: 'افزایش نسبت دم‌آوری',
      decreaseTemp: 'کاهش دمای آب',
      increaseTemp: 'افزایش دمای آب',
      decreaseTime: 'کاهش زمان هدف دم‌آوری',
      increaseTime: 'افزایش زمان هدف دم‌آوری',
      filterByMethod: 'فیلتر دفترچه بر اساس روش',
      beanShelfFilter: 'فیلتر دانه‌های قهوه بر اساس وضعیت',
      editNotesFor: (name) => `ویرایش یادداشت برای ${name}`,
      deleteLogFor: (name) => `حذف رکورد برای ${name}`,
      editBeanFor: (name) => `ویرایش ${name}`,
      archiveBeanFor: (name) => `بایگانی ${name}`,
      restoreBeanFor: (name) => `بازیابی ${name}`,
      footerLinks: 'لینک‌های پروژه',
      selectGrinder: 'انتخاب مدل آسیاب کوماندانته',
      ratioInput: 'مقدار نسبت دم‌آوری',
      supportTabs: 'انتخاب روش پرداخت حمایتی',
    },
  },
};

interface RecipeFaCopy {
  name: string;
  summary: string;
  steps: Record<string, { title: string; instruction: string; cue?: string }>;
}

export const RECIPE_FA_TRANSLATIONS: Record<string, RecipeFaCopy> = {
  'v60-hoffmann-1cup': {
    name: 'تک‌فنجان ۵ مرحله‌ای',
    summary: 'روش تک‌فنجان جیمز هافمن با آب جوش و پنج ریزش پالسی مساوی برای شفافیت و شیرینی.',
    steps: {
      bloom: {
        title: 'بلوم و چرخش',
        instruction: '۲۰٪ آب را طی ۱۰ ثانیه بریزید، ۵ ثانیه آرام بچرخانید و تا ۰:۴۵ گاززدایی کنید.',
        cue: 'بدون نقطه خشک',
      },
      'pour-2': {
        title: 'پالس دوم',
        instruction: 'طی ۱۵ ثانیه به‌طور پیوسته تا ۴۰٪ وزن کل بریزید و ۱۰ ثانیه مکث کنید.',
        cue: 'جریان متوسط و پیوسته',
      },
      'pour-3': {
        title: 'پالس سوم',
        instruction: 'طی ۱۰ ثانیه به‌آرامی تا ۶۰٪ وزن کل بریزید و ۱۰ ثانیه مکث کنید.',
        cue: 'دهانه کتل را پایین نگه دارید',
      },
      'pour-4': {
        title: 'پالس چهارم',
        instruction: 'طی ۱۰ ثانیه تا ۸۰٪ وزن کل بریزید و بدون برخورد به دیواره کاغذ ۱۰ ثانیه صبر کنید.',
        cue: 'بستر صاف حفظ شود',
      },
      'pour-5': {
        title: 'ریزش نهایی و تخلیه',
        instruction: 'وزن هدف را طی ۱۰ ثانیه کامل کنید، یک چرخش ملایم بدهید و تا حدود ۰۳:۰۰ تخلیه شود.',
        cue: 'بستر قهوه صاف بماند',
      },
    },
  },
  'v60-kasuya-46': {
    name: 'روش تعادلی ۴:۶',
    summary: 'روش تتسو کاسویا روی آسیاب درشت؛ ۴۰٪ اول برای تعادل اسیدیته و شیرینی و ۶۰٪ دوم برای غلظت.',
    steps: {
      p1: {
        title: 'ریزش اول (اسیدیته)',
        instruction: '۲۰٪ اول را یکنواخت روی سابه درشت بریزید و بگذارید آب پیش از ریزش بعدی کامل عبور کند.',
        cue: 'آسیاب درشت جریان را سریع نگه می‌دارد',
      },
      p2: {
        title: 'ریزش دوم (شیرینی)',
        instruction: 'در ۰:۴۵ فاز ۴۰٪ اول را کامل کنید و منتظر تخلیه کامل بمانید.',
        cue: 'تعیین‌کننده شیرینی فنجان',
      },
      p3: {
        title: 'ریزش سوم (غلظت ۱)',
        instruction: 'در ۱:۳۰ فاز ۶۰٪ غلظت را با حرکت مارپیچ آرام از مرکز به بیرون آغاز کنید.',
        cue: 'دیواره‌ها را تحریک نکنید',
      },
      p4: {
        title: 'ریزش چهارم (غلظت ۲)',
        instruction: 'در ۲:۱۵ تا نمایان شدن سطح سابه صبر کنید و پالس مساوی چهارم را اضافه کنید.',
        cue: 'فواصل منظم ۴۵ ثانیه‌ای',
      },
      p5: {
        title: 'ریزش پنجم و پایان',
        instruction: 'در ۳:۰۰ پنجُم آخر آب را بریزید و بگذارید تا حدود ۰۳:۳۰ تمیز تخلیه شود.',
        cue: 'پایان حدود ۰۳:۳۰',
      },
    },
  },
  'v60-single-pour': {
    name: 'ریزش پیوسته مرکزی',
    summary: 'الگوی تک‌ریزش اسکات رائو با بلوم هم‌خورده، حفظ پایداری حرارتی و چرخش رائو.',
    steps: {
      bloom: {
        title: 'بلوم هم‌خورده',
        instruction: 'حدود ۳ برابر دوز قهوه سریع بریزید، آرام هم بزنید تا کلوخه‌ای نماند و تا ۰:۴۵ صبر کنید.',
        cue: 'بدون هیچ نقطه خشک',
      },
      'main-pour': {
        title: 'ریزش اصلی پیوسته',
        instruction: 'در دایره‌های کوچک مرکزی پیوسته بریزید تا در ۰۱:۳۰ به وزن هدف برسید.',
        cue: 'حفظ پایداری دمایی بستر',
      },
      drawdown: {
        title: 'هم‌زدن، چرخش رائو و تخلیه',
        instruction: 'یک هم ملایم در لبه برای جدا کردن ذرات دیواره بزنید، سپس چرخش افقی رائو را اجرا کنید.',
        cue: 'پایان هدف ۰۳:۰۰ تا ۰۳:۳۰',
      },
    },
  },
  'origami-wave-sweet': {
    name: 'فیلتر کف‌تخت ۴ ریزشی',
    summary: 'ترکیب ۲۰ شیار اوریگامی با فیلتر موج‌دار برای شیرینی متعادل و بادی ابریشمی.',
    steps: {
      bloom: {
        title: 'بلوم مرکزی',
        instruction: 'آب را یکنواخت روی بستر کف‌تخت بریزید و یک چرخش ملایم بدهید تا تمام سابه خیس شود.',
        cue: 'موج‌های فیلتر صاف بمانند',
      },
      'pour-2': {
        title: 'پالس دوم',
        instruction: 'به‌صورت دایره‌ای و پیوسته بدون خم کردن دیواره کاغذ موج‌دار بریزید.',
        cue: 'جریان متعادل حدود ۴ گرم/ثانیه',
      },
      'pour-3': {
        title: 'پالس سوم',
        instruction: 'وقتی سطح آب ۱ سانتی‌متر پایین رفت، دوباره تا ارتفاع هدف بریزید.',
        cue: 'حفظ پایداری دمایی',
      },
      'pour-4': {
        title: 'ریزش نهایی و تخلیه',
        instruction: 'آب باقی‌مانده را آرام در مرکز بریزید و منتظر تخلیه کامل بمانید.',
        cue: 'پایان حدود ۰۲:۴۰',
      },
    },
  },
  'origami-conical-fast': {
    name: 'مخروطی شفاف و سریع',
    summary: 'دستور کلاسیک فیلتر مخروطی در اوریگامی برای جریان سریع ۲۰ شیار، اسیدیته شفاف و عطر باز.',
    steps: {
      bloom: {
        title: 'بلوم و چرخش',
        instruction: 'آب بلوم را سریع بریزید، آرام بچرخانید و تا ۰:۴۵ اجازه گاززدایی بدهید.',
        cue: 'تهویه سریع ۲۰ شیار',
      },
      'pour-main': {
        title: 'ریزش مارپیچ پیوسته',
        instruction: 'از مرکز به بیرون با مارپیچ فشرده و نرم تا ۶۰٪ وزن هدف آب بریزید.',
        cue: 'دهانه کتل نزدیک بستر باشد',
      },
      'pour-finish': {
        title: 'ریزش نهایی و تخلیه',
        instruction: 'در ۱:۳۰ باقی آب را آرام بریزید، چرخش سبکی برای صاف شدن بستر بدهید و تخلیه شود.',
        cue: 'پایان حدود ۰۲:۳۰',
      },
    },
  },
  'chemex-classic': {
    name: 'کاراف کلاسیک شفاف',
    summary: 'روش استاندارد ۶ کاپ کمکس با فیلتر کاغذی ضخیم برای شفافیت چای‌گونه و عطر روشن.',
    steps: {
      bloom: {
        title: 'بلوم فیلتر ضخیم',
        instruction: 'فیلتر ضخیم را کامل بشویید؛ حدود ۲.۵ برابر دوز آب بریزید و آرام بچرخانید.',
        cue: 'مجرای خروج هوا باز بماند',
      },
      'pour-1': {
        title: 'ریزش مارپیچ اول',
        instruction: 'آرام از مرکز در دایره‌های منظم تا ۵۰٪ وزن کل آب بریزید.',
        cue: 'به لبه ضخیم کاغذ نزنید',
      },
      'pour-2': {
        title: 'ریزش مارپیچ دوم',
        instruction: 'ریزش دایره‌ای آرام را برای حفظ ارتفاع و گرمای بستر ادامه دهید.',
        cue: 'جریان یکنواخت',
      },
      drawdown: {
        title: 'تکمیل آب و تخلیه',
        instruction: 'بخش آخر آب را اضافه کنید، یک هم ملایم برای صاف شدن بستر بزنید و اجازه تخلیه بدهید.',
        cue: 'پایان حدود ۰۴:۴۵',
      },
    },
  },
  'chemex-single': {
    name: 'تک‌فنجان شفاف کمکس',
    summary: 'دستور ۳ مرحله‌ای برای تک‌فنجان شفاف و گلی بدون کند شدن جریان.',
    steps: {
      bloom: {
        title: 'بلوم',
        instruction: 'تمام بستر قهوه را یکنواخت خیس کنید و اجازه گاززدایی کامل بدهید.',
        cue: 'بدون کلوخه خشک',
      },
      'main-pour': {
        title: 'ریزش اصلی پیوسته',
        instruction: 'به‌آرامی در مارپیچ مرکزی بریزید و سطح آب را پایین‌تر از لبه فیلتر نگه دارید.',
        cue: 'به دیواره کاغذ نزنید',
      },
      finish: {
        title: 'پایان و تخلیه',
        instruction: 'وزن هدف را کامل کنید و پیش از برداشتن فیلتر اجازه تخلیه کامل بدهید.',
        cue: 'پایان حدود ۰۳:۲۰',
      },
    },
  },
  'pulsar-gagne': {
    name: 'دم‌کشی و پالس بدون بای‌پس',
    summary: 'دستور بدون بای‌پس جاناتان گانیه با آب نزدیک جوش، ستون آب کم‌عمق و بلوم با بستن سوپاپ.',
    steps: {
      'bloom-closed': {
        title: 'بلوم با سوپاپ باز به بسته',
        instruction: 'با سوپاپ باز بلوم را روی پخش‌کننده بریزید تا هوا خارج شود، سپس با دیدن اولین قطره‌ها سوپاپ را ببندید و تا ۱:۰۰ صبر کنید.',
        cue: 'چرخش ملایم و بستن سوپاپ',
      },
      'pulse-1': {
        title: 'باز کردن سوپاپ و پالس اول',
        instruction: 'در ۱:۰۰ سوپاپ را باز کنید و آرام روی درپوش بریزید تا فقط حدود ۱ سانتی‌متر آب روی بستر بماند.',
        cue: 'حفظ ستون آب کم‌عمق',
      },
      'pulse-2': {
        title: 'پالس دوم',
        instruction: 'پالس یکنواخت روی پخش‌کننده را بدون بالا آوردن بیش از حد سطح آب ادامه دهید.',
        cue: 'صفر بای‌پس دیواره',
      },
      'finish-drain': {
        title: 'پالس نهایی و تخلیه',
        instruction: 'وزن نهایی آب را روی درپوش بریزید و اجازه دهید آرام و یکنواخت تخلیه شود.',
        cue: 'پایان هدف ۰۳:۳۰ تا ۰۴:۰۰',
      },
    },
  },
  'pulsar-hybrid': {
    name: 'غوطه‌وری شیرین ترکیبی',
    summary: 'ترکیب غوطه‌وری با سوپاپ بسته و شست‌وشوی کم‌ارتفاع برای شیرینی و شفافیت بالا.',
    steps: {
      'bloom-steep': {
        title: 'بلوم بسته و WDT',
        instruction: 'با سوپاپ بسته ۳۰٪ آب را روی درپوش بریزید و به‌آرامی بچرخانید یا هم بزنید.',
        cue: 'سوپاپ بسته',
      },
      'full-steep': {
        title: 'غوطه‌وری شیرین',
        instruction: 'با سوپاپ بسته آب را تا ۵۶٪ وزن کل برسانید و تا ۰۱:۴۵ آرام دم بکشید.',
        cue: 'ایجاد بادی شربتی',
      },
      'valve-drawdown': {
        title: 'باز کردن سوپاپ و تخلیه',
        instruction: 'سوپاپ را باز کنید و ۴۴٪ باقی آب را با حفظ ستون ۱ تا ۲ سانتی‌متری پالس بزنید.',
        cue: 'پایان هدف حدود ۰۳:۳۰',
      },
    },
  },
  'esp-classic-1-2': {
    name: 'اسپرسو کلاسیک ۱:۲',
    summary: 'بادی شربتی و شیرینی متعادل در فشار ۹ بار با پیش‌خیساندن کوتاه.',
    steps: {
      'pre-infuse': {
        title: 'پیش‌خیساندن',
        instruction: 'با فشار پایین شروع کنید تا اولین قطره‌های تیره زیر بسکت ظاهر شوند.',
        cue: 'فشار ملایم ۲ تا ۳ بار',
      },
      ramp: {
        title: 'عصاره‌گیری کامل',
        instruction: 'فشار ۹ بار را ثابت نگه دارید تا جریان یکپارچه و عسلی شکل بگیرد.',
        cue: 'جریان هدف حدود ۱.۵ گرم/ثانیه',
      },
      finish: {
        title: 'قطع و پایان',
        instruction: '۱ تا ۲ گرم قبل از وزن هدف پمپ را قطع کنید تا چکه آخر لحاظ شود.',
        cue: 'قبل از بلوند شدن قطع کنید',
      },
    },
  },
  'esp-turbo-shot': {
    name: 'توربو شات مدرن',
    summary: 'توربو شات ۶ بار کریستوفر هندون و اسکات رائو با آسیاب درشت‌تر و نسبت ۱:۳ برای شاتی سریع و آبدار.',
    steps: {
      saturate: {
        title: 'خیساندن سریع',
        instruction: 'خیساندن سریع کیک قهوه؛ اولین قطره‌ها طی ۳ تا ۴ ثانیه ظاهر می‌شوند.',
        cue: 'آسیاب درشت‌تر مانع گرفتگی می‌شود',
      },
      flow: {
        title: 'عصاره‌گیری سریع ۶ بار',
        instruction: 'با فشار ۵ تا ۶ بار سریع تا نسبت ۱:۳ عصاره‌گیری کنید و حوالی ۱۶ ثانیه قطع کنید.',
        cue: 'شفافیت بالا و طعمی روشن',
      },
    },
  },
  'esp-blooming': {
    name: 'اسپرسو بلومینگ رُست روشن',
    summary: 'اسپرسوی بلومینگ اسکات رائو با مکث ۲۵ ثانیه‌ای برای خیساندن یکنواخت رُست‌های روشن و عصاره‌گیری بالا.',
    steps: {
      fill: {
        title: 'پر کردن بستر',
        instruction: 'با دبی پایین (۱ تا ۳ بار) آب بدهید تا ترازو ۱ تا ۲ گرم اول را ثبت کند.',
        cue: 'خیساندن ملایم',
      },
      'bloom-soak': {
        title: 'مکث طولانی و بلوم',
        instruction: 'فشار و دبی را به مدت ۲۵ ثانیه به صفر برسانید تا خاصیت مویینگی کیک قهوه را یکنواخت خیس کند.',
        cue: 'بلوم ایستاده با جریان صفر',
      },
      pull: {
        title: 'عصاره‌گیری کاهشی ملایم',
        instruction: 'فشار را آرام به ۶ تا ۸ بار برسانید و تا نسبت ۱:۲.۵ یا ۱:۳ به‌تدریج کاهش دهید.',
        cue: 'پایان شیرین و شفاف',
      },
    },
  },
  'aero-standard': {
    name: 'استاندارد مستقیم',
    summary: 'روش آلتیمیت اروپرس جیمز هافمن با نسبت ۱۱ به ۲۰۰ گرم، آب نزدیک جوش، مهروموم خلأ و پرس آرام.',
    steps: {
      pour: {
        title: 'ریزش کامل و وکیوم',
        instruction: 'تمام آب را سریع روی فیلتر کاغذی خیس‌نشده بریزید و پیستون را ۱ سانتی‌متر داخل ببرید.',
        cue: 'جلوگیری از چکه زودهنگام',
      },
      steep: {
        title: 'خیساندن آرام',
        instruction: 'بدون هیچ‌گونه هم‌زدن و تکان، تا دقیقه ۰۲:۰۰ دست‌نخورده بگذارید.',
        cue: 'انتظار تا ۰۲:۰۰',
      },
      'swirl-settle': {
        title: 'چرخش و ته‌نشینی',
        instruction: 'محفظه و ماگ را با هم بگیرید، یک چرخش ملایم بدهید و ۳۰ ثانیه برای ته‌نشینی صبر کنید.',
        cue: 'تراز شدن بستر قهوه',
      },
      press: {
        title: 'پرس آرام',
        instruction: 'طی ۳۰ ثانیه با وزن یکنواخت و ملایم تا انتهای صدای هیس پرس کنید.',
        cue: 'پایان هدف ۰۳:۰۰',
      },
    },
  },
  'aero-inverted': {
    name: 'معکوس غلیظ',
    summary: 'عصاره‌گیری غلیظ ۱:۵ به روش معکوس، مناسب سرو خالص، رقیق‌سازی به‌عنوان آمریکانو یا ترکیب با شیر.',
    steps: {
      'bloom-stir': {
        title: 'ریزش کامل و هم‌زدن سریع',
        instruction: 'تمام آب را در محفظه معکوس بریزید و ۱۰ ثانیه سریع هم بزنید تا هیچ کلوخه‌ای نماند.',
        cue: 'نسبت غلیظ ۱:۵',
      },
      'top-up': {
        title: 'بستن درپوش و دم‌کشی',
        instruction: 'درپوش فیلتر را محکم ببندید، هوای اضافه را آرام خارج کنید و تا ۰۱:۳۰ دم بکشید.',
        cue: 'از محکم بودن درپوش مطمئن شوید',
      },
      'flip-press': {
        title: 'برگرداندن و پرس',
        instruction: 'روی سرور محکم برگردانید و طی ۲۵ ثانیه به‌آرامی تا صدای هیس پرس کنید.',
        cue: 'سرو خالص یا با آب رقیق‌سازی',
      },
    },
  },
  'clever-water-first': {
    name: 'آب‌اول تمیز (هافمن)',
    summary: 'روش آب‌اول جیمز هافمن در کلور دریپر برای جلوگیری از گرفتگی فیلتر و تخلیه‌ای سریع و شیرین.',
    steps: {
      'water-in': {
        title: 'ریزش کامل آب در ابتدا',
        instruction: 'فیلتر را بشویید، تمام آب داغ را ابتدا داخل کلور بریزید و سپس سابه قهوه را روی آن اضافه کنید.',
        cue: 'آب اول مانع گرفتگی می‌شود',
      },
      steep: {
        title: 'غوطه‌وری آرام و دم‌کشی',
        instruction: 'سابه را با قاشق آرام زیر سطح آب ببرید، درپوش را بگذارید و تا ۰۲:۰۰ صبر کنید.',
        cue: 'دم‌کشی تا ۰۲:۰۰',
      },
      'break-settle': {
        title: 'شکستن پوسته و استراحت',
        instruction: 'در ۰۲:۰۰ سطح را آرام هم بزنید تا پوسته فرو برود و ۳۰ ثانیه برای ته‌نشینی صبر کنید.',
        cue: 'انتظار تا ۰۲:۳۰',
      },
      release: {
        title: 'قرار دادن روی سرور و تخلیه',
        instruction: 'در ۰۲:۳۰ کلور را روی کاراف بگذارید تا سوپاپ باز شود و در حدود ۶۰ ثانیه تمیز تخلیه گردد.',
        cue: 'پایان هدف حدود ۰۳:۳۰',
      },
    },
  },
  'clever-classic': {
    name: 'غوطه‌وری کلاسیک کلور',
    summary: 'بادی پرتر و شیرینی گرد با بلوم اولیه، خیساندن کامل و رهاسازی نرم.',
    steps: {
      'bloom-stir': {
        title: 'بلوم و هم‌زدن ملایم',
        instruction: 'آب اولیه را روی قهوه بریزید و سه بار آرام هم بزنید تا همه ذرات خیس شوند.',
        cue: 'خیساندن یکنواخت',
      },
      steep: {
        title: 'تکمیل آب و دم‌کشی',
        instruction: 'باقی آب را اضافه کنید، درپوش را بگذارید و اجازه دهید دم بکشد.',
        cue: 'سوپاپ دور از سرور بسته بماند',
      },
      release: {
        title: 'باز کردن سوپاپ و تخلیه',
        instruction: 'کلور را روی فنجان یا سرور بگذارید و پیش از سرو کمی بچرخانید.',
        cue: 'پایان هدف حدود ۰۳:۳۰',
      },
    },
  },
  'kalita-flatbed': {
    name: 'کف‌تخت ۴ پالسی',
    summary: 'عصاره‌گیری یکنواخت و شیرین با بهره از کف صاف و سه حفره کنترل جریان کالیتا.',
    steps: {
      bloom: {
        title: 'بلوم',
        instruction: 'تمام بستر صاف قهوه را یکنواخت خیس کنید و تا ۰:۴۵ گاززدایی شود.',
        cue: 'موج‌های فیلتر حفظ شود',
      },
      'pulse-1': {
        title: 'پالس اول',
        instruction: 'آرام از مرکز به بیرون دایره‌ای بریزید و به دیواره موج‌دار نزنید.',
        cue: 'رسیدن به نیمه وزن آب',
      },
      'pulse-2': {
        title: 'پالس دوم',
        instruction: 'وقتی سطح آب ۱ سانتی‌متر پایین رفت، پالس بعدی را یکنواخت اضافه کنید.',
        cue: 'ریتم چکه پیوسته',
      },
      'pulse-3': {
        title: 'پالس نهایی و تخلیه',
        instruction: 'وزن نهایی آب را اضافه کنید، چرخش ملایمی برای صاف شدن بستر بدهید و بگذارید تخلیه شود.',
        cue: 'پایان حدود ۰۳:۰۰',
      },
    },
  },
  'fp-hoffmann': {
    name: 'غوطه‌وری شفاف',
    summary: 'روش آلتیمیت فرنچ پرس جیمز هافمن با آب جوش، کف‌گیری و ته‌نشینی با جاذبه برای فنجانی بدون رسوب.',
    steps: {
      pour: {
        title: 'ریزش کامل و دم‌کشی',
        instruction: 'تمام آب جوش را سریع بریزید تا سابه خیس شود، بدون درپوش ۴ دقیقه دم بگذارید.',
        cue: 'تشکیل پوسته روی سطح',
      },
      'break-skim': {
        title: 'شکستن پوسته و کف‌گیری',
        instruction: 'سطح را آرام هم بزنید تا سابه ته‌نشین شود و کف و ذرات شناور را با دو قاشق بردارید.',
        cue: 'حذف ذرات تلخ شناور',
      },
      settle: {
        title: 'استراحت ته‌نشینی',
        instruction: 'درپوش را با پیستون بالا قرار دهید و بیش از ۵ دقیقه بدون تکان صبر کنید تا رسوبات ته‌نشین شوند.',
        cue: 'صبر = شفافیت بیشتر',
      },
      'pour-cup': {
        title: 'پرس سطحی و سرو',
        instruction: 'توری پیستون را فقط زیر سطح مایع نگه دارید — پایین فشار ندهید — و آرام سرو کنید.',
        cue: '۱۵ میلی‌لیتر آخر را نریزید',
      },
    },
  },
  'fp-classic-4m': {
    name: 'فرنچ پرس ۴ دقیقه‌ای کلاسیک',
    summary: 'فنجان مخملی و روزمره با بلوم اولیه و پرس نرم و یکنواخت.',
    steps: {
      bloom: {
        title: 'بلوم و هم‌زدن ملایم',
        instruction: 'یک‌چهارم اول آب را بریزید و یک بار آرام با هم‌زن چوبی هم بزنید.',
        cue: 'خیساندن کامل سابه',
      },
      steep: {
        title: 'تکمیل آب و دم‌کشی',
        instruction: 'بقیه آب را اضافه کنید، درپوش را با پیستون بالا بگذارید و بدون تکان دادن صبر کنید.',
        cue: 'مجموع دم‌کشی ۰۴:۰۰',
      },
      plunge: {
        title: 'پرس آرام و سرو',
        instruction: 'پیستون را یکنواخت پایین ببرید و بلافاصله سرو کنید تا عصاره‌گیری متوقف شود.',
        cue: 'قهوه را در کاراف نگذارید',
      },
    },
  },
};

export function getRecipeLocalized(
  recipeId: string,
  lang: Language,
  fallback: { name: string; summary: string }
): { name: string; summary: string } {
  if (lang === 'fa' && RECIPE_FA_TRANSLATIONS[recipeId]) {
    return {
      name: RECIPE_FA_TRANSLATIONS[recipeId].name,
      summary: RECIPE_FA_TRANSLATIONS[recipeId].summary,
    };
  }
  return fallback;
}

export function getStepLocalized(
  recipeId: string,
  stepId: string,
  lang: Language,
  fallback: { title: string; instruction: string; cue?: string }
): { title: string; instruction: string; cue?: string } {
  if (lang === 'fa' && RECIPE_FA_TRANSLATIONS[recipeId]?.steps[stepId]) {
    return RECIPE_FA_TRANSLATIONS[recipeId].steps[stepId];
  }
  return fallback;
}

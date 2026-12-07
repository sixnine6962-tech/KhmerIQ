import type { AppLanguage } from '../types.ts';

export interface Translations {
  appName: string;
  brandTagline: string;
  welcomeTo: string;
  themeAuto: string;
  themeDark: string;
  themeLight: string;
  themeLabel: string;
  languageLabel: string;
  bgButtonLabel: string;
  bgMenuTitle: string;
  bgAngkor: string;
  bgBayon: string;
  bgCountryside: string;
  footerMadeBy: string;
  footerRights: string;
  // Auth
  authSubtitleCredentials: string;
  authSubtitleLink: string;
  authSubtitleOtp: string;
  tabLogin: string;
  tabRegister: string;
  phoneLabel: string;
  phonePlaceholder: string;
  phoneStandardPreview: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabelMin: string;
  passwordPlaceholder: string;
  passwordLabel: string;
  loginPasswordPlaceholder: string;
  identifierLabel: string;
  identifierPlaceholder: string;
  showPassword: string;
  hidePassword: string;
  registerSubmit: string;
  registerSubmitting: string;
  loginSubmit: string;
  loginSubmitting: string;
  errPhoneInvalid: string;
  errEmailDomain: string;
  errPasswordMin: string;
  errRegisterFailed: string;
  errNetwork: string;
  errIdentifierRequired: string;
  errPasswordRequired: string;
  errLoginFailed: string;
  errOtpLength: string;
  errOtpInvalid: string;
  errOtpVerifyFailed: string;
  errResendFailed: string;
  errResendNetwork: string;
  linkCodeLabel: string;
  telegramNotConfigured: string;
  connectTelegramBtn: string;
  waitingTelegramUsername: string;
  telegramStepsHint: string;
  checking: string;
  checkLinkAgain: string;
  telegramLinkedSuccess: string;
  sendOtpNow: string;
  sendingOtp: string;
  continueToLogin: string;
  back: string;
  otpExpiresIn: string;
  otpExpired: string;
  otpInputLabel: string;
  verifyAndPlay: string;
  verifying: string;
  resendOtp: string;
  resendIn: string;
  channelSuccess: string;
  channelFailed: string;
  linkedNoticeLogin: string;
  // Top bar & Navigation
  navHome: string;
  navLeaderboard: string;
  navLeaderboardShort: string;
  navTimer: string;
  navSoundOn: string;
  navSoundOff: string;
  navSoundOnMobile: string;
  navSoundOffMobile: string;
  logout: string;
  // Mode Switcher
  modePictogram: string;
  modeQuiz: string;
  modeSpelling: string;
  scoreLabel: string;
  rankLabel: string;
  // Pictogram Mode
  highScoreLabel: string;
  completedLevelsLabel: string;
  pictogramTitle: string;
  pictogramDesc: string;
  startFromLevel1: string;
  timerPrefix: string;
  unlimited: string;
  secondsUnit: string;
  minutesUnit: string;
  shareScore: string;
  copiedScore: string;
  copiedShort: string;
  chooseLevel: string;
  levelsCountSuffix: string;
  levelWord: string;
  hurryUp: string;
  arrangePrompt: string;
  cardsCountLabel: string;
  arrangeSubPrompt: string;
  dropHere: string;
  assembledPreviewLabel: string;
  hintPrefix: string;
  clearBtn: string;
  hintBtn: string;
  hideHintBtn: string;
  checkBtn: string;
  dockTitle: string;
  allCardsPlaced: string;
  slotsFullMsg: string;
  fillAllSlotsErr: string;
  wrongPhraseErr: string;
  roundCongrats: string;
  currentTotalScore: string;
  backToHome: string;
  nextLevel: string;
  finishGame: string;
  timeoutTitle: string;
  timeoutDesc: string;
  setNewTimer: string;
  retryLevel: string;
  allCompletedTitle: string;
  allCompletedDesc: string;
  homeBtn: string;
  playAgain: string;
  // Quiz Mode
  quizKicker: string;
  quizMcqSuffix: string;
  quizTitle: string;
  quizDesc: string;
  quizStartBtn: string;
  questionsWord: string;
  quizChooseTopic: string;
  allTopics: string;
  questionIndexLabel: string;
  pointsPlus: string;
  explanationTitle: string;
  chooseTopicBtn: string;
  nextQuestion: string;
  viewResults: string;
  quizTimeoutDesc: string;
  quizTimeoutStats: string;
  retryQuiz: string;
  quizFinishedTitle: string;
  quizFinishedDesc: string;
  goToPictogram: string;
  shareScoreFull: string;
  // Spelling Mode
  spellingKicker: string;
  spellingWordsSuffix: string;
  spellingTitle: string;
  spellingDesc: string;
  spellingStartBtn: string;
  wordsWord: string;
  spellingChooseCategory: string;
  wordIndexLabel: string;
  clueTitle: string;
  tapLettersPrompt: string;
  currentWordLabel: string;
  scrambledLettersTitle: string;
  allLettersPlaced: string;
  undoBtn: string;
  fillAllLettersErr: string;
  wrongSpellingErr: string;
  spellingCorrectKicker: string;
  usageExampleTitle: string;
  chooseCategoryBtn: string;
  nextWord: string;
  spellingTimeoutDesc: string;
  spellingTimeoutStats: string;
  retryWord: string;
  spellingFinishedTitle: string;
  spellingFinishedDesc: string;
  // Timer Modal
  timerModalTitle: string;
  closeLabel: string;
  timerModeUnlimited: string;
  timerModeCustom: string;
  quickPresets: string;
  customInputLabel: string;
  saveTimer: string;
  cancel: string;
  errTimerPositive: string;
  errTimerRange: string;
  // Leaderboard Modal
  leaderboardTitle: string;
  refreshLabel: string;
  yourRank: string;
  pointsWord: string;
  pointsNeededToRankUp: string;
  loadingLeaderboard: string;
  noLeaderboardData: string;
  youTag: string;
  levelsShort: string;
  errLeaderboardLoad: string;
  // Ranks
  rankStarter: string;
  rankScholar: string;
  rankMaster: string;
  // About & Support
  aboutNav: string;
  aboutTitle: string;
  aboutSubtitle: string;
  aboutDesc: string;
  aboutFeaturesTitle: string;
  aboutFeature1: string;
  aboutFeature2: string;
  aboutFeature3: string;
  supportTitle: string;
  supportMessage: string;
  supportFacebookBtn: string;
  // Creator Modal
  creatorModalTitle: string;
  creatorRoleBadge: string;
  creatorBio: string;
  creatorTapHint: string;
  // Intro Splash & Audio
  enterTpBtn: string;
  introClanSubtitle: string;
  introPlayingLabel: string;
  introSkipLabel: string;
  introReplayLabel: string;
  soundMuteTooltip: string;
  soundUnmuteTooltip: string;
}

const KM_TRANSLATIONS: Translations = {
  appName: 'ប្រាជ្ញាខ្មែរ • KhmerIQ',
  brandTagline: 'វេទិកាល្បែងប្រាជ្ញា និងអក្សរសាស្ត្រខ្មែរជំនាន់ថ្មី',
  welcomeTo: 'សូមស្វាគមន៍មកកាន់',
  themeAuto: 'ស្វ័យប្រវត្តិ',
  themeDark: 'ងងឹត',
  themeLight: 'ភ្លឺ',
  themeLabel: 'ផ្ទៃពណ៌',
  languageLabel: 'ភាសា',
  bgButtonLabel: 'ប្ដូរផ្ទៃខាងក្រោយ',
  bgMenuTitle: 'ជ្រើសរើសផ្ទៃខាងក្រោយកម្ពុជា',
  bgAngkor: 'អង្គរវត្តពេលព្រឹក',
  bgBayon: 'ប្រាសាទបាយ័នពេលរាត្រី',
  bgCountryside: 'ជនបទខ្មែរ និងដើមត្នោត',
  footerMadeBy: 'MadeBy: TryPiseth.LLC',
  footerRights: '© 2026 TryPiseth.LLC. រក្សាសិទ្ធគ្រប់យ៉ាង (All Rights Reserved)',
  authSubtitleCredentials: 'ចូលគណនី ឬបង្កើតគណនីថ្មី ដើម្បីទទួលលេខកូដ OTP ភ្លាមៗតាម Telegram',
  authSubtitleLink: 'ភ្ជាប់គណនី Telegram របស់អ្នកម្តងជាការស្រេច ដើម្បីទទួល OTP ដោយឥតគិតថ្លៃ',
  authSubtitleOtp: 'សូមពិនិត្យសារ Telegram របស់អ្នក រួចបញ្ចូលលេខកូដ OTP ៦ ខ្ទង់',
  tabLogin: 'ចូលគណនី',
  tabRegister: 'បង្កើតគណនី',
  phoneLabel: 'លេខទូរស័ព្ទកម្ពុជា (តម្រូវឱ្យបំពេញ)',
  phonePlaceholder: 'ឧទាហរណ៍៖ 012345678 ឬ +85512345678',
  phoneStandardPreview: 'លេខទូរស័ព្ទស្តង់ដារ៖',
  emailLabel: 'អ៊ីមែល (@gmail.com, @outlook.com ឬ @hotmail.com)',
  emailPlaceholder: 'name@gmail.com',
  passwordLabelMin: 'ពាក្យសម្ងាត់ (យ៉ាងតិច ៦ តួអក្សរ)',
  passwordPlaceholder: 'បញ្ចូលពាក្យសម្ងាត់',
  passwordLabel: 'ពាក្យសម្ងាត់',
  loginPasswordPlaceholder: 'បញ្ចូលពាក្យសម្ងាត់របស់អ្នក',
  identifierLabel: 'អ៊ីមែល ឬលេខទូរស័ព្ទកម្ពុជា',
  identifierPlaceholder: 'name@gmail.com ឬ 012345678',
  showPassword: 'បង្ហាញពាក្យសម្ងាត់',
  hidePassword: 'លាក់ពាក្យសម្ងាត់',
  registerSubmit: 'បង្កើតគណនី និងភ្ជាប់ Telegram',
  registerSubmitting: 'កំពុងបង្កើតគណនី...',
  loginSubmit: 'បន្តទៅផ្ទៀងផ្ទាត់ Telegram OTP',
  loginSubmitting: 'កំពុងផ្ញើ OTP តាម Telegram...',
  errPhoneInvalid: 'សូមបញ្ចូលលេខទូរស័ព្ទកម្ពុជាឱ្យបានត្រឹមត្រូវ (ឧទាហរណ៍៖ 012345678)។',
  errEmailDomain: 'សូមប្រើអ៊ីមែល @gmail.com, @outlook.com ឬ @hotmail.com តែប៉ុណ្ណោះ។',
  errPasswordMin: 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ។',
  errRegisterFailed: 'មិនអាចបង្កើតគណនីបានទេ។',
  errNetwork: 'មានបញ្ហាក្នុងការភ្ជាប់ទៅកាន់ម៉ាស៊ីនមេ។ សូមព្យាយាមម្តងទៀត។',
  errIdentifierRequired: 'សូមបញ្ចូលអ៊ីមែល ឬលេខទូរស័ព្ទកម្ពុជា។',
  errPasswordRequired: 'សូមបញ្ចូលពាក្យសម្ងាត់។',
  errLoginFailed: 'មិនអាចចូលគណនីបានទេ។',
  errOtpLength: 'សូមបញ្ចូលលេខកូដ OTP ទាំង ៦ ខ្ទង់ឱ្យបានគ្រប់។',
  errOtpInvalid: 'លេខកូដ OTP មិនត្រឹមត្រូវទេ។',
  errOtpVerifyFailed: 'មិនអាចផ្ទៀងផ្ទាត់លេខកូដ OTP បានទេ។ សូមព្យាយាមម្តងទៀត។',
  errResendFailed: 'មិនអាចផ្ញើលេខកូដម្តងទៀតបានទេ។',
  errResendNetwork: 'មានបញ្ហាក្នុងការផ្ញើលេខកូដម្តងទៀត។',
  linkCodeLabel: 'លេខកូដភ្ជាប់គណនីរបស់អ្នក',
  telegramNotConfigured:
    'ម៉ាស៊ីនមេមិនទាន់បានកំណត់ TELEGRAM_BOT_TOKEN និង TELEGRAM_BOT_USERNAME នៅក្នុង Secrets នៅឡើយទេ។',
  connectTelegramBtn: 'ភ្ជាប់ Telegram ដើម្បីទទួល OTP',
  waitingTelegramUsername: 'រង់ចាំការកំណត់ TELEGRAM_BOT_USERNAME',
  telegramStepsHint:
    '១. ចុចប៊ូតុងខាងលើដើម្បីបើក Telegram · ២. ចុចប៊ូតុង Start ក្នុង Telegram · ៣. ត្រឡប់មកទំព័រនេះវិញ',
  checking: 'កំពុងពិនិត្យ...',
  checkLinkAgain: 'ខ្ញុំបានចុច Start រួចហើយ · ពិនិត្យម្តងទៀត',
  telegramLinkedSuccess: 'ភ្ជាប់គណនី Telegram ជោគជ័យ!',
  sendOtpNow: 'ផ្ញើលេខកូដ OTP តាម Telegram ឥឡូវនេះ',
  sendingOtp: 'កំពុងផ្ញើ OTP...',
  continueToLogin: 'បន្តទៅចូលគណនី',
  back: 'ត្រឡប់ក្រោយ',
  otpExpiresIn: 'ផុតកំណត់',
  otpExpired: 'ផុតកំណត់ហើយ',
  otpInputLabel: 'បញ្ចូលលេខកូដ OTP ៦ ខ្ទង់ពី Telegram',
  verifyAndPlay: 'ផ្ទៀងផ្ទាត់ និងចូលលេង',
  verifying: 'កំពុងផ្ទៀងផ្ទាត់...',
  resendOtp: 'ផ្ញើលេខកូដម្តងទៀត',
  resendIn: 'ផ្ញើម្តងទៀត',
  channelSuccess: 'បានផ្ញើជោគជ័យ',
  channelFailed: 'បរាជ័យ',
  linkedNoticeLogin: 'គណនី Telegram ត្រូវបានភ្ជាប់រួចហើយ។ សូមចូលគណនីដើម្បីទទួលលេខកូដ OTP។',
  navHome: 'ផ្ទាំងដើម',
  navLeaderboard: 'តារាងចំណាត់ថ្នាក់',
  navLeaderboardShort: 'ចំណាត់ថ្នាក់',
  navTimer: 'កំណត់ម៉ោង',
  navSoundOn: 'បើកសំឡេង',
  navSoundOff: 'បិទសំឡេង',
  navSoundOnMobile: 'សំឡេង៖ បើក',
  navSoundOffMobile: 'សំឡេង៖ បិទ',
  logout: 'ចាកចេញ',
  modePictogram: 'ផ្គុំរូបទាយពាក្យ',
  modeQuiz: 'ឆ្លើយសំណួរចំណេះដឹង',
  modeSpelling: 'រៀបអក្ខរាវិរុទ្ធខ្មែរ',
  scoreLabel: 'ពិន្ទុ',
  rankLabel: 'គោរមងារ',
  highScoreLabel: 'ពិន្ទុខ្ពស់បំផុត',
  completedLevelsLabel: 'ឆ្លងកាត់',
  pictogramTitle: 'ទាយពាក្យ និងសុភាសិតខ្មែរតាមរយៈរូបភាព',
  pictogramDesc:
    'អូស ឬចុចលើកាតរូបភាពពីរបារខាងក្រោម ដើម្បីផ្គុំតាមលំដាប់ឱ្យចេញជាកន្សោមពាក្យ ឬសុភាសិតខ្មែរដ៏មានន័យ។ អ្នកអាចកំណត់ម៉ោងលេងដោយសេរីគ្រប់ពេល។',
  startFromLevel1: 'ចាប់ផ្តើមលេង (ចៃដន្យ)',
  timerPrefix: 'ម៉ោង៖',
  unlimited: 'គ្មានកំណត់',
  secondsUnit: 'វិនាទី',
  minutesUnit: 'នាទី',
  shareScore: 'ចែករំលែកពិន្ទុ',
  copiedScore: 'បានចម្លងពិន្ទុ!',
  copiedShort: 'បានចម្លង!',
  chooseLevel: 'ជ្រើសរើសកម្រិតលេង',
  levelsCountSuffix: 'កម្រិត',
  levelWord: 'កម្រិត',
  hurryUp: 'ប្រញាប់ឡើង',
  arrangePrompt: 'រៀបរូបភាពឱ្យត្រូវតាមលំដាប់ពាក្យ',
  cardsCountLabel: 'កាត',
  arrangeSubPrompt: 'អូសទាញ ឬចុចលើកាតរូបភាពខាងក្រោមដើម្បីដាក់ចូលប្រឡោះ',
  dropHere: 'ដាក់ទីនេះ',
  assembledPreviewLabel: 'ពាក្យដែលអ្នកកំពុងផ្គុំ',
  hintPrefix: 'ជំនួយ៖',
  clearBtn: 'សម្អាត',
  hintBtn: 'ជំនួយ',
  hideHintBtn: 'លាក់ជំនួយ',
  checkBtn: 'ផ្ទៀងផ្ទាត់',
  dockTitle: 'កាតរូបភាពសម្រាប់ជ្រើសរើស',
  allCardsPlaced: 'កាតទាំងអស់ត្រូវបានដាក់ចូលប្រឡោះរួចហើយ។ ចុច «ផ្ទៀងផ្ទាត់» ដើម្បីពិនិត្យចម្លើយ!',
  slotsFullMsg: 'ប្រឡោះទាំងអស់ពេញហើយ។ សូមចុចលើប្រឡោះដើម្បីដកកាតចេញ ឬចុច «ផ្ទៀងផ្ទាត់»។',
  fillAllSlotsErr: 'សូមដាក់រូបភាពឱ្យពេញគ្រប់ប្រឡោះជាមុនសិន!',
  wrongPhraseErr: 'ពាក្យផ្គុំ «{phrase}» មិនទាន់ត្រូវតាមសុភាសិតទេ។ សូមសាកល្បងរៀបម្តងទៀត!',
  roundCongrats: 'អបអរសាទរ! អ្នកផ្គុំបានត្រឹមត្រូវ',
  currentTotalScore: 'ពិន្ទុសរុបបច្ចុប្បន្ន៖',
  backToHome: 'ត្រឡប់ទៅផ្ទាំងដើម',
  nextLevel: 'កម្រិតបន្ទាប់',
  finishGame: 'បញ្ចប់ហ្គេម',
  timeoutTitle: 'អស់ម៉ោងហើយ!',
  timeoutDesc:
    'ពេលវេលាកំណត់សម្រាប់កម្រិតនេះបានបញ្ចប់ហើយ។ អ្នកអាចសាកល្បងម្តងទៀត ឬកែសម្រួលម៉ោងឱ្យវែងជាងមុន។',
  setNewTimer: 'កំណត់ម៉ោងថ្មី',
  retryLevel: 'លេងកម្រិតនេះម្តងទៀត',
  allCompletedTitle: 'អស្ចារ្យណាស់! អ្នកបានបញ្ចប់គ្រប់កម្រិត',
  allCompletedDesc: 'អ្នកបានផ្គុំរូបទាយពាក្យ និងសុភាសិតខ្មែរទាំង {count} កម្រិតដោយជោគជ័យ!',
  homeBtn: 'ផ្ទាំងដើម',
  playAgain: 'លេងម្តងទៀត',
  quizKicker: 'ចំណេះដឹងទូទៅខ្មែរ',
  quizMcqSuffix: 'សំណួរពហុជ្រើសរើស',
  quizTitle: 'ល្បែងឆ្លើយសំណួរចំណេះដឹងខ្មែរ',
  quizDesc:
    'សាកល្បងចំណេះដឹងអំពីប្រវត្តិសាស្ត្រខ្មែរ វប្បធម៌-ប្រពៃណី អក្សរសាស្ត្រ និងចំណេះដឹងទូទៅ។ រាល់ចម្លើយនីមួយៗមានការពន្យល់យ៉ាងក្បោះក្បាយដើម្បីរៀនសូត្របន្ថែម។',
  quizStartBtn: 'ចាប់ផ្តើមឆ្លើយ',
  questionsWord: 'សំណួរ',
  quizChooseTopic: 'ជ្រើសរើសប្រធានបទសំណួរ',
  allTopics: 'ទាំងអស់',
  questionIndexLabel: 'សំណួរទី',
  pointsPlus: 'ពិន្ទុ',
  explanationTitle: 'ការពន្យល់',
  chooseTopicBtn: 'ជ្រើសរើសប្រធានបទ',
  nextQuestion: 'សំណួរបន្ទាប់',
  viewResults: 'មើលលទ្ធផល',
  quizTimeoutDesc:
    'ពេលវេលាកំណត់សម្រាប់វគ្គសំណួរនេះបានបញ្ចប់ហើយ។ អ្នកអាចកែសម្រួលម៉ោង ឬសាកល្បងម្តងទៀត។',
  quizTimeoutStats: 'ឆ្លើយត្រូវ {correct} / {total} · ពិន្ទុសរុប {score}',
  retryQuiz: 'លេងសំណួរម្តងទៀត',
  quizFinishedTitle: 'បញ្ចប់វគ្គសំណួរចំណេះដឹងខ្មែរ!',
  quizFinishedDesc:
    'អ្នកបានឆ្លើយត្រូវចំនួន {correct} លើ {total} សំណួរ និងទទួលបាន +{earned} ពិន្ទុបន្ថែម។',
  goToPictogram: 'ទៅល្បែងផ្គុំរូបទាយពាក្យ',
  shareScoreFull: 'ចែករំលែកពិន្ទុ (Copy Score)',
  spellingKicker: 'អក្ខរាវិរុទ្ធខ្មែរ',
  spellingWordsSuffix: 'ពាក្យសំខាន់ៗ',
  spellingTitle: 'ល្បែងរៀបអក្ខរាវិរុទ្ធខ្មែរ',
  spellingDesc:
    'ហ្វឹកហាត់សរសេរពាក្យខ្មែរដែលងាយច្រឡំអក្ខរាវិរុទ្ធឱ្យបានត្រឹមត្រូវ។ អានតម្រុយអត្ថន័យ រួចចុចជ្រើសរើសតួអក្សរ និងព្យាង្គខាងក្រោមតាមលំដាប់។',
  spellingStartBtn: 'ចាប់ផ្តើមលេង',
  wordsWord: 'ពាក្យ',
  spellingChooseCategory: 'ជ្រើសរើសប្រភេទពាក្យអក្ខរាវិរុទ្ធ',
  wordIndexLabel: 'ពាក្យទី',
  clueTitle: 'តម្រុយ / អត្ថន័យពាក្យ',
  tapLettersPrompt: 'ចុចតួអក្សរខាងក្រោមដើម្បីបំពេញតាមលំដាប់ (ចុចលើប្រឡោះដើម្បីដកចេញ)',
  currentWordLabel: 'ពាក្យបច្ចុប្បន្ន៖',
  scrambledLettersTitle: 'តួអក្សរ និងព្យាង្គដែលត្រូវរៀប',
  allLettersPlaced: 'បានជ្រើសរើសគ្រប់តួអក្សរហើយ — ចុច «ផ្ទៀងផ្ទាត់» ដើម្បីពិនិត្យលទ្ធផល!',
  undoBtn: 'លុបវិញ',
  fillAllLettersErr: 'សូមជ្រើសរើសតួអក្សរដាក់ឱ្យពេញគ្រប់ប្រឡោះជាមុនសិន!',
  wrongSpellingErr: 'ការប្រកប «{word}» មិនទាន់ត្រឹមត្រូវទេ។ សូមសាកល្បងរៀបម្តងទៀត!',
  spellingCorrectKicker: 'ត្រឹមត្រូវឥតខ្ចោះ',
  usageExampleTitle: 'ឧទាហរណ៍ប្រើប្រាស់',
  chooseCategoryBtn: 'ជ្រើសរើសប្រភេទ',
  nextWord: 'ពាក្យបន្ទាប់',
  spellingTimeoutDesc:
    'ពេលវេលាកំណត់សម្រាប់ពាក្យនេះបានបញ្ចប់ហើយ។ អ្នកអាចកែសម្រួលម៉ោង ឬសាកល្បងរៀបម្តងទៀត។',
  spellingTimeoutStats: 'រៀបត្រូវ {correct} / {total} · ពិន្ទុសរុប {score}',
  retryWord: 'សាកល្បងពាក្យនេះម្តងទៀត',
  spellingFinishedTitle: 'បញ្ចប់វគ្គរៀបអក្ខរាវិរុទ្ធខ្មែរ!',
  spellingFinishedDesc:
    'អ្នកបានរៀបអក្ខរាវិរុទ្ធត្រូវចំនួន {correct} លើ {total} ពាក្យ និងទទួលបាន +{earned} ពិន្ទុបន្ថែម។',
  timerModalTitle: 'កំណត់ម៉ោងលេងផ្ទាល់ខ្លួន',
  closeLabel: 'បិទ',
  timerModeUnlimited: 'គ្មានកំណត់',
  timerModeCustom: 'កំណត់ពេលវេលា',
  quickPresets: 'ជ្រើសរើសរហ័ស',
  customInputLabel: 'បញ្ចូលចំនួនតាមចិត្ត',
  saveTimer: 'រក្សាទុកម៉ោង',
  cancel: 'បោះបង់',
  errTimerPositive: 'សូមបញ្ចូលចំនួនពេលវេលាធំជាង ០ ។',
  errTimerRange: 'សូមកំណត់ពេលវេលាចន្លោះពី ៥ វិនាទី ដល់ ៦០ នាទី។',
  leaderboardTitle: 'តារាងចំណាត់ថ្នាក់កំពូលទាំង ១០',
  refreshLabel: 'ធ្វើឱ្យស្រស់',
  yourRank: 'ចំណាត់ថ្នាក់របស់អ្នក៖',
  pointsWord: 'ពិន្ទុ',
  pointsNeededToRankUp: 'ត្រូវការ {points} ពិន្ទុទៀតដើម្បីឡើងឋានៈ',
  loadingLeaderboard: 'កំពុងផ្ទុកតារាងចំណាត់ថ្នាក់...',
  noLeaderboardData: 'មិនទាន់មានទិន្នន័យអ្នកលេងនៅឡើយទេ។',
  youTag: '(អ្នក)',
  levelsShort: 'កម្រិត',
  errLeaderboardLoad: 'មិនអាចទាញយកតារាងចំណាត់ថ្នាក់បានទេ។',
  rankStarter: 'អ្នកចាប់ផ្ដើម',
  rankScholar: 'អ្នកប្រាជ្ញវ័យក្មេង',
  rankMaster: 'កំពូលអ្នកប្រាជ្ញខ្មែរ',
  aboutNav: 'អំពីកម្មវិធី',
  aboutTitle: 'អំពីកម្មវិធី (About)',
  aboutSubtitle: 'ប្រាជ្ញាខ្មែរ • KhmerIQ — វេទិកាល្បែងប្រាជ្ញា និងអក្សរសាស្ត្រខ្មែរជំនាន់ថ្មី',
  aboutDesc:
    'ប្រាជ្ញាខ្មែរ • KhmerIQ បង្កើតឡើងដោយ TryPiseth.LLC (PisethAi) ដើម្បីលើកកម្ពស់ការសិក្សាភាសាខ្មែរ សុភាសិត ប្រវត្តិសាស្ត្រ វប្បធម៌ និងអក្ខរាវិរុទ្ធខ្មែរតាមរយៈហ្គេមអន្តរកម្មដ៏ទំនើប និងងាយស្រួលលេង។',
  aboutFeaturesTitle: 'មុខងារសំខាន់ៗក្នុងកម្មវិធី',
  aboutFeature1: 'ល្បែងផ្គុំរូបទាយពាក្យ និងសុភាសិតខ្មែរ (២៥ កម្រិត)',
  aboutFeature2: 'ល្បែងឆ្លើយសំណួរចំណេះដឹងខ្មែរ (២៥ សំណួរ)',
  aboutFeature3: 'ល្បែងរៀបអក្ខរាវិរុទ្ធខ្មែរ (២៥ ពាក្យ) តារាងចំណាត់ថ្នាក់ និង Telegram OTP',
  supportTitle: 'ទំនាក់ទំនងជំនួយ (Customer Support & Contact)',
  supportMessage:
    'ប្រសិនបើមានការរអាក់រអួល ឬត្រូវការជំនួយបច្ចេកទេស សូមទាក់ទងមកកាន់ក្រុមការងារ PisethAi តាមរយៈ៖',
  supportFacebookBtn: 'Facebook Channel',
  creatorModalTitle: 'ស្ថាបនិក & អ្នកអភិវឌ្ឍន៍៖ PisethAi (TryPiseth.LLC)',
  creatorRoleBadge: 'ស្ថាបនិក & អ្នកអភិវឌ្ឍន៍ · KhmerIQ',
  creatorBio:
    '«បច្ចេកវិទ្យា និងគំនិតច្នៃប្រឌិត គឺជាស្ពានភ្ជាប់យុវជនខ្មែរទៅកាន់ចំណេះដឹងសកល។ ប្រាជ្ញាខ្មែរ • KhmerIQ ត្រូវបានបង្កើតឡើងដោយក្តីស្រឡាញ់ ដើម្បីឱ្យការរៀនភាសា និងវប្បធម៌ខ្មែរកាន់តែសប្បាយ ទំនើប និងមានមោទនភាព!»',
  creatorTapHint: 'ចុចមើលប្រវត្តិស្ថាបនិក',
  enterTpBtn: '⚡ ចាប់ផ្ដើមដំណើរការ (Tap to Launch KhmerIQ)',
  introClanSubtitle: 'TryPiseth.LLC - Digital Gaming Technology of Cambodia',
  introPlayingLabel: 'កំពុងបើកដំណើរការ 3D Studio Intro...',
  introSkipLabel: 'រំលង (Skip Intro) ⏭',
  introReplayLabel: 'Intro',
  soundMuteTooltip: 'បិទសំឡេង',
  soundUnmuteTooltip: 'បើកសំឡេង',
};

const EN_TRANSLATIONS: Translations = {
  appName: 'ប្រាជ្ញាខ្មែរ • KhmerIQ',
  brandTagline: 'Next-Gen Khmer Puzzle & Knowledge Platform',
  welcomeTo: 'Welcome to',
  themeAuto: 'Auto',
  themeDark: 'Dark',
  themeLight: 'Light',
  themeLabel: 'Theme',
  languageLabel: 'Language',
  bgButtonLabel: 'Change Background',
  bgMenuTitle: 'Cambodian Backdrop',
  bgAngkor: 'Angkor Wat Sunrise',
  bgBayon: 'Bayon Temple Night',
  bgCountryside: 'Khmer Countryside',
  footerMadeBy: 'MadeBy: TryPiseth.LLC',
  footerRights: '© 2026 TryPiseth.LLC. All Rights Reserved',
  authSubtitleCredentials: 'Sign in or create an account to receive instant OTP codes via Telegram',
  authSubtitleLink: 'Link your Telegram account once to receive free instant OTP codes',
  authSubtitleOtp: 'Check your Telegram messages and enter the 6-digit OTP code',
  tabLogin: 'Sign In',
  tabRegister: 'Create Account',
  phoneLabel: 'Cambodia Phone Number (Required)',
  phonePlaceholder: 'e.g. 012345678 or +85512345678',
  phoneStandardPreview: 'Standardized phone:',
  emailLabel: 'Email (@gmail.com, @outlook.com, or @hotmail.com)',
  emailPlaceholder: 'name@gmail.com',
  passwordLabelMin: 'Password (at least 6 characters)',
  passwordPlaceholder: 'Enter password',
  passwordLabel: 'Password',
  loginPasswordPlaceholder: 'Enter your password',
  identifierLabel: 'Email or Cambodia Phone',
  identifierPlaceholder: 'name@gmail.com or 012345678',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  registerSubmit: 'Create Account & Link Telegram',
  registerSubmitting: 'Creating account...',
  loginSubmit: 'Continue to Telegram OTP',
  loginSubmitting: 'Sending Telegram OTP...',
  errPhoneInvalid: 'Please enter a valid Cambodian phone number (e.g. 012345678).',
  errEmailDomain: 'Please use @gmail.com, @outlook.com, or @hotmail.com only.',
  errPasswordMin: 'Password must be at least 6 characters.',
  errRegisterFailed: 'Could not create account.',
  errNetwork: 'Could not connect to server. Please try again.',
  errIdentifierRequired: 'Please enter your email or Cambodian phone number.',
  errPasswordRequired: 'Please enter your password.',
  errLoginFailed: 'Unable to sign in.',
  errOtpLength: 'Please enter all 6 digits of the OTP code.',
  errOtpInvalid: 'Invalid OTP code.',
  errOtpVerifyFailed: 'Unable to verify OTP code. Please try again.',
  errResendFailed: 'Unable to resend OTP code.',
  errResendNetwork: 'Failed to resend OTP code.',
  linkCodeLabel: 'Your Account Link Code',
  telegramNotConfigured:
    'Server has not configured TELEGRAM_BOT_TOKEN and TELEGRAM_BOT_USERNAME in Secrets yet.',
  connectTelegramBtn: 'Connect Telegram for OTP',
  waitingTelegramUsername: 'Waiting for TELEGRAM_BOT_USERNAME config',
  telegramStepsHint: '1. Tap above to open Telegram · 2. Tap Start in Telegram · 3. Return here',
  checking: 'Checking...',
  checkLinkAgain: 'I tapped Start · Check again',
  telegramLinkedSuccess: 'Telegram linked successfully!',
  sendOtpNow: 'Send Telegram OTP Now',
  sendingOtp: 'Sending OTP...',
  continueToLogin: 'Continue to Sign In',
  back: 'Back',
  otpExpiresIn: 'Expires in',
  otpExpired: 'Expired',
  otpInputLabel: 'Enter 6-digit OTP from Telegram',
  verifyAndPlay: 'Verify & Enter Game',
  verifying: 'Verifying...',
  resendOtp: 'Resend Code',
  resendIn: 'Resend',
  channelSuccess: 'Sent successfully',
  channelFailed: 'Failed',
  linkedNoticeLogin: 'Telegram is linked. Please sign in to receive your OTP code.',
  navHome: 'Home',
  navLeaderboard: 'Leaderboard',
  navLeaderboardShort: 'Ranks',
  navTimer: 'Timer',
  navSoundOn: 'Sound On',
  navSoundOff: 'Sound Off',
  navSoundOnMobile: 'Sound: On',
  navSoundOffMobile: 'Sound: Off',
  logout: 'Sign Out',
  modePictogram: 'Pictogram Puzzle',
  modeQuiz: 'Khmer Quiz',
  modeSpelling: 'Khmer Spelling',
  scoreLabel: 'Score',
  rankLabel: 'Title',
  highScoreLabel: 'Best Score',
  completedLevelsLabel: 'Cleared',
  pictogramTitle: 'Guess Khmer Phrases & Proverbs from Pictograms',
  pictogramDesc:
    'Drag or tap pictogram cards below to arrange them in the right order into meaningful Khmer phrases and proverbs. Adjust your timer freely anytime.',
  startFromLevel1: 'Start Smart Shuffle',
  timerPrefix: 'Timer:',
  unlimited: 'Unlimited',
  secondsUnit: 'sec',
  minutesUnit: 'min',
  shareScore: 'Share Score',
  copiedScore: 'Score Copied!',
  copiedShort: 'Copied!',
  chooseLevel: 'Select Level',
  levelsCountSuffix: 'Levels',
  levelWord: 'Level',
  hurryUp: 'Hurry up',
  arrangePrompt: 'Arrange pictograms in order',
  cardsCountLabel: 'cards',
  arrangeSubPrompt: 'Drag or tap a card below to place it into the slots',
  dropHere: 'Place here',
  assembledPreviewLabel: 'Assembled phrase preview',
  hintPrefix: 'Hint:',
  clearBtn: 'Clear',
  hintBtn: 'Hint',
  hideHintBtn: 'Hide Hint',
  checkBtn: 'Check',
  dockTitle: 'Available Pictogram Cards',
  allCardsPlaced: 'All cards placed! Tap "Check" to verify your answer.',
  slotsFullMsg: 'All slots are full. Tap a slot to remove a card or tap "Check".',
  fillAllSlotsErr: 'Please fill all slots before checking!',
  wrongPhraseErr: '"{phrase}" does not match the proverb yet. Try rearranging!',
  roundCongrats: 'Congratulations! Correct phrase',
  currentTotalScore: 'Current Total Score:',
  backToHome: 'Back to Menu',
  nextLevel: 'Next Level',
  finishGame: 'Finish Game',
  timeoutTitle: "Time's Up!",
  timeoutDesc: 'The timer for this level has ended. You can retry or set a longer timer.',
  setNewTimer: 'Set New Timer',
  retryLevel: 'Retry Level',
  allCompletedTitle: 'Amazing! All Levels Completed',
  allCompletedDesc: 'You successfully solved all {count} Khmer pictogram & proverb levels!',
  homeBtn: 'Home',
  playAgain: 'Play Again',
  quizKicker: 'Khmer General Knowledge',
  quizMcqSuffix: 'Multiple Choice Questions',
  quizTitle: 'Khmer Knowledge Quiz Game',
  quizDesc:
    'Test your knowledge of Khmer History, Culture & Traditions, Literature, and General Knowledge. Every answer includes a helpful explanation.',
  quizStartBtn: 'Start Quiz',
  questionsWord: 'Questions',
  quizChooseTopic: 'Choose a Quiz Topic',
  allTopics: 'All Topics',
  questionIndexLabel: 'Question',
  pointsPlus: 'pts',
  explanationTitle: 'Explanation',
  chooseTopicBtn: 'Choose Topic',
  nextQuestion: 'Next Question',
  viewResults: 'View Results',
  quizTimeoutDesc: 'The timer for this quiz round has ended. Adjust the timer or try again.',
  quizTimeoutStats: 'Correct {correct} / {total} · Total Score {score}',
  retryQuiz: 'Retry Quiz',
  quizFinishedTitle: 'Khmer Knowledge Quiz Complete!',
  quizFinishedDesc:
    'You answered {correct} out of {total} questions correctly and earned +{earned} bonus points.',
  goToPictogram: 'Go to Pictogram Puzzle',
  shareScoreFull: 'Share Score (Copy Score)',
  spellingKicker: 'Khmer Orthography',
  spellingWordsSuffix: 'Essential Words',
  spellingTitle: 'Khmer Word & Spelling Scramble',
  spellingDesc:
    'Master commonly misspelled Khmer words. Read the meaning clue above, then tap the scrambled Khmer letters and clusters below in order.',
  spellingStartBtn: 'Start Spelling',
  wordsWord: 'Words',
  spellingChooseCategory: 'Choose Word Category',
  wordIndexLabel: 'Word',
  clueTitle: 'Definition / Clue',
  tapLettersPrompt: 'Tap tiles below to fill slots in order (tap a filled slot to remove)',
  currentWordLabel: 'Current spelling:',
  scrambledLettersTitle: 'Scrambled Khmer Letters & Clusters',
  allLettersPlaced: 'All tiles placed — tap "Check" to verify!',
  undoBtn: 'Undo',
  fillAllLettersErr: 'Please fill all spelling slots first!',
  wrongSpellingErr: 'Spelling "{word}" is not quite right yet. Try again!',
  spellingCorrectKicker: 'Perfect Spelling',
  usageExampleTitle: 'Usage Example',
  chooseCategoryBtn: 'Choose Category',
  nextWord: 'Next Word',
  spellingTimeoutDesc: 'The timer for this word has ended. Adjust the timer or retry.',
  spellingTimeoutStats: 'Solved {correct} / {total} · Total Score {score}',
  retryWord: 'Retry Word',
  spellingFinishedTitle: 'Khmer Spelling Scramble Complete!',
  spellingFinishedDesc:
    'You spelled {correct} out of {total} words correctly and earned +{earned} bonus points.',
  timerModalTitle: 'Custom Game Timer',
  closeLabel: 'Close',
  timerModeUnlimited: 'Unlimited',
  timerModeCustom: 'Custom Timer',
  quickPresets: 'Quick Presets',
  customInputLabel: 'Custom Duration',
  saveTimer: 'Save Timer',
  cancel: 'Cancel',
  errTimerPositive: 'Please enter a duration greater than 0.',
  errTimerRange: 'Please set a duration between 5 seconds and 60 minutes.',
  leaderboardTitle: 'Top 10 Leaderboard',
  refreshLabel: 'Refresh',
  yourRank: 'Your Rank:',
  pointsWord: 'pts',
  pointsNeededToRankUp: '{points} more pts to rank up',
  loadingLeaderboard: 'Loading leaderboard...',
  noLeaderboardData: 'No player scores recorded yet.',
  youTag: '(You)',
  levelsShort: 'levels',
  errLeaderboardLoad: 'Failed to load leaderboard.',
  rankStarter: 'Beginner',
  rankScholar: 'Young Scholar',
  rankMaster: 'Grand Khmer Scholar',
  aboutNav: 'About',
  aboutTitle: 'About App (អំពីកម្មវិធី)',
  aboutSubtitle: 'ប្រាជ្ញាខ្មែរ • KhmerIQ — Next-Gen Khmer Puzzle & Knowledge Platform',
  aboutDesc:
    'ប្រាជ្ញាខ្មែរ • KhmerIQ is crafted by TryPiseth.LLC (PisethAi) to make learning Khmer proverbs, history, culture, and orthography engaging through modern interactive gameplay.',
  aboutFeaturesTitle: 'Key App Highlights',
  aboutFeature1: 'Khmer Pictogram & Proverb Puzzle (25 Levels)',
  aboutFeature2: 'Khmer Knowledge Multiple-Choice Quiz (25 Questions)',
  aboutFeature3: 'Khmer Word & Spelling Scramble (25 Words), Leaderboard & Telegram OTP',
  supportTitle: 'ទំនាក់ទំនងជំនួយ (Customer Support & Contact)',
  supportMessage:
    'ប្រសិនបើមានការរអាក់រអួល ឬត្រូវការជំនួយបច្ចេកទេស សូមទាក់ទងមកកាន់ក្រុមការងារ PisethAi តាមរយៈ៖',
  supportFacebookBtn: 'Facebook Channel',
  creatorModalTitle: 'ស្ថាបនិក & អ្នកអភិវឌ្ឍន៍៖ PisethAi (TryPiseth.LLC)',
  creatorRoleBadge: 'Founder & Lead Creator · KhmerIQ',
  creatorBio:
    '"Technology and creativity are the bridge connecting young minds to lifelong wisdom. ប្រាជ្ញាខ្មែរ • KhmerIQ was built with passion to make learning Khmer language, proverbs, and heritage joyful and inspiring."',
  creatorTapHint: 'View Creator Profile',
  enterTpBtn: '⚡ ចាប់ផ្ដើមដំណើរការ (Tap to Launch KhmerIQ)',
  introClanSubtitle: 'TryPiseth.LLC - Digital Gaming Technology of Cambodia',
  introPlayingLabel: 'Launching 3D Studio Experience...',
  introSkipLabel: 'រំលង (Skip Intro) ⏭',
  introReplayLabel: 'Intro',
  soundMuteTooltip: 'Mute Audio',
  soundUnmuteTooltip: 'Unmute Audio',
};

const ZH_TRANSLATIONS: Translations = {
  appName: '高棉智库 • KhmerIQ',
  brandTagline: '新一代高棉益智与文化知识平台',
  welcomeTo: '欢迎来到',
  themeAuto: '自动',
  themeDark: '深色',
  themeLight: '浅色',
  themeLabel: '主题',
  languageLabel: '语言',
  bgButtonLabel: '切换背景',
  bgMenuTitle: '选择柬埔寨风景背景',
  bgAngkor: '吴哥窟日出',
  bgBayon: '巴戎寺夜景',
  bgCountryside: '柬埔寨田园棕榈',
  footerMadeBy: 'MadeBy: TryPiseth.LLC',
  footerRights: '© 2026 TryPiseth.LLC. 保留所有权利',
  authSubtitleCredentials: '登录或注册账号，通过 Telegram 即时接收验证码',
  authSubtitleLink: '绑定一次 Telegram 账号，即可免费即时接收 OTP 验证码',
  authSubtitleOtp: '请查看您的 Telegram 消息并输入 6 位 OTP 验证码',
  tabLogin: '登录',
  tabRegister: '注册账号',
  phoneLabel: '柬埔寨手机号（必填）',
  phonePlaceholder: '例如：012345678 或 +85512345678',
  phoneStandardPreview: '标准格式：',
  emailLabel: '邮箱（@gmail.com、@outlook.com 或 @hotmail.com）',
  emailPlaceholder: 'name@gmail.com',
  passwordLabelMin: '密码（至少 6 个字符）',
  passwordPlaceholder: '请输入密码',
  passwordLabel: '密码',
  loginPasswordPlaceholder: '请输入您的密码',
  identifierLabel: '邮箱或柬埔寨手机号',
  identifierPlaceholder: 'name@gmail.com 或 012345678',
  showPassword: '显示密码',
  hidePassword: '隐藏密码',
  registerSubmit: '注册并绑定 Telegram',
  registerSubmitting: '正在注册...',
  loginSubmit: '继续前往 Telegram 验证',
  loginSubmitting: '正在发送 Telegram OTP...',
  errPhoneInvalid: '请输入有效的柬埔寨手机号码（例如：012345678）。',
  errEmailDomain: '仅支持 @gmail.com、@outlook.com 或 @hotmail.com 邮箱。',
  errPasswordMin: '密码至少需要 6 个字符。',
  errRegisterFailed: '无法创建账号。',
  errNetwork: '连接服务器失败，请重试。',
  errIdentifierRequired: '请输入邮箱或柬埔寨手机号。',
  errPasswordRequired: '请输入密码。',
  errLoginFailed: '登录失败。',
  errOtpLength: '请输入完整的 6 位 OTP 验证码。',
  errOtpInvalid: 'OTP 验证码无效。',
  errOtpVerifyFailed: '无法验证 OTP，请重试。',
  errResendFailed: '无法重新发送验证码。',
  errResendNetwork: '重发验证码失败。',
  linkCodeLabel: '您的账号绑定码',
  telegramNotConfigured: '服务器尚未配置 TELEGRAM_BOT_TOKEN 和 TELEGRAM_BOT_USERNAME。',
  connectTelegramBtn: '绑定 Telegram 获取 OTP',
  waitingTelegramUsername: '等待配置 TELEGRAM_BOT_USERNAME',
  telegramStepsHint: '1. 点击上方打开 Telegram · 2. 在 Telegram 点击 Start · 3. 返回此页面',
  checking: '正在检查...',
  checkLinkAgain: '我已点击 Start · 重新检查',
  telegramLinkedSuccess: 'Telegram 绑定成功！',
  sendOtpNow: '立即通过 Telegram 发送 OTP',
  sendingOtp: '正在发送 OTP...',
  continueToLogin: '继续登录',
  back: '返回',
  otpExpiresIn: '有效期',
  otpExpired: '已过期',
  otpInputLabel: '输入来自 Telegram 的 6 位 OTP 验证码',
  verifyAndPlay: '验证并进入游戏',
  verifying: '正在验证...',
  resendOtp: '重新发送',
  resendIn: '重发',
  channelSuccess: '发送成功',
  channelFailed: '发送失败',
  linkedNoticeLogin: 'Telegram 已绑定，请登录以接收 OTP 验证码。',
  navHome: '首页',
  navLeaderboard: '排行榜',
  navLeaderboardShort: '排行',
  navTimer: '计时器',
  navSoundOn: '开启音效',
  navSoundOff: '关闭音效',
  navSoundOnMobile: '音效：开',
  navSoundOffMobile: '音效：关',
  logout: '退出',
  modePictogram: '看图猜词拼图',
  modeQuiz: '高棉知识问答',
  modeSpelling: '高棉语拼写重组',
  scoreLabel: '积分',
  rankLabel: '称号',
  highScoreLabel: '最高分',
  completedLevelsLabel: '已通关',
  pictogramTitle: '看图排列高棉语词汇与谚语',
  pictogramDesc:
    '拖动或点击下方的图片卡片，按正确顺序拼出有意义的高棉语词汇或谚语。您可随时自定义计时器。',
  startFromLevel1: '随机开始挑战',
  timerPrefix: '计时：',
  unlimited: '不限时',
  secondsUnit: '秒',
  minutesUnit: '分钟',
  shareScore: '分享成绩',
  copiedScore: '已复制成绩！',
  copiedShort: '已复制！',
  chooseLevel: '选择关卡',
  levelsCountSuffix: '关',
  levelWord: '第',
  hurryUp: '抓紧时间',
  arrangePrompt: '按顺序排列图片卡片',
  cardsCountLabel: '张',
  arrangeSubPrompt: '拖动或点击下方图片卡片放入空槽中',
  dropHere: '放在这里',
  assembledPreviewLabel: '当前拼出的词句',
  hintPrefix: '提示：',
  clearBtn: '清空',
  hintBtn: '提示',
  hideHintBtn: '隐藏提示',
  checkBtn: '验证',
  dockTitle: '可选图片卡片',
  allCardsPlaced: '所有卡片已放置！点击“验证”检查答案。',
  slotsFullMsg: '空槽已满，点击槽位可移除卡片或点击“验证”。',
  fillAllSlotsErr: '请先填满所有空槽！',
  wrongPhraseErr: '拼出的“{phrase}”还不对，请再试一次！',
  roundCongrats: '恭喜！拼写正确',
  currentTotalScore: '当前总分：',
  backToHome: '返回首页',
  nextLevel: '下一关',
  finishGame: '完成游戏',
  timeoutTitle: '时间到！',
  timeoutDesc: '本关倒计时已结束，您可以重试或延长计时。',
  setNewTimer: '重新计时',
  retryLevel: '重玩本关',
  allCompletedTitle: '太棒了！您已通关全部关卡',
  allCompletedDesc: '您已成功完成全部 {count} 个高棉语看图猜词关卡！',
  homeBtn: '首页',
  playAgain: '再玩一次',
  quizKicker: '柬埔寨综合知识',
  quizMcqSuffix: '道选择题',
  quizTitle: '高棉文化知识问答游戏',
  quizDesc:
    '测试您对高棉历史、传统文化、文学与常识的了解。每道题都配有清晰的高棉语知识解析。',
  quizStartBtn: '开始答题',
  questionsWord: '题',
  quizChooseTopic: '选择题目分类',
  allTopics: '全部',
  questionIndexLabel: '第',
  pointsPlus: '分',
  explanationTitle: '知识解析',
  chooseTopicBtn: '选择分类',
  nextQuestion: '下一题',
  viewResults: '查看结果',
  quizTimeoutDesc: '本轮问答计时已结束，您可以调整时间或重新挑战。',
  quizTimeoutStats: '答对 {correct} / {total} · 总分 {score}',
  retryQuiz: '重新答题',
  quizFinishedTitle: '高棉知识问答完成！',
  quizFinishedDesc: '您答对了 {correct} / {total} 题，并获得 +{earned} 奖励积分。',
  goToPictogram: '前往看图猜词',
  shareScoreFull: '分享成绩 (Copy Score)',
  spellingKicker: '高棉语正字法',
  spellingWordsSuffix: '个核心词汇',
  spellingTitle: '高棉语拼写重组挑战',
  spellingDesc:
    '练习容易拼错的高棉语词汇。阅读上方释义提示，按正确顺序点击下方的高棉语字母/音节块。',
  spellingStartBtn: '开始拼写',
  wordsWord: '词',
  spellingChooseCategory: '选择词汇分类',
  wordIndexLabel: '第',
  clueTitle: '词义提示',
  tapLettersPrompt: '按顺序点击下方字母块填空（点击已填槽位可退回）',
  currentWordLabel: '当前拼写：',
  scrambledLettersTitle: '待排列的高棉语字母与音节',
  allLettersPlaced: '已选完所有字块 — 点击“验证”检查结果！',
  undoBtn: '撤回',
  fillAllLettersErr: '请先填满所有拼写空槽！',
  wrongSpellingErr: '拼写“{word}”还不正确，请调整后再试！',
  spellingCorrectKicker: '拼写完全正确',
  usageExampleTitle: '例句示范',
  chooseCategoryBtn: '选择分类',
  nextWord: '下一个词',
  spellingTimeoutDesc: '本题计时已结束，您可以调整时间或重试本词。',
  spellingTimeoutStats: '拼对 {correct} / {total} · 总分 {score}',
  retryWord: '重试本词',
  spellingFinishedTitle: '高棉语拼写挑战完成！',
  spellingFinishedDesc: '您成功拼写 {correct} / {total} 个词汇，并获得 +{earned} 奖励积分。',
  timerModalTitle: '自定义游戏计时器',
  closeLabel: '关闭',
  timerModeUnlimited: '不限时',
  timerModeCustom: '自定义计时',
  quickPresets: '快捷预设',
  customInputLabel: '输入时长',
  saveTimer: '保存计时',
  cancel: '取消',
  errTimerPositive: '请输入大于 0 的时长。',
  errTimerRange: '请设置 5 秒至 60 分钟之间的时长。',
  leaderboardTitle: '前 10 名排行榜',
  refreshLabel: '刷新',
  yourRank: '您的排名：',
  pointsWord: '分',
  pointsNeededToRankUp: '再得 {points} 分即可晋级',
  loadingLeaderboard: '正在加载排行榜...',
  noLeaderboardData: '暂无玩家积分数据。',
  youTag: '（您）',
  levelsShort: '关',
  errLeaderboardLoad: '无法加载排行榜。',
  rankStarter: '初学者',
  rankScholar: '青年学者',
  rankMaster: '高棉博学者',
  aboutNav: '关于',
  aboutTitle: '关于应用 (About)',
  aboutSubtitle: '高棉智库 • KhmerIQ — 新一代高棉益智与文化知识平台',
  aboutDesc:
    '高棉智库 • KhmerIQ 由 TryPiseth.LLC (PisethAi) 打造，通过现代互动游戏方式帮助用户轻松学习高棉语谚语、历史、传统文化与拼写正字法。',
  aboutFeaturesTitle: '核心功能亮点',
  aboutFeature1: '高棉语看图猜词与谚语拼图（25 关）',
  aboutFeature2: '高棉历史与文化知识问答（25 题）',
  aboutFeature3: '高棉语拼写重组挑战（25 词）、实时排行榜与 Telegram OTP 验证',
  supportTitle: 'ទំនាក់ទំនងជំនួយ (Customer Support & Contact)',
  supportMessage:
    'ប្រសិនបើមានការរអាក់រអួល ឬត្រូវការជំនួយបច្ចេកទេស សូមទាក់ទងមកកាន់ក្រុមការងារ PisethAi តាមរយៈ៖',
  supportFacebookBtn: 'Facebook Channel',
  creatorModalTitle: 'ស្ថាបនិក & អ្នកអភិវឌ្ឍន៍៖ PisethAi (TryPiseth.LLC)',
  creatorRoleBadge: '创始人 & 首席开发者 · KhmerIQ',
  creatorBio:
    '“科技与创意是连接青年与智慧的桥梁。高棉智库 • KhmerIQ 怀着热爱而打造，让高棉语言、谚语与文化的学习变得更加有趣、现代与自豪！”',
  creatorTapHint: '点击查看创始人简介',
  enterTpBtn: '⚡ ចាប់ផ្ដើមដំណើរការ (Tap to Launch KhmerIQ)',
  introClanSubtitle: 'TryPiseth.LLC - Digital Gaming Technology of Cambodia',
  introPlayingLabel: '正在启动 3D 工作室片头...',
  introSkipLabel: 'រំលង (Skip Intro) ⏭',
  introReplayLabel: '重播片头',
  soundMuteTooltip: '静音',
  soundUnmuteTooltip: '开启声音',
};

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  km: KM_TRANSLATIONS,
  en: EN_TRANSLATIONS,
  zh: ZH_TRANSLATIONS,
};

export function interpolate(
  template: string,
  vars: Record<string, string | number>
): string {
  return Object.entries(vars).reduce(
    (acc, [key, val]) => acc.replaceAll(`{${key}}`, String(val)),
    template
  );
}

export interface PictogramCard {
  id: string;
  emoji: string;
  khmerWord: string;
  imageUrl?: string;
}

export interface KhmerPuzzleLevel {
  id: number;
  title: string;
  category: string;
  phrase: string;
  meaning: string;
  hint: string;
  points: number;
  cards: PictogramCard[];
  distractors?: PictogramCard[];
}

export const KHMER_LEVELS: KhmerPuzzleLevel[] = [
  {
    id: 1,
    title: 'កម្រិត ១ · សុភាសិត',
    category: 'សុភាសិតខ្មែរ',
    phrase: 'ទឹកឡើងត្រីស៊ីស្រមោច',
    meaning:
      'ពេលមានឱកាស ឬអំណាច អ្នកខ្លាំងតែងឈ្នះអ្នកខ្សោយ ប៉ុន្តែស្ថានការណ៍អាចផ្លាស់ប្តូរវិលត្រឡប់វិញបាន។',
    hint: 'ចាប់ផ្តើមពី «ទឹក» និង «ឡើង» បន្ទាប់មក «ត្រី»...',
    points: 20,
    cards: [
      { id: '1-1', emoji: '🌊', khmerWord: 'ទឹក' },
      { id: '1-2', emoji: '⬆️', khmerWord: 'ឡើង' },
      { id: '1-3', emoji: '🐟', khmerWord: 'ត្រី' },
      { id: '1-4', emoji: '🐜', khmerWord: 'ស៊ីស្រមោច' },
    ],
    distractors: [{ id: '1-d1', emoji: '☀️', khmerWord: 'ថ្ងៃ' }],
  },
  {
    id: 2,
    title: 'កម្រិត ២ · ពាក្យប្រៀបធៀប',
    category: 'សុភាសិតខ្មែរ',
    phrase: 'ភ្លៀងធ្លាក់ដីសើម',
    meaning: 'រឿងហេតុដែលកើតឡើងតែងតែបន្សល់ទុកផលប៉ះពាល់ជាក់ស្តែង។',
    hint: 'មើលពពកភ្លៀង ធ្លាក់ចុះលើផែនដីសើម។',
    points: 20,
    cards: [
      { id: '2-1', emoji: '🌧️', khmerWord: 'ភ្លៀង' },
      { id: '2-2', emoji: '⬇️', khmerWord: 'ធ្លាក់' },
      { id: '2-3', emoji: '🌱', khmerWord: 'ដី' },
      { id: '2-4', emoji: '💧', khmerWord: 'សើម' },
    ],
    distractors: [{ id: '2-d1', emoji: '🔥', khmerWord: 'ភ្លើង' }],
  },
  {
    id: 3,
    title: 'កម្រិត ៣ · ពាក្យទូន្មាន',
    category: 'ពាក្យទូន្មាន',
    phrase: 'ដើរមើលមេឃមើលដី',
    meaning: 'ទូន្មានឱ្យចេះប្រុងប្រយ័ត្ន និងសង្កេតស្ថានការណ៍ជុំវិញខ្លួនមុនពេលធ្វើអ្វីមួយ។',
    hint: 'ចាប់ផ្តើមពីសកម្មភាព «ដើរ» រួចមើលលើ និងមើលក្រោម។',
    points: 20,
    cards: [
      { id: '3-1', emoji: '🚶', khmerWord: 'ដើរ' },
      { id: '3-2', emoji: '🌌', khmerWord: 'មើលមេឃ' },
      { id: '3-3', emoji: '🪴', khmerWord: 'មើលដី' },
    ],
    distractors: [{ id: '3-d1', emoji: '🌙', khmerWord: 'ព្រះចន្ទ' }],
  },
  {
    id: 4,
    title: 'កម្រិត ៤ · ម្ហូបអាហារខ្មែរ',
    category: 'ម្ហូបអាហារ',
    phrase: 'សម្លម្ជូរត្រីរ៉ស់',
    meaning: 'មុខម្ហូបប្រពៃណីខ្មែរដ៏មានរសជាតិជូរស្រស់ឆ្ងាញ់ពិសា។',
    hint: 'ចានស៊ុបក្តៅៗ រសជាតិជូរ ជាមួយត្រីទឹកសាប។',
    points: 20,
    cards: [
      { id: '4-1', emoji: '🍲', khmerWord: 'សម្ល' },
      { id: '4-2', emoji: '🍋', khmerWord: 'ម្ជូរ' },
      { id: '4-3', emoji: '🐟', khmerWord: 'ត្រីរ៉ស់' },
    ],
    distractors: [{ id: '4-d1', emoji: '🌶️', khmerWord: 'ម្ទេស' }],
  },
  {
    id: 5,
    title: 'កម្រិត ៥ · សាមគ្គីភាព',
    category: 'សុភាសិតខ្មែរ',
    phrase: 'ចង្កឹះមួយបាច់កាច់មិនបាក់',
    meaning: 'ការរួបរួមសាមគ្គីគ្នាជាធ្លុងមួយ បង្កើតបានជាកម្លាំងដ៏រឹងមាំ។',
    hint: 'រៀបពី «ចង្កឹះ» «មួយបាច់» រួចដល់ «កាច់មិនបាក់»។',
    points: 25,
    cards: [
      { id: '5-1', emoji: '🥢', khmerWord: 'ចង្កឹះ' },
      { id: '5-2', emoji: '🪢', khmerWord: 'មួយបាច់' },
      { id: '5-3', emoji: '💪', khmerWord: 'កាច់មិនបាក់' },
    ],
    distractors: [{ id: '5-d1', emoji: '🪵', khmerWord: 'ឈើ' }],
  },
  {
    id: 6,
    title: 'កម្រិត ៦ · ការសិក្សា',
    category: 'ពាក្យទូន្មាន',
    phrase: 'ចំណេះជាទ្រព្យគ្មានចោរលួច',
    meaning: 'ចំណេះវិជ្ជាជាទ្រព្យសម្បត្តិដ៏មានតម្លៃបំផុត ដែលគ្មាននរណាអាចដណ្ដើមយកបានឡើយ។',
    hint: 'សៀវភៅតំណាងឱ្យ «ចំណេះ» និងត្បូងតំណាងឱ្យ «ទ្រព្យ»។',
    points: 25,
    cards: [
      { id: '6-1', emoji: '📚', khmerWord: 'ចំណេះ' },
      { id: '6-2', emoji: '💎', khmerWord: 'ជាទ្រព្យ' },
      { id: '6-3', emoji: '🛡️', khmerWord: 'គ្មានចោរលួច' },
    ],
    distractors: [{ id: '6-d1', emoji: '💰', khmerWord: 'ប្រាក់' }],
  },
  {
    id: 7,
    title: 'កម្រិត ៧ · ធម្មជាតិ',
    category: 'សុភាសិតខ្មែរ',
    phrase: 'ទឹកហូរមិនដែលហត់',
    meaning: 'ការព្យាយាមបន្តដំណើរទៅមុខឥតឈប់ឈរ ដូចខ្សែទឹកហូរ។',
    hint: 'រលកទឹក ហូរទៅមុខដោយកម្លាំងស្វាហាប់។',
    points: 20,
    cards: [
      { id: '7-1', emoji: '💧', khmerWord: 'ទឹក' },
      { id: '7-2', emoji: '🌊', khmerWord: 'ហូរ' },
      { id: '7-3', emoji: '⚡', khmerWord: 'មិនដែលហត់' },
    ],
    distractors: [{ id: '7-d1', emoji: '⛰️', khmerWord: 'ភ្នំ' }],
  },
  {
    id: 8,
    title: 'កម្រិត ៨ · ម្ហូបអាហារខ្មែរ',
    category: 'ម្ហូបអាហារ',
    phrase: 'បាយស្រូបសាច់ជ្រូកអាំង',
    meaning: 'អាហារពេលព្រឹកដ៏ពេញនិយមបំផុតរបស់ប្រជាជនខ្មែរ។',
    hint: 'ចានបាយក្តៅៗ ជាមួយសាច់ជ្រូកអាំងឈ្ងុយឆ្ងាញ់។',
    points: 20,
    cards: [
      { id: '8-1', emoji: '🍚', khmerWord: 'បាយ' },
      { id: '8-2', emoji: '🥣', khmerWord: 'ស្រូប' },
      { id: '8-3', emoji: '🥩', khmerWord: 'សាច់ជ្រូកអាំង' },
    ],
    distractors: [{ id: '8-d1', emoji: '🍜', khmerWord: 'គុយទាវ' }],
  },
  {
    id: 9,
    title: 'កម្រិត ៩ · ឃ្លាកំប្លែង',
    category: 'ឃ្លាកំប្លែង',
    phrase: 'ភ្នែកធំជាងពោះ',
    meaning: 'ពាក្យកំប្លែងសម្រាប់អ្នកឃ្លានដែលកម្ម៉ង់ម្ហូបច្រើនហួសពីសមត្ថភាពញ៉ាំបាន។',
    hint: 'ចាប់ផ្តើមពី «ភ្នែក» ទំហំ «ធំ» ប្រៀបធៀបនឹង «ពោះ»។',
    points: 20,
    cards: [
      { id: '9-1', emoji: '👀', khmerWord: 'ភ្នែក' },
      { id: '9-2', emoji: '🔍', khmerWord: 'ធំជាង' },
      { id: '9-3', emoji: '🍽️', khmerWord: 'ពោះ' },
    ],
    distractors: [{ id: '9-d1', emoji: '👂', khmerWord: 'ត្រចៀក' }],
  },
  {
    id: 10,
    title: 'កម្រិត ១០ · សីលធម៌',
    category: 'សុភាសិតខ្មែរ',
    phrase: 'ដាំដើមឈើឱ្យផលផ្កា',
    meaning: 'ធ្វើអំពើល្អ និងខិតខំសាបព្រោះគុណធម៌ នឹងទទួលបានផលជាទីគាប់ចិត្ត។',
    hint: 'កូនឈើតូច រីកធំជាដើមឈើ ហើយចេញផ្លែផ្កា។',
    points: 25,
    cards: [
      { id: '10-1', emoji: '🌱', khmerWord: 'ដាំ' },
      { id: '10-2', emoji: '🌳', khmerWord: 'ដើមឈើ' },
      { id: '10-3', emoji: '🌸', khmerWord: 'ឱ្យផលផ្កា' },
    ],
    distractors: [{ id: '10-d1', emoji: '🍂', khmerWord: 'ស្លឹកជ្រុះ' }],
  },
  {
    id: 11,
    title: 'កម្រិត ១១ · ឃ្លាកំប្លែង',
    category: 'ឃ្លាកំប្លែង',
    phrase: 'ដេកផ្ងារមើលផ្កាយ',
    meaning: 'សំដៅលើការសម្រាកលំហែស្រមើស្រមៃ ឬរង់ចាំសំណាងដោយមិនប្រឹងប្រែង។',
    hint: 'គេង ងើយឡើងលើ មើលផ្កាយលើមេឃ។',
    points: 20,
    cards: [
      { id: '11-1', emoji: '🛌', khmerWord: 'ដេកផ្ងារ' },
      { id: '11-2', emoji: '👀', khmerWord: 'មើល' },
      { id: '11-3', emoji: '⭐', khmerWord: 'ផ្កាយ' },
    ],
    distractors: [{ id: '11-d1', emoji: '☁️', khmerWord: 'ពពក' }],
  },
  {
    id: 12,
    title: 'កម្រិត ១២ · ការអត់ធ្មត់',
    category: 'ពាក្យទូន្មាន',
    phrase: 'តក់ៗពេញបំពង់',
    meaning: 'ការសន្សំបន្តិចម្ដងៗជាប្រចាំ នឹងក្លាយជាចំនួនច្រើននៅថ្ងៃក្រោយ។',
    hint: 'តំណក់ទឹកតូចៗ រហូតដល់ពេញបំពង់។',
    points: 20,
    cards: [
      { id: '12-1', emoji: '💧', khmerWord: 'តក់ៗ' },
      { id: '12-2', emoji: '🫗', khmerWord: 'ពេញ' },
      { id: '12-3', emoji: '🎋', khmerWord: 'បំពង់' },
    ],
    distractors: [{ id: '12-d1', emoji: '🪣', khmerWord: 'ធុង' }],
  },
  {
    id: 13,
    title: 'កម្រិត ១៣ · បង្អែមខ្មែរ',
    category: 'ម្ហូបអាហារ',
    phrase: 'នំបញ្ចុកសម្លខ្មែរ',
    meaning: 'អាហារប្រពៃណីដ៏ល្បីល្បាញរបស់កម្ពុជា ដែលនិយមទទួលទានក្នុងពិធីបុណ្យទាន និងគ្រួសារ។',
    hint: 'សរសៃនំបញ្ចុកសក្បុស ជាមួយទឹកសម្លប្រហើរ។',
    points: 20,
    cards: [
      { id: '13-1', emoji: '🍜', khmerWord: 'នំបញ្ចុក' },
      { id: '13-2', emoji: '🍲', khmerWord: 'សម្លខ្មែរ' },
    ],
    distractors: [{ id: '13-d1', emoji: '🥥', khmerWord: 'ដូង' }],
  },
  {
    id: 14,
    title: 'កម្រិត ១៤ · ឃ្លាកំប្លែង',
    category: 'ឃ្លាកំប្លែង',
    phrase: 'ឃ្លានឡើងញ័រដៃ',
    meaning: 'ឃ្លាបង្ហាញពីអាការៈហេវហត់ខ្លាំងពេលដល់ម៉ោងបាយហើយមិនទាន់បានញ៉ាំ។',
    hint: 'មុខស្រែកឃ្លាន ហើយដៃញ័រ។',
    points: 20,
    cards: [
      { id: '14-1', emoji: '🤤', khmerWord: 'ឃ្លាន' },
      { id: '14-2', emoji: '📈', khmerWord: 'ឡើង' },
      { id: '14-3', emoji: '🫨', khmerWord: 'ញ័រដៃ' },
    ],
    distractors: [{ id: '14-d1', emoji: '😴', khmerWord: 'ងងុយ' }],
  },
  {
    id: 15,
    title: 'កម្រិត ១៥ · មោទនភាពជាតិ',
    category: 'វប្បធម៌ខ្មែរ',
    phrase: 'ស្នាមញញឹមអង្គរវត្ត',
    meaning: 'និមិត្តរូបនៃភាពរុងរឿង ក្ដីសង្ឃឹម និងភាពរួសរាយរាក់ទាក់របស់ប្រជាជនកម្ពុជា។',
    hint: 'ស្នាមញញឹមកក់ក្ដៅ ជាមួយប្រាង្គប្រាសាទបុរាណ។',
    points: 30,
    cards: [
      { id: '15-1', emoji: '😊', khmerWord: 'ស្នាមញញឹម' },
      { id: '15-2', emoji: '🛕', khmerWord: 'អង្គរវត្ត' },
    ],
    distractors: [{ id: '15-d1', emoji: '🌸', khmerWord: 'ផ្ការំដួល' }],
  },
  {
    id: 16,
    title: 'កម្រិត ១៦ · ឃ្លាកំប្លែង',
    category: 'ឃ្លាកំប្លែង',
    phrase: 'សើចហៀរទឹកមាត់',
    meaning: 'សើចសប្បាយខ្លាំងរហូតទប់មិនជាប់ ឬរំភើបនឹងរបស់ឆ្ងាញ់/រឿងគួរឱ្យអស់សំណើច។',
    hint: 'ចាប់ផ្តើមពីសកម្មភាព «សើច» បន្ទាប់មក «ហៀរ» និង «ទឹកមាត់»។',
    points: 20,
    cards: [
      { id: '16-1', emoji: '😂', khmerWord: 'សើច' },
      { id: '16-2', emoji: '💦', khmerWord: 'ហៀរ' },
      { id: '16-3', emoji: '🤤', khmerWord: 'ទឹកមាត់' },
    ],
    distractors: [{ id: '16-d1', emoji: '😭', khmerWord: 'យំ' }],
  },
  {
    id: 17,
    title: 'កម្រិត ១៧ · ឃ្លាកំប្លែង',
    category: 'ឃ្លាកំប្លែង',
    phrase: 'ដៃភ្លើងជើងមាន់',
    meaning: 'ពាក្យប្រៀបធៀបសំដៅអ្នកធ្វើការរហ័សរហួន វាងវៃ ឬរត់លឿនដូចផ្លេកបន្ទោរ។',
    hint: 'ផ្គុំ «ដៃ» ជាមួយ «ភ្លើង» រួចបញ្ចប់ដោយ «ជើងមាន់»។',
    points: 20,
    cards: [
      { id: '17-1', emoji: '✋', khmerWord: 'ដៃ' },
      { id: '17-2', emoji: '🔥', khmerWord: 'ភ្លើង' },
      { id: '17-3', emoji: '🐓', khmerWord: 'ជើងមាន់' },
    ],
    distractors: [{ id: '17-d1', emoji: '🐢', khmerWord: 'ជើងអណ្ដើក' }],
  },
  {
    id: 18,
    title: 'កម្រិត ១៨ · សុភាសិត',
    category: 'សុភាសិតខ្មែរ',
    phrase: 'មាត់ស្ករចិត្តអំបិល',
    meaning: 'សម្ដីផ្អែមល្ហែមគួរឱ្យចង់ស្ដាប់ ប៉ុន្តែទឹកចិត្តខាងក្នុងបែរជាប្រៃ ឬមានគំនិតមិនស្មោះត្រង់។',
    hint: 'ប្រៀបធៀប «មាត់» ផ្អែមដូច «ស្ករ» ឯ «ចិត្ត» ប្រៃដូច «អំបិល»។',
    points: 25,
    cards: [
      { id: '18-1', emoji: '👄', khmerWord: 'មាត់' },
      { id: '18-2', emoji: '🍬', khmerWord: 'ស្ករ' },
      { id: '18-3', emoji: '❤️', khmerWord: 'ចិត្ត' },
      { id: '18-4', emoji: '🧂', khmerWord: 'អំបិល' },
    ],
    distractors: [{ id: '18-d1', emoji: '🌶️', khmerWord: 'ម្ទេស' }],
  },
  {
    id: 19,
    title: 'កម្រិត ១៩ · អក្សរសាស្ត្រ',
    category: 'ឃ្លាកំប្លែង',
    phrase: 'ភ្នែកជើងមាន់',
    meaning: 'ស្នាមជ្រួញតូចៗនៅកន្ទុយភ្នែកពេលញញឹម ឬសំដៅការមើលមិនសូវច្បាស់ពេលព្រលប់។',
    hint: 'រៀបពាក្យ «ភ្នែក» តាមដោយ «ជើង» និង «មាន់»។',
    points: 20,
    cards: [
      { id: '19-1', emoji: '👁️', khmerWord: 'ភ្នែក' },
      { id: '19-2', emoji: '🦶', khmerWord: 'ជើង' },
      { id: '19-3', emoji: '🐔', khmerWord: 'មាន់' },
    ],
    distractors: [{ id: '19-d1', emoji: '🦆', khmerWord: 'ទា' }],
  },
  {
    id: 20,
    title: 'កម្រិត ២០ · ពាក្យទូន្មាន',
    category: 'ពាក្យទូន្មាន',
    phrase: 'ចិត្តល្អក្រខ្លួន',
    meaning: 'ទូន្មានឱ្យចេះជួយអ្នកដទៃប្រកបដោយបញ្ញា កុំឱ្យស្លូតពេករហូតខាតបង់ដល់ខ្លួនឯង។',
    hint: 'ចាប់ផ្តើមពី «ចិត្តល្អ» រួច «ក្រ» និង «ខ្លួន»។',
    points: 20,
    cards: [
      { id: '20-1', emoji: '💛', khmerWord: 'ចិត្តល្អ' },
      { id: '20-2', emoji: '💸', khmerWord: 'ក្រ' },
      { id: '20-3', emoji: '🧍', khmerWord: 'ខ្លួន' },
    ],
    distractors: [{ id: '20-d1', emoji: '👑', khmerWord: 'ស្ដេច' }],
  },
  {
    id: 21,
    title: 'កម្រិត ២១ · សុភាសិត',
    category: 'សុភាសិតខ្មែរ',
    phrase: 'គោបាត់ទើបធ្វើរបង',
    meaning: 'ទាល់តែមានបញ្ហា ឬបាត់បង់រួចទៅហើយ ទើបនឹកឃើញរៀបចំការពារជាក្រោយ។',
    hint: 'គោបាត់ទៅហើយ ទើបនាំគ្នាធ្វើរបងការពារ។',
    points: 25,
    cards: [
      { id: '21-1', emoji: '🐄', khmerWord: 'គោបាត់' },
      { id: '21-2', emoji: '⏳', khmerWord: 'ទើប' },
      { id: '21-3', emoji: '🪵', khmerWord: 'ធ្វើរបង' },
    ],
    distractors: [{ id: '21-d1', emoji: '🚪', khmerWord: 'ទ្វារ' }],
  },
  {
    id: 22,
    title: 'កម្រិត ២២ · សុភាសិត',
    category: 'សុភាសិតខ្មែរ',
    phrase: 'ដំរីស្លាប់យកចង្អេរបាំង',
    meaning: 'ការព្យាយាមបិទបាំងរឿងអាស្រូវ ឬកំហុសដ៏ធំធេងដោយប្រើលេសតូចតាច ដែលមិនអាចលាក់បាំងបានឡើយ។',
    hint: 'សត្វដំរីធំប៉ុណ្ណា ម្ដេចយកចង្អេរតូចទៅបាំងជិត!',
    points: 25,
    cards: [
      { id: '22-1', emoji: '🐘', khmerWord: 'ដំរីស្លាប់' },
      { id: '22-2', emoji: '🧺', khmerWord: 'យកចង្អេរ' },
      { id: '22-3', emoji: '🙈', khmerWord: 'បាំង' },
    ],
    distractors: [{ id: '22-d1', emoji: '☂️', khmerWord: 'ឆ័ត្រ' }],
  },
  {
    id: 23,
    title: 'កម្រិត ២៣ · សុភាសិត',
    category: 'សុភាសិតខ្មែរ',
    phrase: 'ទូកទៅកំពង់នៅ',
    meaning: 'មនុស្ស ឬភ្ញៀវចូលមកហើយតែងចាកចេញទៅវិញ ចំណែកទីកន្លែង ឬស្ថាប័ននៅតែបន្តរក្សាជានិច្ច។',
    hint: 'ទូកចេញដំណើរទៅឆ្ងាយ ឯកំពង់ផែនៅកន្លែងដដែល។',
    points: 20,
    cards: [
      { id: '23-1', emoji: '🛶', khmerWord: 'ទូក' },
      { id: '23-2', emoji: '➡️', khmerWord: 'ទៅ' },
      { id: '23-3', emoji: '⚓', khmerWord: 'កំពង់នៅ' },
    ],
    distractors: [{ id: '23-d1', emoji: '🌉', khmerWord: 'ស្ពាន' }],
  },
  {
    id: 24,
    title: 'កម្រិត ២៤ · សុភាសិត',
    category: 'សុភាសិតខ្មែរ',
    phrase: 'ឈើកោងវល្លិព័ទ្ធ',
    meaning: 'មនុស្សដែលមានចរិតមិនត្រង់ ឬខ្វះសណ្ដាប់ធ្នាប់ តែងទាក់ទាញបញ្ហា ឬបក្សពួកអាក្រក់មកព័ទ្ធជុំវិញ។',
    hint: 'ដើមឈើកោង តែងមានវល្លិឡើងព័ទ្ធជុំវិញ។',
    points: 25,
    cards: [
      { id: '24-1', emoji: '🌲', khmerWord: 'ឈើកោង' },
      { id: '24-2', emoji: '🌿', khmerWord: 'វល្លិ' },
      { id: '24-3', emoji: '🌀', khmerWord: 'ព័ទ្ធ' },
    ],
    distractors: [{ id: '24-d1', emoji: '🍂', khmerWord: 'ស្លឹកឈើ' }],
  },
  {
    id: 25,
    title: 'កម្រិត ២៥ · ពាក្យទូន្មាន',
    category: 'ពាក្យទូន្មាន',
    phrase: 'ពងមាន់កុំជល់ថ្ម',
    meaning: 'ទូន្មានមិនឱ្យយកកម្លាំងទន់ខ្សោយទៅប្រឆាំងនឹងកម្លាំងដ៏រឹងមាំហួសប្រមាណ នាំឱ្យខូចខាតខ្លួនឯង។',
    hint: 'ពងមាន់ផុយស្រួយ កុំយកទៅជល់នឹងថ្មរឹង។',
    points: 25,
    cards: [
      { id: '25-1', emoji: '🥚', khmerWord: 'ពងមាន់' },
      { id: '25-2', emoji: '🚫', khmerWord: 'កុំជល់' },
      { id: '25-3', emoji: '🪨', khmerWord: 'ថ្ម' },
    ],
    distractors: [{ id: '25-d1', emoji: '🪶', khmerWord: 'ស្លាប' }],
  },
];

export function shuffleCards<T>(items: T[]): T[] {
  if (items.length <= 1) return [...items];
  const arr = [...items];
  for (let attempt = 0; attempt < 6; attempt += 1) {
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    const unchanged = arr.every((item, idx) => item === items[idx]);
    if (!unchanged) break;
  }
  return arr;
}

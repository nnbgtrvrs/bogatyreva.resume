// ============================================================
//  ОБЩИЕ ТЕКСТЫ И НАСТРОЙКИ САЙТА  (версия v2 — сайт-резюме)
//  Правишь здесь → `node build.js` → заливаешь на GitHub.
//  Всё, что в [квадратных скобках], на сайте подсвечивается красным как «заполнить».
// ============================================================
module.exports = {
  // Адрес сайта БЕЗ слэша в конце (нужен для превью в соцсетях и sitemap).
  siteUrl: 'https://nnbgtrvrs.github.io/bogatyreva.portfolio',

  // ID счётчика Яндекс.Метрики (цифры). Пусто = счётчик не подключается.
  metrikaId: '',

  name: 'Привет! Меня зовут Анна Богатырёва \u{1F44B}',
  city: 'Пермь',
  title: 'Анна Богатырёва — UX/UI-дизайнер',
  description: 'UX/UI-дизайнер из Перми. Проектирую интерфейсы вокруг сценариев: исследование, прототипы, передача в разработку.',

  // Резюме: положи PDF в assets/ и впиши путь, например 'assets/resume-bogatyreva.pdf'. Пусто = кнопки «Резюме» нет.
  resume: '',

  contacts: {
    telegram: { url: 'https://t.me/nnbgtrvrs', label: '@nnbgtrvrs' },
    email: { url: 'mailto:bogatyreva.design@gmail.com', label: 'bogatyreva.design@gmail.com' },
    behance: { url: 'https://www.behance.net/annabogatyreva3', label: 'behance.net/annabogatyreva3' }
  },
  contactTitle: 'Давайте поговорим',

  hero: {
    // {{слово}} — подсвечивается маркером, ~~слово~~ — зачёркивается
    title: 'UX/UI-дизайнер. Проектирую интерфейсы вокруг {{сценариев}}, ~~а не экранов~~',
    primary: 'Смотреть проекты',
    secondary: 'Написать в Telegram'
  },

  // Лента под заголовком: каждый шаг — подтверждение слов из заголовка.
  // case — id кейса, на который ведёт шаг (пусто = без ссылки).
  strip: {
    label: 'Как это выглядит на практике',
    steps: [
      { title: 'Исследование', text: 'Разобрала подход Google Home и Яндекса: там автоматика строится вокруг устройств', case: 'smarthome' },
      { title: 'Сценарии', text: 'Свела продукт к трём сценариям вместо списка устройств', case: 'smarthome' },
      { title: 'Состояния', text: 'Главный экран в пяти состояниях, включая «Вне дома» и «Возвращение»', case: 'smarthome' },
      { title: 'Передача', text: 'Макеты и UI-систему в Figma передала разработчику', case: 'kinesiolab' }
    ]
  },

  about: {
    photo: 'assets/img/me.webp',
    photoAlt: 'Анна Богатырёва, UX/UI-дизайнер',
    // Черновик: перепиши своими словами.
    statement: 'Привет! Меня зовут Аня, я проектирую интерфейсы от исследования и сценариев до передачи макетов разработчику.',
    //bio: 'Умею сама собрать прототип или сайт во Framer и на JavaScript, поэтому говорю с разработчиками на одном языке.',
    skills: ['Figma', 'Прототипы', 'Дизайн-системы', 'Framer', 'JavaScript']
  },

  // ============================================================
  //  АНГЛИЙСКАЯ ВЕРСИЯ: всё, что здесь указано, заменяет русский текст в /en/.
  //  Чего здесь нет, берётся из русского блока выше (например, ссылки и фото).
  // ============================================================
  en: {
    name: 'Hi! My name is Anna Bogatyreva \u{1F44B}',
    city: 'Perm',
    title: 'Anna Bogatyreva — UX/UI designer',
    description: 'UX/UI designer from Perm, Russia. I design interfaces around scenarios: research, prototypes, handoff to development.',
    contactTitle: 'Let’s talk',
    hero: {
      title: 'UX/UI designer. I design interfaces around {{scenarios}}, ~~not screens~~',
      primary: 'View projects',
      secondary: 'Message on Telegram'
    },
    strip: {
      label: 'What this looks like in practice',
      steps: [
        { title: 'Research', text: 'Compared the approach of Google Home and Yandex: their automation is built around devices', case: 'smarthome' },
        { title: 'Scenarios', text: 'Reduced the product to three scenarios instead of a list of devices', case: 'smarthome' },
        { title: 'States', text: 'A home screen in five states, including “Away” and “Return”', case: 'smarthome' },
        { title: 'Handoff', text: 'Handed the layouts and UI system in Figma over to a developer', case: 'kinesiolab' }
      ]
    },
    about: {
      photoAlt: 'Anna Bogatyreva, UX/UI designer',
      statement: 'A student from Perm. I design interfaces from research and scenarios to handing layouts over to a developer.',
      bio: 'I can build a prototype or a site myself in Framer and JavaScript, so I speak the developers’ language.',
      skills: ['Figma', 'Prototyping', 'Design systems', 'Framer', 'JavaScript']
    }
  }
};

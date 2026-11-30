export const languages = { en: 'English', ar: 'العربية' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'en';
export const locales = Object.keys(languages) as Lang[];

export const dir = (lang: Lang) => (lang === 'ar' ? 'rtl' : 'ltr');

export const ui = {
  en: {
    'site.title': 'Climate & Cities 2026',
    'site.subtitle': 'Demo Report',
    'site.description':
      'A demo report microsite on how cities are adapting to a warming climate. Built as an accessible, bilingual portfolio project.',
    'skip': 'Skip to main content',
    'nav.home': 'Home',
    'nav.chapters': 'Chapters',
    'nav.figures': 'Figures',
    'nav.faq': 'FAQ',
    'nav.downloads': 'Downloads',
    'nav.search': 'Search',
    'nav.menu': 'Main navigation',
    'lang.switch': 'اقرأ بالعربية',
    'lang.switchLabel': 'Switch language to Arabic',
    'demo.note': 'Demo project, not an official report. Content is illustrative.',
    'credit.data': 'Temperature data: NASA GISS, GISTEMP v4 (public domain), via the open datasets/global-temp repository.',
    'credit.built': 'Designed and built by Bilal Al-Qatrawi',
    'home.headlines': 'Headline statements',
    'home.headlinesIntro': 'The main messages of this demo report, in plain language.',
    'home.chapters': 'Explore the chapters',
    'home.keyFigure': 'Key figure',
    'home.readReport': 'Read the summary',
    'home.downloadPdf': 'Download the full report (PDF)',
    'chapter.label': 'Chapter',
    'chapter.inThisReport': 'In this report',
    'chapter.figures': 'Figures in this chapter',
    'chapter.prev': 'Previous chapter',
    'chapter.next': 'Next chapter',
    'chapter.readMore': 'Read chapter',
    'figure.download': 'Download figure',
    'figure.downloadData': 'Download data (CSV)',
    'figure.enlarge': 'Enlarge figure',
    'figure.close': 'Close',
    'figure.viewData': 'View data table',
    'figure.source': 'Source',
    'figures.title': 'Figures',
    'figures.intro': 'All figures from the report. Each one can be enlarged, downloaded, and read as a data table.',
    'faq.title': 'Frequently asked questions',
    'downloads.title': 'Downloads',
    'downloads.intro': 'Report files and data. All files are free to download.',
    'search.title': 'Search the report',
    'search.devNote': 'Search works on the built site (npm run build && npm run preview).',
    'video.play': 'Play video',
    'chart.yearAxis': 'Year',
    'chart.valueAxis': 'Temperature anomaly (°C, vs 1951–1980)',
    'chart.colYear': 'Year',
    'chart.colValue': 'Anomaly (°C)',
    'notFound': 'Page not found',
  },
  ar: {
    'site.title': 'المناخ والمدن 2026',
    'site.subtitle': 'تقرير تجريبي',
    'site.description':
      'موقع تقرير تجريبي عن كيف تتكيّف المدن مع مناخ يزداد حرارة. مشروع لمعرض الأعمال، سهل الوصول وثنائي اللغة.',
    'skip': 'انتقل إلى المحتوى الرئيسي',
    'nav.home': 'الرئيسية',
    'nav.chapters': 'الفصول',
    'nav.figures': 'الأشكال',
    'nav.faq': 'أسئلة شائعة',
    'nav.downloads': 'التنزيلات',
    'nav.search': 'بحث',
    'nav.menu': 'القائمة الرئيسية',
    'lang.switch': 'Read in English',
    'lang.switchLabel': 'تغيير اللغة إلى الإنجليزية',
    'demo.note': 'مشروع تجريبي وليس تقريراً رسمياً. المحتوى للتوضيح فقط.',
    'credit.data': 'بيانات الحرارة: معهد غودارد لدراسات الفضاء (NASA GISS)، GISTEMP v4 (ملكية عامة)، عبر مستودع datasets/global-temp المفتوح.',
    'credit.built': 'تصميم وتطوير بلال القطراوي',
    'home.headlines': 'الرسائل الرئيسية',
    'home.headlinesIntro': 'أهم ما في هذا التقرير التجريبي، بكلام بسيط.',
    'home.chapters': 'تصفّح الفصول',
    'home.keyFigure': 'شكل رئيسي',
    'home.readReport': 'اقرأ الملخص',
    'home.downloadPdf': 'نزّل التقرير كاملاً (PDF)',
    'chapter.label': 'الفصل',
    'chapter.inThisReport': 'في هذا التقرير',
    'chapter.figures': 'الأشكال في هذا الفصل',
    'chapter.prev': 'الفصل السابق',
    'chapter.next': 'الفصل التالي',
    'chapter.readMore': 'اقرأ الفصل',
    'figure.download': 'نزّل الشكل',
    'figure.downloadData': 'نزّل البيانات (CSV)',
    'figure.enlarge': 'تكبير الشكل',
    'figure.close': 'إغلاق',
    'figure.viewData': 'اعرض جدول البيانات',
    'figure.source': 'المصدر',
    'figures.title': 'الأشكال',
    'figures.intro': 'كل أشكال التقرير. تقدر تكبّر أي شكل، تنزّله، أو تقرأه كجدول بيانات.',
    'faq.title': 'أسئلة شائعة',
    'downloads.title': 'التنزيلات',
    'downloads.intro': 'ملفات التقرير والبيانات، وكلها مجانية.',
    'search.title': 'ابحث في التقرير',
    'search.devNote': 'البحث يشتغل على النسخة المبنية من الموقع (npm run build && npm run preview).',
    'video.play': 'شغّل الفيديو',
    'chart.yearAxis': 'السنة',
    'chart.valueAxis': 'فرق الحرارة (°م، مقارنة بـ 1951–1980)',
    'chart.colYear': 'السنة',
    'chart.colValue': 'الفرق (°م)',
    'notFound': 'الصفحة غير موجودة',
  },
} as const;

export type UIKey = keyof (typeof ui)['en'];

export function useTranslations(lang: Lang) {
  return (key: UIKey) => ui[lang][key] ?? ui[defaultLang][key];
}

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'ar' : 'en';
}

/** Same page in the other language: /en/chapters/x/ → /ar/chapters/x/ */
export function switchLangPath(pathname: string, to: Lang) {
  const parts = pathname.split('/');
  if (locales.includes(parts[1] as Lang)) parts[1] = to;
  else parts.splice(1, 0, to);
  return parts.join('/') || `/${to}/`;
}

export const getLangStaticPaths = () => locales.map((lang) => ({ params: { lang } }));

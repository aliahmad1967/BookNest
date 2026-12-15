/**
 * Seeds the local BookNest database with a demo account and a small, real
 * catalogue. Everything belongs to one clearly-labelled demo user, so the
 * reader can explore the product without sample data being mistaken for their
 * own library.
 *
 * Run with `npm run db:seed` (or `npx prisma db seed`).
 */

import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

import { demoAccount } from '../src/config/demo';

const prisma = new PrismaClient();

const DEMO_EMAIL = demoAccount.email;
const DEMO_PASSWORD = demoAccount.password;

const DEMO_USER = {
  email: DEMO_EMAIL,
  name: 'قارئ تجريبي',
  password: DEMO_PASSWORD,
  bio: 'حساب تجريبي لاستكشاف بوك نِست. كل ما هنا بيانات توضيحية يمكن حذفها بأمان.',
} as const;

const categories = [
  { slug: 'novels', nameAr: 'روايات', nameEn: 'Novels' },
  { slug: 'arabic-literature', nameAr: 'أدب عربي', nameEn: 'Arabic literature' },
  { slug: 'history', nameAr: 'تاريخ', nameEn: 'History' },
  { slug: 'philosophy', nameAr: 'فلسفة', nameEn: 'Philosophy' },
  { slug: 'science', nameAr: 'علوم', nameEn: 'Science' },
  { slug: 'psychology', nameAr: 'علم نفس', nameEn: 'Psychology' },
  { slug: 'memoirs', nameAr: 'سير ذاتية', nameEn: 'Memoirs' },
  { slug: 'self-development', nameAr: 'تنمية ذاتية', nameEn: 'Self-development' },
  { slug: 'religion', nameAr: 'دين', nameEn: 'Religion' },
  { slug: 'poetry', nameAr: 'شعر', nameEn: 'Poetry' },
  { slug: 'biography', nameAr: 'سِيَر', nameEn: 'Biography' },
  { slug: 'business', nameAr: 'أعمال', nameEn: 'Business' },
  { slug: 'technology', nameAr: 'تقنية', nameEn: 'Technology' },
  { slug: 'art', nameAr: 'فن', nameEn: 'Art' },
  { slug: 'politics', nameAr: 'سياسة', nameEn: 'Politics' },
] as const;

type SeedBook = {
  slug: string;
  titleAr: string;
  titleEn: string;
  authorAr: string;
  authorEn: string;
  descriptionAr: string;
  descriptionEn: string;
  publishedYear: number;
  pageCount: number;
  language: string;
  categories: string[];
};

const books: SeedBook[] = [
  {
    slug: 'muqaddimah',
    titleAr: 'المقدمة',
    titleEn: 'The Muqaddimah',
    authorAr: 'عبد الرحمن بن خلدون',
    authorEn: 'Ibn Khaldun',
    descriptionAr:
      'مقدمة ابن خلدون في العمران البشري والاجتماعي: أول محاولة عربية لبناء علم مستقل للمجتمع والتاريخ.',
    descriptionEn:
      "Ibn Khaldun's introduction to human civilisation, often read as an early attempt at a science of society and history.",
    publishedYear: 1377,
    pageCount: 680,
    language: 'ar',
    categories: ['history', 'philosophy'],
  },
  {
    slug: 'al-ayyam',
    titleAr: 'الأيام',
    titleEn: 'The Days',
    authorAr: 'طه حسين',
    authorEn: 'Taha Hussein',
    descriptionAr:
      'سيرة طه حسين الذاتية: طفل أعمى في الريف المصري يصنع طريقه إلى الأزهر ثم إلى الجامعة.',
    descriptionEn:
      'Taha Hussein remembers a blind childhood in rural Egypt and the long road that led him to scholarship.',
    publishedYear: 1929,
    pageCount: 300,
    language: 'ar',
    categories: ['memoirs', 'arabic-literature'],
  },
  {
    slug: 'season-of-migration',
    titleAr: 'موسم الهجرة إلى الشمال',
    titleEn: 'Season of Migration to the North',
    authorAr: 'الطيب صالح',
    authorEn: 'Tayeb Salih',
    descriptionAr:
      'رواية عن العودة والغربة والهوية، يرويها شاب سوداني عاد من لندن إلى قرية على النيل.',
    descriptionEn:
      'A novel of return, exile and identity, narrated by a young Sudanese man back from London to a village on the Nile.',
    publishedYear: 1966,
    pageCount: 176,
    language: 'ar',
    categories: ['novels', 'arabic-literature'],
  },
  {
    slug: 'azazeel',
    titleAr: 'عزازيل',
    titleEn: 'Azazeel',
    authorAr: 'يوسف زيدان',
    authorEn: 'Youssef Ziedan',
    descriptionAr: 'رحلة راهب قبطي في القرن الخامس بين الإسكندرية والشام، تتنازعها العقيدة والشك.',
    descriptionEn:
      'A fifth-century Coptic monk travels between Alexandria and the Levant, torn between faith and doubt.',
    publishedYear: 2008,
    pageCount: 384,
    language: 'ar',
    categories: ['novels', 'history'],
  },
  {
    slug: 'memory-in-the-flesh',
    titleAr: 'ذاكرة الجسد',
    titleEn: 'Memory in the Flesh',
    authorAr: 'أحلام مستغانمي',
    authorEn: 'Ahlam Mosteghanemi',
    descriptionAr: 'رسائل حب وذاكرة وثورة، يكتبها فنان جزائري إلى امرأة لا يمكنه الوصول إليها.',
    descriptionEn:
      'Letters of love, memory and revolution from an Algerian artist to a woman he can never reach.',
    publishedYear: 1993,
    pageCount: 320,
    language: 'ar',
    categories: ['novels', 'arabic-literature'],
  },
  {
    slug: 'men-in-the-sun',
    titleAr: 'رجال في الشمس',
    titleEn: 'Men in the Sun',
    authorAr: 'غسان كنفاني',
    authorEn: 'Ghassan Kanafani',
    descriptionAr:
      'ثلاثة فلسطينيين يبحثون عن عمل ويعبرون الصحراء في شاحنة صهريج، في رواية قصيرة مكثفة.',
    descriptionEn:
      'Three Palestinians cross the desert in a water tanker in search of work, in a short, unsparing novel.',
    publishedYear: 1963,
    pageCount: 160,
    language: 'ar',
    categories: ['novels', 'arabic-literature'],
  },
  {
    slug: 'the-old-man-and-the-sea',
    titleAr: 'العجوز والبحر',
    titleEn: 'The Old Man and the Sea',
    authorAr: 'إرنست همنغواي',
    authorEn: 'Ernest Hemingway',
    descriptionAr: 'صياد عجوز يخرج وحيداً إلى البحر ويخوض معركة مع سمكة أكبر منه.',
    descriptionEn: 'An old fisherman goes out alone and fights a fish larger than his boat.',
    publishedYear: 1952,
    pageCount: 127,
    language: 'en',
    categories: ['novels'],
  },
  {
    slug: 'sapiens',
    titleAr: 'العاقل: تاريخ مختصر للبشرية',
    titleEn: 'Sapiens: A Brief History of Humankind',
    authorAr: 'يوفال نوح هراري',
    authorEn: 'Yuval Noah Harari',
    descriptionAr:
      'تاريخ موجز للإنسانية من الصيد والجمع إلى الثورة العلمية، بأسلوب يربط الأنثروبولوجيا بالاقتصاد.',
    descriptionEn:
      'A brief history of humankind from foraging to the scientific revolution, linking anthropology to economics.',
    publishedYear: 2011,
    pageCount: 512,
    language: 'en',
    categories: ['history', 'science'],
  },
  {
    slug: 'nineteen-eighty-four',
    titleAr: '1984',
    titleEn: '1984',
    authorAr: 'جورج أورويل',
    authorEn: 'George Orwell',
    descriptionAr:
      'دولة تراقب كل شيء، وبطل يحاول أن يحتفظ بذاكرته الخاصة في عالم يعيد كتابة الماضي.',
    descriptionEn:
      'A state that watches everything, and a man trying to keep his own memory in a world that rewrites the past.',
    publishedYear: 1949,
    pageCount: 328,
    language: 'en',
    categories: ['novels'],
  },
  {
    slug: 'thinking-fast-and-slow',
    titleAr: 'التفكير السريع والبطيء',
    titleEn: 'Thinking, Fast and Slow',
    authorAr: 'دانييل كانمان',
    authorEn: 'Daniel Kahneman',
    descriptionAr: 'كيف يعمل العقل في نظامين: سريع حدسي، وبطيء تحليلي، وأين يخدعنا كل منهما.',
    descriptionEn:
      'How the mind works through a fast, intuitive system and a slow, deliberate one, and where each misleads us.',
    publishedYear: 2011,
    pageCount: 512,
    language: 'en',
    categories: ['psychology', 'science'],
  },
];

type SeedSession = {
  daysAgo: number;
  pages: number;
  minutes: number;
  note?: string;
};

type SeedEntry = {
  bookSlug: string;
  status: 'wantToRead' | 'reading' | 'completed' | 'abandoned';
  currentPage: number;
  pageCount: number;
  favorite?: boolean;
  startedDaysAgo?: number;
  finishedDaysAgo?: number;
  sessions: SeedSession[];
};

const entries: SeedEntry[] = [
  {
    bookSlug: 'muqaddimah',
    status: 'reading',
    currentPage: 214,
    pageCount: 680,
    favorite: true,
    startedDaysAgo: 40,
    sessions: [
      { daysAgo: 38, pages: 18, minutes: 30, note: 'البداية ثقيلة لكنها تستحق.' },
      { daysAgo: 33, pages: 25, minutes: 35 },
      { daysAgo: 27, pages: 30, minutes: 40 },
      { daysAgo: 22, pages: 20, minutes: 25 },
      { daysAgo: 16, pages: 35, minutes: 45 },
      { daysAgo: 11, pages: 28, minutes: 35 },
      { daysAgo: 5, pages: 32, minutes: 40 },
      { daysAgo: 1, pages: 26, minutes: 30 },
    ],
  },
  {
    bookSlug: 'al-ayyam',
    status: 'completed',
    currentPage: 300,
    pageCount: 300,
    favorite: true,
    startedDaysAgo: 120,
    finishedDaysAgo: 95,
    sessions: [
      { daysAgo: 118, pages: 60, minutes: 55 },
      { daysAgo: 111, pages: 80, minutes: 70 },
      { daysAgo: 104, pages: 70, minutes: 60 },
      { daysAgo: 97, pages: 90, minutes: 75 },
    ],
  },
  {
    bookSlug: 'season-of-migration',
    status: 'completed',
    currentPage: 176,
    pageCount: 176,
    startedDaysAgo: 45,
    finishedDaysAgo: 21,
    sessions: [
      { daysAgo: 42, pages: 44, minutes: 40 },
      { daysAgo: 35, pages: 50, minutes: 45 },
      { daysAgo: 28, pages: 42, minutes: 35 },
      { daysAgo: 23, pages: 40, minutes: 35 },
    ],
  },
  {
    bookSlug: 'sapiens',
    status: 'reading',
    currentPage: 96,
    pageCount: 512,
    startedDaysAgo: 18,
    sessions: [
      { daysAgo: 15, pages: 32, minutes: 30 },
      { daysAgo: 9, pages: 30, minutes: 28 },
      { daysAgo: 3, pages: 34, minutes: 32 },
    ],
  },
  {
    bookSlug: 'memory-in-the-flesh',
    status: 'abandoned',
    currentPage: 74,
    pageCount: 320,
    startedDaysAgo: 200,
    sessions: [
      { daysAgo: 198, pages: 40, minutes: 35 },
      { daysAgo: 191, pages: 34, minutes: 30 },
    ],
  },
  {
    bookSlug: 'the-old-man-and-the-sea',
    status: 'completed',
    currentPage: 127,
    pageCount: 127,
    favorite: true,
    startedDaysAgo: 14,
    finishedDaysAgo: 8,
    sessions: [
      { daysAgo: 13, pages: 60, minutes: 50 },
      { daysAgo: 11, pages: 40, minutes: 35 },
      { daysAgo: 9, pages: 27, minutes: 25 },
    ],
  },
  {
    bookSlug: 'azazeel',
    status: 'wantToRead',
    currentPage: 0,
    pageCount: 384,
    sessions: [],
  },
  {
    bookSlug: 'nineteen-eighty-four',
    status: 'wantToRead',
    currentPage: 0,
    pageCount: 328,
    sessions: [],
  },
  {
    bookSlug: 'thinking-fast-and-slow',
    status: 'wantToRead',
    currentPage: 0,
    pageCount: 512,
    sessions: [],
  },
  {
    bookSlug: 'men-in-the-sun',
    status: 'wantToRead',
    currentPage: 0,
    pageCount: 160,
    sessions: [],
  },
];

const reviews = [
  {
    bookSlug: 'al-ayyam',
    rating: 5,
    title: 'لغة تُشبه الضوء',
    body: 'قرأتها ببطء لأن الجملة عند طه حسين تستحق التوقف. أكثر ما بقي معي هو الصمت بين السطور، لا الأحداث.',
  },
  {
    bookSlug: 'the-old-man-and-the-sea',
    rating: 4,
    title: 'قصة قصيرة تترك أثراً طويلاً',
    body: 'لا يوجد فيها ما هو زائد. الصراع بين الرجل والبحر يصبح صراعاً مع الكرامة نفسها.',
  },
];

const lists = [
  {
    name: 'قراءات الصيف',
    description: 'كتب خفيفة نسبياً تناسب المساء والقهوة.',
    items: [
      { bookSlug: 'the-old-man-and-the-sea', note: 'أنهيتها في ثلاث جلسات.' },
      { bookSlug: 'sapiens', note: 'أقرأ فصلاً كل مساء.' },
      { bookSlug: 'thinking-fast-and-slow', note: 'في قائمة الانتظار.' },
    ],
  },
  {
    name: 'أدب عربي يجب أن يُقرأ',
    description: 'أعمال عربية قصيرة أثرت في طريقة رؤيتي للرواية.',
    items: [
      { bookSlug: 'season-of-migration' },
      { bookSlug: 'al-ayyam' },
      { bookSlug: 'men-in-the-sun' },
    ],
  },
  {
    name: 'قائمة الانتظار الطويلة',
    description: 'كتب أشتريها ثم أؤجلها؛ هذه المرة سأبدأ بها.',
    items: [{ bookSlug: 'azazeel' }, { bookSlug: 'nineteen-eighty-four' }],
  },
];

function dateDaysAgo(days: number): Date {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return date;
}

async function main() {
  const passwordHash = await hash(DEMO_PASSWORD, 12);

  // The demo account is fully regenerated on every seed so repeated runs are
  // deterministic. Real accounts are never touched.
  await prisma.user.deleteMany({ where: { email: DEMO_EMAIL } });

  const user = await prisma.user.create({
    data: {
      email: DEMO_EMAIL,
      name: DEMO_USER.name,
      passwordHash,
      bio: DEMO_USER.bio,
      isDemo: true,
    },
  });

  const categoryIds = new Map<string, string>();
  for (const category of categories) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { nameAr: category.nameAr, nameEn: category.nameEn },
      create: category,
    });
    categoryIds.set(category.slug, record.id);
  }

  const bookIds = new Map<string, string>();
  for (const book of books) {
    const { categories: slugs, ...data } = book;
    const record = await prisma.book.upsert({
      where: { slug: book.slug },
      update: {
        ...data,
        categories: { set: slugs.map((slug) => ({ slug })) },
      },
      create: {
        ...data,
        categories: {
          connect: slugs.map((slug) => ({ slug })),
        },
      },
    });
    bookIds.set(book.slug, record.id);
  }

  const entryIds = new Map<string, string>();
  for (const entry of entries) {
    const bookId = bookIds.get(entry.bookSlug);
    if (!bookId) throw new Error(`Unknown book slug: ${entry.bookSlug}`);

    const record = await prisma.libraryEntry.create({
      data: {
        userId: user.id,
        bookId,
        status: entry.status,
        currentPage: entry.currentPage,
        pageCount: entry.pageCount,
        favorite: entry.favorite ?? false,
        startedAt: entry.startedDaysAgo === undefined ? null : dateDaysAgo(entry.startedDaysAgo),
        finishedAt: entry.finishedDaysAgo === undefined ? null : dateDaysAgo(entry.finishedDaysAgo),
        sessions: {
          create: entry.sessions.map((session) => ({
            date: dateDaysAgo(session.daysAgo),
            pagesRead: session.pages,
            minutes: session.minutes,
            note: session.note,
          })),
        },
      },
    });
    entryIds.set(entry.bookSlug, record.id);
  }

  for (const review of reviews) {
    const bookId = bookIds.get(review.bookSlug);
    if (!bookId) throw new Error(`Unknown book slug: ${review.bookSlug}`);
    await prisma.review.create({
      data: {
        userId: user.id,
        bookId,
        rating: review.rating,
        title: review.title,
        body: review.body,
      },
    });
  }

  const year = new Date().getFullYear();
  await prisma.readingGoal.createMany({
    data: [
      { userId: user.id, year, target: 24 },
      { userId: user.id, year: year - 1, target: 12 },
    ],
  });

  for (const list of lists) {
    await prisma.readingList.create({
      data: {
        userId: user.id,
        name: list.name,
        description: list.description,
        items: {
          create: list.items.map((item, index) => {
            const bookId = bookIds.get(item.bookSlug);
            if (!bookId) throw new Error(`Unknown book slug: ${item.bookSlug}`);
            return {
              bookId,
              position: index,
              note: 'note' in item ? item.note : null,
            };
          }),
        },
      },
    });
  }

  const [bookCount, entryCount, sessionCount] = await Promise.all([
    prisma.book.count(),
    prisma.libraryEntry.count({ where: { userId: user.id } }),
    prisma.readingSession.count({
      where: { entryId: { in: [...entryIds.values()] } },
    }),
  ]);

  console.log(
    `Seeded ${bookCount} books, ${entryCount} library entries, ` +
      `${sessionCount} reading sessions for ${DEMO_USER.email}.`,
  );
  console.log(`Demo password: ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

// Podcasts shown on /resources/podcast. To add a show, add it to a category's
// `shows`. To add a category, add it anywhere in the list: the page sorts
// categories alphabetically by title. Shows keep the order written here.

// Every card shows the same four links, in this order. Leave a platform out of
// a show's `links` if the show isn't on it, and that slot appears greyed out.
export const PODCAST_PLATFORMS = [
  { key: "apple", label: "Apple" },
  { key: "spotify", label: "Spotify" },
  { key: "youtube", label: "YouTube" },
  { key: "website", label: "Website" },
] as const;

export type PodcastPlatform = (typeof PODCAST_PLATFORMS)[number]["key"];

export type Podcast = {
  name: string;
  /** Who hosts or produces the show, e.g. "Hosted by Deena McKay". */
  credit?: string;
  description: string;
  links: Partial<Record<PodcastPlatform, string>>;
};

export type PodcastCategory = {
  slug: string;
  title: string;
  shows: Podcast[];
};

const CATEGORIES: PodcastCategory[] = [
  {
    slug: "science",
    title: "Science",
    shows: [
      {
        name: "STEMedia Podcast",
        credit: "Hosted by Dr. Nehemiah Mabry",
        description: "Interviews, trends, and creative ideas across STEM.",
        links: {
          apple: "https://podcasts.apple.com/us/podcast/stemedia-podcast/id1076173020",
          spotify: "https://open.spotify.com/show/4ANGqtp12bqk099GVGnOL7",
          youtube: "https://www.youtube.com/@STEMedia",
          website: "https://www.stemedia.com/",
        },
      },
      {
        name: "Let's Talk STEM with Dr. Calvin Mackie",
        credit: "Hosted by Dr. Calvin Mackie",
        description:
          "Conversations with entrepreneurs, educators, corporate leaders, and students on STEM pathways and education access.",
        links: {
          apple: "https://podcasts.apple.com/us/podcast/lets-talk-stem-with-dr-calvin-mackie/id1577292502",
          spotify: "https://open.spotify.com/show/6vW5rZ8CbqVVckS37K26kB",
          youtube: "https://www.youtube.com/playlist?list=PL_UPXIrgkzwsXFiefgOpgYlUNzD-T3iaw",
          website: "https://stemglobalaction.com/stem-global-podcast/",
        },
      },
      {
        name: "Modern Figures Podcast",
        credit: "Hosted by Dr. Jeremy Waisome and Dr. Kyla McMullen",
        description:
          "Long-form interviews featuring Black women and researchers in computing, engineering, and outreach.",
        links: {
          apple: "https://podcasts.apple.com/us/podcast/modern-figures-podcast/id1450710704",
          spotify: "https://open.spotify.com/show/7DVO6r9iZMfsE6AD87yZtY",
          youtube: "https://www.youtube.com/modernfigurespodcast",
          website: "https://modernfigurespodcast.com/",
        },
      },
      {
        name: "Black Girls Do Engineer Podcast",
        credit: "Produced by Kara Branch",
        description: "Blends culture, creativity, and STEM for Black girls ages 6 to 21.",
        links: {
          apple: "https://podcasts.apple.com/us/podcast/id1612141202",
          spotify: "https://open.spotify.com/show/1AqHn4edUoLStB7L0YVT0O",
          youtube: "https://www.youtube.com/@blackgirlsdoengineer",
          website: "https://blackgirlsdoengineer.org/bgde-podcast",
        },
      },
      {
        name: "TikoTime: A podcast for Black women in STEM",
        description:
          "Advice and interviews tailored to Black women in STEM from high school through postgraduate study.",
        links: {
          apple: "https://podcasts.apple.com/us/podcast/id1663870769",
          spotify: "https://open.spotify.com/show/7F4DLrfcVylwc1RHdyzSBw",
          website: "https://creators.spotify.com/pod/profile/tiko5/",
        },
      },
      {
        name: "Build the Room Own the Room",
        credit: "Produced by Black Women Who AI",
        description: "Episodes of about 25 minutes spotlighting Black women building with AI.",
        links: {
          apple: "https://podcasts.apple.com/podcast/id6798402208",
          youtube: "https://www.youtube.com/playlist?list=PLJtWkZcs1nN4",
          website: "https://blackwomenwhoai.substack.com/podcast",
        },
      },
      {
        name: "AI UNHINGED",
        credit: "Hosted by Dr. Calvin D. Lawrence",
        description: "Real-world AI development, innovation, and technical leadership.",
        links: {
          apple: "https://podcasts.apple.com/podcast/id6802472786",
          spotify: "https://open.spotify.com/show/41ElxiPcPyoAP1CH6OjvKZ",
          youtube: "https://www.youtube.com/@aiunhingedpodcast",
          website: "https://calvindlawrence.com/",
        },
      },
      {
        name: "Black Tech Unplugged",
        credit: "Hosted by Deena McKay",
        description: "Stories, resources, and career advice from Black innovators across tech.",
        links: {
          apple: "https://podcasts.apple.com/us/podcast/black-tech-unplugged/id1244622242",
          spotify: "https://open.spotify.com/show/7sJJzqZzVJ7nIYawnHPNi8",
          youtube: "https://www.youtube.com/blacktechunplugged",
          website: "https://blacktechunplugged.com/",
        },
      },
      {
        name: "The Black Engineer Podcast",
        credit: "Hosted by Terell Jay Johnson",
        description:
          "Software and technical career topics like self-directed training, data-driven decisions, and user experience.",
        links: {
          apple: "https://podcasts.apple.com/us/podcast/the-black-engineer-podcast/id1454530192",
          website: "https://audioboom.com/channels/5023199",
        },
      },
      {
        name: "Deeper Than Tech",
        credit: "Hosted by Samantha Bretous",
        description: "Beginner-friendly advice on breaking into tech and advancing as Black women in the industry.",
        links: {
          apple: "https://podcasts.apple.com/us/podcast/deeper-than-tech/id1574520969",
          spotify: "https://open.spotify.com/show/1HYdoX48F1R5rg0mDgRl48",
          youtube: "https://www.youtube.com/channel/UCT7r828zyIJjmZEO4S1QqJQ",
          website: "https://www.deeperthantech.com/",
        },
      },
    ],
  },
];

export const PODCAST_CATEGORIES = [...CATEGORIES].sort((a, b) => a.title.localeCompare(b.title));

export const PODCAST_COUNT = CATEGORIES.reduce((n, c) => n + c.shows.length, 0);

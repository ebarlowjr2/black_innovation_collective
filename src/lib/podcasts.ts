// Podcasts shown on /resources/podcast. To add a show, add it to a category's
// `shows`. To add a category, add it anywhere in the list: the page sorts
// categories alphabetically by title. Shows keep the order written here.

export type PodcastLink = { label: string; href: string };

export type Podcast = {
  name: string;
  /** Who hosts or produces the show, e.g. "Hosted by Deena McKay". */
  credit?: string;
  description: string;
  links: PodcastLink[];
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
        links: [
          { label: "Apple Podcasts", href: "https://podcasts.apple.com/us/podcast/stemedia-podcast/id1076173020" },
          { label: "Spotify (UDKMY Stemedia)", href: "https://open.spotify.com/show/4ANGqtp12bqk099GVGnOL7" },
        ],
      },
      {
        name: "Let's Talk STEM with Dr. Calvin Mackie",
        credit: "Hosted by Dr. Calvin Mackie",
        description:
          "Conversations with entrepreneurs, educators, corporate leaders, and students on STEM pathways and education access.",
        links: [
          { label: "YouTube", href: "https://www.youtube.com/playlist?list=PL_UPXIrgkzwsXFiefgOpgYlUNzD-T3iaw" },
          { label: "STEM Global Action", href: "https://stemglobalaction.com/stem-global-podcast/" },
        ],
      },
      {
        name: "Modern Figures Podcast",
        credit: "Hosted by Dr. Jeremy Waisome and Dr. Kyla McMullen",
        description:
          "Long-form interviews featuring Black women and researchers in computing, engineering, and outreach.",
        links: [{ label: "Official site", href: "https://modernfigurespodcast.com/" }],
      },
      {
        name: "Black Girls Do Engineer Podcast",
        credit: "Produced by Kara Branch",
        description: "Blends culture, creativity, and STEM for Black girls ages 6 to 21.",
        links: [{ label: "Podcast page", href: "https://blackgirlsdoengineer.org/bgde-podcast" }],
      },
      {
        name: "TikoTime: A podcast for Black women in STEM",
        description:
          "Advice and interviews tailored to Black women in STEM from high school through postgraduate study.",
        links: [{ label: "Spotify", href: "https://open.spotify.com/show/7F4DLrfcVylwc1RHdyzSBw" }],
      },
      {
        name: "Build the Room Own the Room",
        credit: "Produced by Black Women Who AI",
        description: "Episodes of about 25 minutes spotlighting Black women building with AI.",
        links: [{ label: "Substack", href: "https://blackwomenwhoai.substack.com/" }],
      },
      {
        name: "AI UNHINGED",
        credit: "Hosted by Dr. Calvin D. Lawrence",
        description: "Real-world AI development, innovation, and technical leadership.",
        links: [{ label: "Spotify", href: "https://open.spotify.com/show/41ElxiPcPyoAP1CH6OjvKZ" }],
      },
      {
        name: "Black Tech Unplugged",
        credit: "Hosted by Deena McKay",
        description: "Stories, resources, and career advice from Black innovators across tech.",
        links: [
          { label: "Apple Podcasts", href: "https://podcasts.apple.com/us/podcast/black-tech-unplugged/id1244622242" },
          { label: "Website", href: "https://blacktechunplugged.com/" },
        ],
      },
      {
        name: "The Black Engineer Podcast",
        credit: "Hosted by Terell Jay Johnson",
        description:
          "Software and technical career topics like self-directed training, data-driven decisions, and user experience.",
        links: [
          { label: "Apple Podcasts", href: "https://podcasts.apple.com/us/podcast/the-black-engineer-podcast/id1454530192" },
        ],
      },
      {
        name: "Deeper Than Tech",
        credit: "Hosted by Samantha Bretous",
        description: "Beginner-friendly advice on breaking into tech and advancing as Black women in the industry.",
        links: [{ label: "Spotify", href: "https://open.spotify.com/show/1HYdoX48F1R5rg0mDgRl48" }],
      },
    ],
  },
];

export const PODCAST_CATEGORIES = [...CATEGORIES].sort((a, b) => a.title.localeCompare(b.title));

export const PODCAST_COUNT = CATEGORIES.reduce((n, c) => n + c.shows.length, 0);

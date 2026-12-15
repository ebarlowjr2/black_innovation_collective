// Starter catalog. In step 2 this moves into the database so contributors can
// add, star and improve resources from the site.

export type ResourceItem = {
  name: string;
  href: string;
  description: string;
  tags: string[];
};

export type ResourceCategory = {
  slug: string;
  title: string;
  icon: string;
  blurb: string;
  items: ResourceItem[];
};

const gh = (repo: string) => `https://github.com/${repo}`;

export const CATEGORIES: ResourceCategory[] = [
  {
    slug: "github-repos",
    title: "GitHub repos",
    icon: "⌘",
    blurb: "Open-source collections, roadmaps and starter code worth bookmarking.",
    items: [
      { name: "Awesome", href: gh("sindresorhus/awesome"), description: "The master index of curated 'awesome' lists on every topic.", tags: ["curated", "lists"] },
      { name: "Developer Roadmap", href: gh("kamranahmedse/developer-roadmap"), description: "Step-by-step roadmaps for frontend, backend, DevOps, AI and more.", tags: ["career", "learning"] },
      { name: "Free Programming Books", href: gh("EbookFoundation/free-programming-books"), description: "Thousands of free books, courses and interactive tutorials.", tags: ["learning", "books"] },
      { name: "System Design Primer", href: gh("donnemartin/system-design-primer"), description: "Learn how to design large-scale systems, with interview prep.", tags: ["architecture", "interviews"] },
      { name: "Public APIs", href: gh("public-apis/public-apis"), description: "A huge list of free APIs to build products and prototypes on.", tags: ["apis", "building"] },
      { name: "Build Your Own X", href: gh("codecrafters-io/build-your-own-x"), description: "Recreate databases, Git, Docker, and more from scratch to learn how they work.", tags: ["projects", "deep-dive"] },
      { name: "Project-Based Learning", href: gh("practical-tutorials/project-based-learning"), description: "Tutorials that teach by building real projects in many languages.", tags: ["projects", "learning"] },
      { name: "Coding Interview University", href: gh("jwasham/coding-interview-university"), description: "A complete study plan for software engineering interviews.", tags: ["interviews", "career"] },
      { name: "Free for Dev", href: gh("ripienaar/free-for-dev"), description: "SaaS, hosting and tools with free tiers for developers and startups.", tags: ["tools", "startups"] },
      { name: "Generative AI for Beginners", href: gh("microsoft/generative-ai-for-beginners"), description: "Microsoft's free course on building with generative AI.", tags: ["ai", "course"] },
    ],
  },
  {
    slug: "scripts",
    title: "Scripts and snippets",
    icon: "❯_",
    blurb: "Command-line know-how, automation and reusable code snippets.",
    items: [
      { name: "The Art of Command Line", href: gh("jlevy/the-art-of-command-line"), description: "Master the command line in one page.", tags: ["shell", "productivity"] },
      { name: "Pure Bash Bible", href: gh("dylanaraps/pure-bash-bible"), description: "Bash snippets for common tasks without external tools.", tags: ["bash", "snippets"] },
      { name: "Awesome Shell", href: gh("alebcay/awesome-shell"), description: "Curated command-line frameworks, toolkits and guides.", tags: ["shell", "curated"] },
      { name: "30 Seconds of Code", href: "https://www.30secondsofcode.org", description: "Short JavaScript, Python and CSS snippets you can understand fast.", tags: ["snippets", "javascript"] },
      { name: "tldr pages", href: "https://tldr.sh", description: "Simplified, example-first help pages for command-line tools.", tags: ["shell", "reference"] },
      { name: "ShellCheck", href: "https://www.shellcheck.net", description: "Finds bugs in your shell scripts before they bite.", tags: ["bash", "linting"] },
      { name: "explainshell", href: "https://explainshell.com", description: "Paste a command and see what each part does.", tags: ["shell", "reference"] },
      { name: "GitHub Actions starter workflows", href: gh("actions/starter-workflows"), description: "Ready-made CI/CD workflows for most languages and clouds.", tags: ["automation", "ci-cd"] },
    ],
  },
  {
    slug: "popular-links",
    title: "Popular links",
    icon: "↗",
    blurb: "The sites founders and builders keep open in a tab.",
    items: [
      { name: "Y Combinator Startup Library", href: "https://www.ycombinator.com/library", description: "Essays, videos and advice on starting and scaling a company.", tags: ["startups", "advice"] },
      { name: "Hacker News", href: "https://news.ycombinator.com", description: "Daily tech and startup news, discussed by builders.", tags: ["news", "community"] },
      { name: "Product Hunt", href: "https://www.producthunt.com", description: "Discover new products and launch your own.", tags: ["launch", "discovery"] },
      { name: "Indie Hackers", href: "https://www.indiehackers.com", description: "Founders sharing revenue, strategies and lessons.", tags: ["bootstrapping", "community"] },
      { name: "Stripe Atlas", href: "https://stripe.com/atlas", description: "Incorporate a company and get set up to take payments.", tags: ["incorporation", "payments"] },
      { name: "Crunchbase", href: "https://www.crunchbase.com", description: "Research companies, investors and funding rounds.", tags: ["research", "funding"] },
      { name: "Figma", href: "https://www.figma.com", description: "Design and prototype products together.", tags: ["design", "tools"] },
      { name: "Canva", href: "https://www.canva.com", description: "Quick pitch decks, social graphics and brand kits.", tags: ["design", "marketing"] },
    ],
  },
  {
    slug: "learning",
    title: "Learning and education",
    icon: "✎",
    blurb: "Free and high-quality courses to level up your skills.",
    items: [
      { name: "freeCodeCamp", href: "https://www.freecodecamp.org", description: "Free certifications in web development, data and more.", tags: ["coding", "free"] },
      { name: "The Odin Project", href: "https://www.theodinproject.com", description: "A free full-stack curriculum built around real projects.", tags: ["web-dev", "free"] },
      { name: "Harvard CS50", href: "https://cs50.harvard.edu", description: "Harvard's famous intro to computer science, free online.", tags: ["computer-science", "course"] },
      { name: "MIT OpenCourseWare", href: "https://ocw.mit.edu", description: "Materials from thousands of MIT courses.", tags: ["university", "free"] },
      { name: "fast.ai", href: "https://course.fast.ai", description: "Practical deep learning for coders.", tags: ["ai", "course"] },
      { name: "Google ML Crash Course", href: "https://developers.google.com/machine-learning/crash-course", description: "A fast, practical introduction to machine learning.", tags: ["ai", "course"] },
      { name: "Kaggle Learn", href: "https://www.kaggle.com/learn", description: "Short hands-on lessons in Python, SQL and data science.", tags: ["data", "free"] },
      { name: "Hugging Face Learn", href: "https://huggingface.co/learn", description: "Free courses on LLMs, agents, diffusion and more.", tags: ["ai", "free"] },
      { name: "MDN Web Docs", href: "https://developer.mozilla.org", description: "The reference for HTML, CSS and JavaScript.", tags: ["web-dev", "reference"] },
      { name: "Khan Academy", href: "https://www.khanacademy.org", description: "Free lessons in math, computing, economics and more.", tags: ["fundamentals", "free"] },
    ],
  },
  {
    slug: "funding",
    title: "Funding and grants",
    icon: "$",
    blurb: "Investors, accelerators and programs to fund what you're building.",
    items: [
      { name: "Backstage Capital", href: "https://backstagecapital.com", description: "Invests in underrepresented founders.", tags: ["vc", "underrepresented-founders"] },
      { name: "digitalundivided", href: "https://www.digitalundivided.com", description: "Programs and research supporting Black and Latina women founders.", tags: ["programs", "women-founders"] },
      { name: "Google for Startups", href: "https://startup.google.com", description: "Accelerators, funds and cloud credits for startups.", tags: ["accelerator", "credits"] },
      { name: "Y Combinator", href: "https://www.ycombinator.com/apply", description: "Apply to the world's best-known startup accelerator.", tags: ["accelerator", "seed"] },
      { name: "Techstars", href: "https://www.techstars.com", description: "Mentorship-driven accelerators around the world.", tags: ["accelerator", "seed"] },
      { name: "SBIR and STTR", href: "https://www.sbir.gov", description: "Non-dilutive federal R&D funding for small businesses.", tags: ["grants", "non-dilutive"] },
      { name: "SBA funding programs", href: "https://www.sba.gov/funding-programs", description: "Loans, grants and investment programs from the U.S. SBA.", tags: ["loans", "government"] },
      { name: "Grants.gov", href: "https://www.grants.gov", description: "Search every U.S. federal grant opportunity.", tags: ["grants", "government"] },
      { name: "NMSDC", href: "https://nmsdc.org", description: "Certification connecting minority-owned businesses with corporate buyers.", tags: ["certification", "contracts"] },
    ],
  },
  {
    slug: "ai-tools",
    title: "AI and data tools",
    icon: "✦",
    blurb: "Models, platforms and notebooks for building with AI.",
    items: [
      { name: "Hugging Face", href: "https://huggingface.co", description: "Open models, datasets and demos for every AI task.", tags: ["models", "open-source"] },
      { name: "Anthropic (Claude)", href: "https://www.anthropic.com", description: "Claude models and developer platform.", tags: ["llm", "api"] },
      { name: "OpenAI Platform", href: "https://platform.openai.com", description: "GPT models and developer APIs.", tags: ["llm", "api"] },
      { name: "Ollama", href: "https://ollama.com", description: "Run open models locally on your own machine.", tags: ["local", "open-source"] },
      { name: "Google Colab", href: "https://colab.research.google.com", description: "Free hosted notebooks with GPUs.", tags: ["notebooks", "free"] },
      { name: "Kaggle", href: "https://www.kaggle.com", description: "Datasets, competitions and notebooks.", tags: ["data", "community"] },
      { name: "Replicate", href: "https://replicate.com", description: "Run and deploy models with an API.", tags: ["deployment", "api"] },
      { name: "Weights & Biases", href: "https://wandb.ai", description: "Track experiments and evaluate models.", tags: ["mlops", "tools"] },
    ],
  },
];

export function getCategory(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

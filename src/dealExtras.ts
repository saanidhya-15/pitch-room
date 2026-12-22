export interface DealExtra {
  /** Strictly <= 12 words: what the startup is building */
  oneLiner: string;
  /** Newspaper flash headline suffixes (2 to 4 words after codeName) */
  news: {
    /** Real-story rough patch before bouncing back (only for genuine comeback winners) */
    earlyBad?: string;
    /** Recovery headline in a later flash after earlyBad */
    recovery?: string;
    /** Positive milestone headline for winners */
    good?: string;
    /** Negative/shutdown headline for busts & acqui-hires */
    bad?: string;
  };
}

/**
 * 22 historical winner + real twin pairs for "Beat the System" Déjà vu moments.
 * Format: [winnerId, twinId]
 */
export const TWIN_PAIRS: [string, string][] = [
  ['meesho', 'shop101'],
  ['zomato', 'burrp'],
  ['swiggy', 'tinyowl'],
  ['urbancompany', 'housejoy'],
  ['flipkart', 'snapdeal'],
  ['nykaa', 'violetbag'],
  ['freshworks', 'kayako'],
  ['groww', 'goalwise'],
  ['razorpay', 'chillr'],
  ['airbnb', 'wimdu'],
  ['uber', 'sidecar'],
  ['instagram', 'path'],
  ['stripe', 'balanced'],
  ['figma', 'invision'],
  ['zoom', 'bluejeans'],
  ['doordash', 'munchery'],
  ['coinbase', 'buttercoin'],
  ['instacart', 'goodeggs'],
  ['postman', 'runscope'],
  ['shopify', 'tictail'],
  ['klarna', 'openpay'],
  ['mercadolibre', 'deremate'],
];

export const DEAL_EXTRAS: Record<string, DealExtra> = {
  // === INDIA WINNERS ===
  meesho: {
    oneLiner: 'An app that lets small resellers sell over WhatsApp.',
    news: {
      earlyBad: 'pivots business model',
      recovery: 'bounces back big',
      good: 'raises big round',
    },
  },
  zomato: {
    oneLiner: 'Searchable local restaurant menus, prices, and diner reviews.',
    news: {
      earlyBad: ': cash burn crunch',
      recovery: 'bounces back strong',
      good: 'expands to 10 cities',
    },
  },
  razorpay: {
    oneLiner: 'Developer-friendly payment gateway with instant Indian merchant onboarding.',
    news: {
      good: 'triples merchant volume',
    },
  },
  nykaa: {
    oneLiner: 'Direct-sourced online beauty store guaranteeing authentic cosmetic brands.',
    news: {
      good: 'hits strong margins',
    },
  },
  lenskart: {
    oneLiner: 'In-house prescription eyewear sold online with doorstep eye checks.',
    news: {
      good: 'opens 100 stores',
    },
  },
  flipkart: {
    oneLiner: 'Online bookstore with cash-on-delivery and its own courier fleet.',
    news: {
      earlyBad: 'faces valuation markdown',
      recovery: 'bounces back huge',
      good: 'dominates festive sales',
    },
  },
  freshworks: {
    oneLiner: 'Affordable cloud customer helpdesk built in India for global SMBs.',
    news: {
      good: 'crosses 10,000 teams',
    },
  },
  swiggy: {
    oneLiner: 'Hyperlocal food delivery with its own dedicated rider fleet.',
    news: {
      earlyBad: ': unit economics crunch',
      recovery: 'bounces back fast',
      good: 'leads metro orders',
    },
  },
  groww: {
    oneLiner: 'Paperless, zero-commission mutual fund app built for young Indians.',
    news: {
      good: 'adds 1M investors',
    },
  },
  postman: {
    oneLiner: 'Collaborative workspace for developers to design and test APIs.',
    news: {
      good: 'goes global fast',
    },
  },
  urbancompany: {
    oneLiner: 'App booking trained, verified plumbers, cleaners, and salon pros.',
    news: {
      earlyBad: 'cuts early categories',
      recovery: 'bounces back profitable',
      good: 'doubles repeat bookings',
    },
  },
  ola: {
    oneLiner: 'Mobile app dispatching metered city cabs with transparent fares.',
    news: {
      earlyBad: ': fierce cab war',
      recovery: 'holds market share',
      good: 'scales across India',
    },
  },

  // === INDIA BUSTS & TWINS ===
  shop101: {
    oneLiner: 'Instant online storefronts and courier pickup for home resellers.',
    news: { bad: 'loses reseller share' },
  },
  bulbul: {
    oneLiner: 'Vernacular live-video shopping streams with real-time product demos.',
    news: { bad: 'retention stalls hard' },
  },
  burrp: {
    oneLiner: 'Local restaurant discovery portal with crowdsourced city dining reviews.',
    news: { bad: 'traffic slides steadily' },
  },
  tinyowl: {
    oneLiner: 'Mobile-first food ordering app connecting diners to nearby kitchens.',
    news: { bad: 'shuts down operations' },
  },
  dazo: {
    oneLiner: 'Curated daily chef-cooked meals delivered across Bengaluru offices.',
    news: { bad: 'shuts down kitchens' },
  },
  housejoy: {
    oneLiner: 'On-demand home repair and cleaning marketplace across Indian metros.',
    news: { bad: 'slashing city teams' },
  },
  snapdeal: {
    oneLiner: 'Discount online marketplace connecting local merchants to bargain shoppers.',
    news: { bad: 'burns cash heavily' },
  },
  shopclues: {
    oneLiner: 'Unstructured bazaar marketplace targeting budget buyers in small towns.',
    news: { bad: 'sold for scraps' },
  },
  violetbag: {
    oneLiner: 'Online beauty store selling curated skincare and cosmetics nationwide.',
    news: { bad: 'shuts down store' },
  },
  fabbag: {
    oneLiner: 'Monthly beauty discovery box delivering sample cosmetics to subscribers.',
    news: { bad: 'subscriber growth stalls' },
  },
  freecultr: {
    oneLiner: 'Direct-to-consumer casual apparel brand skipping traditional retail middlemen.',
    news: { bad: 'shuts down brand' },
  },
  kayako: {
    oneLiner: 'Helpdesk software letting businesses manage customer emails and chats.',
    news: { bad: 'loses cloud share' },
  },
  goalwise: {
    oneLiner: 'Goal-based online mutual fund platform for salaried Indian investors.',
    news: { bad: 'acquired for cheap' },
  },
  orowealth: {
    oneLiner: 'Zero-commission direct mutual fund platform with portfolio tracking.',
    news: { bad: 'struggles to scale' },
  },
  finomena: {
    oneLiner: 'Alternative-data micro-loans helping students and young earners buy gadgets.',
    news: { bad: 'shuts down lending' },
  },
  chillr: {
    oneLiner: 'Peer-to-peer bank transfer app linked directly to Indian bank accounts.',
    news: { bad: 'overtaken by UPI' },
  },
  peppertap: {
    oneLiner: 'Hyperlocal grocery delivery picking orders from neighbourhood supermarkets.',
    news: { bad: 'shuts down delivery' },
  },
  dunzo: {
    oneLiner: 'Chat-based errand runners delivering anything across the city fast.',
    news: { bad: ': severe cash crunch' },
  },
  gomechanic: {
    oneLiner: 'Standardised multi-brand car repair network built on local garages.',
    news: { bad: 'collapses in audit' },
  },
  byjus: {
    oneLiner: 'Animated video learning app for Indian school and entrance exams.',
    news: { bad: 'faces debt crisis' },
  },
  hike: {
    oneLiner: 'Youth-focused Indian messaging app with local stickers and offline chat.',
    news: { bad: 'shuts down messenger' },
  },
  stayzilla: {
    oneLiner: 'Budget homestay and guesthouse booking network across Tier-2 India.',
    news: { bad: 'shuts down platform' },
  },
  housing: {
    oneLiner: 'Map-based home rental portal with verified photos and listings.',
    news: { bad: 'leadership fallout hits' },
  },
  zopnow: {
    oneLiner: 'Three-hour online supermarket delivery across major Indian cities.',
    news: { bad: 'shuts down app' },
  },
  voonik: {
    oneLiner: 'Personalised budget fashion marketplace for women across smaller cities.',
    news: { bad: 'burns through runway' },
  },
  koo: {
    oneLiner: 'Indian-language microblogging platform built for regional public voices.',
    news: { bad: 'shuts down app' },
  },
  frontrow: {
    oneLiner: 'Celebrity-taught online classes for music, comedy, and creative hobbies.',
    news: { bad: 'shuts down classes' },
  },

  // === US WINNERS ===
  airbnb: {
    oneLiner: 'Marketplace letting homeowners rent spare rooms safely to travellers.',
    news: {
      earlyBad: ': cash crunch hits',
      recovery: 'bounces back huge',
      good: 'bookings double fast',
    },
  },
  uber: {
    oneLiner: 'One-tap smartphone app dispatching private cars with automatic billing.',
    news: {
      earlyBad: 'hit by city bans',
      recovery: 'bounces back globally',
      good: 'rides surge worldwide',
    },
  },
  instagram: {
    oneLiner: 'Mobile photo app with retro filters and a fast feed.',
    news: {
      good: 'hits 10M users',
    },
  },
  stripe: {
    oneLiner: 'Clean developer APIs letting websites accept cards in minutes.',
    news: {
      good: 'wins top startups',
    },
  },
  figma: {
    oneLiner: 'Multiplayer vector design tool running smoothly inside any browser.',
    news: {
      earlyBad: 'years without revenue',
      recovery: 'bounces back viral',
      good: 'design teams switch',
    },
  },
  zoom: {
    oneLiner: 'One-click cloud video meetings engineered for crisp mobile reliability.',
    news: {
      good: 'enterprise sales soar',
    },
  },
  doordash: {
    oneLiner: 'Flexible local drivers delivering meals from suburban restaurants.',
    news: {
      earlyBad: 'trails bigger rivals',
      recovery: 'bounces back #1',
      good: 'wins suburban orders',
    },
  },
  coinbase: {
    oneLiner: 'Regulated US wallet for buying digital assets via bank account.',
    news: {
      earlyBad: ': crypto winter slump',
      recovery: 'bounces back big',
      good: 'volumes hit records',
    },
  },
  instacart: {
    oneLiner: 'Personal shoppers delivering groceries from local supermarkets in two hours.',
    news: {
      earlyBad: ': tight margin crunch',
      recovery: 'bounces back strong',
      good: 'signs major grocers',
    },
  },

  // === US BUSTS & TWINS ===
  sidecar: {
    oneLiner: 'Ride-sharing app matching passengers with everyday drivers in personal cars.',
    news: { bad: 'outspent by rivals' },
  },
  colorlabs: {
    oneLiner: 'Location-based app grouping nearby smartphone photos into live albums.',
    news: { bad: 'app flops fast' },
  },
  path: {
    oneLiner: 'Intimate mobile photo journal capped at your closest 50 friends.',
    news: { bad: 'user growth stalls' },
  },
  balanced: {
    oneLiner: 'Developer API automating card collection and seller payouts for marketplaces.',
    news: { bad: 'shuts down API' },
  },
  clinkle: {
    oneLiner: 'Mobile wallet paying retail counters using ultrasonic smartphone sound waves.',
    news: { bad: 'shuts down product' },
  },
  invision: {
    oneLiner: 'Clickable screen mockups with live commenting for product design teams.',
    news: { bad: 'loses design teams' },
  },
  pixate: {
    oneLiner: 'Visual prototyping tool for designing native mobile app animations.',
    news: { bad: 'acqui-hired cheaply' },
  },
  bluejeans: {
    oneLiner: 'Cloud bridge connecting legacy office conference rooms to desktop video.',
    news: { bad: 'loses video race' },
  },
  munchery: {
    oneLiner: 'Chef-prepared chilled dinners delivered daily from central city kitchens.',
    news: { bad: 'shuts down kitchens' },
  },
  sprig: {
    oneLiner: 'Healthy organic meals cooked in-house and delivered in fifteen minutes.',
    news: { bad: 'shuts down delivery' },
  },
  buttercoin: {
    oneLiner: 'Low-fee digital currency exchange built for US retail traders.',
    news: { bad: 'shuts down exchange' },
  },
  goodeggs: {
    oneLiner: 'Online farmers market delivering local organic groceries to city homes.',
    news: { bad: 'cuts three cities' },
  },
  runscope: {
    oneLiner: 'Cloud debugging and monitoring tools for software teams running APIs.',
    news: { bad: 'exits at discount' },
  },
  simplebank: {
    oneLiner: 'Fee-free mobile banking app with automatic budgeting and clean design.',
    news: { bad: 'sold and wound down' },
  },
  fastcheckout: {
    oneLiner: 'One-click universal checkout button working across online retail stores.',
    news: { bad: 'shuts down abruptly' },
  },
  quibi: {
    oneLiner: 'Hollywood-budget ten-minute shows built exclusively for vertical phone viewing.',
    news: { bad: 'shuts down in months' },
  },
  juicero: {
    oneLiner: 'Wi-Fi connected countertop juicer pressing proprietary organic produce packs.',
    news: { bad: 'shuts down hardware' },
  },
  wework: {
    oneLiner: 'Design-led flexible coworking offices leased short-term to startups.',
    news: { bad: 'IPO collapses badly' },
  },
  webvan: {
    oneLiner: 'Automated mega-warehouses delivering online groceries in thirty-minute windows.',
    news: { bad: 'shuts down bankrupt' },
  },
  petscom: {
    oneLiner: 'Online pet supply superstore shipping heavy food bags to doorsteps.',
    news: { bad: 'shuts down fast' },
  },
  homejoy: {
    oneLiner: 'Discount on-demand home cleaning marketplace booking local cleaners online.',
    news: { bad: 'shuts down service' },
  },
  jawbone: {
    oneLiner: 'Sleek wearable wristbands tracking daily steps, sleep, and fitness habits.',
    news: { bad: 'shuts down hardware' },
  },
  bird: {
    oneLiner: 'Dockless electric scooters unlocked by phone for short city trips.',
    news: { bad: 'files for bankruptcy' },
  },

  // === REST OF WORLD WINNERS ===
  canva: {
    oneLiner: 'Drag-and-drop browser graphic design tool built for non-designers.',
    news: {
      good: 'hits 10M creators',
    },
  },
  shopify: {
    oneLiner: 'Turnkey cloud storefront software letting any merchant sell online.',
    news: {
      earlyBad: ': slow early uptake',
      recovery: 'bounces back huge',
      good: 'powers 100K shops',
    },
  },
  klarna: {
    oneLiner: 'Pay-after-delivery checkout letting online shoppers buy before paying.',
    news: {
      earlyBad: ': credit margin squeeze',
      recovery: 'bounces back strong',
      good: 'sweeps European retail',
    },
  },
  revolut: {
    oneLiner: 'Multi-currency travel card app eliminating hidden foreign exchange fees.',
    news: {
      good: 'surges past 5M users',
    },
  },
  grab: {
    oneLiner: 'Southeast Asian taxi booking app adding cashless rides and delivery.',
    news: {
      earlyBad: ': intense price war',
      recovery: 'bounces back #1',
      good: 'wins regional scale',
    },
  },
  gojek: {
    oneLiner: 'Jakarta motorbike-taxi call centre turned on-demand delivery superapp.',
    news: {
      earlyBad: ': driver subsidy crunch',
      recovery: 'bounces back huge',
      good: 'dominates Indonesia',
    },
  },
  nubank: {
    oneLiner: 'Fee-free mobile credit card challenging Brazil’s rigid legacy banks.',
    news: {
      good: 'millions join waitlist',
    },
  },
  mercadolibre: {
    oneLiner: 'Online auction and e-commerce marketplace built for Latin America.',
    news: {
      earlyBad: ': dot-com crash hits',
      recovery: 'bounces back dominant',
      good: 'leads LatAm commerce',
    },
  },
  bytedance: {
    oneLiner: 'AI-driven mobile news and short-video feed learning user interests.',
    news: {
      good: 'engagement skyrockets',
    },
  },
  flutterwave: {
    oneLiner: 'Unified payments API connecting African businesses to global cards.',
    news: {
      good: 'expands across Africa',
    },
  },
  paystack: {
    oneLiner: 'Clean developer payments gateway built for Nigerian online businesses.',
    news: {
      good: 'wins major merchants',
    },
  },

  // === REST OF WORLD BUSTS & TWINS ===
  wimdu: {
    oneLiner: 'European apartment-sharing marketplace matching travellers with local hosts.',
    news: { bad: 'shuts down platform' },
  },
  nineflats: {
    oneLiner: 'Peer-to-peer urban vacation rental site across major European cities.',
    news: { bad: 'trails market leader' },
  },
  hailo: {
    oneLiner: 'Mobile app letting London passengers hail licensed black cabs instantly.',
    news: { bad: 'exits US market' },
  },
  tictail: {
    oneLiner: 'Free social storefront builder for independent European fashion brands.',
    news: { bad: 'sold at steep cut' },
  },
  lemonstand: {
    oneLiner: 'Customisable cloud e-commerce platform for growing online retail brands.',
    news: { bad: 'shuts down platform' },
  },
  openpay: {
    oneLiner: 'Buy-now-pay-later instalment plans for retail and healthcare bills.',
    news: { bad: 'shuts down operations' },
  },
  deremate: {
    oneLiner: 'Latin American online auction site connecting regional buyers and sellers.',
    news: { bad: 'loses regional lead' },
  },
  easytaxi: {
    oneLiner: 'Global smartphone app dispatching licensed local taxis across Latin America.',
    news: { bad: 'merged at discount' },
  },
  hopin: {
    oneLiner: 'All-in-one virtual conference venue for live online business events.',
    news: { bad: 'virtual demand crashes' },
  },
  gorillas: {
    oneLiner: 'Dark-store riders delivering supermarket groceries in ten minutes flat.',
    news: { bad: 'burns cash, sells low' },
  },
  ofo: {
    oneLiner: 'Dockless bright-yellow rental bicycles unlocked via QR across cities.',
    news: { bad: 'shuts down bankrupt' },
  },
  fiftyfourgene: {
    oneLiner: 'African genomics biobank building diverse datasets for drug discovery.',
    news: { bad: 'shuts down lab' },
  },
};

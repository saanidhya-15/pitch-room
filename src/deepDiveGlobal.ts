import { DealContentEntry } from './deepDiveIndia';

/**
 * Concrete one-liners, business models, and period-accurate Deep Dives
 * for all 55 Global startups (winners, busts, and twins alike).
 */
export const GLOBAL_DEAL_CONTENT: Record<string, DealContentEntry> = {
  // === US WINNERS ===
  airbnb: {
    oneLiner:
      'A booking site where homeowners rent spare bedrooms to travellers seeking affordable stays with verified reviews.',
    businessModel: '10–15% booking service fee',
    deepDive: {
      solution:
        'Hosts list spare rooms with photos and nightly rates, travellers browse verified profiles and pay securely online, and we release funds to hosts after check-in.',
      moat:
        'Two-sided host and guest reviews, secure escrow payments, and unique local inventory build trust that classified boards cannot match.',
      insight:
        'Hotels sell out or price out everyday travellers during peak events; people happily open spare rooms when simple identity checks and online payments remove the awkwardness.',
    },
  },
  uber: {
    oneLiner:
      'A smartphone app where city riders tap once to summon a private car with automatic card billing.',
    businessModel: '20% commission per ride',
    deepDive: {
      solution:
        'Riders drop a map pin on their phone, our software dispatches the nearest idle licensed black car, and the fare charges automatically on arrival.',
      moat:
        'Matching spare limousine downtime with instant mobile demand creates faster pickup times, which draws more riders and keeps drivers earning more per hour.',
      insight:
        'Hailing a cab in major cities is broken while private town cars sit idle half the day; smartphone GPS turns luxury dispatch into a reliable everyday habit.',
    },
  },
  instagram: {
    oneLiner:
      'A free mobile app where smartphone users apply vintage filters to square photos and share them instantly.',
    businessModel: 'Free now -> native feed ads',
    deepDive: {
      solution:
        'Users snap a phone photo, pick a one-tap retro filter that fixes poor camera quality, and publish to a fast, lightweight follower feed plus social accounts.',
      moat:
        'A tightly knit mobile-only photo graph and addictive real-time likes make sharing daily moments effortless compared to bloated desktop photo albums.',
      insight:
        'Phone cameras are improving fast but mobile photo uploads feel slow and ugly; stripping the app down to fast filters and a clean feed sparks viral daily sharing.',
    },
  },
  stripe: {
    oneLiner:
      'A developer payment API where web startups embed seven lines of code to accept credit cards.',
    businessModel: '2.9% + 30¢ per charge',
    deepDive: {
      solution:
        'Developers sign up online without visiting a bank, drop our clean API into their site, and start accepting cards with automated payouts and recurring billing.',
      moat:
        'Handling bank underwriting, fraud checks, and compliance behind simple code makes us deeply sticky once a fast-growing internet business builds its billing on us.',
      insight:
        'Engineers—not finance managers—now choose web infrastructure, yet legacy payment gateways take weeks of paperwork; making payments effortless for developers wins the next generation of online commerce.',
    },
  },
  figma: {
    oneLiner:
      'A browser-based design tool where product teams edit vector interfaces together live without syncing files.',
    businessModel: 'Per-editor monthly SaaS',
    deepDive: {
      solution:
        'Designers open a URL in any browser, draw responsive UI screens powered by WebGL graphics, and share a live link where engineers and managers comment simultaneously.',
      moat:
        'Real-time multiplayer rendering inside the browser is brutally hard to engineer, and shared company design libraries lock entire product organisations into our workspace.',
      insight:
        'Every other creative workflow moved to the cloud, yet UI designers still email bulky desktop files back and forth; bringing native-speed design to the browser changes how teams ship.',
    },
  },
  zoom: {
    oneLiner:
      'Cloud video meeting software where remote teams click one link for crisp, reliable calls on any device.',
    businessModel: 'Freemium -> per-host SaaS',
    deepDive: {
      solution:
        'Hosts share a single meeting link, participants join in seconds without clunky downloads, and our cloud video architecture adapts smoothly to weak Wi-Fi and mobile connections.',
      moat:
        'Building a video-first cloud engine from scratch delivers noticeably smoother audio and video than legacy conference tools patched together from old acquisitions.',
      insight:
        'Incumbent video tools are universally hated for dropped calls and slow logins; a product that simply works on the first click spreads virally inside workplaces.',
    },
  },
  doordash: {
    oneLiner:
      'A local delivery app where suburban residents order meals from restaurants that do not offer delivery.',
    businessModel: 'Delivery fee + merchant cut',
    deepDive: {
      solution:
        'Customers order from favourite neighbourhood spots, our dispatch software batches nearby drop-offs for flexible local drivers, and diners track their food live to the door.',
      moat:
        'Efficient suburban routing algorithms and dense local driver liquidity let us serve sprawled neighbourhoods that big metro-only delivery apps ignore.',
      insight:
        'Suburban families order larger, higher-margin dinners than downtown singles, yet most local restaurants lack delivery drivers; solving suburban logistics unlocks an overlooked market.',
    },
  },
  coinbase: {
    oneLiner:
      'A hosted digital wallet where US consumers link a bank account to buy and store cryptocurrency safely.',
    businessModel: '1% fee on buy/sell trades',
    deepDive: {
      solution:
        'Users verify their identity, connect a US checking account, buy digital currency with one click, and store keys securely in our offline cold-storage vaults.',
      moat:
        'Navigating US money-transmitter compliance, bank rails, and institutional-grade custody builds consumer trust that sketchy offshore exchanges cannot offer.',
      insight:
        'Ordinary people want exposure to digital currency without managing cryptic private keys or wiring money abroad; being the compliant, easy on-ramp captures mainstream adoption.',
    },
  },
  instacart: {
    oneLiner:
      'A grocery app where busy shoppers order from local supermarkets and personal shoppers deliver in two hours.',
    businessModel: 'Delivery fee + retail markup',
    deepDive: {
      solution:
        'Customers pick items from familiar neighbourhood grocers, crowdsourced personal shoppers hand-pick produce in-store using our app, and deliver bags within two hours.',
      moat:
        'Using existing grocery stores avoids billion-dollar warehouses, while dense shopper fleets and live aisle-level inventory data speed up picking times.',
      insight:
        'Past online grocers went bust building massive automated warehouses; leveraging neighbourhood stores already stocked down the street makes fast grocery delivery capital-light.',
    },
  },

  // === US BUSTS & TWINS ===
  sidecar: {
    oneLiner:
      'A peer-to-peer ride app where passengers match with everyday locals driving personal cars for suggested donations.',
    businessModel: '20% platform service cut',
    deepDive: {
      solution:
        'Riders enter their destination, see upfront driver offers and car types on a map, pick a nearby community driver, and pay seamlessly inside the app.',
      moat:
        'Giving riders transparent driver choice and letting everyday car owners set schedules builds a flexible, low-cost community fleet faster than commercial black cars.',
      insight:
        'Most urban cars sit empty with spare seats while taxis remain scarce; pairing everyday drivers with smartphone passengers makes on-demand rides affordable for everyone.',
    },
  },
  colorlabs: {
    oneLiner:
      'A mobile camera app where people at the same event automatically share photos into one live album.',
    businessModel: 'Free now -> local event ads',
    deepDive: {
      solution:
        'Users open the app at a concert or party, snap photos, and our proximity engine merges everyone’s nearby shots into a shared real-time visual stream without friend requests.',
      moat:
        'Proprietary location, light, and audio-proximity graphs group crowds automatically, creating an effortless multi-angle social album no manual sharing app replicates.',
      insight:
        'People at the same gathering take dozens of photos but rarely exchange them afterward; using phone sensors to build instant elastic networks unlocks effortless group sharing.',
    },
  },
  path: {
    oneLiner:
      'A private mobile photo journal where users share daily moments only with their fifty closest friends.',
    businessModel: 'Freemium -> stickers & filters',
    deepDive: {
      solution:
        'Users add only real-life inner-circle contacts, post photos, music, and check-ins in a beautifully crafted mobile timeline, and react privately with expressive emotions.',
      moat:
        'Strict friend caps and warm, tactile mobile design create an intimate sharing habit that noisy broadcast social networks cannot copy without hurting ad reach.',
      insight:
        'As public social networks grow crowded with coworkers and acquaintances, people stop sharing authentic life moments; capping networks at close friends restores personal sharing.',
    },
  },
  balanced: {
    oneLiner:
      'A payments API where online marketplaces collect buyer cards and split automated payouts to multiple sellers.',
    businessModel: '2.9% + 30¢ + payout fee',
    deepDive: {
      solution:
        'Marketplace developers integrate our escrow-style API to charge shoppers, hold funds safely until delivery, deduct their platform fee, and disburse net earnings to sellers via ACH.',
      moat:
        'Multi-party split payouts and marketplace compliance are far trickier than simple single-merchant checkout, creating deep lock-in with fast-growing sharing-economy platforms.',
      insight:
        'Standard payment processors break down when a site needs to pay thousands of independent sellers; purpose-built marketplace payments infrastructure rides the entire sharing-economy wave.',
    },
  },
  clinkle: {
    oneLiner:
      'A student mobile wallet where shoppers pay at store registers using high-frequency smartphone sound waves.',
    businessModel: 'Merchant interchange & offers',
    deepDive: {
      solution:
        'Users load bank cards into the app, tap pay at a participating campus checkout, and ultrasonic audio tones transmit encrypted payment tokens to the merchant terminal.',
      moat:
        'Sound-based transmission works on every existing smartphone without waiting for NFC hardware, paired with viral campus ambassadors signing up college towns.',
      insight:
        'Physical wallets are overdue for mobile replacement, yet NFC adoption is stalled; using standard phone speakers and microphones lets mobile payments launch on every device today.',
    },
  },
  invision: {
    oneLiner:
      'A cloud prototyping tool where product teams link static mockups into clickable flows for live feedback.',
    businessModel: 'Monthly team SaaS tiers',
    deepDive: {
      solution:
        'Designers upload screens from their favourite desktop tools, draw clickable hotspots between views, and share a browser link where stakeholders leave pinned comments.',
      moat:
        'Becoming the central review hub connecting designers, product managers, and executives creates strong team workflow lock-in across entire enterprises.',
      insight:
        'Designers love their existing desktop drawing apps, but presenting static slides slows product reviews; a cloud collaboration layer turns flat mockups into interactive prototypes.',
    },
  },
  pixate: {
    oneLiner:
      'A visual prototyping studio where mobile designers craft native touch animations without writing app code.',
    businessModel: 'Per-seat creator SaaS',
    deepDive: {
      solution:
        'Designers import layers, attach drag, tap, and spring interactions visually, and preview smooth 60-frames-per-second native prototypes directly on their iOS or Android phones.',
      moat:
        'Real native gesture physics and direct mobile preview solve the gap between static wireframes and complex engineered app transitions.',
      insight:
        'Mobile apps live or die by fluid touch interactions, yet designers have to wave their hands to explain motion to engineers; visual motion prototyping saves weeks of rework.',
    },
  },
  bluejeans: {
    oneLiner:
      'Cloud video conferencing that connects office boardroom hardware with employees joining from laptops or phones.',
    businessModel: 'Per-port enterprise SaaS',
    deepDive: {
      solution:
        'IT teams keep existing conference room screens, while our cloud bridge translates incompatible video protocols so remote staff join the same HD meeting from any browser.',
      moat:
        'Real-time cloud transcoding across legacy boardroom systems solves an expensive enterprise compatibility headache that consumer video apps cannot touch.',
      insight:
        'Companies already spent millions on boardroom video hardware that refuses to talk to laptops; bridging legacy rooms into the cloud unlocks immediate enterprise budgets.',
    },
  },
  munchery: {
    oneLiner:
      'A dinner delivery app where busy families order chilled, chef-cooked meals ready to heat in minutes.',
    businessModel: 'Direct margin on meals',
    deepDive: {
      solution:
        'Local chefs cook rotating seasonal entrees in central kitchens each afternoon, chill them fresh, and our drivers deliver dinner orders on scheduled evening routes.',
      moat:
        'In-house kitchens capture full restaurant margins while batch-chilled delivery avoids the cold-food and peak-hour bottlenecks of hot takeout couriers.',
      insight:
        'Working parents want wholesome, chef-quality dinners at home without spending an hour cooking or paying steep restaurant tips; chilled central-kitchen meals hit the sweet spot.',
    },
  },
  sprig: {
    oneLiner:
      'A mobile meal app where city workers order organic dinners cooked in-house and delivered in fifteen minutes.',
    businessModel: 'Direct margin + delivery fee',
    deepDive: {
      solution:
        'Customers pick from three healthy daily dishes, and nearby servers carrying hot meals in temperature-controlled bags deliver straight to the curb in fifteen minutes.',
      moat:
        'Tightly controlled menus and mobile inventory vans deliver unmatched speed and consistent nutrition at a lower price than traditional restaurant takeout.',
      insight:
        'Health-conscious urban diners are tired of waiting fifty minutes for greasy takeout; pre-positioning fresh organic meals in neighbourhoods makes healthy dinner faster than fast food.',
    },
  },
  buttercoin: {
    oneLiner:
      'A high-speed digital currency exchange where US retail and pro traders buy crypto with low fees.',
    businessModel: '0.2–0.5% trading fee',
    deepDive: {
      solution:
        'Traders fund accounts via US bank transfers, place limit or market orders on our low-latency matching engine, and settle trades with transparent order-book liquidity.',
      moat:
        'Wall Street-grade matching speed, US regulatory alignment, and tight bid-ask spreads offer reliability that amateur crypto exchanges struggle to match.',
      insight:
        'Digital asset volume is surging yet traders face frequent outages and wide spreads; bringing institutional exchange reliability to US crypto trading captures serious liquidity.',
    },
  },
  goodeggs: {
    oneLiner:
      'An online farmers market where city households order local organic produce and artisan groceries for doorstep delivery.',
    businessModel: 'Retail grocery margin',
    deepDive: {
      solution:
        'Shoppers browse fresh harvests from regional farms and bakeries, place orders online, and our local food hubs pack and deliver peak-freshness groceries straight to homes.',
      moat:
        'Direct relationships with hundreds of local producers and same-day cold-chain hubs deliver fresher food than national supermarket supply chains.',
      insight:
        'Shoppers increasingly care where their food comes from but lack time to visit weekend farmers markets; bringing local producers online builds fierce customer loyalty.',
    },
  },
  runscope: {
    oneLiner:
      'Cloud developer tools where engineering teams inspect, monitor, and debug live API traffic for failures.',
    businessModel: 'Usage-based monthly SaaS',
    deepDive: {
      solution:
        'Developers route API calls through our cloud proxy, capture detailed request logs, set automated uptime assertions, and receive instant alerts when third-party endpoints break.',
      moat:
        'Deep integration into production CI pipelines and multi-region monitoring nodes make us essential infrastructure for teams relying on dozens of external APIs.',
      insight:
        'As apps depend on third-party APIs for payments, maps, and messaging, a silent API bug can break revenue overnight; dedicated API observability is becoming mandatory.',
    },
  },
  simplebank: {
    oneLiner:
      'A mobile-first banking app where consumers manage checking accounts with zero surprise fees and live budgeting.',
    businessModel: 'Interchange & net interest',
    deepDive: {
      solution:
        'Customers open an FDIC-insured account online, swipe our clean debit card, and see a real-time Safe-to-Spend balance after automatic bill and savings goals are set aside.',
      moat:
        'Partnering with a regulated bank behind beloved consumer design and zero overdraft traps builds passionate customer loyalty traditional banks cannot imitate.',
      insight:
        'Retail banks profit from confusing overdraft fees and awful software; replacing branches with clear budgeting tools and human support turns banking into a loved product.',
    },
  },
  fastcheckout: {
    oneLiner:
      'A one-click checkout button where online shoppers log in and buy across any store without passwords.',
    businessModel: 'Merchant checkout fee',
    deepDive: {
      solution:
        'Shoppers save shipping and card details once; on any partner retail site they tap a single button to authenticate and complete purchase in under two seconds.',
      moat:
        'Every new shopper and merchant strengthens a universal cross-store network, boosting conversion rates for independent sites competing against retail giants.',
      insight:
        'Mobile shoppers abandon carts because typing addresses and card numbers on small screens is painful; a universal one-click button lifts sales for every online merchant.',
    },
  },
  quibi: {
    oneLiner:
      'A mobile streaming app where subscribers watch Hollywood-budget ten-minute episodes shot for vertical phone screens.',
    businessModel: 'Monthly ad & ad-free subs',
    deepDive: {
      solution:
        'Subscribers open the app during commutes or coffee breaks to stream daily ten-minute chapters from A-list directors that rotate smoothly between portrait and landscape views.',
      moat:
        'Exclusive studio-grade originals from top Hollywood talent and custom full-frame mobile viewing technology set us apart from amateur short-video feeds.',
      insight:
        'People spend hours on phones in short ten-minute bursts yet premium TV only serves living-room screens; bringing cinema-quality storytelling to mobile fills a huge gap.',
    },
  },
  juicero: {
    oneLiner:
      'A connected countertop press where households cold-press organic produce packs into fresh juice without cleanup.',
    businessModel: 'Hardware + weekly pack subs',
    deepDive: {
      solution:
        'Subscribers receive chilled, farm-chopped organic produce packs weekly, lock a pack into our Wi-Fi press, and get a glass of cold-pressed juice in two minutes with zero mess.',
      moat:
        'High-force custom hardware paired with proprietary farm-to-pack cold supply chains creates a razor-and-blade subscription that normal juicers cannot match.',
      insight:
        'Health-conscious buyers love cold-pressed juice but hate spending forty minutes chopping produce and scrubbing pulp filters; automating fresh juice at home creates daily recurring revenue.',
    },
  },
  wework: {
    oneLiner:
      'Design-led shared offices where freelancers and startups rent flexible desks and meeting rooms month to month.',
    businessModel: 'Monthly desk memberships',
    deepDive: {
      solution:
        'We lease raw commercial floors, build glass-walled private suites and vibrant lounges with coffee and events, and rent flexible memberships to growing teams in days.',
      moat:
        'Standardised modular buildouts, dense global locations, and an energetic startup community command higher revenue per square foot than dull traditional office landlords.',
      insight:
        'Young companies hate five-year office leases and sterile cubicles; turning underutilised commercial real estate into flexible, community-driven workspaces unlocks massive urban demand.',
    },
  },
  webvan: {
    oneLiner:
      'An online supermarket where households order groceries delivered in exact thirty-minute windows from automated warehouses.',
    businessModel: 'Grocery retail margin',
    deepDive: {
      solution:
        'Shoppers order staples and fresh produce online, robotic carousels in our central distribution hubs assemble baskets rapidly, and our refrigerated vans deliver within chosen half-hour slots.',
      moat:
        'Purpose-built automated warehouses and proprietary route scheduling dramatically cut picking labour per order compared to walking retail supermarket aisles.',
      insight:
        'Supermarkets are a massive low-margin industry built around shoppers driving to stores; centralising inventory into high-volume automated hubs promises better margins and unmatched convenience.',
    },
  },
  petscom: {
    oneLiner:
      'An online pet superstore where pet owners order food, toys, and supplies shipped straight to their door.',
    businessModel: 'Retail product margin',
    deepDive: {
      solution:
        'Pet parents browse thousands of food brands, treats, and accessories online, read vet care guides, and schedule convenient doorstep shipping without hauling heavy kibble bags.',
      moat:
        'Early category brand awareness, broad SKU selection, and repeat consumable food orders build a loyal online destination for America’s booming pet households.',
      insight:
        'Pet owners spend relentlessly on their animals and buy heavy bags of food every month; owning the flagship online pet brand captures high-frequency household spend.',
    },
  },
  homejoy: {
    oneLiner:
      'An online cleaning marketplace where busy residents book background-checked house cleaners at flat hourly rates.',
    businessModel: '20–30% booking commission',
    deepDive: {
      solution:
        'Customers pick a date and flat hourly package online, our scheduling engine matches vetted independent cleaners in the area, and payment processes automatically after service.',
      moat:
        'Automated booking, vetted local supply, and rapid multi-city expansion make booking a home cleaner as simple as ordering a cab.',
      insight:
        'Hiring a house cleaner usually requires awkward cash referrals and inconsistent quotes; transparent flat-rate online booking unlocks middle-class demand across dozens of cities.',
    },
  },
  jawbone: {
    oneLiner:
      'A sleek wearable wristband where consumers track daily steps, sleep cycles, and habits via a phone app.',
    businessModel: 'Consumer hardware margin',
    deepDive: {
      solution:
        'Users wear our lightweight motion-sensing band day and night, sync data to their smartphone, and receive personalised coaching nudges on sleep, movement, and nutrition.',
      moat:
        'Industrial design pedigree from hit consumer audio gear plus rich behavioural health data build an aspirational everyday wearable brand.',
      insight:
        'People want to improve sleep and fitness but clunky medical pedometers stay in drawers; blending fashion-forward hardware with smart mobile coaching brings health tracking mainstream.',
    },
  },
  bird: {
    oneLiner:
      'Dockless electric scooters where city commuters unlock a nearby scooter by phone for quick last-mile trips.',
    businessModel: 'Unlock fee + per-minute fare',
    deepDive: {
      solution:
        'Riders locate a street-parked e-scooter on the map, scan a QR code to unlock, zip across short urban trips, and leave it neatly parked while gig chargers recharge fleets overnight.',
      moat:
        'Hyper-fast city rollouts, high daily rides per vehicle, and an independent overnight charger network scale urban micro-mobility without costly fixed docking stations.',
      insight:
        'Nearly half of urban car trips are under two miles; affordable electric scooters turn congested short hops into fun, cheap five-minute rides.',
    },
  },

  // === REST OF WORLD WINNERS ===
  canva: {
    oneLiner:
      'A drag-and-drop browser design tool where non-designers create posters, decks, and social graphics in minutes.',
    businessModel: 'Freemium -> templates & Pro subs',
    deepDive: {
      solution:
        'Users open a browser, pick a polished layout template, drag in fonts, photos, and icons, and export print-ready or social graphics without learning complex desktop software.',
      moat:
        'A rich marketplace of contributor templates, effortless browser speed, and viral shared designs drive massive organic signups at near-zero acquisition cost.',
      insight:
        'Millions of marketers, teachers, and small businesses need good graphics daily yet professional design suites take months to learn; democratising design online opens a huge global market.',
    },
  },
  shopify: {
    oneLiner:
      'Cloud storefront software where independent merchants launch an online shop with checkout and inventory in minutes.',
    businessModel: 'Monthly SaaS + payment cut',
    deepDive: {
      solution:
        'Merchants pick a customisable store theme, upload product photos and pricing, connect payment gateways, and manage orders and shipping from one simple web dashboard.',
      moat:
        'A thriving ecosystem of third-party themes, apps, and agencies plus deep store data make migrating away painful once a merchant grows on our platform.',
      insight:
        'Selling online used to require hiring expensive web agencies or surrendering brand control to marketplaces; giving entrepreneurs turnkey cloud tools powers independent commerce worldwide.',
    },
  },
  klarna: {
    oneLiner:
      'An online checkout option where shoppers receive orders first and pay by invoice fourteen days later.',
    businessModel: '2–3% merchant fee + late fees',
    deepDive: {
      solution:
        'At checkout, shoppers enter only basic personal details without typing card numbers; we pay the merchant upfront, underwrite the buyer instantly, and collect payment after delivery.',
      moat:
        'Proprietary real-time credit scoring on millions of European shoppers cuts fraud losses while lifting merchant checkout conversion noticeably.',
      insight:
        'Online shoppers fear entering credit card details before seeing goods arrive; taking on the credit and fraud risk lets merchants convert hesitant buyers effortlessly.',
    },
  },
  revolut: {
    oneLiner:
      'A multi-currency travel card app where consumers spend and exchange money abroad at real interbank rates.',
    businessModel: 'Interchange + premium tiers',
    deepDive: {
      solution:
        'Users top up the app in seconds, hold multiple currencies digitally, tap a contactless card abroad at live wholesale exchange rates, and freeze or track spending instantly.',
      moat:
        'Instant viral peer-to-peer referrals among travellers and lean cloud banking rails let us undercut traditional bank foreign-exchange markups by up to five percent.',
      insight:
        'High-street banks quietly skim billions in hidden foreign-exchange fees every time customers travel or send money abroad; stripping those fees sparks explosive word-of-mouth.',
    },
  },
  grab: {
    oneLiner:
      'A Southeast Asian mobile app where commuters book licensed taxis safely with upfront fares and driver tracking.',
    businessModel: '10–20% ride commission',
    deepDive: {
      solution:
        'Passengers enter pickup and drop-off points, match with nearby vetted drivers, share live ride links with family for safety, and pay cash or cashless.',
      moat:
        'Hyper-local city operations, cash-friendly workflows, and deep relationships with local taxi fleets and regulators outmanoeuvre one-size-fits-all foreign apps.',
      insight:
        'Commuters across Southeast Asia worry deeply about taxi safety, refusals, and haggling; solving trust and cash acceptance first wins daily transport across the region.',
    },
  },
  gojek: {
    oneLiner:
      'An Indonesian mobile app where city residents book motorbike taxis, couriers, and food delivery on demand.',
    businessModel: '15–20% service commission',
    deepDive: {
      solution:
        'Users tap to summon a neighbourhood motorbike rider for traffic-beating commutes, parcel drops, or hot food orders, keeping drivers earning steadily throughout the day.',
      moat:
        'An army of uniformed motorbike riders already woven into Jakarta’s streets gives us unmatched local speed across multiple daily needs on one app.',
      insight:
        'Gridlocked Southeast Asian megacities move on two wheels, not cars; digitising informal motorbike taxis unlocks both commuting and instant citywide logistics.',
    },
  },
  nubank: {
    oneLiner:
      'A fee-free mobile credit card where Brazilian consumers apply by smartphone and manage every spend digitally.',
    businessModel: 'Interchange + revolving interest',
    deepDive: {
      solution:
        'Applicants scan documents in the app, get approved via data-driven underwriting, receive a sleek card with zero annual fees, and track every purchase with instant notifications.',
      moat:
        'Zero physical branches, automated underwriting, and delight-focused customer support give us dramatically lower servicing costs than Brazil’s five entrenched mega-banks.',
      insight:
        'Brazilian consumers pay some of the world’s highest bank fees while enduring terrible branch queues; a transparent, mobile-only card wins massive organic waitlists.',
    },
  },
  mercadolibre: {
    oneLiner:
      'An online auction and shopping marketplace where Latin American buyers and sellers trade goods safely across borders.',
    businessModel: 'Listing & final-value fees',
    deepDive: {
      solution:
        'Sellers list new or used items in Spanish and Portuguese, buyers bid or buy directly using community reputation scores, and local payment partners settle transactions.',
      moat:
        'First-mover liquidity across Brazil, Argentina, and Mexico plus localised language and payment support create strong regional network effects.',
      insight:
        'Latin America’s internet population is set to explode while retail distribution remains fragmented; building the trusted local marketplace early captures continental commerce.',
    },
  },
  bytedance: {
    oneLiner:
      'A mobile news and video app where Chinese smartphone users scroll an AI-curated feed tailored to their interests.',
    businessModel: 'Targeted in-feed advertising',
    deepDive: {
      solution:
        'Users open the app without following anyone; our machine-learning engine analyses taps, read duration, and skips to serve an increasingly addictive personalised stream of articles and clips.',
      moat:
        'Superior recommendation algorithms trained on millions of daily interactions drive far longer session times than editor-curated news portals.',
      insight:
        'Traditional mobile portals rely on human editors pushing identical headlines to everyone; letting algorithms match content directly to each reader’s tastes transforms mobile media.',
    },
  },
  flutterwave: {
    oneLiner:
      'A unified payments API where African and global businesses accept local cards, bank transfers, and mobile money.',
    businessModel: '1.4–3.8% transaction fee',
    deepDive: {
      solution:
        'Merchants integrate one API once to accept cards, mobile wallets, and local bank rails across multiple African countries, with automated settlement and fraud screening.',
      moat:
        'Integrating dozens of fragmented African banks, telcos, and regulators behind a single reliable switch takes years of painstaking local groundwork.',
      insight:
        'Cross-border digital commerce in Africa stalls because every country runs separate payment rails; unifying those pipes lets global and local companies scale across the continent.',
    },
  },
  paystack: {
    oneLiner:
      'A developer-friendly payment gateway where Nigerian online businesses accept local cards and bank transfers reliably.',
    businessModel: '1.5% + ₦100 per charge',
    deepDive: {
      solution:
        'Merchants sign up online, drop in our lightweight checkout or API in under an hour, and accept local and international cards with high success rates and next-day payouts.',
      moat:
        'Obsessive focus on transaction success rates, clean developer tools, and fast merchant onboarding win Nigeria’s fastest-growing digital businesses.',
      insight:
        'Nigerian online stores lose half their sales to failing legacy payment switches and weeks of bank paperwork; fixing reliability unlocks booming internet commerce.',
    },
  },

  // === REST OF WORLD BUSTS & TWINS ===
  wimdu: {
    oneLiner:
      'A European accommodation site where travellers book private city apartments and spare rooms from local hosts.',
    businessModel: '12–15% booking commission',
    deepDive: {
      solution:
        'Local field teams onboard European apartment hosts with professional photos, while travellers compare verified city flats and book securely online in their own language.',
      moat:
        'Aggressive on-the-ground host acquisition across major European capitals builds dense local inventory faster than US-centric rivals.',
      insight:
        'European cities have huge inbound tourism and strict hotel pricing; executing fast local host onboarding across dozens of countries can lock up the European stay market.',
    },
  },
  nineflats: {
    oneLiner:
      'A peer-to-peer rental platform where European travellers book verified private flats in major city centres.',
    businessModel: '12–15% booking service fee',
    deepDive: {
      solution:
        'Hosts list furnished city apartments with instant calendars, guests book directly with built-in insurance cover, and we handle multi-currency European payouts.',
      moat:
        'Curated European city inventory, host damage protection, and local customer support appeal to travellers wanting reliable apartment stays across the continent.',
      insight:
        'Business and leisure travellers across Europe increasingly prefer central apartments over cramped hotel rooms; focusing deeply on European standards wins repeat bookings.',
    },
  },
  hailo: {
    oneLiner:
      'A smartphone app where London commuters hail licensed black cabs in two taps with automated card payment.',
    businessModel: '10% driver commission',
    deepDive: {
      solution:
        'Passengers tap their location, our app alerts nearby licensed cabbies via a driver-friendly interface, and fares pay out seamlessly without fumbling for cash.',
      moat:
        'Co-founded with London cab drivers, our deep rapport with licensed fleets and regulators avoids the legal bans threatening unlicensed ride apps.',
      insight:
        'Licensed city taxis already have massive supply and unmatched street knowledge; modernising existing fleets with smartphone dispatch is the fastest path to legal scale.',
    },
  },
  tictail: {
    oneLiner:
      'A free online store builder where independent fashion designers launch shops and join a curated shopping feed.',
    businessModel: 'Freemium -> paid apps & ads',
    deepDive: {
      solution:
        'Indie brands spin up a stylish store for free in minutes, list apparel or home goods, and get discovered by shoppers browsing our social marketplace app.',
      moat:
        'Zero monthly barrier attracts thousands of creative European brands quickly, feeding a unique discovery marketplace that standalone store tools do not offer.',
      insight:
        'Emerging designers struggle both with building a website and getting first traffic; combining free store tools with a built-in discovery feed solves both problems at once.',
    },
  },
  lemonstand: {
    oneLiner:
      'A cloud e-commerce platform where growing online brands build deeply customisable storefronts without managing servers.',
    businessModel: 'Monthly tiered SaaS plans',
    deepDive: {
      solution:
        'Merchants and web agencies customise every checkout step, template, and subscription rule in the cloud while we handle hosting, scaling, and security updates.',
      moat:
        'Developer-level flexibility without self-hosting headaches appeals to ambitious mid-market brands outgrowing rigid cookie-cutter store builders.',
      insight:
        'Fast-growing retail brands hate choosing between rigid beginner tools and costly enterprise suites; a flexible cloud platform built for customisation captures scaling merchants.',
    },
  },
  openpay: {
    oneLiner:
      'A buy-now-pay-later checkout where shoppers split retail, auto, and dental bills into interest-free monthly plans.',
    businessModel: 'Merchant fee + plan fees',
    deepDive: {
      solution:
        'Customers select our instalment plan in-store or online for larger essential purchases, pass instant checks, and repay over several months while merchants get paid upfront.',
      moat:
        'Targeting larger, essential categories like healthcare, auto repair, and home improvement yields higher ticket sizes and lower default risk than impulse fast fashion.',
      insight:
        'Consumers hate high-interest credit cards for unexpected dental or car bills; transparent multi-month plans boost merchant sales across everyday essential services.',
    },
  },
  deremate: {
    oneLiner:
      'A Latin American online auction site where regional buyers and sellers trade electronics, collectibles, and goods.',
    businessModel: 'Listing & transaction fees',
    deepDive: {
      solution:
        'Sellers post items across localised Spanish and Portuguese country portals, buyers bid competitively with user ratings, and regional support helps close trades smoothly.',
      moat:
        'Strong early brand recognition across Argentina, Chile, and Brazil plus deep regional portal partnerships drive rapid buyer and seller signups.',
      insight:
        'Person-to-person online auctions are exploding in the US while Latin America has no local equivalent; capturing regional liquidity early builds a winner-take-most marketplace.',
    },
  },
  easytaxi: {
    oneLiner:
      'A smartphone app where Latin American commuters summon licensed local taxis with driver IDs and live tracking.',
    businessModel: 'Per-ride driver fee',
    deepDive: {
      solution:
        'Passengers request a cab in one tap, nearest verified taxi drivers accept on their phone, and riders see the driver’s photo, plate number, and live arrival route.',
      moat:
        'Rapid multi-country rollout across Latin America’s biggest cities and trusted partnerships with local taxi unions build unmatched street-level density.',
      insight:
        'Street-hailing taxis in Latin American megacities carries serious safety concerns; verifying licensed drivers and tracking rides on smartphones solves an urgent daily need.',
    },
  },
  hopin: {
    oneLiner:
      'An all-in-one virtual event platform where companies host live conferences with stages, booths, and speed networking.',
    businessModel: 'SaaS plans + ticket fee',
    deepDive: {
      solution:
        'Organisers spin up branded online venues in hours with keynote stages, breakout workshops, sponsor booths, and one-click random video networking for thousands of attendees.',
      moat:
        'Replicating the full multi-room feel of an in-person conference inside one browser link beats cobbling together basic webinar and chat tools.',
      insight:
        'Events are shifting online at breakneck speed, yet existing video tools feel flat and passive; recreating hallway networking and expo booths makes virtual conferences worth attending.',
    },
  },
  gorillas: {
    oneLiner:
      'An instant grocery app where urban shoppers order supermarket staples delivered by bike riders in ten minutes.',
    businessModel: 'Retail margin + delivery fee',
    deepDive: {
      solution:
        'Customers order groceries at retail prices, pickers in our neighbourhood micro-warehouses pack bags in two minutes, and salaried e-bike riders deliver within ten minutes.',
      moat:
        'Hyper-dense urban dark stores and employed riders hit ten-minute delivery windows that traditional supermarkets and scheduled vans cannot approach.',
      insight:
        'City dwellers no longer want to plan weekly grocery lists days ahead; delivering everyday essentials faster than walking to the corner shop creates explosive weekly habit.',
    },
  },
  ofo: {
    oneLiner:
      'A dockless bike-share app where city riders scan a QR code to unlock bright yellow bicycles anywhere.',
    businessModel: 'Deposit + per-ride micro-fee',
    deepDive: {
      solution:
        'Commuters spot a parked bicycle on the street, unlock its smart lock via our app, ride straight to their destination, and lock it anywhere legal.',
      moat:
        'Low-cost mass-produced bikes and huge campus-to-city fleet density ensure riders always find a bicycle within a minute’s walk.',
      insight:
        'Government dock-based bike shares fail because stations sit far from real destinations; removing docks turns short metro-to-office hops into effortless mass transit.',
    },
  },
  fiftyfourgene: {
    oneLiner:
      'An African genomics biobank partnering with pharma firms to build diverse genetic datasets for drug discovery.',
    businessModel: 'Pharma data & R&D licences',
    deepDive: {
      solution:
        'We partner with African hospitals to collect consented clinical samples, sequence genomes in our regional labs, and licence de-identified insights to global pharmaceutical researchers.',
      moat:
        'Building ethical hospital networks, cold-chain biobanks, and regulatory trust across Africa creates an irreplaceable genetic dataset no Western lab can easily assemble.',
      insight:
        'Under three percent of global genomic data comes from Africa despite the continent holding humanity’s greatest genetic diversity; closing that gap unlocks breakthrough medicines for everyone.',
    },
  },
};

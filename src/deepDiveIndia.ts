import { DeepDiveData } from './types';

export interface DealContentEntry {
  /** <= 20 words: concrete customer, product, and how they use it (no brand names) */
  oneLiner: string;
  /** Short revenue model for the fact chip */
  businessModel: string;
  /** 3 bubbles (<= 30 words each) pitched from the time of the round, no hindsight */
  deepDive: DeepDiveData;
}

/**
 * Concrete one-liners, business models, and period-accurate Deep Dives
 * for all 39 Indian startups (winners, busts, and twins alike).
 */
export const INDIA_DEAL_CONTENT: Record<string, DealContentEntry> = {
  meesho: {
    oneLiner:
      'An app where homemakers pick clothes from a wholesale catalogue and resell them on WhatsApp for a margin.',
    businessModel: '8–12% commission on orders',
    deepDive: {
      solution:
        'Resellers browse factory catalogues, share product photos in chat groups, add their own margin, and place orders while we handle courier pickup and cash collection.',
      moat:
        'Direct ties with unbranded Surat and Tiruppur factories plus hundreds of thousands of trusted neighbourhood resellers create a distribution loop big portals cannot buy with ads.',
      insight:
        'Small-town shoppers trust a neighbour in a chat group far more than an English e-commerce checkout page, unlocking commerce without burning ad money on customer acquisition.',
    },
  },
  zomato: {
    oneLiner:
      'A city website where diners browse scanned restaurant menus, dish prices, and local reviews before eating out.',
    businessModel: 'Restaurant ad listings',
    deepDive: {
      solution:
        'Our field runners walk into every neighbourhood eatery, photograph paper menus and interiors, digitise every dish price, and publish searchable listings with diner reviews.',
      moat:
        'Keeping thousands of offline paper menus accurate across cities requires a disciplined local operations engine and dense user reviews that become the default dining habit.',
      insight:
        'Office workers spend twenty minutes every lunch hunting for paper menus in desk drawers; owning high-intent dining discovery lets us sell targeted ads directly to restaurateurs.',
    },
  },
  razorpay: {
    oneLiner:
      'A payment gateway where Indian startups paste a few lines of code to accept cards and netbanking.',
    businessModel: '2% fee per transaction',
    deepDive: {
      solution:
        'Merchants upload KYC papers online, integrate our clean API and drop-in checkout widget in an hour, and start accepting cards, wallets, and netbanking immediately.',
      moat:
        'Direct bank integrations, smart payment routing that reduces transaction failures, and developer-first documentation create high switching costs once embedded in a startup checkout.',
      insight:
        'Legacy Indian gateways treat small internet businesses like risky nuisances with month-long paperwork; winning young startups early lets us ride their payment volume as they scale.',
    },
  },
  nykaa: {
    oneLiner:
      'An online beauty store where Indian women buy authentic makeup and skincare sourced straight from global brands.',
    businessModel: 'Retail margin on inventory',
    deepDive: {
      solution:
        'Shoppers watch quick tutorials, pick shade-matched skincare or cosmetics from our inventory-led catalogue, and receive sealed, genuine products shipped from our own warehouses.',
      moat:
        'Direct brand authorisations, temperature-controlled inventory, and beauty advice content earn trust in a category plagued by counterfeits on open discount marketplaces.',
      insight:
        'Indian beauty buyers will pay full price when authenticity is guaranteed; unlike electronics, beauty carries healthy retail margins and high repeat replenishment every quarter.',
    },
  },
  lenskart: {
    oneLiner:
      'An eyewear retailer where shoppers order prescription glasses online or book a home eye test.',
    businessModel: 'Direct-to-consumer product margin',
    deepDive: {
      solution:
        'Customers book a technician for a doorstep eye checkup, try frames virtually or at home, and receive prescription lenses cut in our own robotic workshop.',
      moat:
        'Owning frame design, lens cutting, and doorstep optometrists removes three wholesale middlemen, letting us sell quality eyewear at half of local optical shop prices.',
      insight:
        'Hundreds of millions of Indians need corrective glasses but avoid pricey, intimidating local opticians; standardising eye checks and frame pricing turns eyewear into an everyday purchase.',
    },
  },
  flipkart: {
    oneLiner:
      'An online bookstore where Indian readers order hard-to-find titles and pay cash when our courier arrives.',
    businessModel: 'Retail margin on sales',
    deepDive: {
      solution:
        'Readers search millions of titles, place an order without needing a credit card, and pay cash at their doorstep to our own trained delivery riders.',
      moat:
        'Running our own warehousing, cash-on-delivery reconciliation, and last-mile fleet delivers reliability that third-party Indian couriers cannot match.',
      insight:
        'India does not lack online shoppers—it lacks credit card penetration and reliable delivery; solving cash-on-delivery unlocks trust so we can expand from books into every category.',
    },
  },
  freshworks: {
    oneLiner:
      'Cloud helpdesk software where small business support teams turn customer emails and tweets into trackable tickets.',
    businessModel: 'Monthly per-agent SaaS',
    deepDive: {
      solution:
        'Support teams sign up online, connect their support email and social handles in minutes, assign tickets automatically, and track response times from one clean dashboard.',
      moat:
        'Building in Chennai lets us ship full-featured software at a fraction of US pricing, while self-serve onboarding wins global teams without expensive enterprise sales reps.',
      insight:
        'Global small businesses hate bloated, overpriced helpdesk suites built for Fortune 500 firms; simple cloud tools sold over the web from India can win worldwide.',
    },
  },
  swiggy: {
    oneLiner:
      'A food delivery app where city diners order from nearby restaurants and track a dedicated rider live.',
    businessModel: 'Commission + delivery fee',
    deepDive: {
      solution:
        'Diners pick dishes with no minimum order, our dispatch engine assigns the nearest full-time rider on our payroll, and customers watch live GPS delivery in thirty-five minutes.',
      moat:
        'Operating our own dense neighbourhood rider fleet gives faster delivery times and higher reliability than order-passing apps that leave delivery to busy restaurants.',
      insight:
        'Most great neighbourhood restaurants refuse to manage delivery boys; owning the last-mile logistics lets us unlock exclusive menus and turn food ordering into a daily habit.',
    },
  },
  groww: {
    oneLiner:
      'A mobile app where young salaried Indians start zero-commission mutual fund SIPs in five paperless minutes.',
    businessModel: 'Freemium -> brokerage & add-ons',
    deepDive: {
      solution:
        'Users verify KYC via video on their phone, compare funds in plain language without jargon, and start monthly bank-mandate SIPs directly in zero-commission plans.',
      moat:
        'Clean consumer design, plain-English education content, and organic word-of-mouth bring first-time investors at a fraction of what legacy brokerages pay relationship managers.',
      insight:
        'Millions of young Indians leave savings idle in bank accounts because broker portals feel intimidating; stripping away commissions and jargon makes investing as easy as shopping.',
    },
  },
  postman: {
    oneLiner:
      'A desktop and browser tool where software engineers build, test, and share API requests with teammates.',
    businessModel: 'Per-seat team SaaS',
    deepDive: {
      solution:
        'Developers enter an API endpoint, inspect structured responses, save reusable test collections, and sync entire workspace folders across their engineering team in one click.',
      moat:
        'Hundreds of thousands of developers already rely on our free tool daily, creating bottoms-up adoption inside companies that converts naturally into paid team collaboration plans.',
      insight:
        'Modern software is shifting to microservices and APIs, yet engineers still debug endpoints with clunky command-line scripts; owning the developer workflow opens a massive enterprise tool market.',
    },
  },
  urbancompany: {
    oneLiner:
      'An app where urban households book vetted plumbers, electricians, and salon technicians at fixed upfront prices.',
    businessModel: '15–20% booking commission',
    deepDive: {
      solution:
        'Households pick a service slot at transparent rates, we dispatch a background-checked professional trained in our standards, and payment settles digitally after job sign-off.',
      moat:
        'Standardised training kits, strict quality ratings, and high technician earnings build a reliable supply network that unorganised classifieds directories cannot replicate.',
      insight:
        'Finding a trustworthy technician in Indian cities is pure guesswork; controlling training and pricing turns frustrating one-off repairs into high-repeat household services.',
    },
  },
  ola: {
    oneLiner:
      'A mobile app where city commuters book metered taxis on demand with transparent fares and live tracking.',
    businessModel: '15–20% ride commission',
    deepDive: {
      solution:
        'Riders tap their pickup pin, our dispatch system routes the closest partner cab driver, and the trip ends with an automated metered bill.',
      moat:
        'Dense driver supply across Indian metros cuts pickup wait times, which attracts more riders and keeps partner drivers earning more per shift than street hailing.',
      insight:
        'Urban Indians hate haggling with reluctant taxi operators and unreliable travel agencies; mobile GPS dispatch brings dependable point-to-point transport without owning a fleet.',
    },
  },
  shop101: {
    oneLiner:
      'An app where home entrepreneurs launch a mini online store and share catalogues with courier pickup included.',
    businessModel: '8–12% commission on orders',
    deepDive: {
      solution:
        'Sellers pick trending apparel from our supplier network, publish a personal web link to share on social apps, and let us handle shipping and cash payouts.',
      moat:
        'Combining instant branded storefronts with automated courier pickup and weekly bank payouts locks in ambitious small-town sellers who want their own online shop identity.',
      insight:
        'Millions of micro-entrepreneurs already sell informally through phone contacts; giving them ready inventory, a clean store link, and logistics turns side hustles into steady businesses.',
    },
  },
  bulbul: {
    oneLiner:
      'A vernacular shopping app where small-town buyers watch live video product demos and buy during the stream.',
    businessModel: '12–15% marketplace commission',
    deepDive: {
      solution:
        'Regional hosts demonstrate gadgets, beauty items, and kitchenware live in Hindi and local languages while viewers ask questions in chat and tap to order immediately.',
      moat:
        'Trained regional hosts, interactive video streaming built for slow 4G networks, and curated impulse goods build entertainment-led repeat visits that static catalogues miss.',
      insight:
        'First-time internet buyers in smaller Indian towns struggle to trust text descriptions; live video mirrors the reassurance of a friendly neighbourhood shopkeeper showing an item.',
    },
  },
  burrp: {
    oneLiner:
      'A local city guide where urban diners read crowdsourced reviews, menus, and ratings for nearby restaurants.',
    businessModel: 'Local business display ads',
    deepDive: {
      solution:
        'Users pick their neighbourhood, browse community-written reviews, ratings, and restaurant details, and shortlist places for dinner, drinks, or weekend outings.',
      moat:
        'An early community of passionate city foodies writing detailed local reviews builds deep search-engine authority across India’s top metro neighbourhoods.',
      insight:
        'Young urban professionals are eating out more than ever but rely on scattered word-of-mouth; aggregating hyperlocal lifestyle reviews creates the prime digital billboard for city merchants.',
    },
  },
  tinyowl: {
    oneLiner:
      'A mobile food ordering app where diners pick dishes from nearby restaurants and pay right on their phone.',
    businessModel: '10–15% restaurant commission',
    deepDive: {
      solution:
        'Hungry customers open the app, browse location-filtered menus from nearby kitchens, place cashless or cash orders in three taps, and get live order confirmation.',
      moat:
        'Deep integration with neighbourhood restaurants and a sleek mobile-first ordering flow capture young smartphone diners far faster than desktop websites.',
      insight:
        'Food ordering is shifting straight from phone calls to smartphones; building a lean, app-only marketplace without heavy fleet overhead lets us expand rapidly across cities.',
    },
  },
  dazo: {
    oneLiner:
      'A meal app where office workers order rotating chef-cooked lunches delivered hot in under thirty minutes.',
    businessModel: 'Margin on curated meals',
    deepDive: {
      solution:
        'Customers choose from a short daily menu crafted with partner chefs, tap once to order, and receive chilled or hot meals via pre-positioned neighbourhood runners.',
      moat:
        'Curating a tight, high-quality daily menu simplifies kitchen prep and enables batch dispatch, delivering restaurant-grade taste much faster than sprawling marketplaces.',
      insight:
        'Busy professionals waste fifteen minutes scrolling endless menus only to get soggy food; offering five great daily dishes solves decision fatigue and speeds up delivery.',
    },
  },
  housejoy: {
    oneLiner:
      'An on-demand app where homeowners book verified cleaners, appliance repair technicians, and beauty services at home.',
    businessModel: '15–20% service commission',
    deepDive: {
      solution:
        'Homeowners select a repair, cleaning, or grooming package, pick an appointment window, and our operations team dispatches a vetted local partner with standardised pricing.',
      moat:
        'Fast multi-city coverage across high-frequency household categories plus in-house quality audits build a one-stop home-maintenance brand for busy urban families.',
      insight:
        'Indian households spend heavily on recurring home upkeep yet rely on unreliable local referrals; aggregating supply under one trusted mobile brand captures huge repeat demand.',
    },
  },
  snapdeal: {
    oneLiner:
      'A discount marketplace where bargain hunters buy daily deals and low-priced goods from local Indian merchants.',
    businessModel: '8–15% seller commission',
    deepDive: {
      solution:
        'Merchants list discounted vouchers and value merchandise on our platform, shoppers browse flash offers, and we coordinate fulfilment across a nationwide seller base.',
      moat:
        'An asset-light marketplace model onboarding thousands of regional sellers scales catalogue breadth rapidly without tying up capital in warehouses and owned inventory.',
      insight:
        'Value-conscious Indian shoppers respond powerfully to deals and bargains; starting with local offers builds a huge buyer base ready to buy physical goods online.',
    },
  },
  shopclues: {
    oneLiner:
      'An online bazaar where small-town shoppers buy unbranded apparel and gadgets straight from wholesale merchants.',
    businessModel: '7–12% merchant commission',
    deepDive: {
      solution:
        'Regional wholesalers upload unbranded catalogues with simple tools, budget shoppers compare low-cost items, and regional couriers deliver cash-on-delivery orders to Tier-2 and Tier-3 towns.',
      moat:
        'Focusing on India’s massive unbranded wholesale market gives us unique low-price inventory and merchant relationships that brand-focused metro portals ignore.',
      insight:
        'Over eighty percent of Indian retail is unbranded bazaar goods; bringing regional wholesale markets online unlocks price-sensitive shoppers outside the big metros.',
    },
  },
  violetbag: {
    oneLiner:
      'An online beauty shop where women browse curated skincare, makeup, and fragrance brands delivered across India.',
    businessModel: 'Retail margin on cosmetics',
    deepDive: {
      solution:
        'Shoppers filter cosmetics by skin type and brand, read ingredient notes, and order genuine beauty products delivered directly to cities where department stores lack stock.',
      moat:
        'Focused beauty curation, brand partnerships, and personalised product recommendations drive higher cart conversion than cluttered general e-commerce sites.',
      insight:
        'Women outside major metros want branded skincare and makeup but have no local access; a dedicated beauty e-tailer captures loyal repeat buyers with strong gross margins.',
    },
  },
  fabbag: {
    oneLiner:
      'A monthly subscription box where women pay to receive curated trial-size makeup and skincare samples at home.',
    businessModel: 'Monthly box subscription',
    deepDive: {
      solution:
        'Subscribers fill out a quick beauty profile, receive a curated pouch of four to five branded sample products each month, and can buy full sizes they love.',
      moat:
        'Brands pay or supply samples cheaply for targeted discovery, while recurring monthly subscriptions give us predictable cash flow and rich skin-profile data.',
      insight:
        'Indian women hesitate to buy pricey full-size cosmetics online without trying shades first; low-cost monthly trial boxes remove risk and build a loyal beauty community.',
    },
  },
  freecultr: {
    oneLiner:
      'An online casualwear brand where young professionals buy in-house designed shirts and tees without retail markups.',
    businessModel: 'Direct-to-consumer apparel margin',
    deepDive: {
      solution:
        'Our design team creates seasonal casualwear collections, manufactures directly with export-grade factories, and sells online with easy exchanges and doorstep delivery.',
      moat:
        'Controlling design, fabric sourcing, and direct online distribution lets us offer mall-brand quality at sharp prices while capturing full retail margins.',
      insight:
        'Young urban Indians want stylish everyday basics without paying mall rents baked into foreign brands; an internet-first label can build national reach without opening stores.',
    },
  },
  kayako: {
    oneLiner:
      'Customer support software where businesses track client emails, live chats, and help tickets in one inbox.',
    businessModel: 'Per-agent software licences',
    deepDive: {
      solution:
        'Companies deploy our helpdesk on their servers or our cloud, route customer emails and live website chats into shared queues, and resolve issues with built-in knowledge bases.',
      moat:
        'A mature, feature-rich product trusted by thousands of global companies and a profitable engineering base in India create strong retention and word-of-mouth referrals.',
      insight:
        'Growing online businesses drown in shared email inboxes as soon as support volume picks up; offering an all-in-one chat and ticketing suite wins global SMBs profitably.',
    },
  },
  goalwise: {
    oneLiner:
      'An online wealth platform where salaried Indians invest in recommended mutual funds tied to specific life goals.',
    businessModel: 'Mutual fund trail commission',
    deepDive: {
      solution:
        'Users pick goals like retirement or a home down payment, our algorithm selects a diversified mutual fund basket, and automated monthly SIPs rebalance as goals approach.',
      moat:
        'Algorithmic fund selection, automated portfolio rebalancing, and goal-tracking reminders keep retail investors disciplined through market swings, driving long-term assets under management.',
      insight:
        'Salaried Indians want to invest beyond fixed deposits but get paralysed by hundreds of mutual fund schemes; wrapping funds around simple life goals drives steady SIP adoption.',
    },
  },
  orowealth: {
    oneLiner:
      'A direct mutual fund platform where retail investors buy commission-free plans and track all holdings in one dashboard.',
    businessModel: 'Flat advisory subscription fee',
    deepDive: {
      solution:
        'Investors link their existing statements, see hidden distributor commissions they are losing, and switch seamlessly into zero-commission direct mutual funds with automated tracking.',
      moat:
        'Transparent flat-fee pricing and one-click switching from regular to direct funds appeal strongly to financially aware investors seeking higher long-term compounding.',
      insight:
        'Most Indian investors do not realise distributor commissions quietly eat one percent of returns every year; exposing that leakage creates an immediate hook for direct investing.',
    },
  },
  finomena: {
    oneLiner:
      'A lending app where college students and young earners get small EMI loans for phones and laptops.',
    businessModel: 'Interest spread on loans',
    deepDive: {
      solution:
        'Young applicants link their phone, college, and digital footprint data, our underwriting model scores creditworthiness in minutes, and approved buyers split gadget purchases into monthly instalments.',
      moat:
        'Proprietary alternative-data scoring models built for thin-file borrowers unlock a massive young demographic that traditional credit bureaus automatically reject.',
      insight:
        'Students and early-career earners have no credit scores yet represent India’s biggest future borrowers; underwriting them with smartphone data captures lifelong financial customers early.',
    },
  },
  chillr: {
    oneLiner:
      'A mobile banking app where users send money directly between Indian bank accounts using only phone contacts.',
    businessModel: 'Bank fee & merchant share',
    deepDive: {
      solution:
        'Users link their partner bank account once, pick any friend from their phonebook, enter a secure MPIN, and transfer money instantly over IMPS rails without wallet top-ups.',
      moat:
        'Direct multi-bank partnerships and instant bank-to-bank settlement remove the friction and limits of prepaid digital wallets.',
      insight:
        'Indians hate parking cash in closed prepaid wallets and typing long bank account numbers; linking phone contacts directly to bank accounts makes everyday mobile transfers effortless.',
    },
  },
  peppertap: {
    oneLiner:
      'A hyperlocal grocery app where shoppers order daily staples picked from nearby supermarkets and delivered in two hours.',
    businessModel: 'Retailer margin + delivery fee',
    deepDive: {
      solution:
        'Shoppers browse real-time neighbourhood supermarket inventory, place a basket order, and our in-store pickers hand packed bags to riders for fast two-hour doorstep delivery.',
      moat:
        'Partnering with existing local supermarkets instead of building costly warehouses lets us launch new cities in weeks with zero inventory spoilage.',
      insight:
        'Indian families buy groceries frequently in smaller top-up baskets; tapping nearby store shelves beats distant warehouses on both speed and capital efficiency.',
    },
  },
  dunzo: {
    oneLiner:
      'A chat-based errand app where busy city residents send local runners to pick up or deliver anything.',
    businessModel: 'Delivery fee + merchant cut',
    deepDive: {
      solution:
        'Users type a task—forgotten keys, medicines, or groceries—our system matches a nearby two-wheeler runner who buys or collects the item and drops it within forty-five minutes.',
      moat:
        'High-frequency multi-category tasks keep runners busy all day across every hour, improving fleet utilisation compared to meal-only delivery apps that peak twice daily.',
      insight:
        'Urban traffic turns a simple ten-minute errand into an hour-long chore; automating everyday city tasks on demand creates intense weekly habit and organic referrals.',
    },
  },
  gomechanic: {
    oneLiner:
      'An app where car owners book transparent, standardised servicing at vetted neighbourhood workshops for half dealer prices.',
    businessModel: 'Spare parts + service margin',
    deepDive: {
      solution:
        'Car owners book a service package online, our partner workshop picks up the car, uses genuine centrally sourced spare parts, and returns it with an upfront digital bill.',
      moat:
        'Centralised spare-parts procurement and branded neighbourhood garages combine dealer-grade trust with local workshop convenience and much lower overhead.',
      insight:
        'Once warranties expire, Indian car owners dread overpriced authorised dealers yet distrust opaque roadside mechanics; standardising local garages unlocks a huge aftermarket.',
    },
  },
  byjus: {
    oneLiner:
      'A mobile learning app where school students watch animated video lessons and take adaptive practice tests.',
    businessModel: 'Annual course subscriptions',
    deepDive: {
      solution:
        'Students download free visual math and science lessons taught by star teachers, then parents subscribe to full-year personalised tablet or app courses with mentor check-ins.',
      moat:
        'Rich animated curriculum mapped to Indian school boards, strong parent-facing sales conversion, and high brand recall make it hard for generic video sites to compete.',
      insight:
        'Indian parents spend heavily on after-school tuition yet good teachers are scarce outside top cities; visual mobile lessons bring top-tier coaching to every household.',
    },
  },
  hike: {
    oneLiner:
      'A youth messaging app where Indian friends chat with regional stickers, privacy modes, and free offline SMS.',
    businessModel: 'Freemium -> stickers & services',
    deepDive: {
      solution:
        'Friends message over data with expressive Indian-language stickers, hide private chats behind a PIN, and seamlessly fall back to free SMS when recipients are offline.',
      moat:
        'Hyperlocal cultural stickers, offline messaging for patchy 2G networks, and youth-focused privacy features build viral college-campus adoption.',
      insight:
        'Global chat apps ignore patchy Indian data networks and local humour; tailoring messaging to young Indian smartphone users can win the country’s primary social graph.',
    },
  },
  stayzilla: {
    oneLiner:
      'A booking site where budget travellers reserve verified homestays, lodges, and guesthouses across small Indian towns.',
    businessModel: '12–18% booking commission',
    deepDive: {
      solution:
        'Travellers search affordable rooms across hundreds of towns, view verified photos and amenities, and book instantly with local hosts who manage availability via our mobile app.',
      moat:
        'Deep inventory across Tier-2 and Tier-3 towns and direct host onboarding capture the underserved budget travel market that luxury hotel portals overlook.',
      insight:
        'Most domestic travel in India happens for family visits, pilgrimages, and work in smaller towns where branded hotels barely exist; organising alternate stays unlocks huge volume.',
    },
  },
  housing: {
    oneLiner:
      'A map-based rental portal where city tenants browse broker-free homes with verified photos and neighbourhood scores.',
    businessModel: 'Listing & lead subscriptions',
    deepDive: {
      solution:
        'Our field teams photograph apartments and verify exact coordinates, letting renters explore an interactive map with commute times, rent filters, and genuine room pictures.',
      moat:
        'Physically verified data and clean map search solve the fake-listing spam that plagues legacy Indian property classifieds.',
      insight:
        'House hunting in Indian cities is broken by fake ads and wasted visits; investing upfront in verified photos and map accuracy makes us the first stop for renters.',
    },
  },
  zopnow: {
    oneLiner:
      'An online supermarket where city families order groceries and receive delivery in chosen three-hour slots.',
    businessModel: 'Retail margin + delivery fee',
    deepDive: {
      solution:
        'Shoppers pick staples and fresh produce from our app, choose a convenient three-hour delivery window, and receive orders fulfilled via local dark stores and partner supermarkets.',
      moat:
        'Slot-based route optimisation and tight local fulfilment partnerships keep delivery costs predictable while offering reliable same-day convenience.',
      insight:
        'Dual-income urban families hate spending Sunday afternoons in crowded supermarket queues; dependable three-hour grocery delivery turns monthly staples into sticky repeat orders.',
    },
  },
  voonik: {
    oneLiner:
      'A mobile fashion marketplace where budget-conscious women shop personalised ethnic and western wear from local boutiques.',
    businessModel: '15–20% seller commission',
    deepDive: {
      solution:
        'Shoppers answer quick style and body-type prompts, receive a tailored feed of affordable outfits from thousands of Indian sellers, and order with cash-on-delivery.',
      moat:
        'Personalised stylist feeds and an inventory-light network of affordable regional sellers offer massive variety without warehousing risk.',
      insight:
        'Women outside metros want trendy ethnic and casual fashion under ₹500, a segment ignored by premium portals; personalised discovery makes browsing huge unbranded catalogues easy.',
    },
  },
  koo: {
    oneLiner:
      'A microblogging app where Indian users post and read short updates in Kannada, Hindi, and regional languages.',
    businessModel: 'Promoted posts & local ads',
    deepDive: {
      solution:
        'Users pick their preferred Indian language, follow regional leaders, journalists, and neighbours, and share text, audio, or video updates with built-in vernacular keyboards.',
      moat:
        'Native regional-language feeds, vernacular voice-to-text tools, and early adoption by Indian public figures create local communities underserved by English-first social networks.',
      insight:
        'Over eighty percent of India prefers communicating in regional tongues rather than English; building a vernacular-first public town square unlocks hundreds of millions of new voices.',
    },
  },
  frontrow: {
    oneLiner:
      'A mobile app where learners take video courses and join communities led by Indian musicians, comics, and cricketers.',
    businessModel: 'Course fees & memberships',
    deepDive: {
      solution:
        'Hobbyists buy structured video classes taught by celebrated Indian artists, submit practice clips for peer feedback, and join live workshops inside category communities.',
      moat:
        'Exclusive celebrity-instructor contracts paired with active peer communities create engaging, culturally rooted learning that generic foreign course sites cannot match.',
      insight:
        'Young Indians are eager to learn creative passions like rap, comedy, and cricket beyond academic exams; famous local mentors make paying for online hobby courses aspirational.',
    },
  },
};

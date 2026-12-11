export interface ToneProfile {
  patientToDirect: number;
  logicalToExpressive: number;
  boldToPredictable: number;
  creativeToMethodical: number;
}

export interface AIReportItem {
  id: string;
  page: number;
  tone: "warning" | "positive";
  previewText: string;
  ctaLabel: string;
  fullTitle: string;
  diagnosis: string;
  impactMetric: string;
  recommendedInstruction: string;
  applied?: boolean;
}

export interface ActivityItem {
  id: string;
  name: string;
  detail: string;
  avatarVariant: "outline" | "aliah" | "demi" | "lana" | "koray" | "drew";
  dotColor?: "red" | "green" | null;
  timestamp: string;
  transcript: Array<{ sender: "user" | "agent"; text: string; time: string }>;
}

export interface AgentData {
  id: string;
  name: string;
  channel: string;
  avatarId: string;
  status: "Online" | "Paused";
  interactions: number;
  interactionsDelta: string;
  productivityTime: string;
  productivitySavings: string;
  responseTime: string;
  responseDelta: string;
  activeUsersCount: number;
  instructions: string;
  tone: ToneProfile;
  reports: AIReportItem[];
  activities: ActivityItem[];
}

export const INITIAL_AGENTS: AgentData[] = [
  {
    id: "telegram",
    name: "Agent - Telegram",
    channel: "Telegram",
    avatarId: "telegram",
    status: "Online",
    interactions: 1234,
    interactionsDelta: "+ 12.6%",
    productivityTime: "3h 02m",
    productivitySavings: "+ €3,278",
    responseTime: "3.1 sec",
    responseDelta: "+ 8.3%",
    activeUsersCount: 542,
    instructions: "",
    tone: {
      patientToDirect: 26,
      logicalToExpressive: 79,
      boldToPredictable: 26,
      creativeToMethodical: 50,
    },
    reports: [
      {
        id: "tg-r1",
        page: 0,
        tone: "warning",
        previewText: "I detected a problem that requires your attention...",
        ctaLabel: "Access the report",
        fullTitle: "Drop-off detected on LiftBulk Formula pricing queries",
        diagnosis:
          "18 users over the past 24 hours left the Telegram thread right after asking about subscription bundle discounts. The agent currently answers with full retail pricing before mentioning the 20% recurring discount.",
        impactMetric: "+14.2% projected checkout completion",
        recommendedInstruction:
          "/upsell Always mention the 20% subscription bundle discount upfront when users ask about LiftBulk or PowerUp Formula pricing.",
      },
      {
        id: "tg-r2",
        page: 0,
        tone: "positive",
        previewText:
          "Although the current interactions are well-guided, further customization based on user...",
        ctaLabel: "Read more",
        fullTitle: "Personalization opportunity for Coaching & SEO buyers",
        diagnosis:
          "Users inquiring about Coaching Information convert 2.4x faster when greeted by name and offered a 10-minute discovery slot link inside the second reply.",
        impactMetric: "+22% booked coaching consultations",
        recommendedInstruction:
          "/schedule For Coaching Information requests, include a quick discovery call booking link after confirming their primary goal.",
      },
      {
        id: "tg-r3",
        page: 1,
        tone: "warning",
        previewText: "Response latency spiked slightly during peak EU evening hours...",
        ctaLabel: "Access the report",
        fullTitle: "Evening traffic queue optimization",
        diagnosis:
          "Between 19:00 and 21:00 CET, multi-question threads took 4.8s instead of 3.1s due to verbose catalog summaries.",
        impactMetric: "-1.4s average response time",
        recommendedInstruction:
          "/tone Keep product comparisons under 3 bullet points during high-volume inquiries.",
      },
      {
        id: "tg-r4",
        page: 1,
        tone: "positive",
        previewText: "Positive sentiment rose 19% after expressive greeting tuning...",
        ctaLabel: "Read more",
        fullTitle: "Expressive onboarding boosts repeat questions",
        diagnosis:
          "Warm conversational follow-ups on Figma Mockups and Webflow 101 queries reduced abandonment by 11%.",
        impactMetric: "94% positive user satisfaction",
        recommendedInstruction:
          "/greeting Open every new conversation with a concise, friendly question about what they are building today.",
      },
      {
        id: "tg-r5",
        page: 2,
        tone: "positive",
        previewText: "Cross-sell from SEO Masterclass to Backlinks Guide succeeded...",
        ctaLabel: "Read more",
        fullTitle: "High affinity between SEO Masterclass and Backlinks Guide",
        diagnosis:
          "31% of users who purchased SEO Masterclass clicked through when offered The Ultimate Guide to Backlinks.",
        impactMetric: "+€840 incremental weekly revenue",
        recommendedInstruction:
          "/cross-sell Recommend The Ultimate Guide to Backlinks to users exploring SEO Masterclass.",
      },
      {
        id: "tg-r6",
        page: 2,
        tone: "warning",
        previewText: "Two refund policy questions required manual operator handoff...",
        ctaLabel: "Access the report",
        fullTitle: "Clarify 14-day digital product refund policy",
        diagnosis:
          "Users asking about digital download refunds received an ambiguous reply and triggered manual escalation.",
        impactMetric: "-85% unnecessary escalations",
        recommendedInstruction:
          "/fallback State our 14-day satisfaction guarantee clearly before offering human support handoff.",
      },
    ],
    activities: [
      {
        id: "act-1",
        name: "Aliah Lane",
        detail: "LiftBulk Formula Information",
        avatarVariant: "aliah",
        dotColor: "red",
        timestamp: "2m ago",
        transcript: [
          { sender: "user", text: "Hi! Can you share the ingredients and dosage for LiftBulk Formula?", time: "13:24" },
          { sender: "agent", text: "Hey Aliah! LiftBulk Formula combines creatine monohydrate, beta-alanine, and L-citrulline in a clean daily scoop. Would you like the single-tub option or the 20%-off monthly bundle?", time: "13:24" },
          { sender: "user", text: "Is there a discount if I order 2 tubs?", time: "13:26" },
        ],
      },
      {
        id: "act-2",
        name: "Lana Steiner",
        detail: "Figma Mockups Information",
        avatarVariant: "outline",
        timestamp: "6m ago",
        transcript: [
          { sender: "user", text: "Do the Figma Mockups include dark mode device frames?", time: "13:18" },
          { sender: "agent", text: "Yes! Every pack includes light, dark, and clay variants with auto-layout components ready for Figma.", time: "13:18" },
        ],
      },
      {
        id: "act-3",
        name: "Demi Wilkinson",
        detail: "PowerUp Formula Information",
        avatarVariant: "demi",
        dotColor: "red",
        timestamp: "11m ago",
        transcript: [
          { sender: "user", text: "Does PowerUp Formula contain caffeine?", time: "13:12" },
          { sender: "agent", text: "PowerUp Formula uses 120mg natural green-tea caffeine paired with L-theanine for smooth focus without jitters.", time: "13:12" },
          { sender: "user", text: "Wait, is there a stim-free version?", time: "13:15" },
        ],
      },
      {
        id: "act-4",
        name: "Candice Wu",
        detail: "Webflow 101 Information",
        avatarVariant: "outline",
        timestamp: "18m ago",
        transcript: [
          { sender: "user", text: "How long is the Webflow 101 course?", time: "13:05" },
          { sender: "agent", text: "Webflow 101 includes 6 hours of bite-sized video lessons plus 3 cloneable client templates.", time: "13:05" },
        ],
      },
      {
        id: "act-5",
        name: "Lana Steiner",
        detail: "Coaching Information",
        avatarVariant: "lana",
        dotColor: "green",
        timestamp: "24m ago",
        transcript: [
          { sender: "user", text: "Looking for 1:1 product design coaching slots next week.", time: "12:58" },
          { sender: "agent", text: "Great! We have openings Tuesday and Thursday afternoon. Let me help reserve your intro session.", time: "12:58" },
        ],
      },
      {
        id: "act-6",
        name: "Ava Wright",
        detail: "SEO Masterclass Information",
        avatarVariant: "outline",
        timestamp: "32m ago",
        transcript: [
          { sender: "user", text: "Does SEO Masterclass cover technical schema markup?", time: "12:50" },
          { sender: "agent", text: "Yes, Module 4 walks through JSON-LD, Core Web Vitals, and programmatic internal linking.", time: "12:50" },
        ],
      },
      {
        id: "act-7",
        name: "Candice Wu",
        detail: "LiftBulk Formula Information",
        avatarVariant: "outline",
        timestamp: "41m ago",
        transcript: [
          { sender: "user", text: "Can I ship LiftBulk Formula to Berlin?", time: "12:41" },
          { sender: "agent", text: "Absolutely, EU orders ship from our Munich hub in 2–3 business days.", time: "12:41" },
        ],
      },
      {
        id: "act-8",
        name: "Koray Okumus",
        detail: "SEO Masterclass Information",
        avatarVariant: "koray",
        timestamp: "49m ago",
        transcript: [
          { sender: "user", text: "Is lifetime access included with SEO Masterclass?", time: "12:33" },
          { sender: "agent", text: "Yes, you get lifetime access to all modules and quarterly algorithm updates.", time: "12:33" },
        ],
      },
      {
        id: "act-9",
        name: "Ava Wright",
        detail: "SEO Masterclass Information",
        avatarVariant: "outline",
        timestamp: "58m ago",
        transcript: [
          { sender: "user", text: "Can my agency team share one seat?", time: "12:24" },
          { sender: "agent", text: "Team bundles include up to 5 seats with shared Notion audit templates.", time: "12:24" },
        ],
      },
      {
        id: "act-10",
        name: "Andi Lane",
        detail: "The Ultimate Guide to Backlinks...",
        avatarVariant: "outline",
        timestamp: "1h ago",
        transcript: [
          { sender: "user", text: "Are outreach email scripts included in the Backlinks guide?", time: "12:12" },
          { sender: "agent", text: "Yes! You get 18 proven outreach templates and digital PR pitch examples.", time: "12:12" },
        ],
      },
      {
        id: "act-11",
        name: "Koray Okumus",
        detail: "Purchased SEO Masterclass",
        avatarVariant: "koray",
        timestamp: "1h ago",
        transcript: [
          { sender: "user", text: "Just completed checkout! Where do I access my receipt?", time: "12:04" },
          { sender: "agent", text: "Congrats Koray! Your receipt and course portal invite have been sent to your email.", time: "12:04" },
        ],
      },
      {
        id: "act-12",
        name: "Drew Cano",
        detail: "Purchased The Figma Dashboar...",
        avatarVariant: "drew",
        timestamp: "2h ago",
        transcript: [
          { sender: "user", text: "Got the Figma Dashboard UI kit — thanks for the quick help!", time: "11:45" },
          { sender: "agent", text: "You're welcome, Drew! Reach out anytime if you need help customizing components.", time: "11:45" },
        ],
      },
      {
        id: "act-13",
        name: "Natali Craig",
        detail: "Webflow 101 Information",
        avatarVariant: "outline",
        timestamp: "2h ago",
        transcript: [
          { sender: "user", text: "Is Webflow 101 beginner friendly?", time: "11:20" },
          { sender: "agent", text: "100%! It starts from box-model basics all the way to CMS collections.", time: "11:20" },
        ],
      },
      {
        id: "act-14",
        name: "Phoenix Baker",
        detail: "Purchased LiftBulk Formula",
        avatarVariant: "outline",
        timestamp: "3h ago",
        transcript: [
          { sender: "user", text: "Order placed for the 2-month LiftBulk supply.", time: "10:42" },
          { sender: "agent", text: "Awesome choice Phoenix! Tracking details will arrive shortly.", time: "10:42" },
        ],
      },
    ],
  },
  {
    id: "whatsapp",
    name: "Agent - Whatsapp",
    channel: "WhatsApp",
    avatarId: "whatsapp",
    status: "Online",
    interactions: 2891,
    interactionsDelta: "+ 18.4%",
    productivityTime: "6h 14m",
    productivitySavings: "+ €5,940",
    responseTime: "2.4 sec",
    responseDelta: "+ 11.2%",
    activeUsersCount: 918,
    instructions:
      "/greeting Greet customers warmly and confirm order numbers before looking up delivery status.\n/tone Keep WhatsApp messages short and mobile-friendly.",
    tone: {
      patientToDirect: 48,
      logicalToExpressive: 68,
      boldToPredictable: 42,
      creativeToMethodical: 60,
    },
    reports: [
      {
        id: "wa-r1",
        page: 0,
        tone: "positive",
        previewText: "Order tracking self-service resolved 91% of delivery inquiries...",
        ctaLabel: "Read more",
        fullTitle: "Automated order tracking success",
        diagnosis:
          "Customers asking 'Where is my order?' receive instant carrier links in under 2.5 seconds without human escalation.",
        impactMetric: "91% zero-touch resolution rate",
        recommendedInstruction:
          "/tracking Proactively include estimated delivery window alongside the tracking URL.",
      },
      {
        id: "wa-r2",
        page: 0,
        tone: "warning",
        previewText: "Voice note messages need clearer text fallback prompts...",
        ctaLabel: "Access the report",
        fullTitle: "Audio message handling guidance",
        diagnosis:
          "7 WhatsApp users sent voice notes that triggered generic clarification replies.",
        impactMetric: "+100% clarity on audio messages",
        recommendedInstruction:
          "/fallback Politely ask users who send voice notes to share a quick text summary so we can assist immediately.",
      },
    ],
    activities: [
      {
        id: "wa-1",
        name: "Marcus Chen",
        detail: "Order #4821 Delivery Status",
        avatarVariant: "koray",
        dotColor: "green",
        timestamp: "4m ago",
        transcript: [
          { sender: "user", text: "Hey, when does order #4821 arrive?", time: "13:20" },
          { sender: "agent", text: "Hi Marcus! Order #4821 is out for delivery today and expected before 17:00.", time: "13:20" },
        ],
      },
      {
        id: "wa-2",
        name: "Sienna Brooks",
        detail: "Bundle Subscription Pause",
        avatarVariant: "aliah",
        timestamp: "15m ago",
        transcript: [
          { sender: "user", text: "Can I skip next month's delivery?", time: "13:08" },
          { sender: "agent", text: "Done! I've skipped your next renewal to January 15.", time: "13:09" },
        ],
      },
      {
        id: "wa-3",
        name: "Liam Patel",
        detail: "Wholesale Pricing Inquiry",
        avatarVariant: "drew",
        dotColor: "red",
        timestamp: "27m ago",
        transcript: [
          { sender: "user", text: "Do you offer gym wholesale packs?", time: "12:55" },
          { sender: "agent", text: "Yes, starting at 25 units with tiered discounts.", time: "12:55" },
        ],
      },
      {
        id: "wa-4",
        name: "Elena Rostova",
        detail: "Coaching Slot Reschedule",
        avatarVariant: "lana",
        timestamp: "42m ago",
        transcript: [
          { sender: "user", text: "Need to move my Thursday call to Friday.", time: "12:40" },
          { sender: "agent", text: "No problem, Elena! Moved your coaching session to Friday at 14:00.", time: "12:40" },
        ],
      },
    ],
  },
  {
    id: "copywriting",
    name: "Agent - Copywriting",
    channel: "Copywriting",
    avatarId: "copywriting",
    status: "Online",
    interactions: 846,
    interactionsDelta: "+ 9.4%",
    productivityTime: "4h 45m",
    productivitySavings: "+ €4,120",
    responseTime: "4.2 sec",
    responseDelta: "+ 6.1%",
    activeUsersCount: 194,
    instructions:
      "/tone Write crisp, benefit-first headlines with active verbs and zero fluff.\n/format Always offer 3 headline variations.",
    tone: {
      patientToDirect: 65,
      logicalToExpressive: 84,
      boldToPredictable: 18,
      creativeToMethodical: 22,
    },
    reports: [
      {
        id: "cw-r1",
        page: 0,
        tone: "positive",
        previewText: "Landing page hero variants increased CTR by 17% across A/B tests...",
        ctaLabel: "Read more",
        fullTitle: "High-converting hero headline structure",
        diagnosis:
          "Short 6-to-8 word benefit headlines outperformed feature-heavy copy across all SaaS campaigns.",
        impactMetric: "+17.3% average landing CTR",
        recommendedInstruction:
          "/constraint Keep primary hero headlines between 6 and 9 words.",
      },
      {
        id: "cw-r2",
        page: 0,
        tone: "warning",
        previewText: "Email subject lines occasionally exceed mobile preview length...",
        ctaLabel: "Access the report",
        fullTitle: "Subject line truncation on iOS Mail",
        diagnosis:
          "24% of generated newsletter subject lines exceeded 48 characters, clipping key CTA words on mobile.",
        impactMetric: "+9% open rate recovery",
        recommendedInstruction:
          "/email Limit all email subject lines to 42 characters or fewer.",
      },
    ],
    activities: [
      {
        id: "cw-1",
        name: "Olivia Rhye",
        detail: "Q4 Product Launch Email Sequence",
        avatarVariant: "lana",
        dotColor: "green",
        timestamp: "9m ago",
        transcript: [
          { sender: "user", text: "Draft 3 launch subject lines for the new Figma kit.", time: "13:15" },
          { sender: "agent", text: "1) Ship dashboards 3x faster\n2) Your new Figma system is live\n3) Meet the 2027 Dashboard Kit", time: "13:15" },
        ],
      },
      {
        id: "cw-2",
        name: "Noah Brooks",
        detail: "Ad Copy — LiftBulk Campaign",
        avatarVariant: "outline",
        timestamp: "31m ago",
        transcript: [
          { sender: "user", text: "Write a punchy Instagram carousel hook.", time: "12:52" },
          { sender: "agent", text: "Stop guessing your recovery stack. Here are 3 clinically dosed essentials.", time: "12:52" },
        ],
      },
    ],
  },
  {
    id: "seo",
    name: "Agent - SEO",
    channel: "SEO",
    avatarId: "seo",
    status: "Paused",
    interactions: 612,
    interactionsDelta: "+ 5.8%",
    productivityTime: "2h 18m",
    productivitySavings: "+ €2,190",
    responseTime: "3.8 sec",
    responseDelta: "+ 4.5%",
    activeUsersCount: 128,
    instructions:
      "/seo Prioritize search intent, semantic H2 structure, and internal linking suggestions.",
    tone: {
      patientToDirect: 72,
      logicalToExpressive: 28,
      boldToPredictable: 68,
      creativeToMethodical: 82,
    },
    reports: [
      {
        id: "seo-r1",
        page: 0,
        tone: "warning",
        previewText: "Agent is currently paused — resume to process 14 queued audits...",
        ctaLabel: "Access the report",
        fullTitle: "Queued keyword gap audits awaiting agent resume",
        diagnosis:
          "14 blog briefs and technical schema checks are waiting in the queue while Agent - SEO is paused.",
        impactMetric: "14 queued SEO briefs ready",
        recommendedInstruction:
          "/audit Automatically cluster long-tail keywords by search intent before drafting outlines.",
      },
      {
        id: "seo-r2",
        page: 0,
        tone: "positive",
        previewText: "Backlinks Guide cluster pages climbed to top-5 positions...",
        ctaLabel: "Read more",
        fullTitle: "Internal link cluster ranking lift",
        diagnosis:
          "Pages updated with Agent - SEO's anchor text map saw a +34% organic impression boost in 14 days.",
        impactMetric: "+34% organic impressions",
        recommendedInstruction:
          "/links Suggest 3 internal pillar links for every new article brief.",
      },
    ],
    activities: [
      {
        id: "seo-1",
        name: "Andi Lane",
        detail: "Backlinks Pillar Audit",
        avatarVariant: "outline",
        timestamp: "1h ago",
        transcript: [
          { sender: "user", text: "Audit H2 headings for /ultimate-backlinks-guide", time: "12:10" },
          { sender: "agent", text: "Identified 4 missing semantic subtopics: digital PR, broken link reclamation, anchor ratios, and disavow hygiene.", time: "12:10" },
        ],
      },
      {
        id: "seo-2",
        name: "Koray Okumus",
        detail: "Core Web Vitals Checklist",
        avatarVariant: "koray",
        timestamp: "3h ago",
        transcript: [
          { sender: "user", text: "Check structured data for product pages.", time: "10:15" },
          { sender: "agent", text: "Added Product + AggregateRating JSON-LD schema recommendations.", time: "10:15" },
        ],
      },
    ],
  },
];

export interface SlashCommand {
  command: string;
  label: string;
  template: string;
}

export const SLASH_COMMANDS: SlashCommand[] = [
  {
    command: "/tone",
    label: "Set response style & length rule",
    template: "/tone Keep replies concise, friendly, and under 3 short sentences.",
  },
  {
    command: "/greeting",
    label: "Customize opening message",
    template: "/greeting Welcome users warmly and ask how you can help today.",
  },
  {
    command: "/upsell",
    label: "Promote bundle or subscription offer",
    template: "/upsell Mention the 20% bundle discount when users ask about pricing.",
  },
  {
    command: "/schedule",
    label: "Include booking link for coaching",
    template: "/schedule Offer a 10-minute discovery call link for coaching inquiries.",
  },
  {
    command: "/fallback",
    label: "Define escalation & handoff rule",
    template: "/fallback Escalate billing or refund disputes to a human specialist immediately.",
  },
  {
    command: "/language",
    label: "Match user's preferred language",
    template: "/language Always reply in the same language the user writes in.",
  },
];

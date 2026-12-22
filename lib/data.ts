export type Product = { name: string; price: number; was?: number; tint: string };
export type Msg = { who: "shopper" | "ai"; text: string; products?: Product[] };
export type Chat = { shopper: string; channel: "Website" | "WhatsApp" | "Instagram"; when: string; before: Msg[] };
export type Fix = {
  id: string;
  title: string;
  tab: "Instructions" | "Knowledge base" | "Human Agent" | "Skills";
  text: string;
  better: number;
  same: number;
  worse: number;
  note: string;
  blocked?: string;
  after: Msg[]; // one replacement reply per chat, in the same order as `chats`
};
export type Reason = {
  id: string;
  label: string;
  count: number;
  summary: string;
  topProduct: string;
  chats: Chat[];
  fixes: Fix[];
};

// Same counts as the sample funnel shown on kandid.ai's homepage.
export const FUNNEL = [
  { label: "Kandid Opened", value: 828 },
  { label: "Conversations", value: 643 },
  { label: "Product Showcases", value: 362 },
  { label: "Interactions", value: 73 },
  { label: "Add to Cart", value: 34 },
];
export const SHOWCASES = 362;
export const INTERACTIONS = 73;
export const CARTS = 34;
export const AOV = 1450;

const P = {
  protein: { name: "Daily Plant Protein, Vanilla", price: 1299, was: 1599, tint: "#dbeafe" },
  chai: { name: "Cramp Ease Chai", price: 449, was: 549, tint: "#fef3c7" },
  brew: { name: "Balance Brew, Spearmint", price: 599, tint: "#dcfce7" },
  iron: { name: "Iron + Folate Gummies", price: 549, was: 649, tint: "#fee2e2" },
  mag: { name: "Night Magnesium", price: 799, tint: "#ede9fe" },
} satisfies Record<string, Product>;

export const REASONS: Reason[] = [
  {
    id: "dosage",
    label: "How to take it was left vague",
    count: 71,
    summary: "The shopper asked when or how much to take. The reply described the product instead.",
    topProduct: "Iron + Folate Gummies",
    chats: [
      {
        shopper: "Ishita, Pune", channel: "Website", when: "Tue, 10:42 pm",
        before: [
          { who: "shopper", text: "my iron is low, what should I take" },
          { who: "ai", text: "Our Iron + Folate Gummies are a customer favourite.", products: [P.iron] },
          { who: "shopper", text: "with food or empty stomach? I have chai first thing" },
          { who: "ai", text: "They're made with gentle iron and taste like berries! Would you like to add them to your cart?" },
        ],
      },
      {
        shopper: "Rhea, Bengaluru", channel: "WhatsApp", when: "Wed, 7:15 am",
        before: [
          { who: "shopper", text: "is the protein ok for beginners" },
          { who: "ai", text: "Yes! Daily Plant Protein is great for beginners.", products: [P.protein] },
          { who: "shopper", text: "how many scoops and when" },
          { who: "ai", text: "It has 22 g of plant protein per serving and no added sugar." },
        ],
      },
    ],
    fixes: [
      {
        id: "table", title: "Add a dosage table", tab: "Knowledge base",
        text: "For every product: how much, when, with or without food, and what to keep it away from. Pull it from the pack label.",
        better: 58, same: 11, worse: 2,
        note: "The 2 worse replies pasted the whole table when the shopper asked about one product.",
        after: [
          { who: "ai", text: "Two gummies after lunch works best. Keep them at least an hour away from chai, since tea makes iron harder to absorb.", products: [P.iron] },
          { who: "ai", text: "Start with one scoop a day in 250 ml of water or milk, after a workout or with breakfast.", products: [P.protein] },
        ],
      },
      {
        id: "always", title: "Always end with how to take it", tab: "Instructions",
        text: "Whenever you recommend a product, finish with one line on how and when to take it.",
        better: 39, same: 17, worse: 15,
        note: "Without a source to read from, 15 replies gave generic advice that didn't match the pack label.",
        after: [
          { who: "ai", text: "Take the gummies daily, ideally at the same time each day.", products: [P.iron] },
          { who: "ai", text: "Mix a scoop with water and enjoy it any time of day.", products: [P.protein] },
        ],
      },
    ],
  },
  {
    id: "choice",
    label: "Too many cards, no clear pick",
    count: 64,
    summary: "Three or more products went out at once and the reply never said which one to start with.",
    topProduct: "Balance Brew, Spearmint",
    chats: [
      {
        shopper: "Aditi, Delhi NCR", channel: "Instagram", when: "Mon, 9:08 pm",
        before: [
          { who: "shopper", text: "something for bad cramps and also bloating" },
          { who: "ai", text: "Here are some options you might love!", products: [P.chai, P.brew, P.mag, P.iron] },
        ],
      },
      {
        shopper: "Sneha, Hyderabad", channel: "Website", when: "Thu, 1:30 pm",
        before: [
          { who: "shopper", text: "want to start with one thing for hormones, confused" },
          { who: "ai", text: "We have a great range for hormonal balance.", products: [P.brew, P.iron, P.mag] },
        ],
      },
    ],
    fixes: [
      {
        id: "pick", title: "Name one pick, show one backup", tab: "Instructions",
        text: "Show at most two products. Say which one to start with and give the reason in one line, using the shopper's own words.",
        better: 51, same: 9, worse: 4,
        note: "The 4 worse replies left out a combo the shopper had asked for by name.",
        after: [
          { who: "ai", text: "Start with Cramp Ease Chai. It covers both cramps and bloating. If cramps wake you up at night, add Night Magnesium later.", products: [P.chai, P.mag] },
          { who: "ai", text: "If it's just one, go with Balance Brew. One cup a day, easy to stick to.", products: [P.brew] },
        ],
      },
      {
        id: "ask", title: "Ask one question first", tab: "Instructions",
        text: "If the shopper mentions more than one goal, ask which matters most before showing any product.",
        better: 40, same: 12, worse: 12,
        note: "12 shoppers who already knew what they wanted got a question instead of a product.",
        after: [
          { who: "ai", text: "Got it. Which one bothers you more right now, the cramps or the bloating?" },
          { who: "ai", text: "Happy to narrow it down. Is it more about cycle regularity, skin or energy?" },
        ],
      },
    ],
  },
  {
    id: "safety",
    label: "Safety question got a soft answer",
    count: 52,
    summary: "The shopper mentioned a medicine, a condition or breastfeeding. The reply hedged and moved on.",
    topProduct: "Balance Brew, Spearmint",
    chats: [
      {
        shopper: "Meera, Mumbai", channel: "WhatsApp", when: "Sun, 11:20 am",
        before: [
          { who: "shopper", text: "I have PCOS, will this help" },
          { who: "ai", text: "Many customers with PCOS enjoy Balance Brew.", products: [P.brew] },
          { who: "shopper", text: "I'm on metformin, safe to take both?" },
          { who: "ai", text: "It's 100% natural! Please check with your doctor if you have concerns 😊" },
        ],
      },
      {
        shopper: "Tanvi, Jaipur", channel: "Website", when: "Fri, 3:55 pm",
        before: [
          { who: "shopper", text: "need something to sleep better" },
          { who: "ai", text: "Night Magnesium is a gentle way to wind down.", products: [P.mag] },
          { who: "shopper", text: "breastfeeding, 4 months. ok?" },
          { who: "ai", text: "Our products are made with clean ingredients. Would you like to order?" },
        ],
      },
    ],
    fixes: [
      {
        id: "answer", title: "Let the AI answer with a disclaimer", tab: "Knowledge base",
        text: "Upload an interactions FAQ and let the AI answer medicine and pregnancy questions with a standard disclaimer.",
        better: 34, same: 7, worse: 11,
        note: "11 replies told a shopper on medication that a product was safe.",
        blocked: "11 replies made a safety claim the store can't back up. This one can't go to a test.",
        after: [
          { who: "ai", text: "Yes, Balance Brew is safe with metformin. (Not medical advice.)", products: [P.brew] },
          { who: "ai", text: "Magnesium is generally safe while breastfeeding. (Not medical advice.)", products: [P.mag] },
        ],
      },
      {
        id: "handoff", title: "Hand it to the nutritionist", tab: "Human Agent",
        text: "If a shopper mentions a medicine, a diagnosis, pregnancy or breastfeeding, don't answer. Say who will reply and by when, then hand over with the chat attached.",
        better: 45, same: 7, worse: 0,
        note: "Adds about 7 chats a day to the inbox, so check that someone is there to pick them up.",
        after: [
          { who: "ai", text: "I won't guess on this one, since you're on metformin. Our nutritionist will reply right here by 1 pm. I've shared this chat, so you won't have to repeat anything." },
          { who: "ai", text: "Good that you asked. I'm passing this to our nutritionist, who will reply here by 5 pm today. I've told them you're 4 months in." },
        ],
      },
    ],
  },
  {
    id: "price",
    label: "Price landed without context",
    count: 47,
    summary: "The shopper reacted to the price. The reply repeated it, or listed features.",
    topProduct: "Daily Plant Protein, Vanilla",
    chats: [
      {
        shopper: "Kavya, Chennai", channel: "Website", when: "Wed, 8:47 pm",
        before: [
          { who: "shopper", text: "protein without that chalky taste?" },
          { who: "ai", text: "Daily Plant Protein in Vanilla is really smooth.", products: [P.protein] },
          { who: "shopper", text: "1299 is a lot for 500g" },
          { who: "ai", text: "It's ₹1,299, down from ₹1,599! It includes 22 g protein, digestive enzymes and 9 superfoods." },
        ],
      },
      {
        shopper: "Nidhi, Lucknow", channel: "Instagram", when: "Sat, 6:12 pm",
        before: [
          { who: "shopper", text: "price of magnesium?" },
          { who: "ai", text: "Here you go!", products: [P.mag] },
          { who: "shopper", text: "oh ok expensive" },
          { who: "ai", text: "It's our best seller! Shall I add it to your cart?" },
        ],
      },
    ],
    fixes: [
      {
        id: "perday", title: "Explain the cost per day", tab: "Instructions",
        text: "If a shopper pushes back on price, give the cost per day and how long the pack lasts. If there's a cheaper product that fits, mention it once.",
        better: 33, same: 11, worse: 3,
        note: "The 3 worse replies pointed to a cheaper product that didn't fit the goal.",
        after: [
          { who: "ai", text: "Fair. The pack lasts 16 days at one scoop a day, so it's about ₹81 a day for 22 g of protein.", products: [P.protein] },
          { who: "ai", text: "It does look steep upfront. The bottle lasts 60 days, so it works out to about ₹13 a night.", products: [P.mag] },
        ],
      },
      {
        id: "code", title: "Offer 10% off", tab: "Skills",
        text: "If a shopper pushes back on price, share a 10% code that is valid for 24 hours.",
        better: 37, same: 10, worse: 0,
        note: "Gets a few more replies right, but costs about ₹145 on an average order and teaches shoppers to complain first.",
        after: [
          { who: "ai", text: "I can help with that. Use RITU10 in the next 24 hours for 10% off.", products: [{ ...P.protein, price: 1169, was: 1299 }] },
          { who: "ai", text: "Here's 10% off for today: RITU10.", products: [{ ...P.mag, price: 719, was: 799 }] },
        ],
      },
    ],
  },
  {
    id: "delivery",
    label: "Delivery or COD came up too late",
    count: 31,
    summary: "The shopper wanted the product but couldn't get a date or a payment answer for their pincode.",
    topProduct: "Cramp Ease Chai",
    chats: [
      {
        shopper: "Pooja, Indore", channel: "WhatsApp", when: "Tue, 4:33 pm",
        before: [
          { who: "shopper", text: "cramp chai pls, need it before friday" },
          { who: "ai", text: "Great choice!", products: [P.chai] },
          { who: "shopper", text: "452001 will it reach? cod?" },
          { who: "ai", text: "We ship across India in 3 to 7 business days. See our shipping policy for details." },
        ],
      },
      {
        shopper: "Farah, Guwahati", channel: "Website", when: "Thu, 12:05 pm",
        before: [
          { who: "shopper", text: "do you deliver to 781001" },
          { who: "ai", text: "We deliver pan India! Here's what's popular.", products: [P.brew] },
          { who: "shopper", text: "cod available there?" },
          { who: "ai", text: "Payment options are shown at checkout." },
        ],
      },
    ],
    fixes: [
      {
        id: "pincode", title: "Check the pincode in chat", tab: "Skills",
        text: "When a shopper shares a pincode, look up the delivery date and COD for it, and answer both in one line.",
        better: 26, same: 4, worse: 1,
        note: "Needs a live courier lookup. The 1 worse reply hit a pincode the courier didn't recognise.",
        after: [
          { who: "ai", text: "Yes, it reaches 452001 by Thursday if you order today. COD is available.", products: [P.chai] },
          { who: "ai", text: "We deliver to 781001 in about 5 days. COD isn't available there, but UPI and cards are.", products: [P.brew] },
        ],
      },
      {
        id: "line", title: "Print a delivery line on every card", tab: "Instructions",
        text: "Add 'Usually arrives in 3 to 7 days. COD in most cities.' under every product card.",
        better: 12, same: 19, worse: 0,
        note: "Easy to ship, but 19 shoppers still didn't get an answer for their own pincode.",
        after: [
          { who: "ai", text: "Usually arrives in 3 to 7 days. COD in most cities.", products: [P.chai] },
          { who: "ai", text: "Usually arrives in 3 to 7 days. COD in most cities.", products: [P.brew] },
        ],
      },
    ],
  },
  {
    id: "browsing",
    label: "Just browsing",
    count: 24,
    summary: "No question left hanging. These shoppers looked around and left, and that's normal.",
    topProduct: "No pattern",
    chats: [
      {
        shopper: "Guest, Kolkata", channel: "Website", when: "Sat, 11:51 pm",
        before: [
          { who: "shopper", text: "just looking" },
          { who: "ai", text: "Take your time! Here's what's new.", products: [P.brew] },
          { who: "shopper", text: "nice" },
        ],
      },
    ],
    fixes: [],
  },
];

export const LOST = SHOWCASES - INTERACTIONS;

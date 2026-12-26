// Official store return policies, read from each store's own page on the date shown.
// Quotes are copied from the page (Best Buy's come out of a table, so a colon joins the cells). A store that isn't here gets an honest "I don't know".
const CHECKED = '2026-12-26';

export const STORES = [
  {
    name: 'Target', match: /\btarget\b/i, checked: CHECKED,
    url: 'https://www.target.com/help/articles/holiday-help/holiday-help-faqs',
    rules: [
      { categories: ['apple', 'phone'], from: '2026-11-01', to: '2026-12-24', until: '2027-01-08',
        url: 'https://corporate.target.com/press/fact-sheet/2026/11/holiday-shopping-information',
        quote: '14 days from Dec. 26 to make a return. Items must be returned by Jan. 8, 2027.' },
      { categories: ['electronics'], from: '2026-11-01', to: '2026-12-24', until: '2027-01-24',
        url: 'https://corporate.target.com/press/fact-sheet/2026/11/holiday-shopping-information',
        quote: '30 days from Dec. 26 to make a return. Items must be returned by Jan. 24, 2027.' },
      { notCategories: ['apple', 'phone', 'electronics'], days: 90,
        quote: 'Most unopened items sold by Target in new condition and returned within 90 days will receive a refund or exchange.' },
    ],
  },
  {
    name: 'Walmart', match: /\bwal-?mart\b/i, checked: CHECKED,
    url: 'https://corporate.walmart.com/askwalmart/what-is-walmarts-holiday-return-policy',
    rules: [
      { notCategories: ['phone'], from: '2026-10-01', to: '2026-12-31', until: '2027-01-31',
        quote: 'Most eligible items purchased in a Walmart store or on Walmart.com from October 1, 2026 through December 31, 2026 qualify for an extended holiday return period through January 31, 2027.' },
    ],
  },
  {
    name: 'Best Buy', match: /\bbest ?buy\b/i, checked: CHECKED,
    url: 'https://www.bestbuy.com/site/help-topics/return-exchange-policy/pcmcat260800050014.c',
    rules: [
      // Best Buy counts the day you get it as day 1, so 15 days ends 14 days later.
      { categories: ['phone'], days: 14, dayOne: true,
        quote: 'Activatable devices: 14 days. Day 1 is the date the customer acquires the product.' },
      { categories: ['decor'], days: 15, dayOne: true,
        quote: 'Holiday decorations: 15 days. Day 1 is the date the customer acquires the product.' },
      { notCategories: ['phone', 'decor'], from: '2026-10-30', to: '2026-12-31', until: '2027-01-15',
        quote: 'Purchases made Oct. 30 through Dec. 31 have an extended return period through Jan. 15, 2027.' },
      { notCategories: ['phone', 'decor'], days: 15, dayOne: true,
        quote: 'Most products: 15 days. Day 1 is the date the customer acquires the product.' },
    ],
  },
  {
    name: 'Gap', match: /\bgap\b/i, checked: CHECKED,
    url: 'https://www.gap.com/customer-service/return-policy-faq?cid=1192370',
    rules: [
      { from: '2026-10-15', to: '2026-12-24', until: '2027-01-15', orDays: 30,
        quote: 'Items purchased online or in stores between October 15 and December 24 may be returned through January 15 the following year, or 30 days from delivery date or date-of-purchase, whichever is later.' },
      { days: 30, quote: 'Returns/exchanges must be returned within 30 days of the delivery date (online purchases) or date-of-purchase (in store purchases).' },
    ],
  },
  {
    name: 'IKEA', match: /\bikea\b/i, checked: CHECKED,
    url: 'https://www.ikea.com/us/en/customer-service/returns-claims/return-policy/',
    rules: [
      { days: 180, note: 'That is the date for an opened box. Unopened gets 365 days.',
        quote: 'IKEA offers a 365-day return policy for unopened products. You may also return open products within 180 days, with your proof of purchase, for a full refund.' },
    ],
  },
];

export const findStore = (name) => STORES.find((s) => s.match.test(name || '')) || null;

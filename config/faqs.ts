import { formatPrice } from "@/lib/format";
import { plans } from "./plans";

const monthly = plans.map(({ price }) => price.monthly);

export interface Faq {
  question: string;
  answer: string;
}

export const faqs: Faq[] = [
  {
    question: "What is StreamVibe?",
    answer:
      "StreamVibe is a streaming service that allows you to watch movies and shows on demand.",
  },
  {
    question: "How much does StreamVibe cost?",
    answer:
      `Plans are listed from ${formatPrice(Math.min(...monthly))} to ${formatPrice(Math.max(...monthly))} a month. They are part of the demo, so choosing one never charges you.`,
  },
  {
    question: "What content is available on StreamVibe?",
    answer:
      "You can browse real movies and shows with details from TMDB. Playback uses openly licensed films in place of the actual titles.",
  },
  {
    question: "How can I watch StreamVibe?",
    answer:
      "Open the site in a modern browser on your phone, tablet, laptop or TV, pick a title and press Play Now.",
  },
  {
    question: "How do I sign up for StreamVibe?",
    answer:
      "There is no sign-up. Your watchlist, likes and progress are saved in this browser, on this device only.",
  },
  {
    question: "What is the StreamVibe free trial?",
    answer:
      "It shows how starting a trial would work. You can pick a plan and confirm it, but no payment details are asked for.",
  },
  {
    question: "How do I contact StreamVibe customer support?",
    answer:
      "The Support page has a contact form. It is a working example of the form only, so messages are not sent to anyone.",
  },
  {
    question: "What are the StreamVibe payment methods?",
    answer: "None. StreamVibe is a portfolio demo and does not take payments of any kind.",
  },
];

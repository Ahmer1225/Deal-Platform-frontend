export interface SentimentStats {
  positive: number;
  neutral: number;
  negative: number;
  total: number;
}

export interface Deal {
  _id: string;
  title: string;
  description: string;
  discount: number;
  price: number;
  category: string;
  image: string;
  sentimentStats?: SentimentStats;
}

export interface Comment {
  _id: string;
  user: { name: string };
  text: string;
  sentiment: "positive" | "neutral" | "negative";
  createdAt: string;
}

export type ApiBlog = {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  excerpt?: string;
  image?: string;
  author?: string;
  tags?: Array<string | { text: string }>;
  published?: boolean;
  content?: string;
  createdAt?: string;
};

import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    content: { type: String, required: true },
    description: String, // New description field
    excerpt: String,
    image: String,
    author: String,
    category: String, // Category field
    tags: [
      {
        text: { type: String, required: true },
        link: { type: String, required: true }
      }
    ],
    published: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.models.Blog || mongoose.model('Blog', blogSchema);

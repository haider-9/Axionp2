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
    // SEO Meta fields (optional - falls back to title/description if not provided)
    metaTitle: { type: String },
    metaDescription: { type: String },
    // Related blogs — stores up to 3 slugs; resolved at render time
    relatedBlogs: { type: [String], default: [] },
  },
  { timestamps: true },
);

// Clear cached model to ensure schema changes (e.g. new fields) take effect on hot reload
if (mongoose.models.Blog) {
  delete mongoose.models.Blog;
}

export default mongoose.model('Blog', blogSchema);

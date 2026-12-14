import mongoose from 'mongoose';
import { PROJECT_APPLICATIONS } from '@/lib/projectApplications';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    application: { type: String, enum: PROJECT_APPLICATIONS, required: true },
    style: { type: String, required: true },
    overview: { type: String, required: true },
    content: { type: String, default: '' },
    keyFeatures: { type: String, default: '' },
    technicalSpecs: {
      projectType: { type: String, default: '' },
      // location: { type: String, default: '' },
      completion: { type: String, default: '' },
      duration: { type: String, default: '' },
      team: { type: String, default: '' },
    },
    clientTestimonial: {
      text: { type: String, default: '' },
      author: { type: String, default: '' },
    },
    images: { type: [String], required: true },
    location: { type: String, required: true },
    date: { type: String, required: true },
    featured: { type: Boolean, default: false },
    // SEO Meta fields (optional - falls back to title/overview if not provided)
    metaTitle: { type: String },
    metaDescription: { type: String },
    // Related projects — stores up to 3 slugs; resolved at render time
    relatedProjects: { type: [String], default: [] },
    productIds: { type: [String], default: [] },
    productTitles: { type: Map, of: String, default: {} },
  },
  { timestamps: true },
);

// Clear any existing model to force schema refresh
if (mongoose.models.Project) {
  delete mongoose.models.Project;
}

export default mongoose.model('Project', projectSchema);

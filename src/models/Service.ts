import mongoose from 'mongoose';

const serviceSectionSchema = new mongoose.Schema(
  {
    heading: { type: String, required: true, trim: true },
    points: { type: [String], default: [] },
  },
  { _id: false },
);

const serviceFaqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const serviceStepSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
  },
  { _id: false },
);

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    shortDescription: { type: String, default: '' },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    imageAlt: { type: String, default: '' },
    ctaLabel: { type: String, default: 'Request a quote' },
    whatsIncluded: { type: [String], default: [] },
    deliverables: { type: [String], default: [] },
    targetSpaces: { type: [String], default: [] },
    highlights: { type: [String], default: [] },
    idealFor: { type: [String], default: [] },
    customSections: { type: [serviceSectionSchema], default: [] },
    process: { type: [serviceStepSchema], default: [] },
    faqs: { type: [serviceFaqSchema], default: [] },
    relatedProjects: { type: [String], default: [] },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.models.Service || mongoose.model('Service', serviceSchema);

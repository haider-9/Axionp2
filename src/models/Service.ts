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

const serviceCmsSectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: { type: String, required: true },
    heading: { type: String, default: '' },
    visible: { type: Boolean, default: true },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false },
);

const serviceStandardSchema = new mongoose.Schema(
  {
    icon: { type: String, default: 'Check' },
    title: { type: String, required: true, trim: true },
    text: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const serviceWhyItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    text: { type: String, required: true, trim: true },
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
    cardImage: { type: String, default: '' },
    mainImage: { type: String, default: '' },
    mobileImage: { type: String, default: '' },
    mainHeading: { type: String, default: '' },
    whatsappMessage: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    menuOrder: { type: Number, default: 0 },
    seoTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    socialImage: { type: String, default: '' },
    deletedAt: { type: Date, default: null },
    oldSlugs: { type: [String], default: [] },
    sections: { type: [serviceCmsSectionSchema], default: [] },
    standardsOverride: { type: [serviceStandardSchema], default: null },
    whyChooseUsOverride: { type: [serviceWhyItemSchema], default: null },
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

if (process.env.NODE_ENV !== 'production' && mongoose.models.Service && !mongoose.models.Service.schema.path('deletedAt')) {
  mongoose.deleteModel('Service');
}

export default mongoose.models.Service || mongoose.model('Service', serviceSchema);

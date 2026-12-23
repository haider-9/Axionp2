import mongoose from 'mongoose';

const serviceSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    standards: [{
      icon: { type: String, default: 'ShieldCheck' },
      title: { type: String, required: true, trim: true },
      text: { type: String, required: true, trim: true },
    }],
    whyChooseUs: [{
      title: { type: String, required: true, trim: true },
      text: { type: String, required: true, trim: true },
    }],
    icons: [{
      name: { type: String, required: true, trim: true },
      svg: { type: String, default: '' },
    }],
  },
  { timestamps: true },
);

export default mongoose.models.ServiceSettings || mongoose.model('ServiceSettings', serviceSettingsSchema);

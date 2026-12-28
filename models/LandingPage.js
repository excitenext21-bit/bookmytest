import mongoose from 'mongoose';
import slugify from 'slugify'; // You may need to install this package

// Define the Schema for a Landing Page
const landingPageSchema = new mongoose.Schema({
  title: String,
  slug: { type: String, unique: true },
  header: String,
  description: String,
  contactMobile: Number,
  mobileNumber: Number,
  whatsappMessage: String,
  faqs: [
    {
      question: String,
      answer: String,
    },
  ],
  testimonials: [
    {
      author: String,
      content: String,
    },
  ],
  media: [
    {
      url: String,
      altText: String,
    },
  ],
  createdBy: String,
  updatedBy: String,
},
  { timestamps: true });

const LandingPage = mongoose.models.LandingPage || mongoose.model('LandingPage', landingPageSchema);

module.exports = LandingPage;

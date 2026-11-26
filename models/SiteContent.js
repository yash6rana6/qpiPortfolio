import mongoose from 'mongoose'

/**
 * One document (_id "main") holding every dashboard-edited override, keyed by section:
 * { brand: {...}, nav: {...}, about: {...} }. A missing section means "use the built-in default".
 */
const SiteContentSchema = new mongoose.Schema(
  {
    _id: { type: String, default: 'main' },
    sections: { type: mongoose.Schema.Types.Mixed, default: {} },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true, minimize: false }
)

export default mongoose.models.SiteContent || mongoose.model('SiteContent', SiteContentSchema)

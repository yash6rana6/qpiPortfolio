import mongoose from 'mongoose'

const FileSchema = new mongoose.Schema({ fileId: String, filePath: String, mime: String, size: Number }, { _id: false })

const TalentApplicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    season: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    email: { type: String, required: true },

    fullName: { type: String, required: true },
    stageName: String,
    dob: { type: String, required: true },
    gender: String,
    phone: { type: String, required: true },
    city: String,
    state: String,
    category: String,
    about: String,
    instagram: String,
    emergencyName: String,
    emergencyPhone: String,

    media: { front: FileSchema, left: FileSchema, right: FileSchema, back: FileSchema, reel: FileSchema },
    consentAt: { type: Date, required: true },

    status: { type: String, enum: ['payment_pending', 'paid'], default: 'payment_pending', index: true },
    // Every Razorpay order ever made for this application (more than one only if the fee changed).
    orders: [{ _id: false, orderId: String, amount: Number }],
    amount: Number, // rupees actually paid
    paymentId: String,
    paidAt: Date,
    // A second successful payment on an already-paid application is refunded automatically.
    duplicatePayments: [{ _id: false, paymentId: String, amount: Number, refundId: String }],

    review: { type: String, enum: ['new', 'shortlisted', 'selected', 'rejected'], default: 'new', index: true },
    adminNote: String
  },
  { timestamps: true }
)

TalentApplicationSchema.index({ user: 1, season: 1 }, { unique: true })
TalentApplicationSchema.index({ 'orders.orderId': 1 })

export default mongoose.models.TalentApplication || mongoose.model('TalentApplication', TalentApplicationSchema)

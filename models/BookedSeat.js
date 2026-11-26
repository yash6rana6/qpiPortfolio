import mongoose from 'mongoose'


const BookedSeatSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    seatId: { type: String, required: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
)

BookedSeatSchema.index({ event: 1, seatId: 1 }, { unique: true })

export default mongoose.models.BookedSeat || mongoose.model('BookedSeat', BookedSeatSchema)

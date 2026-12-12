import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true, index: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: [true, 'Message is required'], trim: true, minlength: 1, maxlength: 4000 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
messageSchema.index({ ticketId: 1, createdAt: 1 });

export default mongoose.model('Message', messageSchema);

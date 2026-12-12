import mongoose from 'mongoose';
import { CATEGORIES, PRIORITIES, SENTIMENTS, STATUSES } from '../utils/constants.js';
import { nextSequence } from './Counter.js';

const aiSchema = new mongoose.Schema(
  {
    category: String, priority: String, sentiment: String, explanation: String,
    mode: { type: String, enum: ['llm', 'demo'] }, analyzedAt: Date,
  },
  { _id: false }
);

const ticketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, unique: true, index: true },
    subject: { type: String, required: [true, 'Subject is required'], trim: true, minlength: 5, maxlength: 150 },
    description: { type: String, required: [true, 'Description is required'], trim: true, minlength: 10, maxlength: 5000 },
    category: { type: String, enum: CATEGORIES, default: 'Technical', index: true },
    priority: { type: String, enum: PRIORITIES, default: 'Medium', index: true },
    sentiment: { type: String, enum: SENTIMENTS, default: 'Neutral' },
    status: { type: String, enum: STATUSES, default: 'Open', index: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assignedAgentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    aiSummary: { type: String, default: '' },
    suggestedReply: { type: String, default: '' },
    ai: { type: aiSchema, default: undefined }, // the AI's original suggestion, kept even if an agent overrides it
    aiOverridden: { type: Boolean, default: false },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ticketSchema.index({ subject: 'text', description: 'text' });
ticketSchema.index({ createdAt: -1 });

ticketSchema.pre('validate', async function () {
  if (this.isNew && !this.ticketId) this.ticketId = `TW-${String(await nextSequence('ticket')).padStart(6, '0')}`;
});

export default mongoose.model('Ticket', ticketSchema);

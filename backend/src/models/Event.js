const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema(
  {
    session_id: { type: String, required: true, index: true },
    event_type: { type: String, required: true, enum: ['page_view', 'click'], index: true },
    page_url: { type: String, required: true, index: true },
    timestamp: { type: Date, required: true, default: Date.now, index: true },
    metadata: {
      x: Number,
      y: Number,
      viewport_width: Number,
      viewport_height: Number,
      element_tag: String,
      element_text: String,
    },
  },
  { versionKey: false }
);

EventSchema.index({ session_id: 1, timestamp: 1 });
EventSchema.index({ page_url: 1, event_type: 1, timestamp: -1 });

module.exports = mongoose.models.Event || mongoose.model('Event', EventSchema);

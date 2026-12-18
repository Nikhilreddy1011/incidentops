const mongoose = require('mongoose');

const { Schema } = mongoose;

// One entry in an incident's timeline
const updateSchema = new Schema({
  message: {
    type: String,
    required: [true, 'Update message is required'],
    trim: true,
    maxlength: [500, 'Update message cannot exceed 500 characters'],
  },
  createdAt: { type: Date, default: Date.now },
});

const incidentSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    service: {
      type: String,
      required: [true, 'Service is required'],
      trim: true,
    },
    severity: {
      type: String,
      enum: {
        values: ['P1', 'P2', 'P3', 'P4'],
        message: 'Severity must be P1, P2, P3 or P4',
      },
      required: [true, 'Severity is required'],
    },
    status: {
      type: String,
      enum: {
        values: ['Open', 'Investigating', 'Resolved'],
        message: 'Status must be Open, Investigating or Resolved',
      },
      default: 'Open',
    },
    owner: { type: String, trim: true },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    resolvedAt: { type: Date },
    updates: [updateSchema],
  },
  { timestamps: true }
);

// Speeds up filtering the incident list by status and severity
incidentSchema.index({ status: 1, severity: 1 });

module.exports = mongoose.model('Incident', incidentSchema);
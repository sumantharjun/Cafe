const { Timestamp } = require('mongodb');
var mongoose = require('mongoose');

var CollectionSchema = new mongoose.Schema({
  admin_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "admin",
  },
  collectionName: {
    type: String,
    required: false,
  },
  document_id: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "products",
    },
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "inventory_items",
    },
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "bookings",
    },
    // Add more collections as needed
  ],
  field: {
    type: String,
  },
  oldVal: {
    type: String,
  },
  newVal: {
    type: String,
  },

  status: {
    type: Boolean,
    default: true,
  },
  created_at: {
    type: Date,
    required: false,
    default: Date.now,
    timezone: "Asia/Kolkata",
  },
});
mongoose.model('update_monitor',CollectionSchema);

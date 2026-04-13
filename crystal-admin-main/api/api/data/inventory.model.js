var mongoose = require("mongoose");
var autoIncrement = require("mongoose-auto-increment");



var inventorySchema = new mongoose.Schema({
  admin_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "admin",
  },
  admin_name: {
    type: String,
    default: null,
  },

  billNo: {
    type: String,
    default: null,
  },
  supplier_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "supplier_masters",

    default: null,
  },
  AccountHead: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "account_heads",

    default: null,
  },
  Date: {
    type: Date,
  },
  Time: {
    type: String,
  },
  InvoiceNumber: {
    type: String,

    lowercase: true,
  },
  InvoiceDate: {
    type: String,
  },
  InvoiceAmount: {
    type: Number,

    default: 0,
  },
  total_gst: {
    type: Number,

    default: 0,
  },
  AmountWithoutGSTandDelivery: {
    type: Number,

    default: 0,
  },
  InvoiceDueDate: {
    type: String,
  },
  paymentStatus: {
    type: String,
    default: "pending",
  },
  paymentMethod: {
    type: String,
    default: null,
  },
  paymentDate: {
    type: Date,
    default: null,
  },
  note: {
    type: String,
    default: null,
  },
  delivery_charges: {
    type: Number,

    default: 0,
  },
  paymentUpdateByAdminID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "admins",
    default: null,
  },
  inventoryItems: [
    {
      _id: false,
      type: mongoose.Schema.Types.ObjectId,
      ref: "inventory_items",
    },
  ],
  addedByIP: {
    type: String,
    default: "",
  },
  updatedByIP: {
    type: [String],
    default: [],
  },
  status: {
    type: Boolean,
    default: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

inventorySchema.plugin(autoIncrement.plugin, {
  model: "inventory",
  field: "counter",
});
mongoose.model("inventory", inventorySchema);

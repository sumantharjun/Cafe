var mongoose = require("mongoose");
var autoIncrement = require("mongoose-auto-increment");

var userSchema = new mongoose.Schema({
  adminID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "admins",
    required: false,
    default: null,
  },
  cartID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "addtocarts",
    required: false,
    default: null,
  },
  sales_person: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "admins",
    required: false,
    default: null,
  },
  old_User_id: {
    type: Number,
    default: 0,
  },
  client_id: {
    type: Number,
    default: 0,
  },
  name: {
    type: String,
    required: false,
    default: null,
  },
  email: {
    type: String,
    default: null,
  },
  password: {
    type: String,
  },
  magento_password: {
    type: String,
    default: null,
  },
  billing_address: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "UserAddress",
    default: null,
  },
  emailMarketing: {
    type: Boolean,
    default: false,
  },
  smsMarketing: {
    type: Boolean,
    default: false,
  },
  user_type: {
    type: String,
    // enum : ['general', 'corporate'],
    default: "general",
  },
  version: {
    type: String,
    enum : ['new', 'old'],
    default:"new"
  },
  contactNumber: {
    type: String,
    required: false,
    default: null,
  },
  otp: {
    type: Number,
    required: false,
  },
  gst_no: {
    type: String,
    default: null,
  },
  otp_verified: {
    type: Boolean,
    default: false,
  },
  verified_on: {
    type: Date,
    required: false,
  },
  myRefferalCode: {
    type: String,
    default: null,
  },
  refferalCodeFrom: {
    type: String,
    default: null,
  },
  TotalPoint: {
    type: Number,
    default: 0,
  },
  NoOfOrder: {
    type: Number,
    default: 0,
  },
  prevNoOfOrder: {
    type: Number,
    default: 0,
  },
  last_transaction_location_id: {
    type: Number,
    default: 0,
  },
  total_transactions_amount: {
    type: Number,
    default: 0,
  },
  LastOrderDate: {
    type: Date,
    required: false,
    default: null,
  },
  expiryDate: {
    type: Date,
    required: false,
    default: null,
  },
  oneweek: {
    type: Boolean,
    default: false,
  },
  twentyfourhour: {
    type: Boolean,
    default: false,
  },
  status: {
    type: Boolean,
    default: true,
  },
  isLogedIn: {
    type: Boolean,
    default: false,
  },
  ip: {
    type: String,
    default: null,
  },
  token: {
    type: String,
    default: null,
  },
  tokens:[{type: String}],
  subscribeToggle: {
    type: Boolean,
    default: false,
  },
  walletAmount: {
    type: Number,
    default: 0,
  },
  creditUsed: {
    type: Number,
    default: 0,
  },
  creditLimit: {
    type: Number,
    default: 0,
  },
  user_modified: {
    type: Date,
    default: null,
  },
  oldWebsiteTotalAmount: {
    type: Number,
    default: 0,
  },
  uniqueID: {
    type: String,
    default: null,
  },
  forgetPasswordExp: {
    type: Date,
  },
  AccountDelete: {
    type: Boolean,
    default: false,
  },
  last_login_at: {
    type: Date,
  },
  last_logout_at: {
    type: Date,
  },
  updated_at: {
    type: Date,
  },
  magento_customer_id: {
    type: String,
    default: null,
  },
  customerId:{
    type:String
 },
  created_at: {
    type: Date,
    required: true,
    default: Date.now(),
    timezone: "Asia/Kolkata",
  },
}, { timestamps: true });

userSchema.plugin(autoIncrement.plugin, {
  model: "Users",
  field: "ticketAutoId",
  startAt: 1, // Starting ticket number
  incrementBy: 1, // Increment by 1
});

// Pre-save middleware
userSchema.pre('save', function (next) {
  this.customerId = `FI-${this.ticketAutoId.toString()}`;
  console.log(this.customerId);

  next(); // Call next() to proceed with the save operation
});

mongoose.model("Users", userSchema);

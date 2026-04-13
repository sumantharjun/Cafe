var mongoose = require("mongoose");
var autoIncrement = require("mongoose-auto-increment");

// const BillingAddressSchema = new mongoose.Schema({
//   _id: false,
//   firstname: { type: String },
//   lastname: { type: String },
//   company: { type: String, default: null },
//   street: { type: Array },
//   city: { type: String },
//   state: { type: String },
//   postcode: { type: String },
//   telephone: { type: String },
//   country: {
//     code: { type: String, default: 'IN' },
//     label: { type: String, default: 'INDIA' },
//   },
// });
const BookingDetialSchema = new mongoose.Schema({
  _id: false,
  product_SKUCode: {
    type:String,
    default:null
  },
  hsnCode: {
    type:String,
    default:null
  },
  product_images: {
    type:Array,
    default:null
  },
  product_longDesc: {
    type:String,
    default:null
  },
  product_shortDesc: {
    type:String,
    default:null
  },
  product_name:  {
    type:String,
    default:null
  },
  product_categories: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "categories",
    },
  ],
  simpleData: {},
  configurableData:  {
    type:Array,
    default:null
  },
  groupData: {},
  salesTaxWithIn:   {
    type: mongoose.Schema.Types.ObjectId,
    ref: "taxs",
    require: false,
  },
  continueSellingEvenOutofStock:  {
    type:Boolean,
    default:false
  },
  manageInventory: {
    type:Boolean,
    default:false
  },
  // unitQuantity: productData.unitQuantity,
  unitMeasurement:  {
    type: mongoose.Schema.Types.ObjectId,
    ref: "unit_measurements",
    require: false,
  },
  // tax_array: taxArray,
  tax_name:{
    type:String,
    default:null
  },
  tax_percent: {
    type:String,
    default:null
  },
  tax_value: {
    type:Number,
    default:null
  },
  product_vendors: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "vendors",
    },
  ],
  product_id:   {
    type: mongoose.Schema.Types.ObjectId,
    ref: "products",
    require: false,
  },
  TypeOfProduct: {
    type:String,
    default:null
  },
  variant_name: {
    type:String,
    default:null
  },
  vendor_desc: {
    type: String,
    default:null
  },
  itemDiscountPercentage: {
    type:Number,
    default:null
  },
  itemDiscountAmount: {
    type:Number,
    default:null
  },
  qty: {
    type:Number,
    default:null
  },
  price: {
    type:Number,
    default:null
  },
  totalprice: {
    type:Number,
    default:null
  },

  status: {
    type:Boolean,
    default:true
  },
  free: {
    type:Boolean,
    default:false
  },
  willBeDeliveredBy: {
    type: String,
    required: false,
    },
    slaLowerLimit: { 
      type: Number, 
      required: false, 
      },
  
      slaUpperLimit: {
      type: Number,
      required: false, 
      },
  createDate:  {
    type: Date,
    timezone: "Asia/Kolkata",
    default: Date.now,
  },

});

const CourierSchema = new mongoose.Schema({
  _id: false,
  order_id : {
    type:String,
    default:null
  },
  delivery_date : {
      type:Date,
      default:null
  },
  recipient_name : {
      type:String,
      default:null
  },
  delivery_city : {
      type:String,
      default:null
  },
  recipient_details : {
      type:String,
      default:null
  },
  delivery_pincode : {
      type:String,
      default:null
  },
  receiver_phone : {
    type:String,
    default:null
  },
  ship_date : {
      type : Date,
      default : null
  },
  courier_name : {
      type:String,
      default:null
  },
  AWB_no : {
      type:String,
      default:null
  },
  receiver_name_relation : {
      type:String,
      default:null
  },
  receiving_date: {
      type: String,
      default: null,
  },


});

const BillingAddressSchema = new mongoose.Schema({
  _id: false,
  houseNo : {
    type:String,
    default:null
  },
  name : {
      type:String,
      default:null
  },
  telephone : {
      type:String,
      default:null
  },
  street : {
      type:String,
      default:null
  },
  locality : {
      type:String,
      default:null
  },
  city : {
      type:String,
      default:null
  },
  address_type : {
    type:String,
    default:null
  },
  pincode : {
      type : String,
      default : null
  },
  district : {
      type:String,
      default:null
  },
  state : {
      type:String,
      default:null
  },
  country : {
      type:String,
      default:null
  },
  locationTag: {
      type: String,
      default: null,
  },

  latitude:{
      type : Number,
      default : null
  },
  longitude:{
      type : Number,
      default : null
  },

});

const customProducts = new mongoose.Schema({
  _id: false,
  product_name: { type: String },
  price: { type: Number },
  quantity: { type: Number },
});
var Schema = mongoose.Schema({
  customProducts: [{ type: customProducts }],
  razorpayresponse: {
    type: String,
  },
 
  paypalresponse: {
    type: String,
  },
  ccEvenueResponce: {
    type: String,
  },
  qtyReduce: {
    type: Boolean,
    default: false,
  },
  ItemSalesConsolidatedlist: {
    type: Boolean,
    default: false,
  },
  OrderWiseSalesSummmary: {
    type: Boolean,
    default: false,
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Users",
    require: false,
    default:null,
  },
  ticketIds: [{
    type: String,
    ref: 'ticketSchema',
    require: false
}],
  userName: {
    type: String,
    // lowercase: true,
    default: null,
  },
  senderName: {
    type: String,
    // lowercase: true,
    default: null,
  },
  
  userEmail: {
    type: String,
    default: null,
  },
  userMobile: {
    type: String,
    default: null,
  },
  countryCode: {
    type: String,
    // default: '(91)',
  },
  // userType: {
  //   type: String,
  //   default: null,
  // },
  // contactNumber: {
  //   type: Number,
  //   required: false,
  //   default: null,
  // },
  // userData: {
  //   type: {},
  //   default: null,
  // },
  addToCartID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "addtocarts",
    require: true,
  },
  // subscriptionID: {
  //   type: mongoose.Schema.Types.ObjectId,
  //   ref: "subscriptions",
  //   default: null,
  // },
  // subscriptionCode: {
  //   type: String,
  //   required: false,
  //   default: null,
  // },
  // regionName: {
  //   type: String,
  //   required: false,
  //   default: null,
  // },
  // regionID: {
  //   type: mongoose.Schema.Types.ObjectId,
  //   ref: "regions",
  //   required: false,
  //   default: null,
  // },
  couponId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "coupon_masters",
    // require: true,
  },
  coupon_value: {
    type: Number,
    default: false,
    default: null,
  },
  coupon_code: {
    type: String,
    default: false,
    default: null,
  },
  couponApplied: {
    type: Boolean,
    default: false,
  },
  totalCouponDiscountAmount: {
    type: Number,
    required: false,
    default: 0,
  },
  discountType: {
    type: String,
    required: false,
    default: null,
  },
  discountAmount: {
    type: Number,
    required: false,
    default: 0,
  },
  discountLocation: {
    type: String,
    default: null,
  },
  discountPercentage: {
    type: Number,
    required: false,
    default: 0,
  },
  discount_upto: {
    type: Number,
    required: false,
    default: 0,
  },
  discountProduct: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "products",
    require: false,
    default: null,
  },
  // discountProductPackageId: {
  //   type: mongoose.Schema.Types.ObjectId,
  //   ref: "products",
  //   require: false,
  //   default: null,
  // },
  booking_code: {
    type: String,
    default: null,
  },
  po_number: {
    type: String,
    default: null,
  },
  invoiceNO: {
    type: String,
    default: null,
  },
  challanNO: {
    type: String,
    default: null,
  },
  paymentmethod: {
    type: String,
    default: null,
  },
  paytm_link: {
    type: String,
    default: null,
  },

  MID: {
    type: String,
    default: null,
  },
  TXNID: {
    type: String,
    default: null,
  },
  razorpay_orderid: {
    type: String,
    default: null,
  },
  paypal_orderid: {
    type: String,
    default: null,
  },
  TXNAMOUNT: {
    type: String,
    default: null,
  },
  PAYMENTMODE: {
    type: String,
    default: null,
  },
  CURRENCY: {
    type: String,
    default: 'INR',
  },
  TXNDATE: {
    type: String,
    default: null,
  },
  STATUS: {
    type: String,
    default: null,
  },
  RESPCODE: {
    type: String,
    default: null,
  },
  RESPMSG: {
    type: String,
    default: null,
  },
  GATEWAYNAME: {
    type: String,
    default: null,
  },
  BANKTXNID: {
    type: String,
    default: null,
  },
  BANKNAME: {
    type: String,
    default: null,
  },
  CHECKSUMHASH: {
    type: String,
    default: null,
  },

  payment_id: {
    type: String,
    default: null,
  },
  paypal_payment_id: {
    type: Array,
    default: null,
  },
  bookingMode: {
    type: String,
    default: null,
  },
  payment: {
    type: String,
    default: "Pending",
  },
  paymentInfo: {
    type:String,
    default: null
    },
  paypal_payment_link: {
    type:String,
    default: null
    },
  comments: [
    {
      _id:false,
    comment:{
    type:String,
    default: null
    },
    by:{
      type:String,
      default: null
      },
    createDate: {
      type: Date,
      timezone: "Asia/Kolkata",
      default: Date.now,
    },
  }],
  BookingStatusByAdmin: {
    type: String,
    default: "Pending",
    // default:"To be forwarded"
  },
  BookingStatusByAdminID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "admins",
    default: null,
  },
  DeliveryDate: {
    type: Date,
    timezone: "Asia/Kolkata",
    default: null,
  },
  DeliveryTime: {
    type: String,
    default: null,
  },
  paymentDateByAdmin: {
    type: Date,
    timezone: "Asia/Kolkata",
    default: null,
  },
  deliverySlot: {
    type: String,
    default: null,
  },
  paymentRemarkByAdmin: {
    type: String,
    default: null,
  },
  admin_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "admins",
    default: null,
  },
  paymentDateByAdmin: {
    type: Date,
    timezone: "Asia/Kolkata",
    default: null,
  },
  total_payment: {
    type: Number,
    default: 0,
  },
  total_payment_in_user_currency: {
    type: Number,
    default: 0,
  },
  balance_payment: {
    type: Number,
    default: 0,
  },
  balance_paymentStatus: {
    type: String,
    default: "Pending",
  },
  balance_paymentStatusByAdminID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "admins",
    default: null,
  },
  gst: {
    type: Number,
    default: 0,
  },
  allGstLists: {
    type: Array,
    default: null,
  },
  taxType: {
    type: String,
    default: null,
  },
  totalCartPrice: {
    type: Number,
    default: 0,
  },
  totalCartPriceWithoutGST: {
    type: Number,
    default: 0,
  },
  cod: {
    type: Boolean,
    default: false,
  },
  codCharges: {
    type: Number,
    default: 0,
  },
  deliveryCharges: {
    type: Number,
    default: 0,
  },
  extraDeliveryCharges: {
    type: Boolean,
    default: false,
  },
  additionalCharges: {
    type: Number,
    default: 0,
  },
  additionalChargesReason: {
    type: String,
    default: null,
  },
  codRemoveReason: {
    type: String,
    default: null,
  },
  codRemoveAdminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "admins",
    default: null,
  },

  loyaltyProgram: {
    type: Object,
    default: {},
  },

  redeem_point: {
    type: Number,
    default: 0,
  },
  redeemDiscount: {
    type: Number,
    default: 0,
  },
  referralDiscount: {
    type: Number,
    default: 0,
  },
  adminDiscountType: {
    type: String,
    default: "none",
  },
  adminDiscountPercentage: {
    type: Number,
    default: 0,
  },
  adminDiscount: {
    type: Number,
    default: 0,
  },
  adminDiscountReason: {
    type: String,
    default: "",
  },
  billingCompany: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "companies",
    default: null,
  },
  billType: {
    type: String,
    enum: ["invoice", "challan"],
    default: "invoice",
  },
  billing_address: {
    type: BillingAddressSchema,
    default: null,
  },
  shipping_address: {
    type: BillingAddressSchema,
    default: null,
  },
  pincode: {
  type: Number,
  // trim: true,
  // lowercase: true,
  default: null,
},
  

  // giftingStatus: {
  //   type: Boolean,
  //   default: false,
  // },
  // giftingName: {
  //   type: String,
  //   default: null,
  // },
  // giftingContact: {
  //   type: Number,
  //   default: null,
  // },
  // giftingAddress: {
  //   address: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   country: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   state: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   city: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   pincode: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   locality: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   houseNo: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   locationTag: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   latitude: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   longitude: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  // },
  // giftingNote: {
  //   type: String,
  //   default: null,
  // },
  // booking_address: {
  //   address: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   country: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   state: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   city: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   pincode: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   locality: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   houseNo: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   locationTag: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   latitude: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  //   longitude: {
  //     type: String,
  //     trim: true,
  //     lowercase: true,
  //     default: null,
  //   },
  // },
  delivery_instructions: {
    type: String,
    default: null,
  },
  driver_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "drivers",
    require: false,
    default: null,
  },
  driverName: {
    type: String,
    default: null,
  },
  driverMobile: {
    type: Number,
    default: null,
  },
  driverAddress: {
    type: String,
    default: null,
  },
  otheraddress: {
    type: String,
    default: null,
  },
  device_name: {
    type: String,
    default: null,
  },
  browser_name: {
    type: String,
    default: null,
  },
  backendOrderDate: {
    type: Date,
    timezone: "Asia/Kolkata",
    default: null,
  },
  createDate: {
    type: Date,
    timezone: "Asia/Kolkata",
    default: Date.now,
  },
  bookingdetail: { type: [BookingDetialSchema], default: null },
  inventory_ids: {
    type: [
      {
        inventory_id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "inventories",
        },
        product_id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "products",
        },
        qty: Number,
        variant_name: {
          type: String,
          default: null,
        },
        _id: false,
      },
    ],
    default: [],
  },

  
vendor_ordering_admin_id : {
  type : mongoose.Schema.Types.ObjectId,
  ref:'admins',
  required : false,
}, 

vendorData:[{
  _id: false,

  courier_data: {
    type:CourierSchema,
    required: false,
    default:null
  },
    
  order_id: {
    type:String,
    required: false,
    default:null
    
  }, 
  vendor_id : {
      type : mongoose.Schema.Types.ObjectId,
      ref:'vendors',
      required : false,
  },
  products:[{
      _id: false,
      product_id : {
          type : mongoose.Schema.Types.ObjectId,
          ref:'products',
          required : false,
      },        
      product_name:{
          type:String,
          required: false,
          default:null
  
      }, 
      vendor_desc: {
        type: String,
        default:null
      },
      TypeOfProduct:{
        type:String,
        required: false,
        default:null

    },
      variant_name:{
          type:String,
          required: false,
          default:null
  
      }, 
      vendor_price:{
          type:Number,
          required: false,
          default:0
  
      }, 
      // image:{
      //     type:String,
      //     required: false,
      //     default:null
  
      // },
      qty:{
          type:Number,
          required: false,
          default:0
  
      },
 delivery_date : {
      type:Date,
      default:null
  },
  recipient_name : {
      type:String,
      default:null
  },
  recipient_details : {
      type:String,
      default:null
  },
  PickedUpBy : {
    type:String,
    default:null
  },
  ship_date : {
      type : Date,
      default : null
  },
  courier_name : {
      type:String,
      default:null
  },
  AWB : {
      type:String,
      default:null
  },
  receiver_name_relation : {
      type:String,
      default:null
  },
  receiving_date: {
      type: Date,
      default: null,
  },
  auto_capture_receiving_date: {
    type: Date,
    default: null,
},
  shipmentImages:{
    type:Array,
    default:null
  },
  status:{
    type:String,
    default:null
  }
  }],
  message_on_letter: {
    type:String,
     default: null
    },
  message_on_cake: {
  type:String,
    default: null
  },  
  vendor_delivery_charges:{
      type:Number,
      required: false,
      default:0

  },

  vendor_total_order_value:{
    type:Number,
    required: false,
    default:0

},

  delivery_boy:{
    type : mongoose.Schema.Types.ObjectId,
    ref:'drivers',
    required : false,
    default:null
  
  },
  detail_of_recipient: {
    _id: false,
    name: {type: String, default: null},
    phone: {type: String, default: null},
    relations: {type: String, default: null},
    delivery_time: {type: String, default: null},

  },
  order_images:{
    type:Array,
    default:null
  },

  status : {
      type:String,
      enum:[
          "Unacknowledged",
          "Acknowledged",
          "Out For Delivery",
          "Delivered",
          "On Hold",
          "Refunded",
          "Refund",
          "Hold",
      ],
      default:'Unacknowledged'
  },
  created_at: {
    type: Date,
    timezone: "Asia/Kolkata",
    default: Date.now,
  },
  
}],
message_on_letter: {
  type:String,
   default: null
  },
message_on_cake: {
type:String,
  default: null
},
refund_amount: {
  type:Number,
  default: 0
  },
refund_applied: {
  type:Boolean,
  default: false
  },
refund_approved: {
  type:Boolean,
  default: false
  },
refund_reason: {
  type:String,
  default: null
  },
refund_TXNID: {
  type: String,
  default: null,
},
occasion: {
  type:String,
  default: null
  },
  mailSent: {
    type: Boolean,
    default: false,
  },
  adminGaRevenue: {
    type: Boolean,
    default: false,
  },
  userIP :{
    type:String,
  },
  userCountry: {
    type:String,
  },

  // Driver assignment and tracking
  assignedDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'drivers',
    required: false,
    default: null
  },
  driverAssignedAt: {
    type: Date,
    required: false,
    default: null
  },
  driverStartedDelivery: {
    type: Date,
    required: false,
    default: null
  },
  estimatedDeliveryTime: {
    type: Date,
    required: false,
    default: null
  },
});

Schema.plugin(autoIncrement.plugin, { model: "bookings", field: "counter" });
module.exports = mongoose.model("bookings", Schema);

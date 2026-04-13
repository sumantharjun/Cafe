var mongoose = require("mongoose");
const { FieldAlreadyExistsError } = require("pdf-lib");

// const BillingAddressSchema = new mongoose.Schema({
//   firstname: { type: String },
//   lastname: { type: String },
//   company: { type: String, default: null },
//   street: { type: Array },
//   city: { type: String },
//   state: {type: String },
//   postcode: { type: String },
//   telephone: { type: String },
//   country: {
//     code: { type: String, default: 'IN' },
//     label: { type: String, default: 'IN' },
//   },
// });

const ShippingMethodSchema = new mongoose.Schema({
  carrier_code: { type: String },
  carrier_title: { type: String },
  method_code: { type: String},
  method_title: { type: Array },
  city: { type: String },
  amount: {
    value: { type: Number },
    currency: { type: String, default: "INR" },
  },
});



const PriceSchema = new mongoose.Schema({
  value:{type: Number},
  currency: {type: String, default:"INR"},
})

// const PricesSchema = new mongoose.Schema({
//   grand_total: {
//     type: PriceSchema,
//     defualt: null,
//   },
//   subtotal_excluding_tax: {
//     type: PriceSchema,
//     default: null,
//   },
//   subtotal_including_tax: {
//     type: PriceSchema,
//     default: null,
//   },
//     discount: {type: Number, default: 0},
// })

const PricesSchema = new mongoose.Schema({
  grand_total: {
    type: Number,
    defualt: null,
  },
  subtotal_excluding_tax: {
    type: Number,
    default: null,
  },
  subtotal_including_tax: {
    type: Number,
    default: null,
  },
    discount: {type: Number, default: 0},
})

var Schema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Users",
    default: null,
  },
  userName: {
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
  prices: {
    type: PricesSchema,
  },
  billing_address: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "UserAddress",
    default: null,
  },

  pincode: {
    type: Number,
    // trim: true,
    // lowercase: true,
    default: null,
  },


  shipping_address: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "UserAddress",
    default: null,
  },
  // available_shipping_method: [{
  //   type: ShippingMethodSchema,
  //   default: null,
  // }],
  // selected_shipping_method: {
  //   type: ShippingMethodSchema,
  //   default: null,
  // },
  message_on_cake: {type: String, default: null},
  message_on_letter: {type: String, default: null},
  delivery_instructions: {type: String, default: null},

  selected_payment_method: {type: String, default: null},
  applied_coupons: {type: String, default: null},

  occasion: {
    type:String,
    default: null
    },
  device_name: {
    type: String,
    default: null,
  },
  CURRENCY: {
    type: String,
    default: null,
  },
  senderName: {
    type: String,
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
  deliverySlot: {
    type: String,
    default: null,
  },
  deliveryCharges: {
    type: Number,
    default: null,
  },
  extraDeliveryCharges: {
    type: Boolean,
    default: false,
  },

  
  // customerEmail: {type: String, default: null},


  // regionID: {
  //   type: mongoose.Schema.Types.ObjectId,
  //   ref: "regions",
  //   required: false,
  // },


  CartDetail: [
    {
      product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "products",
        require: true,
      },
      product_name:{
        type: String,
        default: null,
      },
      images:{
        type: Array,
        default:null,
      },
      TypeOfProduct: {
        type: String,
        default: null,
      },
      variant_name: {
        type: String,
        default: null,
      },
      // variant: {
      //     type: String,
      //     default: null,
      // },
      itemDiscountPercentage: {
        type: Number,
        default: 0,
      },
      itemDiscountAmount: {
        type: Number,
        default: 0
      },
      // groupData: Array,
      // without_package: {
      //   type: Boolean,
      //   default: false,
      // },
      qty: {
        type: Number,
        default: null,
      },
      // price: {
      //   type: PriceSchema,
      //   default: null,
      // },
      // totalprice: {
      //   type: PriceSchema,
      //   default: null,
      // },
      price: {
        type: Number,
        default: null,
      },
      totalprice: {
        type: Number,
        default: null,
      },
      free:  {
        type: Boolean,
        default: false,
      },
      status: {
        type: Boolean,
        default: true,
      },
      fixedTimeDelivery: {
        type: Boolean,
        default: false,
      },
      standardDelivery: {
        type: Boolean,
        default: false,
      },
      midNightDelivery: {
        type: Boolean,
        default: false,
      },
      slaLowerLimit: { 
        type: Number, 
        required: false, 
      },

      slaUpperLimit: {
         type: Number,
         required: false, 
        },
    
    willBeDeliveredBy: {
      type: String,
     
      required: false,
    },
     
      createDate: {
        type: Date,
        timezone: "Asia/Kolkata",
        default: Date.now,
      },
    },
  ],
  mailSent: {
    type: Boolean,
    default: false,
  },

  createDate: {
    type: Date,
    required: false,
    timezone: "Asia/Kolkata",
    default : Date.now
  },
  updatedAt: {
    type: Date,
    required: false,
    timezone: "Asia/Kolkata",
    default:null
  },
  sentMailDate: {
    type: Date,
    required: false,
    timezone: "Asia/Kolkata",
    default:null
  },
  
    countryCode: {
         type: String,
        //  default:'(91)'
        
    }
  
});
// mongoose.model("addtocartguests", Schema);
mongoose.model("addtocarts", Schema);

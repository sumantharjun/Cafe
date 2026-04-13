var mongoose = require("mongoose");

// var CollectionSchema = new mongoose.Schema({
//   Pincode: { type: String, lowercase: true, default: "yes" },
//   Region_ID: { type: String, lowercase: true, default: "yes" },
//   Free_Shipping: { type: String, lowercase: true, default: "yes" },
//   MOQ: { type: String, lowercase: true, default: "yes" },
//   COD: { type: String, lowercase: true, default: "yes" },
//   Farm_pick_up: { type: String, lowercase: true, default: "yes" },
//   farm_pick_up_time: { type: String, default: null },
//   Same_day_delivery_till_2pm: { type: String, lowercase: true, default: "yes" },
//   same_day_delivery_time: { type: String, default: null },
//   Slot1String: { type: String, lowercase: true, default: null },
//   Next_day_delivery_Standard_9am_9pm: { type: String, lowercase: true, default: "yes" },
//   Slot2String: { type: String, lowercase: true, default: null },
//   Next_day_delivery_8am_2pm: { type: String, lowercase: true, default: "yes" },
//   Slot3String: { type: String, lowercase: true, default: null },
//   Next_day_delivery_2pm_8pm: { type: String, lowercase: true, default: "yes" },
//   Slot4String: { type: String, lowercase: true, default: null },
//   Standard_delivery: { type: String, lowercase: true, default: "yes" },
//   Slot5String: { type: String, lowercase: true, default: null },
//   MultipleArray :[{
//     slot_level: String,
//     cutofTime:String,
//     nooforder:String,
//     status:Boolean
//   }],
//   ShippingPrice: { type: String, lowercase: true, default: "yes" },
//   ApplyShippingbelow:{ type: Number},
//   MOQ_Charges:{ type: Number},
//   ShippingPriceValue:{ type: Number},

// });
// mongoose.model("pincodesettings", CollectionSchema);

var CollectionSchema = new mongoose.Schema({
  MOQ: { type: Boolean },
  COD: { type: Boolean },
  COD_Charges:{
 type: Number},
  Standard_delivery: { type: Boolean },
  Standard_delivery_price: { type: Number},
  MidNightDelivery: { type: Boolean },
  MidNightDelivery_price: { type: Number},
  MidNightDelivery_disabledRanges: [{
    lowerRange: { type: Date, default: null },
    upperRange: { type: Date, default: null }
  }],
  FixedTimeDelivery: { type: Boolean },
  FixedTimeDelivery_price: { type: Number},
  FixedTimeDelivery_disabledRanges: [{
    lowerRange: { type: Date, default: null },
    upperRange: { type: Date, default: null }
  }],
  FixedTimeDeliverySlots :[{
    slot_level: String,
    cutofTime:String,
    nextDayCutOffTime:String,
    nooforder:String,
    status:Boolean
  }],
  Free_Shipping: { type: Boolean },
  Free_ShippingAbove:{
 type: Number},
  MOQ_Charges:{
 type: Number},
 occasion:[{
  name: {
    type:String,
    default:null
  },
  status:{
    type:Boolean,
    default:true
  }
 
}],
sameDayCutOffTime:{
  type:String,
  default:null
},
nextDayCutOffTime:{
  type:String,
  default:null
},
paypalStatus:{
  type:Boolean,
  default:true
},
razorpayStatus:{
  type:Boolean,
  default:true
},

extraDeliveryCharges:[{
  pincode: {
    type:Number,
    default:null
  },
  amount: {
    type:Number,
    default:null
  },
  status:{
    type:Boolean,
    default:true
  }
 
}],
deliveryDaysLimit:{
  type: Number,
  default:90
},
cakeMessageIds:{
  type:Array,
  default:null
}



});
mongoose.model("pincodesettings", CollectionSchema);
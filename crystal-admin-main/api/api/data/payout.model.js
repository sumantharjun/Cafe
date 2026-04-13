var mongoose = require('mongoose');
var autoIncrement = require("mongoose-auto-increment");

var PayoutSchema = new mongoose.Schema({
    
    remark : {
        type : String,
        required : false,
    },
    amount : {
        type : Number,
        required : false,
    },
    status : {
        type: String,
        default: "Pending"
    },

    vendor_id : {
        type : mongoose.Schema.Types.ObjectId,
        ref:'vendors',
        required : true,
    },
    session: {
        type: String,
        default: null
    },
    order_nos: {
        type: Number,
        default: null,
    },
    documents: {
        type: Array,
        default:null,
    },
    delayCancelReason: {
        type: String,
        default:null,
    },
    invoiceNo:{
        type:String
     },
    txnDetail: {
        type: String,
        default:null,
    },
    adminUpload:{
        type: String,
        default: null,
    },
    created_at : {
        type : Date,
        required : false,
        "default" : Date.now,
        timezone: 'Asia/Calcutta'
    }
});
PayoutSchema.plugin(autoIncrement.plugin, {
    model: "payout",
    field: "ticketAutoId",
    startAt: 1, // Starting ticket number
    incrementBy: 1, // Increment by 1
  });

  // Pre-save middleware
  PayoutSchema.pre('save', function (next) {
    this.invoiceNo = `FI100${this.ticketAutoId.toString()}`;
    console.log(this.invoiceNo);

    next(); // Call next() to proceed with the save operation
  });
mongoose.model('payout',PayoutSchema);

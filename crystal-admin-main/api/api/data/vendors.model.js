var mongoose = require("mongoose");

var CollectionSchema = new mongoose.Schema({
    
    vendor_unique_id: {
        type: String,
    },
    business_name: {
        type: String,
    },
    owner_name: {
        type: String,
    },
    GSTIN: {
        type: String,
    },
    email: {
        type: String,
    },
    vendor_type: {
        type: String,
        required:false     
    },
    phone: {
        type: String,
    },
    alter_phone: {
        type: String,
    },
    landline: {
        type: String,
    },
    password: {
        type: String,
    },
    state: {
        type: String,
    },
    city: {
        type: String,
    },
    zipcode: {
        type: String,
    },
    address: {
        type: String,
    },
    deals_into: {
        type: String,
    },
    shop_timing: {
        type: String,
    },
    forgetPasswordExp: {
        type: Date,
    },
    pinCodes: [
        {
            pincode: {
                type: Number,
            },
            deliveryCharges: {
                type: Number,
                default: 0
            },
            fixedTimeDeliveryCharges:{
                type: Number,
                default: 0
            },
            midNightDeliveryCharges:{
                type: Number,
                default: 0
            },
            standardDelivery:{
                type: Boolean,
                default: false
            },
            fixedTimeDelivery:{
                type: Boolean,
                default: false
            },
            midNightDelivery:{
                type: Boolean,
                default: false
            }
        },
    ],
    bankDetails: [
        {
            default: {
                type: Boolean,
                default: false
            },
            accountType: {
                type: String,
                default: null
            },
            accountNo: {
                type: String,
                default: null
            },
            holderName: {
                type: String,
                default: null
            },
            bankName: {
                type: String,
                default: null
            },
            IFSC: {
                type: String,
                default: null
        
            }

        }
    ],
    upiId:[{
        
        Id:{type:String,default:null},
        default:{type:Boolean,default:false}
    }],
    magentoVendorId: {
        type: String,
        default: null
    },
    magentoAccountDetail: {
        type: String,
        default: null
    },
    communications_way: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: ["Active","Inactive","Barred"],
        default: "Active",
    },
    inactive_reason: {
        type: String,
        default: null
    },
    inactive_at: {
        type: Date,
        required: false,
    timezone: "Asia/Kolkata"
    },
    created_at: {
        type: Date,
        required: false,
        default: Date.now,
    timezone: "Asia/Kolkata"
    },
});
mongoose.model("vendors", CollectionSchema);

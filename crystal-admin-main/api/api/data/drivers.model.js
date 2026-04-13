var mongoose = require('mongoose');
var CategorySchema = new mongoose.Schema({
    
    name : {
        type : String,
        required : false,
        lowercase: true
    },
    // email : {
    //     type : String,
    //     required : false,
    //     lowercase: true
    // },
    mobile : {
        type : Number,
        required : false,
    },
    whatsAppNo : {
        type : Number,
        required : false,
        default: null
    },
    // address : {
    //     type : String,
    //     required : false,
    // },
    status : {
        type:Boolean,
        default:true
    },
    // pincode : {
    //     type : Array,
    // },
    // Region : {
    //     type : String,
    // },
    vendor_id : {
        type : mongoose.Schema.Types.ObjectId,
        ref:'vendors',
        required : false,
    },

    // Location tracking fields
    currentLocation: {
        latitude: {
            type: Number,
            required: false,
            default: null
        },
        longitude: {
            type: Number,
            required: false,
            default: null
        },
        lastUpdated: {
            type: Date,
            required: false,
            default: null
        }
    },

    isAvailable: {
        type: Boolean,
        default: true
    },

    currentOrderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'bookings',
        required: false,
        default: null
    },

    created_at : {
        type : Date,
        required : false,
        "default" : Date.now,
        timezone: 'Asia/Calcutta'
    }
});
mongoose.model('drivers',CategorySchema);

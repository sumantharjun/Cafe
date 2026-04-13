var mongoose = require('mongoose');
var maintenanceSchema = new mongoose.Schema({
    disclaimer : {
        type : String,
        required : false
    },
    banner : {
        type : String,
        required : false
    },
    status : {
        type:String,
        default:true
    },
    created_at : {
        type : Date,
        required : false,
        "default" : Date.now,
    timezone: "Asia/Kolkata",
    }
});
mongoose.model('maintenance',maintenanceSchema);

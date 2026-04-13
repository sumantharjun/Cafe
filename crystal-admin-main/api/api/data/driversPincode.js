var mongoose = require('mongoose');
var CategorySchema = new mongoose.Schema({
    
    ZipCode : {
        type : Number,
    },
    DeliveryPerson : {
        type : String,
    },
    Region : {
        type : String,
    },

});
mongoose.model('driversPincode',CategorySchema);

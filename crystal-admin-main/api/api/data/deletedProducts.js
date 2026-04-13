var mongoose = require("mongoose");


var productSchema = new mongoose.Schema(
  {
    product: {
      type: String,
    }
  }
);
mongoose.model("deletedProducts", productSchema);

var mongoose = require("mongoose");
var autoIncrement = require("mongoose-auto-increment");
const jsonImport = require("../../jsonImport");

autoIncrement.initialize(mongoose.connection);

// BRING IN YOUR SCHEMAS & MODELS
require("./users.model");
require("./product_categories.model");
require("./size_masters.model");
require("./color_masters.model");
require("./voucher_head_masters.model");
require("./coupon_masters.model");
require("./stock_masters.model");
require("./supplier_masters.model");
require("./products.model");
require("./orders.model");
require("./report_summary.model");
require("./ledgers.model");
require("./banner.model");
require("./slides.model");
require("./payment.model");
require("./payment_options.model");
require("./userAddress.model");
require("./blog.model");
require("./feedback.model");
require("./adminLogin.model");
require("./newsletter.model");
require("./attribute_group.model");
require("./attribute.model");
require("./account_head.model");
require("./region.model");
require("./unit_measurement.model");
require("./role.model");
require("./role_modules.model");
require("./blog_category.model");
require("./tax.model");
require("./inventory.model");
require("./inventory_item.model");

require("./faq.model");
require("./booking.model");
require("./setting.model");
require("./voucherInventory.model");
require("./drivers.model");
require("./report_generations.model");
require("./subscriptions.model");
require("./loyality_program_histories.model");
require("./loyality_program.model");
require("./wallet_histories.model");
require("./about.model");
require("./tc.model");
require("./privacy_policy.model");
require("./category.model");
require("./counters.model");
require("./company.model");
require("./pincode.model");
require("./email_sms_on_off.model");
require("./pincodeSetting.model");
require("./emailTemplate.model");
require("./pages.model");
require("./ratingreviews.model");
require("./packages.model");
require("./storeheysetting.model");
require("./sms_gateways.model");
require("./driversPincode");
require("./draftOrder.model");
require("./deletedProducts");
require("./pincodes.model");
require("./addtocart.model");
require("./vendors.model");
require("./payout.model");
require("./ticket.model");
require("./update_monitor.model");
require("./home_page.model");
require("./reminder.model");
require("./maintenance.model");
require("./magento_bookings.model");
require("./orderAddress.model");
require('./menu.model')


// logs config
const log4js = require("log4js");
const { db } = require("./booking.model");

log4js.configure({
  appenders: {
    multi: {
      type: "multiFile",
      base: "public/app_logs/",
      property: "categoryName",
      extension: ".log",
      maxLogSize: 10485760,
      backups: 3,
      compress: true,
    },
  },
  categories: {
    default: { appenders: ["multi"], level: "trace" },
  },
});
const errorLogger = log4js.getLogger("node_process_error");

// whatsapp start after db connection
var StoreheySettingsTable = mongoose.model("storeheysettings");

// Local MongoDB connection (commented out)
// var dburl = `mongodb://127.0.0.1:27017/${jsonImport.databaseName}`;

// MongoDB Atlas connection
var dburl = `mongodb+srv://Cheroney:Cheroney%40123@cheroney14thdec.didnrmy.mongodb.net/${jsonImport.databaseName}?retryWrites=true&w=majority`;


var retry = null;

mongoose.connect(dburl,{
  useNewUrlParser: true,
  useUnifiedTopology: true,
  maxPoolSize: 20,              
 
});


// CONNECTION EVENTS
mongoose.connection.on("connected", function () {
  errorLogger.debug("Mongoose connected to " + dburl);
  console.log("Mongoose connected to " + dburl);

 
});
mongoose.connection.on("error", function (err) {
  errorLogger.debug("Mongoose connection error: " + err);
  console.log("Mongoose connection error: " + err);
});
mongoose.connection.on("disconnected", function () {
  errorLogger.debug("Mongoose disconnected");
  console.log("Mongoose disconnected");
});



// For any unhandled errors
process.on("uncaughtException", (err) => {
  errorLogger.error("unhandled error / uncaughtException :::::: " + err);
  console.log(`Uncaught Exception: ${err.message}`);
  console.log(err.stack);
  // gracefulShutdown("Uncaught Exception", function () {
  //   process.exit(1);
  // });
});

process.on("unhandledRejection", (reason, promise) => {
  errorLogger.error("Unhandled rejection at ", promise, `reason: ${reason}`);
  console.log("Unhandled rejection at ", promise, `reason: ${reason}`);
  // gracefulShutdown("Unhandled rejection", function () {
  //   process.exit(1);
  // });
});



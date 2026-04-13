var nodemailer = require("nodemailer");
var mongoose = require("mongoose");
const http = require("http");
const https = require("https");
var path = require("path");
var bodyParser = require("body-parser");
var routes = require("./api/routes");
const fs = require("fs");
const qs = require("querystring");
const checksum_lib = require("./Paytm/checksum");
const config = require("./Paytm/config");
const SMS = require("smsalert");
var bookingDataBase = mongoose.model("bookings");
var inventoryDataBase = mongoose.model("inventory");
var inventoryItemTable = mongoose.model("inventory_items");
var Subscriptions = mongoose.model("subscriptions");
var WalletHistories = mongoose.model("wallet_histories");
var PaymentOptions = mongoose.model("payment_options");
const {paypal} = require("./Paypal/config.js");
var vendorModel = mongoose.model("vendors");
const cheerio = require('cheerio');

var storeheySettingsModel = mongoose.model("storeheysettings");

// method for sending whatsapp messages
// const { sendWhatsappMessage, getState } = require("./whatsapp");

var LoyalityProgramHistory = mongoose.model("loyality_program_histories");
var LoyalityPrograms = mongoose.model("loyality_programs");

var addToCartDataBase = mongoose.model("addtocarts");
var couponDataBase = mongoose.model("coupon_masters");
var User = mongoose.model("Users");
var Admin = mongoose.model("admin");
var Roles = mongoose.model("role");
var driverDataBase = mongoose.model("drivers");
var products = mongoose.model("products");
var Settings = mongoose.model("settings");
var smsGatewayDatabase = mongoose.model("sms_gateways");
const Paytm = require("paytm-pg-node-sdk");
const async = require("async");
var moment = require("moment-timezone");
var voucherInventory = mongoose.model("voucherInventory");
var OnOffDataBase = mongoose.model("email_sms_on_off");
var EmailTemp = mongoose.model("email_templates");
const AWS = require("aws-sdk");
const jsonData = require("./jsonImport")
const axios = require('axios');

// For Decimal Precision
const Decimal = require("decimal.js");

// logs config
const log4js = require("log4js");
const { timeStamp } = require("node:console");
const { TrustProductsEntityAssignmentsList } = require("twilio/lib/rest/trusthub/v1/trustProducts/trustProductsEntityAssignments.js");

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

const logger = log4js.getLogger("product_quantity");
const ilogger = log4js.getLogger("inventory_quantity");
const iBodyLogger = log4js.getLogger("inventory_body_logs");
const paytmLogger = log4js.getLogger("paytm");
const orderStatusLogs = log4js.getLogger("order_status_logs");
const ThresholdLogger = log4js.getLogger("threshold_cron");
const OutOfStockLogger = log4js.getLogger("outofstock_cron");
const errorLogger = log4js.getLogger("errors");
const paytmStatusLogger = log4js.getLogger("paytmLoggerFetchingStatus");

//var smtpTransport = require("nodemailer-smtp-transport");

// for whatsapp messages
// const wbm = require('wbm');
// wbm.start().then(async () => {
//   const phones = ['9911431099'];
//   const message = 'Good Morning.';
//   await wbm.send(phones, message);
//   await wbm.end();
// }).catch(err => console.log(err));

module.exports = {
  slugify: function (string) {
    const a =
      "àáâäæãåāăąçćčđďèéêëēėęěğǵḧîïíīįìłḿñńǹňôöòóœøōõőṕŕřßśšşșťțûüùúūǘůűųẃẍÿýžźż·/_,:;/@";
    const b =
      "aaaaaaaaaacccddeeeeeeeegghiiiiiilmnnnnoooooooooprrsssssttuuuuuuuuuwxyyzzz--------";
    const p = new RegExp(a.split("").join("|"), "g");

    return string
      .toString()
      .toLowerCase()
      .replace(/\s+/g, "-") // Replace spaces with -
      .replace(p, (c) => b.charAt(a.indexOf(c))) // Replace special characters
      .replace(/&/g, "-and-") // Replace & with 'and'
      .replace(/[^\w\-]+/g, "") // Remove all non-word characters
      .replace(/\-\-+/g, "-") // Replace multiple - with single -
      .replace(/^-+/, "") // Trim - from start of text
      .replace(/-+$/, ""); // Trim - from end of text
  },

  sendOtp: async function (to, message) {
    // let whatsappState = await getState();
    // let { whatsappOnOff } = await storeheySettingsModel.findOne({}).lean();
    // if (whatsappState == "CONNECTED" && whatsappOnOff) {
    //   // await sendWhatsappMessage(to, message);
    // }
    try {
      let smsGateway = await smsGatewayDatabase.findOne({}).lean();
      if (smsGateway?.name == "sms_alert") {
        const senderid = smsGateway.keys.senderID;
        const sms = new SMS(smsGateway.keys.username, smsGateway.keys.password);
        var messageRes = encodeURIComponent(message);
        sms
          .send(to, messageRes, senderid)
          .then(() => {
            //console.log('resultMessageresultMessage', resultMessage)
          })
          .catch((err) => {
            errorLogger.error(err, "\n", "\n");
            console.log("err", err);
          });
      } else if (smsGateway?.name == "aws_sms") {
        console.log("aws_sms");
        // var sns = new AWS.SNS({region:'ap-south-1'});
        AWS.config.accessKeyId = smsGateway.keys.AWS_ACCESS_KEY_ID;
        AWS.config.secretAccessKey = smsGateway.keys.AWS_SECRET_ACCESS_KEY;
        var sns = new AWS.SNS({ region: smsGateway.keys.AWS_REGION });
        await sns
          .setSMSAttributes({
            attributes: {
              DefaultSMSType: "Transactional",
            },
          })
          .promise();
        var params = {
          Message: message /* required */,
          PhoneNumber: "+91" + to,
        };
        let result = await sns.publish(params).promise();
        console.log(result, "aws_sms");
        if (!result.MessageId) throw null;
      } //else if end
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      console.log("error :::::::::: ", err);
    }
  },

  fileNameDyanmic: function (startDateTime, endDateTime, FileName) {
    let startFDate = moment(startDateTime).format("DD-MM-YYYY hh:mm a");
    let endFDate = moment(endDateTime).format("DD-MM-YYYY hh:mm a");
    var file_Name = FileName + " (" + startFDate + " to " + endFDate + ")";
    return file_Name;
  },

  toTitleCase: (str) => {
    str = str.split(",").map((cur)=> {
      if(cur && cur != null && cur != 'null' && cur !="null "){
        return cur
      }
    } ).join(",")
    str = str ? str.trim() : "";
    return str.replace(/\w\S*/g, function (txt) {
      return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
    });
  },
//   htmlToPlainText : (html)=> {
//     const $ = cheerio.load(html);
//     const plainText = $('p').text();
//     return plainText;
// },
htmlToPlainText: (html) => {
  const $ = cheerio.load(html);
  const plainText = $.text(); // Extracts all text, not just from <p> tags
  return plainText.trim(); // Trim any unnecessary whitespace
},

  OrderDetails: async function (orderDetails) {
    let settings = await Settings.findOne({}).lean();
    // let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings?.apilink;
    let table = "";
    if(orderDetails){
    //   table += `
    //   <tr>
    //   <td style="padding:0px 0px 30px 0px; border-bottom:1px solid #f0f0f0;">
    //     <table cellpadding="0" cellspacing="0" width="100%">
    //       <tbody>
    //         <tr>
    //           <td style="padding:0px 20px;">
    //             <h4 style="margin:0px;">Product Information</h4>
    //           </td>
    //         </tr>
    //         <tr>
    //           <td style="padding:10px 20px 30px 20px; ">
    //             <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0;">
    //               <tbody>
                    
    //                 <tr>
    //                   <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Order Item</th>
    //                   <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Product Name </th>
    //                   <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Quantity </th>
    //                   <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Price</th>
    //                 </tr>
    //                 ${orderDetails.products
    //                   .map(
    //                     (
    //                       prod
    //                     ) => {return `
    //                 <tr>
    //                   <td style="text-align:left; padding:5px 10px;">   <img height="64" width="64" src="http://localhost:1235/upload/${
    //                     prod
    //                       .product_images[0]
    //                       ? prod
    //                           .product_images[0]
    //                            ||
    //                         prod
    //                           .product_images[0]
    //                       : settings.image
    //                   }"></td>
    //                   <td style="text-align:left; padding:5px 10px;"><strong>${module.exports.toTitleCase(
    //                     prod.product_name
    //                   )}</strong>
    //               ${
    //                 prod.TypeOfProduct ==
    //                 "configurable"
    //                   ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${
    //                     //   vn
    //                     // ) => {
    //                     //   return vn
    //                     //     .split(
    //                     //       "__"
    //                     //     )
    //                     //     .reduce(
    //                     //       (
    //                     //         acc,
    //                     //         x,
    //                     //         i
    //                     //       ) => {
    //                     //         if (
    //                     //           i %
    //                     //             2 ==
    //                     //           1
    //                     //         )
    //                     //           return (
    //                     //             acc +
    //                     //             (acc
    //                     //               ? ", "
    //                     //               : "") +
    //                     //             x
    //                     //           );
    //                     //         else
    //                     //           return (
    //                     //             acc +
    //                     //             ""
    //                     //           );
    //                     //       },
    //                     //       ""
    //                     //     );
    //                     // })(
    //                       prod.variant_name.split('__').filter((cu,ind)=>ind%2).join(" , ")
    //                     }</p>`
    //                   : ""
    //               }</td>
    //                   <td style="text-align:left; padding:5px 10px;">${+prod.qty}</td>
    //                   <td style="text-align:left; padding:5px 10px;">₹${
    //                     prod.totalprice - prod.tax_value
    //                   } </td>
    //                 </tr>
    //                 `})}
    //               </tbody>
    //             </table>
    //           </td>
    //         </tr>
    //         <tr>
    //           <td style="padding:0px 0px 30px 0px;">
    //             <table cellpadding="0" cellspacing="0" width="100%">
    //               <tbody>
    //                 <tr>
    //                   <td style="padding:0px 20px;">
    //                     <h4 style="margin:0px;">Payment Details </h4>
    //                   </td>
    //                 </tr>
    //                 <tr>
    //                   <td style="padding:10px 20px 0px;">
    //                     <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0;">
    //                       <tbody>
    //                         <tr>
    //                           <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6;font-weight:600;">Sub-Total</th>
    //                           <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600;">Discount</th>
    //                           <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600;">GST</th>
    //                           <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600;">${orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery Charges': 'Delivery Charges'}</th>
    //                           <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Total</th>
    //                         </tr>
    //                         <tr>
    //                           <td style="text-align:left; padding:5px 10px;">₹${orderDetails.totalCartPrice ? +orderDetails.totalCartPrice.toFixed(2) : 0} </td>
    //                           <td style="text-align:left; padding:5px 10px;">₹${ orderDetails.adminDiscount ? +orderDetails.adminDiscount.toFixed( 2 ) : 0 || +orderDetails.discountAmount ? orderDetails.discountAmount.toFixed( 2 ) : 0 || 0 }</td>
    //                           <td style="text-align:left; padding:5px 10px;">₹${orderDetails.gst ? orderDetails.gst.toFixed(2): 0} </td>
    //                           <td style="text-align:left; padding:5px 10px;">₹${orderDetails.deliveryCharges ? +orderDetails.deliveryCharges.toFixed( 2 ) : 0}</td> 
    //                           <td style="text-align:left; padding:5px 10px;">₹${orderDetails.total_payment ? +orderDetails.total_payment.toFixed( 2 ) : 0}</td>
    //                         </tr>
    //                       </tbody>
    //                     </table>
    //                   </td>
    //                 </tr>
    //               </tbody>
    //             </table>
    //           </td>
    //         </tr>
    //         <tr>
    //           <td style="padding:0px 20px 30px;">
    //             <table cellpadding="0" cellspacing="0" width="100%">
    //               <tbody>
    //                 <tr>
    //                   <td>
    //                     <h4 style="margin:0px 0px 10px 0px;">DELIVER TO:- </h4>
    //                    ${module.exports.toTitleCase( orderDetails.shipAddressName || "" )} <br/>
    //                    ${module.exports.toTitleCase(orderDetails.shippingAddress || "")}<br/>Phone: ${orderDetails.shipAddressTelephone ||""}  
    //                     </td>
    //                   <td>
    //                     <h4 style="margin:0px 0px 10px 0px;">BILL TO:- </h4>
    //                     ${module.exports.toTitleCase( orderDetails.billAddressName || "" )} <br/>
    //                     ${module.exports.toTitleCase(orderDetails.billingAddress || "")}<br/>Phone: ${orderDetails.billAddressTelephone ||""}  
    //                    </td>
    //                 </tr>
    //               </tbody>
    //             </table>
    //           </td>
    //         </tr>
    //         <tr>
    //         ${(orderDetails.freeProductDetail) ? `<td style="padding:10px 20px 0px; ">
    //             <table cellpadding="0" cellspacing="0" width="100%" style="background-color:#72aca4;">
    //               <tbody>
    //                 <tr>
    //                   <td style="padding:10px 20px 10px; "><h3 style="margin:0px 0px 0px 0px; color:#fff;">Discounts</h3></td>
    //                 </tr>
    //                 <tr>
    //                 ${orderDetails.freeProductDetail ? orderDetails.freeProductDetail : ``}
              
    //                 </tr>
    //               </tbody>
    //             </table>
    //           </td>`:''}
    //         </tr>
    //         <tr>
              
    //           <td style="padding:30px 20px 0px 20px;">
    //             ${orderDetails.Note ? `<p style="margin:0px 0px 10px 0px;"><strong>Note</strong><br/>We always strive to deliver best services to our customers.</p>`: ''}
    //             ${orderDetails.message_on_letter ? `<p style="margin:0px 0px 10px 0px;"><strong>Personal Message</strong><br/>${orderDetails.message_on_letter}</p>` : ''}
    //             ${orderDetails.senderName ? `<p style="margin:0px 0px 10px 0px;"><strong>From,</strong><br/>${orderDetails.senderName}</p>` : ''}
    //             ${orderDetails.message_on_cake ? `<p style="margin:0px 0px 10px 0px;"><strong>Cake Message</strong><br/>${orderDetails.message_on_cake}</p>` : ''}
    //             ${orderDetails.delivery_instructions ? `<p style="margin:0px 0px 10px 0px;"><strong>Instructions for us</strong><br/>${orderDetails.delivery_instructions}</p>` : ''}
    //             ${orderDetails.deliverySlot ? `<p style="margin:0px 0px 10px 0px;"><strong>Delivery Type</strong><br/>${orderDetails.deliverySlot =='standardDelivery'? 'Standard Delivery':orderDetails.deliverySlot=='midNightDelivery'? 'MidNight Delivery':orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery': orderDetails.deliverySlot}}</p>` : ''}
    //             ${orderDetails.DeliveryTime ? `<p style="margin:0px 0px 10px 0px;"><strong>Delivery Time</strong><br/>${orderDetails.DeliveryTime}</p>` : ''}
    //             ${orderDetails.payAgain ? `<p style="margin:0px 0px 0px 0px;"><strong><a href=${orderDetails.payAgain}>Click here to make payment</a></strong><br/></p>` : ''}
                 

    //           </td>
    //         </tr>
    //       </tbody>
    //     </table>
    //   </td>
    // </tr>`;

  //   table += `
  //   <tr>
  //   <td style="padding:0px 0px 30px 0px; border-bottom:1px solid #f0f0f0;">
  //     <table cellpadding="0" cellspacing="0" width="100%">
  //       <tbody>
  //         <tr>
  //           <td style="padding:0px 20px;">
  //             <h4 style="margin:0px;">Product Information</h4>
  //           </td>
  //         </tr>
  //         <tr>
  //           <td style="padding:10px 20px 30px 20px; ">
  //             <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0; table-layout:fixed;">
  //               <tbody>
                  
  //                 <tr>
  //                   <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Order Item</th>
  //                   <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Product Name </th>
  //                   <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Quantity </th>
  //                   <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Price</th>
  //                 </tr>
  //                 ${orderDetails.products
  //                   .map(
  //                     (
  //                       prod
  //                     ) => {return `
  //                 <tr>
  //                   <td style="text-align:left; padding:5px 10px; border-bottom:1px solid #f0f0f0;">   <img height="64" width="64" src="http://localhost:1235/upload/${
  //                     prod
  //                       .product_images[0]
  //                       ? prod
  //                           .product_images[0]
  //                            ||
  //                         prod
  //                           .product_images[0]
  //                       : settings.image
  //                   }"></td>
  //                   <td style="text-align:left; padding:5px 10px; border-bottom:1px solid #f0f0f0;"><strong>${module.exports.toTitleCase(
  //                     prod.product_name
  //                   )}</strong>
  //               ${
  //                 prod.TypeOfProduct ==
  //                 "configurable"
  //                   ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${
  //                     //   vn
  //                     // ) => {
  //                     //   return vn
  //                     //     .split(
  //                     //       "__"
  //                     //     )
  //                     //     .reduce(
  //                     //       (
  //                     //         acc,
  //                     //         x,
  //                     //         i
  //                     //       ) => {
  //                     //         if (
  //                     //           i %
  //                     //             2 ==
  //                     //           1
  //                     //         )
  //                     //           return (
  //                     //             acc +
  //                     //             (acc
  //                     //               ? ", "
  //                     //               : "") +
  //                     //             x
  //                     //           );
  //                     //         else
  //                     //           return (
  //                     //             acc +
  //                     //             ""
  //                     //           );
  //                     //       },
  //                     //       ""
  //                     //     );
  //                     // })(
  //                       prod.variant_name.split('__').filter((cu,ind)=>ind%2).join(" , ")
  //                     }</p>`
  //                   : ""
  //               }</td>
  //                   <td style="text-align:left; padding:5px 10px; border-bottom:1px solid #f0f0f0;">${+prod.qty}</td>
  //                   <td style="text-align:left; padding:5px 10px; border-bottom:1px solid #f0f0f0;">₹${
  //                     prod.totalprice - prod.tax_value
  //                   } </td>
  //                 </tr>
  //                 `})}
  //               </tbody>
  //             </table>
  //           </td>
  //         </tr>
  //         <tr>
  //           <td style="padding:0px 0px 30px 0px;">
  //             <table cellpadding="0" cellspacing="0" width="100%">
  //               <tbody>
  //                 <!--<tr>
  //                   <td style="padding:0px 20px;">
  //                     <h4 style="margin:0px;">Payment Details </h4>
  //                   </td>
  //                 </tr>-->
  //                 <tr>
  //                   <td style="padding:10px 20px 0px;">
  //                     <table cellpadding="0" cellspacing="0" width="100%">
  //                       <tbody>
  //             <tr>
  //             <td colspan="2" style="adding:5px 10px;"></td>
  //             <td style="text-align:left;padding:5px 10px;background-color:#f6f6f6;font-weight:600; width:25%; border:1px solid #f0f0f0;">Sub-Total</td>
  //             <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.totalCartPrice ? +orderDetails.totalCartPrice.toFixed(2) : 0} </td>
  //           </tr>
  //           <tr>
  //             <td colspan="2" style="adding:5px 10px;"></td>
  //             <td style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600; width:25%; border:1px solid #f0f0f0;">Discount</td>
  //             <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${ orderDetails.adminDiscount ? +orderDetails.adminDiscount.toFixed( 2 ) : 0 || +orderDetails.discountAmount ? orderDetails.discountAmount.toFixed( 2 ) : 0 || 0 }</td>
  //           </tr>
  //           <tr>
  //             <td colspan="2" style="adding:5px 10px;"></td>
  //             <td style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600; width:25%; border:1px solid #f0f0f0;">GST</td>
  //             <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.gst ? orderDetails.gst.toFixed(2): 0} </td>
  //           </tr>
  //           <tr>
  //             <td colspan="2" style="adding:5px 10px;"></td>
  //             <td style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600; border:1px solid #f0f0f0;">${orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery Charges':orderDetails.deliverySlot=='midNightDelivery'? 'Midnight Delivery Charges': 'Delivery Charges'}</td>
  //              <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.deliveryCharges ? +orderDetails.deliveryCharges.toFixed( 2 ) : 0}</td> 
  //           </tr>
  //           <tr>
  //             <td colspan="2" style="adding:5px 10px;"></td>
  //             <td style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600; width:25%; border:1px solid #f0f0f0;">Total</td>
  //             <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.total_payment ? +orderDetails.total_payment.toFixed( 2 ) : 0}</td>
  //           </tr>
                         
  //                       </tbody>
  //                     </table>
  //                   </td>
  //                 </tr>
  //               </tbody>
  //             </table>
  //           </td>
  //         </tr>
  //         <tr>
  //           <td style="padding:0px 20px 30px;">
  //             <table cellpadding="0" cellspacing="0" width="100%">
  //               <tbody>
  //                 <tr>
  //                   <td>
  //                     <h4 style="margin:0px 0px 10px 0px;">DELIVER TO:- </h4>
  //                    ${module.exports.toTitleCase( orderDetails.shipAddressName || "" )} <br/>
  //                    ${module.exports.toTitleCase(orderDetails.shippingAddress || "")}<br/>Phone: ${orderDetails.shipAddressTelephone ||""}  
  //                     </td>
  //                   <td>
  //                     <h4 style="margin:0px 0px 10px 0px;">BILL TO:- </h4>
  //                     ${module.exports.toTitleCase( orderDetails.billAddressName || "" )} <br/>
  //                     ${module.exports.toTitleCase(orderDetails.billingAddress || "")}<br/>Phone: ${orderDetails.billAddressTelephone ||""}  
  //                    </td>
  //                 </tr>
  //               </tbody>
  //             </table>
  //           </td>
  //         </tr>
  //         <tr>
  //         ${(orderDetails.freeProductDetail) ? `<td style="padding:10px 20px 0px; ">
  //             <table cellpadding="0" cellspacing="0" width="100%" style="background-color:#72aca4;">
  //               <tbody>
  //                 <tr>
  //                   <td style="padding:10px 20px 10px; "><h3 style="margin:0px 0px 0px 0px; color:#fff;">Discounts</h3></td>
  //                 </tr>
  //                 <tr>
  //                 ${orderDetails.freeProductDetail ? orderDetails.freeProductDetail : ``}
            
  //                 </tr>
  //               </tbody>
  //             </table>
  //           </td>`:''}
  //         </tr>
  //         <tr>
            
  //           <td style="padding:30px 20px 0px 20px;">
  //             ${orderDetails.Note ? `<p style="margin:0px 0px 10px 0px;"><strong>Note</strong><br/>We always strive to deliver best services to our customers.</p>`: ''}
  //             ${orderDetails.message_on_letter ? `<p style="margin:0px 0px 10px 0px;"><strong>Personal Message</strong><br/>${orderDetails.message_on_letter}</p>` : ''}
  //             ${orderDetails.senderName ? `<p style="margin:0px 0px 10px 0px;"><strong>From,</strong><br/>${module.exports.toTitleCase(orderDetails.senderName)}</p>` : ''}
  //             ${orderDetails.message_on_cake ? `<p style="margin:0px 0px 10px 0px;"><strong>Cake Message</strong><br/>${orderDetails.message_on_cake}</p>` : ''}
  //             ${orderDetails.delivery_instructions ? `<p style="margin:0px 0px 10px 0px;"><strong>Instructions for us</strong><br/>${orderDetails.delivery_instructions}</p>` : ''}
  //             ${orderDetails.deliverySlot ? `<p style="margin:0px 0px 10px 0px;"><strong>Delivery Type</strong><br/>${orderDetails.deliverySlot =='standardDelivery'? 'Standard Delivery':orderDetails.deliverySlot=='midNightDelivery'? 'Midnight Delivery':orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery': orderDetails.deliverySlot}</p>` : ''}
  //             ${(orderDetails.DeliveryTime && orderDetails.deliverySlot == 'fixedTimeDelivery') ? `<p style="margin:0px 0px 10px 0px;"><strong>Delivery Time</strong><br/>${orderDetails.DeliveryTime}</p>` : ''}
  //             ${orderDetails.payAgain ? `<p style="margin:0px 0px 0px 0px;"><strong><a href=${orderDetails.payAgain}>Click here to make payment</a></strong><br/></p>` : ''}
               

  //           </td>
  //         </tr>
  //       </tbody>
  //     </table>
  //   </td>
  // </tr>`;  

  table += `
  <tr>
  <td style="padding:0px 0px 10px 0px; border-bottom:1px solid #f0f0f0;">
    <table cellpadding="0" cellspacing="0" width="100%">
      <tbody>
        <tr>
          <td style="padding:0px 20px;">
            <h4 style="margin:0px;">Product Information</h4>
          </td>
        </tr>
        <tr>
          <td style="padding:10px 20px 10px 20px;">
            <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0; table-layout:fixed;">
              <tbody>
                
                <tr>
                  <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Order Item</th>
                  <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Product Name </th>
                  <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Quantity </th>
                  <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Price</th>
                </tr>
                ${orderDetails.products
                  .map(
                    (
                      prod
                    ) => {return `
                <tr>
                  <td style="text-align:left; padding:5px 10px; border-bottom:1px solid #f0f0f0;">   <img height="64" width="64" src="http://localhost:1235/upload/${
                    prod
                      .product_images[0]
                      ? prod
                          .product_images[0]
                           ||
                        prod
                          .product_images[0]
                      : 'Product Image' //settings.image
                  }"></td>
                  <td style="text-align:left; padding:5px 10px; border-bottom:1px solid #f0f0f0;"><strong>${module.exports.toTitleCase(
                    prod.product_name
                  )}</strong>
              ${
                prod.TypeOfProduct ==
                "configurable"
                  ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${
                    //   vn
                    // ) => {
                    //   return vn
                    //     .split(
                    //       "__"
                    //     )
                    //     .reduce(
                    //       (
                    //         acc,
                    //         x,
                    //         i
                    //       ) => {
                    //         if (
                    //           i %
                    //             2 ==
                    //           1
                    //         )
                    //           return (
                    //             acc +
                    //             (acc
                    //               ? ", "
                    //               : "") +
                    //             x
                    //           );
                    //         else
                    //           return (
                    //             acc +
                    //             ""
                    //           );
                    //       },
                    //       ""
                    //     );
                    // })(
                      prod.variant_name.split('__').filter((cu,ind)=>ind%2).join(" , ")
                    }</p>`
                  : ""
              }</td>
                  <td style="text-align:left; padding:5px 10px; border-bottom:1px solid #f0f0f0;">${+prod.qty}</td>
                  <td style="text-align:left; padding:5px 10px; border-bottom:1px solid #f0f0f0;">₹${
                    prod.totalprice.toFixed( 2 )
                  } </td>
                </tr>
                `}) .join('')}
              </tbody>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:0px 0px 0px 0px;">
            <table cellpadding="0" cellspacing="0" width="100%">
              <tbody>
                <!--<tr>
                  <td style="padding:0px 20px;">
                    <h4 style="margin:0px;">Payment Details </h4>
                  </td>
                </tr>-->
                <tr>
                  <td style="padding:10px 20px 0px;">
                    <table cellpadding="0" cellspacing="0" width="100%">
                      <tbody>
            <tr>
            <td colspan="2" style="adding:5px 10px;"></td>
            <td style="text-align:left;padding:5px 10px;background-color:#f6f6f6;font-weight:600; width:25%; border:1px solid #f0f0f0;">Sub-Total</td>
            <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.totalCartPrice ? +orderDetails.totalCartPrice.toFixed(2) : 0} </td>
          </tr>
          <tr>
            <td colspan="2" style="adding:5px 10px;"></td>
            <td style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600; width:25%; border:1px solid #f0f0f0;">Discount</td>
            <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${ orderDetails.adminDiscount ? +orderDetails.adminDiscount.toFixed( 2 ) : 0 || +orderDetails.discountAmount ? orderDetails.discountAmount.toFixed( 2 ) : 0 || 0 }</td>
          </tr>
          <!--<tr>
            <td colspan="2" style="adding:5px 10px;"></td>
            <td style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600; width:25%; border:1px solid #f0f0f0;">GST</td>
            <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.gst ? orderDetails.gst.toFixed(2): 0} </td>
          </tr>-->
          
          ${orderDetails.deliveryCharges ?`<tr>
            <td colspan="2" style="adding:5px 10px;"></td>
            <td style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600; border:1px solid #f0f0f0;">${orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery Charges':orderDetails.deliverySlot=='midNightDelivery'? 'Midnight Delivery Charges': 'Delivery Charges'}</td>
             <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.deliveryCharges ? +orderDetails.deliveryCharges.toFixed( 2 ) : 0}</td> 
          </tr>`
:
`<tr></tr>`
          }
          <tr>
            <td colspan="2" style="adding:5px 10px;"></td>
            <td style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600; width:25%; border:1px solid #f0f0f0;">Total</td>
            <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.total_payment ? +orderDetails.total_payment.toFixed( 2 ) : 0}</td>
          </tr>
                       
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
    <tr>
    <td style="padding:20px 20px 20px 20px;"><hr style="border-bottom: solid 1px #f0f0f0 !important; height: 1px; border-spacing: 0px; border: 0; margin-top: 0; margin-bottom: 0px;"></td>
    </tr>
        <tr>
          <td style="padding:0px 20px 0px;">
            <table cellpadding="0" cellspacing="0" width="100%">
              <tbody>
                <tr>
                  <td style="border-right:1px solid #f0f0f0; width:50%; padding-right:10px;box-sizing:border-box;">
                    <h4 style="margin:0px 0px 10px 0px;">DELIVER TO:- </h4>
                   ${module.exports.toTitleCase( orderDetails.shipAddressName || "" )} <br/>
                   ${module.exports.toTitleCase(orderDetails.shippingAddress || "")}<br/>Phone: ${orderDetails.shipAddressTelephone ||""}  
                  </td>
                  <td style="border-left:1px solid #ffffff; width:50%; padding-left:10px;box-sizing:border-box;">
                    <h4 style="margin:0px 0px 10px 0px;">BILL TO:- </h4>
                    ${module.exports.toTitleCase( orderDetails.billAddressName || "" )} <br/>
                    ${module.exports.toTitleCase(orderDetails.billingAddress || "")}<br/>Phone: ${orderDetails.billAddressTelephone ||""}  
                   </td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
        ${(orderDetails.freeProductDetail) ? `
		<tr>
    <td style="padding:20px 20px 20px 20px;"><hr style="border-bottom: solid 1px #f0f0f0 !important; height: 1px; border-spacing: 0px; border: 0; margin-top: 0; margin-bottom: 0px;"></td>
    </tr>
        <tr>
        ${(orderDetails.freeProductDetail) ? `<td style="padding:10px 20px 0px; ">
            <table cellpadding="0" cellspacing="0" width="100%" style="background-color:#72aca4;">
              <tbody>
                <tr>
                  <td style="padding:10px 20px 10px; "><h3 style="margin:0px 0px 0px 0px; color:#fff;">Discounts</h3></td>
                </tr>
                <tr>
                ${orderDetails.freeProductDetail ? orderDetails.freeProductDetail : ``}
          
                </tr>
              </tbody>
            </table>
          </td>`:''}
        </tr>` : ''}
		<tr>
    <td style="padding:20px 20px 20px 20px;"><hr style="border-bottom: solid 1px #f0f0f0 !important; height: 1px; border-spacing: 0px; border: 0; margin-top: 0; margin-bottom: 0px;"></td>
    </tr>
        <tr>
          
          <td style="padding:0px 20px 0px 20px;">
            ${orderDetails.Note ? `<p style="margin:0px 0px 10px 0px;"><strong>Note</strong><br/>We always strive to deliver best services to our customers.</p>`: ''}
            ${orderDetails.message_on_letter ? `<p style="margin:0px 0px 10px 0px;"><strong>Personal Message</strong><br/>${orderDetails.message_on_letter}</p>` : ''}
            ${orderDetails.senderName ? `<p style="margin:0px 0px 10px 0px;"><strong>From,</strong><br/>${module.exports.toTitleCase(orderDetails.senderName)}</p>` : ''}
            ${orderDetails.message_on_cake ? `<p style="margin:0px 0px 10px 0px;"><strong>Cake Message</strong><br/>${orderDetails.message_on_cake}</p>` : ''}
            ${orderDetails.delivery_instructions ? `<p style="margin:0px 0px 10px 0px;"><strong>Instructions for us</strong><br/>${orderDetails.delivery_instructions}</p>` : ''}
            ${orderDetails.deliverySlot ? `<p style="margin:0px 0px 10px 0px;"><strong>Delivery Type</strong><br/>${orderDetails.deliverySlot =='standardDelivery'? 'Standard Delivery':orderDetails.deliverySlot=='midNightDelivery'? 'Midnight Delivery':orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery': orderDetails.deliverySlot}</p>` : ''}
            ${(orderDetails.DeliveryTime && orderDetails.deliverySlot == 'fixedTimeDelivery') ? `<p style="margin:0px 0px 10px 0px;"><strong>Delivery Time</strong><br/>${orderDetails.DeliveryTime}</p>` : ''}
            ${orderDetails.payAgain ? `<p style="margin:0px 0px 0px 0px;"><strong><a href=${orderDetails.payAgain}>Click here to make payment</a></strong><br/></p>` : ''}
             

          </td>
        </tr>
      </tbody>
    </table>
  </td>
</tr>`;   
  }
    return table;
  },
  // OrderDetails: async function (orderDetails) {
  //   let settings = await Settings.findOne({}).lean();
  //   // let hostUrl = settings.weblink.split("/#/")[0];
  //   let apiUrl = settings?.apilink;
  //   let table = "";
  //   if(orderDetails){
  //     table += `
  //     <tr>
  //     <td style="padding:0px 0px 30px 0px; border-bottom:1px solid #f0f0f0;">
  //       <table cellpadding="0" cellspacing="0" width="100%">
  //         <tbody>
  //           <tr>
  //             <td style="padding:0px 20px;">
  //               <h4 style="margin:0px;">Product Information</h4>
  //             </td>
  //           </tr>
  //           <tr>
  //             <td style="padding:10px 20px 30px 20px; ">
  //               <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0;">
  //                 <tbody>
                    
  //                   <tr>
  //                     <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Order Item</th>
  //                     <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Product Name </th>
  //                     <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Quantity </th>
  //                     <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Price</th>
  //                   </tr>
  //                   ${orderDetails.products
  //                     .map(
  //                       (
  //                         prod
  //                       ) => {return `
  //                   <tr>
  //                     <td style="text-align:left; padding:5px 10px;">   <img height="64" width="64" src="http://localhost:1235/upload/${
  //                       prod
  //                         .product_images[0]
  //                         ? prod
  //                             .product_images[0]
  //                              ||
  //                           prod
  //                             .product_images[0]
  //                         : settings.image
  //                     }"></td>
  //                     <td style="text-align:left; padding:5px 10px;"><strong>${module.exports.toTitleCase(
  //                       prod.product_name
  //                     )}</strong>
  //                 ${
  //                   prod.TypeOfProduct ==
  //                   "configurable"
  //                     ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${
  //                       //   vn
  //                       // ) => {
  //                       //   return vn
  //                       //     .split(
  //                       //       "__"
  //                       //     )
  //                       //     .reduce(
  //                       //       (
  //                       //         acc,
  //                       //         x,
  //                       //         i
  //                       //       ) => {
  //                       //         if (
  //                       //           i %
  //                       //             2 ==
  //                       //           1
  //                       //         )
  //                       //           return (
  //                       //             acc +
  //                       //             (acc
  //                       //               ? ", "
  //                       //               : "") +
  //                       //             x
  //                       //           );
  //                       //         else
  //                       //           return (
  //                       //             acc +
  //                       //             ""
  //                       //           );
  //                       //       },
  //                       //       ""
  //                       //     );
  //                       // })(
  //                         prod.variant_name.split('__').filter((cu,ind)=>ind%2).join(" , ")
  //                       }</p>`
  //                     : ""
  //                 }</td>
  //                     <td style="text-align:left; padding:5px 10px;">${+prod.qty}</td>
  //                     <td style="text-align:left; padding:5px 10px;">₹${
  //                       prod.totalprice - prod.tax_value
  //                     } </td>
  //                   </tr>
  //                   `})}
  //                 </tbody>
  //               </table>
  //             </td>
  //           </tr>
  //           <tr>
  //             <td style="padding:0px 0px 30px 0px;">
  //               <table cellpadding="0" cellspacing="0" width="100%">
  //                 <tbody>
  //                   <tr>
  //                     <td style="padding:0px 20px;">
  //                       <h4 style="margin:0px;">Payment Details </h4>
  //                     </td>
  //                   </tr>
  //                   <tr>
  //                     <td style="padding:10px 20px 0px;">
  //                       <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0;">
  //                         <tbody>
  //                           <tr>
  //                             <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6;font-weight:600;">Sub-Total</th>
  //                             <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600;">Discount</th>
  //                             <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600;">GST</th>
  //                             <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600;">${orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery Charges': 'Delivery Charges'}</th>
  //                             <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Total</th>
  //                           </tr>
  //                           <tr>
  //                             <td style="text-align:left; padding:5px 10px;">₹${orderDetails.totalCartPrice ? +orderDetails.totalCartPrice.toFixed(2) : 0} </td>
  //                             <td style="text-align:left; padding:5px 10px;">₹${ orderDetails.adminDiscount ? +orderDetails.adminDiscount.toFixed( 2 ) : 0 || +orderDetails.discountAmount ? orderDetails.discountAmount.toFixed( 2 ) : 0 || 0 }</td>
  //                             <td style="text-align:left; padding:5px 10px;">₹${orderDetails.gst ? orderDetails.gst.toFixed(2): 0} </td>
  //                             <td style="text-align:left; padding:5px 10px;">₹${orderDetails.deliveryCharges ? +orderDetails.deliveryCharges.toFixed( 2 ) : 0}</td> 
  //                             <td style="text-align:left; padding:5px 10px;">₹${orderDetails.total_payment ? +orderDetails.total_payment.toFixed( 2 ) : 0}</td>
  //                           </tr>
  //                         </tbody>
  //                       </table>
  //                     </td>
  //                   </tr>
  //                 </tbody>
  //               </table>
  //             </td>
  //           </tr>
  //           <tr>
  //             <td style="padding:0px 20px 30px;">
  //               <table cellpadding="0" cellspacing="0" width="100%">
  //                 <tbody>
  //                   <tr>
  //                     <td>
  //                       <h4 style="margin:0px 0px 10px 0px;">DELIVER TO:- </h4>
  //                      ${module.exports.toTitleCase( orderDetails.shipAddressName || "" )} <br/>
  //                      ${module.exports.toTitleCase(orderDetails.shippingAddress || "")}<br/>Phone: ${orderDetails.shipAddressTelephone ||""}  
  //                       </td>
  //                     <td>
  //                       <h4 style="margin:0px 0px 10px 0px;">BILL TO:- </h4>
  //                       ${module.exports.toTitleCase( orderDetails.billAddressName || "" )} <br/>
  //                       ${module.exports.toTitleCase(orderDetails.billingAddress || "")}<br/>Phone: ${orderDetails.billAddressTelephone ||""}  
  //                      </td>
  //                   </tr>
  //                 </tbody>
  //               </table>
  //             </td>
  //           </tr>
  //           <tr>
  //           ${(orderDetails.freeProductDetail || orderDetails.adminDiscount || orderDetails.discountAmount) ? `<td style="padding:10px 20px 0px; ">
  //               <table cellpadding="0" cellspacing="0" width="100%" style="background-color:#72aca4;">
  //                 <tbody>
  //                   <tr>
  //                     <td style="padding:10px 20px 10px; "><h3 style="margin:0px 0px 0px 0px; color:#fff;">Discounts</h3></td>
  //                   </tr>
  //                   <tr>
  //                   ${orderDetails.freeProductDetail ? orderDetails.freeProductDetail : ``}
  //                     ${(orderDetails.adminDiscount || orderDetails.discountAmount) ?  `
  //                     <td style="padding:10px 20px;">
  //                       <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0; background-color:#fff;">
  //                         <tbody>
                            
  //                           <tr>
  //                             <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Amount</th>
  //                           </tr>
  //                           <tr>
  //                             <td style="text-align:left; padding:5px 10px;">${ orderDetails.adminDiscount ? orderDetails.adminDiscount.toFixed( 2 ) : 0 || orderDetails.discountAmount ? orderDetails.discountAmount.toFixed( 2 ) : 0 || 0 }</td>
  //                           </tr>
  //                         </tbody>
  //                       </table>
  //                     </td>
  //                     `: ''}
  //                   </tr>
  //                 </tbody>
  //               </table>
  //             </td>`:''}
  //           </tr>
  //           <tr>
              
  //             <td style="padding:30px 20px 0px 20px;">
  //               ${orderDetails.Note ? `<p style="margin:0px 0px 10px 0px;"><strong>Note</strong><br/>We always strive to deliver best services to our customers.</p>`: ''}
  //               ${orderDetails.message_on_letter ? `<p style="margin:0px 0px 10px 0px;"><strong>Personal Message</strong><br/>${orderDetails.message_on_letter}</p>` : ''}
  //               ${orderDetails.senderName ? `<p style="margin:0px 0px 10px 0px;"><strong>From,</strong><br/>${orderDetails.senderName}</p>` : ''}
  //               ${orderDetails.message_on_cake ? `<p style="margin:0px 0px 10px 0px;"><strong>Cake Message</strong><br/>${orderDetails.message_on_cake}</p>` : ''}
  //               ${orderDetails.delivery_instructions ? `<p style="margin:0px 0px 10px 0px;"><strong>Instructions for us</strong><br/>${orderDetails.delivery_instructions}</p>` : ''}
  //               ${orderDetails.deliverySlot ? `<p style="margin:0px 0px 10px 0px;"><strong>Delivery Type</strong><br/>${orderDetails.deliverySlot =='standardDelivery'? 'Standard Delivery':orderDetails.deliverySlot=='midNightDelivery'? 'MidNight Delivery':orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery': orderDetails.deliverySlot}}</p>` : ''}
  //               ${orderDetails.DeliveryTime ? `<p style="margin:0px 0px 10px 0px;"><strong>Delivery Time</strong><br/>${orderDetails.DeliveryTime}</p>` : ''}
  //               ${orderDetails.payAgain ? `<p style="margin:0px 0px 0px 0px;"><strong><a href=${orderDetails.payAgain}>Click here to make payment</a></strong><br/></p>` : ''}
                 

  //             </td>
  //           </tr>
  //         </tbody>
  //       </table>
  //     </td>
  //   </tr>`;
  //   }
  //   return table;
  // },
  OrderDetailsOld: async function (orderDetails) {
    // order table
    let settings = await Settings.findOne({}).lean();
    // let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings?.apilink;
    let table = "";
    if (orderDetails) {
      table += `<tr>
                    <td style="background-color:#fff;">
                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="content-mailer">
                            <tbody>
                                <tr>
                                    <td style="padding:15px;" class="mailer-start-prduct">
                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" style="background-color:#F9F9F9;border:1px solid #d1d1d1;padding:15px;" class="mailer-product-header" >
                                            <tbody>
                                                <tr>
                                                    <td>
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-status">
                                                            <tbody>
                                                                <tr>
                                                                    <td style="vertical-align:top;">
                                                                        <h6 style="margin:0px;font-size:16px; color:#323232;">${
                                                                           orderDetails.booking_code
                                                                        }</h6>
                                                                        <p style="margin:0px;color:#7E7E7E;font-size:12px;">${
                                                                          orderDetails.dates
                                                                            ? "Subscription"
                                                                            : "Order"
                                                                        } Placed on: <strong style="color:#323232;font-size:12px;">${orderDetails.createDate.toDateString()}</strong></p>
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                
                                                
                                                <tr>
                                                    <td>
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-order-item">
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                        <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;font-weight:700;">${
                                                                          orderDetails.dates
                                                                            ? "Subscription"
                                                                            : "Order"
                                                                        } Items</h6>
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="vertical-align:top; max-height: 230px; overflow: hidden; overflow-y: inherit;    display: block;" class="content-datab-box">
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-product-list" >
                                                            <tbody>
                                                                
                                                                ${orderDetails.products
                                                                  .map(
                                                                    (
                                                                      prod
                                                                    ) => `<tr>
                                                                <td style="vertical-align:top;padding-bottom:10px;">
                                                                    <span style="display:table-cell;vertical-align:top;">
                                                                    <img height="64" width="64" src="${apiUrl}/upload/${
                                                                      prod
                                                                        .product_images[0]
                                                                        ? prod
                                                                            .product_images[0]
                                                                             ||
                                                                          prod
                                                                            .product_images[0]
                                                                        : settings.image
                                                                    }">
                                                                    </span>
                                                                    <span style="display:table-cell; vertical-align:top;padding-left:8px;">
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"><strong style="color:#f9b1b1;font-size:14px;">${module.exports.toTitleCase(
                                                                          prod.product_name
                                                                        )}</strong> ${
                                                                      prod.TypeOfProduct ==
                                                                      "simple"
                                                                        ? `- ${
                                                                          prod.qty
                                                                        
                                                                          }`
                                                                        : ""
                                                                    }
                                                                    </p>
                                                                    ${
                                                                      prod.TypeOfProduct ==
                                                                      "configurable"
                                                                        ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${((
                                                                            vn
                                                                          ) => {
                                                                            return vn
                                                                              .split(
                                                                                "__"
                                                                              )
                                                                              .reduce(
                                                                                (
                                                                                  acc,
                                                                                  x,
                                                                                  i
                                                                                ) => {
                                                                                  if (
                                                                                    i %
                                                                                      2 ==
                                                                                    1
                                                                                  )
                                                                                    return (
                                                                                      acc +
                                                                                      (acc
                                                                                        ? ", "
                                                                                        : "") +
                                                                                      x
                                                                                    );
                                                                                  else
                                                                                    return (
                                                                                      acc +
                                                                                      ""
                                                                                    );
                                                                                },
                                                                                ""
                                                                              );
                                                                          })(
                                                                            prod.variant_name
                                                                          )}</p>`
                                                                        : ""
                                                                    }
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;">Quantity ${
                                                                          prod.qty
                                                                        }</p>
                                                                        ${
                                                                          prod.TypeOfProduct ==
                                                                          "group"
                                                                            ? `
                                                                               
                                                                                                 
                                                                            <p style="margin-top:0px;margin-bottom:2px;font-size:14px;color:#B1B1B1;">
                                                                            
                                                                            ${+prod.qty}
                                                                            </p>
                                                                            `
                                                                                  
                                                                                
                                                                            : ""
                                                                        }
                                                                    </span>
                                                                </td>
                                                                <td style="text-align:right; vertical-align:top; padding-bottom:10px; font-size:14px;color:#323232; font-weight:700; padding-right:15px;">
                                                                    ₹${
                                                                      prod.totalprice - prod.tax_value
                                                                    }
                                                                </td>
                                                            </tr>`
                                                                  )
                                                                  .join("")}
                                                                  ${(orderDetails?.customProducts && orderDetails.customProducts.length > 0) ?  orderDetails.customProducts
                                                                    .map(
                                                                      (
                                                                        prod
                                                                      ) => `<tr>
                                                                  <td style="vertical-align:top;padding-bottom:10px;">
                                                                      <span style="display:table-cell;vertical-align:top;">
                                                                      <img height="64" width="64" src="${apiUrl}/upload/wMcnxJbnTn1683106225166.png">
                                                                      </span>
                                                                      <span style="display:table-cell; vertical-align:top;padding-left:8px;">
                                                                          <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"><strong style="color:#f9b1b1;font-size:14px;">${module.exports.toTitleCase(
                                                                            prod.product_name
                                                                          )}</strong><span></span></p>
                                                                      
                                                                          <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;">Quantity ${
                                                                            prod.qty
                                                                          }</p>
                                                                      </span>
                                                                  </td>
                                                                  <td style="text-align:right; vertical-align:top; padding-bottom:10px; font-size:14px;color:#323232; font-weight:700; padding-right:15px;">
                                                                      ₹ ${
                                                                        prod.price*prod.qty
                                                                      }
                                                                  </td>
                                                              </tr>`
                                                                    )
                                                                    .join("") : ""}
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                      
                                                <tr>
                                                    <td class="payment-box-detail">
                                                        <table  cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-payment" >
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                    <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;margin-bottom:5px; font-weight:700;">Payment Details</h6>
                                                                    </td>
                                                                </tr>
                                  
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td class="Order-Details" class="mailer-order-det">
                                                        <table  cellpadding="0" cellspacing="0" width="100%" align="center" >
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                    <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;margin-bottom:5px; font-weight:700;">Order Details</h6>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td>
                                                                        <table  cellpadding="0" cellspacing="0" width="100%" align="center" class="order-content-stuts-wer">
                                                                            <tbody>

                                                                                <tr>
                                                                                    <td class="order-left" style="font-size: 14px; color: #B1B1B1;padding-top:10px;">Sub-Total</td>
                                                                                    <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;padding-top:10px;">₹${orderDetails.totalCartPrice.toFixed(
                                                                                      2
                                                                                    )}</td>
                                                                                </tr>
                                                                                
                                                                                ${
                                                                                  orderDetails.adminDiscount
                                                                                    ? `<tr>
                                                                                            <td class="order-left" style="font-size: 14px; color: #B1B1B1;">Discount</td>
                                                                                            <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.adminDiscount.toFixed(
                                                                                              2
                                                                                            )}</td>
                                                                                        </tr>`
                                                                                    : ""
                                                                                }
                                                                                ${
                                                                                  orderDetails.discountAmount
                                                                                    ? `<tr>
                                                                                            <td class="order-left" style="font-size: 14px; color: #B1B1B1;">Discount </td>
                                                                                            <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.discountAmount.toFixed(
                                                                                              2
                                                                                            )}</td>
                                                                                        </tr>`
                                                                                    : ""
                                                                                }
                                                                                ${
                                                                                  orderDetails.redeemDiscount
                                                                                    ? `<tr>
                                                                                            <td class="order-left" style="font-size: 14px; color: #B1B1B1;">Redeem Point Discount </td>
                                                                                            <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.redeemDiscount.toFixed(
                                                                                              2
                                                                                            )}</td>
                                                                                        </tr>`
                                                                                    : ""
                                                                                }
                                                                                ${
                                                                                  orderDetails.referralDiscount
                                                                                    ? `<tr>
                                                                                            <td class="order-left" style="font-size: 14px; color: #B1B1B1;">Referral Discount </td>
                                                                                            <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.referralDiscount.toFixed(
                                                                                              2
                                                                                            )}</td>
                                                                                        </tr>`
                                                                                    : ""
                                                                                }

                                                                                <tr>
                                                                                    <td class="order-left" style="font-size: 14px; color: #B1B1B1;">GST</td>
                                                                                    <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.gst.toFixed(
                                                                                      2
                                                                                    )}</td>
                                                                                </tr>

                                                                                ${
                                                                                  orderDetails.deliveryCharges
                                                                                    ? `<tr>
                                                                                                <td class="order-left" style="font-size: 14px; color: #B1B1B1;">Delivery Charges</td>
                                                                                                <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.deliveryCharges}</td>
                                                                                            </tr>`
                                                                                    : ""
                                                                                }

                                                                                ${
                                                                                  orderDetails.codCharges
                                                                                    ? `<tr>
                                                                                                <td class="order-left" style="font-size: 14px; color: #B1B1B1;padding-bottom:10px;">COD Charges</td>
                                                                                                <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;padding-bottom:10px;">₹${orderDetails.codCharges}</td>
                                                                                            </tr>`
                                                                                    : ""
                                                                                }

                                                                                ${
                                                                                  orderDetails.dates
                                                                                    ? `<tr>
                                                                                            <td class="order-left" style="font-size: 14px; color: #B1B1B1;">No. Of Days </td>
                                                                                            <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">${orderDetails.dates.length}</td>
                                                                                        </tr>`
                                                                                    : ""
                                                                                }
                                                                                
                                                                                <tr>
                                                                                    <td style="font-size:16px; color:#323232;padding-top:10px;border-top:1px solid #EBEBEB;font-weight:700;">Total</td>
                                                                                    <td style="font-size:16px; color:#323232;text-align:right; padding-top:10px;border-top:1px solid #EBEBEB; font-weight:700;">₹${
                                                                                      orderDetails.dates
                                                                                        ? orderDetails.total_payment *
                                                                                          orderDetails
                                                                                            .dates
                                                                                            .length
                                                                                        : orderDetails.total_payment
                                                                                    }</td>
                                                                                </tr>
                                                                                  ${
                                                                                  orderDetails.adminDiscount
                                                                                    ? `<tr>
                                                                                            <td class="order-left" style="font-size: 14px; color: #B1B1B1;">Congratulations!!! You Got Huge Discount</td>
                                                                                            <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.adminDiscount.toFixed(
                                                                                              2
                                                                                            )}</td>
                                                                                        </tr>`
                                                                                    : ""
                                                                                }
                                                                                ${
                                                                                  orderDetails.discountAmount
                                                                                    ? `<tr>
                                                                                            <td class="order-left" style="font-size: 14px; color: #B1B1B1;">Congratulations!!! You Got Huge Discount </td>
                                                                                            <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.discountAmount.toFixed(
                                                                                              2
                                                                                            )}</td>
                                                                                        </tr>`
                                                                                    : ""
                                                                                }
                                                                            </tbody>
                                                                        </table>
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>
                <tr>
                <td class="shipping-box-detail">
                    <table  cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-shipping" >
                        <tbody>
                            <tr>
                                <td>
                                <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;margin-bottom:5px; font-weight:700;">Deliver To:-</h6>
                                </td>
                            </tr>
                            <tr>
                                <td style="font-size:14px;color:#B1B1B1;">${module.exports.toTitleCase(
                                  orderDetails.shipAddressName || ""
                                )}<br/> 
                                ${module.exports.toTitleCase(
                                  orderDetails.shippingAddress ||
                                    ""
                                )}<br/> 
                                Phone: ${
                                  orderDetails.shipAddressTelephone ||
                                    ""
                               }<br/> 
                              </td>
                            </tr>
                            <tr>
                            <td>
                            <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;margin-bottom:5px; font-weight:700;">Bill To:-</h6>
                            </td>
                        </tr>
                        <tr>
                  
                            <td style="font-size:14px;color:#B1B1B1;">${module.exports.toTitleCase(
                              orderDetails.billAddressName ||""
                            )}<br/> 
                            ${module.exports.toTitleCase(
                              orderDetails.billingAddress ||
                                ""
                            )}<br/> 
                            Phone: ${
                              orderDetails.billAddressTelephone ||
                                ""
                           }<br/> 
                          </td>
                        </tr>
                        </tbody>
                    </table>
                </td>
            </tr>

            <tr><td>Note: We always strive to deliver best services to our customers. </td></tr></br>
            ${orderDetails.message_on_letter ? `<tr><td>Personal Message: ${orderDetails.message_on_letter}</td></tr></br>`: ''}
            ${orderDetails.message_on_cake ? `<tr><td>Message On Cake: ${orderDetails.message_on_cake}</td></tr></br>`: ''}
            ${orderDetails.delivery_instructions ? `</br><tr><td>Instructions for us: ${orderDetails.delivery_instructions}</td></tr></br>`: ''}
            ${orderDetails.freeProductDetail ?  `<tr><td>Congratulations!!! You got huge discount of free products</tr></td> ${orderDetails.freeProductDetail}`: ''}
                ${orderDetails.payAgain ? `<tr><td><a href=${orderDetails.payAgain}>Click here to make payment</a></td></tr>`: ''}`;
    }
    return table;
  },  

  OrderDetailWithCourierItem: async function (orderDetails) {
    let settings = await Settings.findOne({}).lean();
    // let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings?.apilink;
    let table = "";
    if(orderDetails){
    table += `
    <tr>
    <td style="padding:0px 0px 10px 0px; border-bottom:1px solid #f0f0f0;">
    <table cellpadding="0" cellspacing="0" width="100%">
    <tbody>
    <tr>
    <td style="padding:0px 20px;">
    <h4 style="margin:0px;">Product Information</h4>
    </td>
    </tr>
    <tr>
    <td style="padding:10px 20px 10px 20px;">
    <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0; table-layout:fixed;">
    <tbody>
    <tr>
    <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Order Item</th>
    <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Product Name </th>
    <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Delivery Date</th>
    <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Quantity </th>
    <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Price</th>
    </tr>
    ${orderDetails.products
    .map(
    (
    prod
    ) => { 
    let expectedDelivery;
    if (prod.slaUpperLimit) {
    const dd = new Date();
    let currentIndiaDate=new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))
    dd.setDate(currentIndiaDate.getDate()+prod.slaUpperLimit);
    const formattedDate = dd.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
    });
    // console.log(formattedDate);
    expectedDelivery = `Expected Delivery on or before ${formattedDate}`;
    } else {
    expectedDelivery = orderDetails.DeliveryDate;
    }
    return `
    <tr>
    <td style="text-align:left; padding:5px 10px; border-bottom:1px solid #f0f0f0;"> <img height="64" width="64" src="http://localhost:1235/upload/${
    prod
    .product_images[0]
    ? prod
    .product_images[0]
    ||
    prod
    .product_images[0]
    : 'Product Image' //settings.image
    }"></td>
    <td style="text-align:left; padding:5px 10px; border-bottom:1px solid #f0f0f0;"><strong>${module.exports.toTitleCase(
    prod.product_name
    )}</strong>
    ${
    prod.TypeOfProduct ==
    "configurable"
    ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${
    prod.variant_name.split('__').filter((cu,ind)=>ind%2).join(" , ")
    }</p>`
    : ""
    }</td>
    <td style="text-align:left; padding:5px 10px; border-bottom:1px solid #f0f0f0;">${expectedDelivery}</td>
    
    <td style="text-align:left; padding:5px 10px; border-bottom:1px solid #f0f0f0;">${+prod.qty}</td>
    <td style="text-align:left; padding:5px 10px; border-bottom:1px solid #f0f0f0;">₹${
     prod.totalprice
    } </td>
    </tr>
    `}) .join('')}
    </tbody>
    </table>
    </td>
    </tr>
    <tr>
    <td style="padding:0px 0px 0px 0px;">
    <table cellpadding="0" cellspacing="0" width="100%">
    <tbody>
    <!--<tr>
    <td style="padding:0px 20px;">
    <h4 style="margin:0px;">Payment Details </h4>
    </td>
    </tr>-->
    <tr>
    <td style="padding:10px 20px 0px;">
    <table cellpadding="0" cellspacing="0" width="100%">
    <tbody>
    <tr>
    <td colspan="2" style="adding:5px 10px;"></td>
    <td style="text-align:left;padding:5px 10px;background-color:#f6f6f6;font-weight:600; width:25%; border:1px solid #f0f0f0;">Sub-Total</td>
    <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.totalCartPrice ? +orderDetails.totalCartPrice.toFixed(2) : 0} </td>
    </tr>
    <tr>
    <td colspan="2" style="adding:5px 10px;"></td>
    <td style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600; width:25%; border:1px solid #f0f0f0;">Discount</td>
    <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${ orderDetails.adminDiscount ? +orderDetails.adminDiscount.toFixed( 2 ) : 0 || +orderDetails.discountAmount ? orderDetails.discountAmount.toFixed( 2 ) : 0 || 0 }</td>
    </tr>
    <!-- <tr>
    <td colspan="2" style="adding:5px 10px;"></td>
    <td style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600; width:25%; border:1px solid #f0f0f0;">GST</td>
    <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.gst ? orderDetails.gst.toFixed(2): 0} </td>
    </tr> -->
    ${orderDetails.deliveryCharges ?` <tr>
    <td colspan="2" style="adding:5px 10px;"></td>
    <td style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600; border:1px solid #f0f0f0;">${orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery Charges':orderDetails.deliverySlot=='midNightDelivery'? 'Midnight Delivery Charges': 'Delivery Charges'}</td>
    <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.deliveryCharges ? +orderDetails.deliveryCharges.toFixed( 2 ) : 0}</td> 
    </tr>`
    :
    `<tr></tr> `
    }
    <tr>
    <td colspan="2" style="adding:5px 10px;"></td>
    <td style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600; width:25%; border:1px solid #f0f0f0;">Total</td>
    <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.total_payment ? +orderDetails.total_payment.toFixed( 2 ) : 0}</td>
    </tr>
    </tbody>
    </table>
    </td>
    </tr>
    </tbody>
    </table>
    </td>
    </tr>
    <tr>
    <td style="padding:20px 20px 20px 20px;"><hr style="border-bottom: solid 1px #f0f0f0 !important; height: 1px; border-spacing: 0px; border: 0; margin-top: 0; margin-bottom: 0px;"></td>
    </tr>
    <tr>
    <td style="padding:0px 20px 0px;">
    <table cellpadding="0" cellspacing="0" width="100%">
    <tbody>
    <tr>
    <td style="border-right:1px solid #f0f0f0; width:50%; padding-right:10px;box-sizing:border-box;">
    <h4 style="margin:0px 0px 10px 0px;">DELIVER TO:- </h4>
    ${module.exports.toTitleCase( orderDetails.shipAddressName || "" )} <br/>
    ${module.exports.toTitleCase(orderDetails.shippingAddress || "")}<br/>Phone: ${orderDetails.shipAddressTelephone ||""} 
    </td>
    <td style="border-left:1px solid #ffffff; width:50%; padding-left:10px;box-sizing:border-box;">
    <h4 style="margin:0px 0px 10px 0px;">BILL TO:- </h4>
    ${module.exports.toTitleCase( orderDetails.billAddressName || "" )} <br/>
    ${module.exports.toTitleCase(orderDetails.billingAddress || "")}<br/>Phone: ${orderDetails.billAddressTelephone ||""} 
    </td>
    </tr>
    </tbody>
    </table>
    </td>
    </tr>
    ${(orderDetails.freeProductDetail) ? `
    <tr>
    <td style="padding:20px 20px 20px 20px;"><hr style="border-bottom: solid 1px #f0f0f0 !important; height: 1px; border-spacing: 0px; border: 0; margin-top: 0; margin-bottom: 0px;"></td>
    </tr>
    <tr>
    ${(orderDetails.freeProductDetail) ? `<td style="padding:10px 20px 0px; ">
    <table cellpadding="0" cellspacing="0" width="100%" style="background-color:#72aca4;">
    <tbody>
    <tr>
    <td style="padding:10px 20px 10px; "><h3 style="margin:0px 0px 0px 0px; color:#fff;">Discounts</h3></td>
    </tr>
    <tr>
    ${orderDetails.freeProductDetail ? orderDetails.freeProductDetail : ``}
    </tr>
    </tbody>
    </table>
    </td>`:''}
    </tr>` : ''}
    <tr>
    <td style="padding:20px 20px 20px 20px;"><hr style="border-bottom: solid 1px #f0f0f0 !important; height: 1px; border-spacing: 0px; border: 0; margin-top: 0; margin-bottom: 0px;"></td>
    </tr>
    <tr>
    <td style="padding:0px 20px 0px 20px;">
    ${orderDetails.Note ? `<p style="margin:0px 0px 10px 0px;"><strong>Note</strong><br/>We always strive to deliver best services to our customers.</p>`: ''}
    ${orderDetails.message_on_letter ? `<p style="margin:0px 0px 10px 0px;"><strong>Personal Message</strong><br/>${orderDetails.message_on_letter}</p>` : ''}
    ${orderDetails.senderName ? `<p style="margin:0px 0px 10px 0px;"><strong>From,</strong><br/>${module.exports.toTitleCase(orderDetails.senderName)}</p>` : ''}
    ${orderDetails.message_on_cake ? `<p style="margin:0px 0px 10px 0px;"><strong>Cake Message</strong><br/>${orderDetails.message_on_cake}</p>` : ''}
    ${orderDetails.delivery_instructions ? `<p style="margin:0px 0px 10px 0px;"><strong>Instructions for us</strong><br/>${orderDetails.delivery_instructions}</p>` : ''}
    ${orderDetails.deliverySlot ? `<p style="margin:0px 0px 10px 0px;"><strong>Delivery Type(Non- courier items)</strong><br/>${orderDetails.deliverySlot =='standardDelivery'? 'Standard Delivery':orderDetails.deliverySlot=='midNightDelivery'? 'Midnight Delivery':orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery': orderDetails.deliverySlot}</p>` : ''}
    ${(orderDetails.DeliveryTime && orderDetails.deliverySlot == 'fixedTimeDelivery') ? `<p style="margin:0px 0px 10px 0px;"><strong>Delivery Time</strong><br/>${orderDetails.DeliveryTime}</p>` : ''}
    ${orderDetails.payAgain ? `<p style="margin:0px 0px 0px 0px;"><strong><a href=${orderDetails.payAgain}>Click here to make payment</a></strong><br/></p>` : ''}
    
    </td>
    </tr>
    </tbody>
    </table>
    </td>
    </tr>`; 
    }
    return table;
    },
    
  // FreeProductDetails: async function (orderDetails) {
  //   // order table
  //   let settings = await Settings.findOne({}).lean();
  //   // let hostUrl = settings.weblink.split("/#/")[0];
  //   let apiUrl = settings?.apilink;
  //   let table = "";
  //   if (orderDetails) {
  //     table += `<tr>
  //                   <td style="background-color:#fff;">
  //                       <table cellpadding="0" cellspacing="0" width="100%" align="center" class="content-mailer">
  //                           <tbody>
  //                               <tr>
  //                                   <td style="padding:15px;" class="mailer-start-prduct">
  //                                       <table cellpadding="0" cellspacing="0" width="100%" align="center" style="background-color:#F9F9F9;border:1px solid #d1d1d1;padding:15px;" class="mailer-product-header" >
  //                                           <tbody>
  //                                               <tr>
  //                                                   <td>
  //                                                       <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-status">
  //                                                           <tbody>
  //                                                               <tr>
  //                                                                   <td style="vertical-align:top;">
  //                                                                       <h6 style="margin:0px;font-size:16px; color:#323232;">${
  //                                                                          orderDetails.booking_code
  //                                                                       }</h6>
  //                                                                       <p style="margin:0px;color:#7E7E7E;font-size:12px;">${
  //                                                                         orderDetails.dates
  //                                                                           ? "Subscription"
  //                                                                           : "Order"
  //                                                                       } Placed on: <strong style="color:#323232;font-size:12px;">${orderDetails.createDate.toDateString()}</strong></p>
  //                                                                   </td>
                                                              
  //                                                               </tr>
  //                                                           </tbody>
  //                                                       </table>
  //                                                   </td>
  //                                               </tr>
                                                
                                                
  //                                               <tr>
  //                                                   <td>
  //                                                       <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-order-item">
  //                                                           <tbody>
  //                                                               <tr>
  //                                                                   <td>
  //                                                                       <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;font-weight:700;">${
  //                                                                         orderDetails.dates
  //                                                                           ? "Subscription"
  //                                                                           : "Order"
  //                                                                       } Items</h6>
  //                                                                   </td>
  //                                                               </tr>
  //                                                           </tbody>
  //                                                       </table>
  //                                                   </td>
  //                                               </tr>
  //                                               <tr>
  //                                                   <td style="vertical-align:top; max-height: 230px; overflow: hidden; overflow-y: inherit;    display: block;" class="content-datab-box">
  //                                                       <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-product-list" >
  //                                                           <tbody>
                                                                
  //                                                               ${orderDetails.products
  //                                                                 .map(
  //                                                                   (
  //                                                                     prod
  //                                                                   ) => `<tr>
  //                                                               <td style="vertical-align:top;padding-bottom:10px;">
  //                                                                   <span style="display:table-cell;vertical-align:top;">
  //                                                                   <img height="64" width="64" src="${apiUrl}/upload/${
  //                                                                     prod
  //                                                                       .product_images[0]
  //                                                                       ? prod
  //                                                                           .product_images[0]
  //                                                                            ||
  //                                                                         prod
  //                                                                           .product_images[0]
  //                                                                       : settings.image
  //                                                                   }">
  //                                                                   </span>
  //                                                                   <span style="display:table-cell; vertical-align:top;padding-left:8px;">
  //                                                                       <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"><strong style="color:#f9b1b1;font-size:14px;">${module.exports.toTitleCase(
  //                                                                         prod.product_name
  //                                                                       )}</strong> ${
  //                                                                     prod.TypeOfProduct ==
  //                                                                     "simple"
  //                                                                       ? `- ${
  //                                                                         prod.qty
                                                                        
  //                                                                         }`
  //                                                                       : ""
  //                                                                   }
  //                                                                   </p>
  //                                                                   ${
  //                                                                     prod.TypeOfProduct ==
  //                                                                     "configurable"
  //                                                                       ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${((
  //                                                                           vn
  //                                                                         ) => {
  //                                                                           return vn
  //                                                                             .split(
  //                                                                               "__"
  //                                                                             )
  //                                                                             .reduce(
  //                                                                               (
  //                                                                                 acc,
  //                                                                                 x,
  //                                                                                 i
  //                                                                               ) => {
  //                                                                                 if (
  //                                                                                   i %
  //                                                                                     2 ==
  //                                                                                   1
  //                                                                                 )
  //                                                                                   return (
  //                                                                                     acc +
  //                                                                                     (acc
  //                                                                                       ? ", "
  //                                                                                       : "") +
  //                                                                                     x
  //                                                                                   );
  //                                                                                 else
  //                                                                                   return (
  //                                                                                     acc +
  //                                                                                     ""
  //                                                                                   );
  //                                                                               },
  //                                                                               ""
  //                                                                             );
  //                                                                         })(
  //                                                                           prod.variant_name
  //                                                                         )}</p>`
  //                                                                       : ""
  //                                                                   }
  //                                                                       <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;">Quantity ${
  //                                                                         prod.qty
  //                                                                       }</p>
  //                                                                       ${
  //                                                                         prod.TypeOfProduct ==
  //                                                                         "group"
  //                                                                           ? `
                                                                               
                                                                                                 
  //                                                                           <p style="margin-top:0px;margin-bottom:2px;font-size:14px;color:#B1B1B1;">
                                                                            
  //                                                                           ${+prod.qty}
  //                                                                           </p>
  //                                                                           `
                                                                                  
                                                                                
  //                                                                           : ""
  //                                                                       }
  //                                                                   </span>
  //                                                               </td>
                                                   
  //                                                           </tr>`
  //                                                                 )
  //                                                                 .join("")}
                 
  //                                                           </tbody>
  //                                                       </table>
  //                                                   </td>
  //                                               </tr>
  //                                               <tr>
  //                                                   <td class="shipping-box-detail">
  //                                                       <table  cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-shipping" >
  //                                                           <tbody>
  //                                                               <tr>
  //                                                                   <td>
  //                                                                   <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;margin-bottom:5px; font-weight:700;">Shipping Details</h6>
  //                                                                   </td>
  //                                                               </tr>
                                               
  //                                                           </tbody>
  //                                                       </table>
  //                                                   </td>
  //                                               </tr>
                                                          
                                               
  //                                           </tbody>
  //                                       </table>
  //                                   </td>
  //                               </tr>
  //                           </tbody>
  //                       </table>
  //                   </td>
  //               </tr>`;
  //   }
  //   return table;
  // }, 
  FreeProductDetails: async function (orderDetails) {
    // order table
    let settings = await Settings.findOne({}).lean();
    // let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings?.apilink;
    let table = "";
    if (orderDetails) {
      table += `
      <td style="padding:10px 20px;">
      <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0; background-color:#fff;">
        <tbody>
          
          <tr>
            <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Order Item</th>
            <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Product Name</th>
            <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Quantity </th>
          </tr>
          ${orderDetails.products
            .map(
              (
                prod
              ) => {return `
          <tr>
            <td style="text-align:left; padding:5px 10px;">   <img height="64" width="64" src="http://localhost:1235/upload/${
              prod
                .product_images[0]
                ? prod
                    .product_images[0]
                     ||
                  prod
                    .product_images[0]
                : settings.image
            }"></td>
            <td style="text-align:left; padding:5px 10px;"><strong>${module.exports.toTitleCase(
              prod.product_name
            )}</strong>
        ${
          prod.TypeOfProduct ==
          "configurable"
            ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${((
                vn
              ) => {
                return vn
                  .split(
                    "__"
                  )
                  .reduce(
                    (
                      acc,
                      x,
                      i
                    ) => {
                      if (
                        i %
                          2 ==
                        1
                      )
                        return (
                          acc +
                          (acc
                            ? ", "
                            : "") +
                          x
                        );
                      else
                        return (
                          acc +
                          ""
                        );
                    },
                    ""
                  );
              })(
                prod.variant_name
              )}</p>`
            : ""
        }</td>
            <td style="text-align:left; padding:5px 10px;">${+prod.qty}</td>
          </tr>
          `})}
        </tbody>
      </table>
    </td>
      
    `;
    }
    return table;
  },
  OrderOutForDeliveryDetails: async function (orderDetails) {
    // order table
    let settings = await Settings.findOne({}).lean();
    // let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings?.apilink;
    let table = "";
    if (orderDetails) {
      table += `
      <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0; background-color:#fff;">
        <tbody>
          
          <tr>
            <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Order Item</th>
            <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Product Name</th>
            <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Quantity </th>
          </tr>
          ${orderDetails.products
            .map(
              (
                prod
              ) => {return `
          <tr>
            <td style="text-align:left; padding:5px 10px;">   <img height="64" width="64" src="http://localhost:1235/upload/${
              prod
                .product_images[0]
                ? prod
                    .product_images[0]
                     ||
                  prod
                    .product_images[0]
                : settings.image
            }"></td>
            <td style="text-align:left; padding:5px 10px;"><strong>${module.exports.toTitleCase(
              prod.product_name
            )}</strong>
        ${
          prod.TypeOfProduct ==
          "configurable"
            ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${((
                vn
              ) => {
                return vn
                  .split(
                    "__"
                  )
                  .reduce(
                    (
                      acc,
                      x,
                      i
                    ) => {
                      if (
                        i %
                          2 ==
                        1
                      )
                        return (
                          acc +
                          (acc
                            ? ", "
                            : "") +
                          x
                        );
                      else
                        return (
                          acc +
                          ""
                        );
                    },
                    ""
                  );
              })(
                prod.variant_name.replace(/__/g, ' ')
                // prod.variant_name
              )}</p>`
            : ""
        }</td>
            <td style="text-align:left; padding:5px 10px;">${+prod.qty}</td>
          </tr>
          `}).join('')}
        </tbody>
      </table>
      
    `;
    }
    return table;
  },
  FreeProductDetailsOld: async function (orderDetails) {
    // order table
    let settings = await Settings.findOne({}).lean();
    // let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings?.apilink;
    let table = "";
    if (orderDetails) {
      table += `
      <tr>
                    <td style="background-color:#fff;">
                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="content-mailer">
                            <tbody>
                                <tr>
                                    <td style="padding:15px;" class="mailer-start-prduct">
                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" style="background-color:#F9F9F9;border:1px solid #d1d1d1;padding:15px;" class="mailer-product-header" >
                                            <tbody>
                                                <tr>
                                                    <td style="vertical-align:top; max-height: 230px; overflow: hidden; overflow-y: inherit;    display: block;" class="content-datab-box">
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-product-list" >
                                                            <tbody>
                                                                
                                                                ${orderDetails.products
                                                                  .map(
                                                                    (
                                                                      prod
                                                                    ) => `<tr>
                                                                <td style="vertical-align:top;padding-bottom:10px;">
                                                                    <span style="display:table-cell;vertical-align:top;">
                                                                    <img height="64" width="64" src="${apiUrl}/upload/${
                                                                      prod
                                                                        .product_images[0]
                                                                        ? prod
                                                                            .product_images[0]
                                                                             ||
                                                                          prod
                                                                            .product_images[0]
                                                                        : settings.image
                                                                    }">
                                                                    </span>
                                                                    <span style="display:table-cell; vertical-align:top;padding-left:8px;">
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"><strong style="color:#f9b1b1;font-size:14px;">${module.exports.toTitleCase(
                                                                          prod.product_name
                                                                        )}</strong> ${
                                                                      prod.TypeOfProduct ==
                                                                      "simple"
                                                                        ? `- ${
                                                                          prod.qty
                                                                        
                                                                          }`
                                                                        : ""
                                                                    }
                                                                    </p>
                                                                    ${
                                                                      prod.TypeOfProduct ==
                                                                      "configurable"
                                                                        ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${((
                                                                            vn
                                                                          ) => {
                                                                            return vn
                                                                              .split(
                                                                                "__"
                                                                              )
                                                                              .reduce(
                                                                                (
                                                                                  acc,
                                                                                  x,
                                                                                  i
                                                                                ) => {
                                                                                  if (
                                                                                    i %
                                                                                      2 ==
                                                                                    1
                                                                                  )
                                                                                    return (
                                                                                      acc +
                                                                                      (acc
                                                                                        ? ", "
                                                                                        : "") +
                                                                                      x
                                                                                    );
                                                                                  else
                                                                                    return (
                                                                                      acc +
                                                                                      ""
                                                                                    );
                                                                                },
                                                                                ""
                                                                              );
                                                                          })(
                                                                            prod.variant_name
                                                                          )}</p>`
                                                                        : ""
                                                                    }
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;">Quantity ${
                                                                          prod.qty
                                                                        }</p>
                                                                        ${
                                                                          prod.TypeOfProduct ==
                                                                          "group"
                                                                            ? `
                                                                               
                                                                                                 
                                                                            <p style="margin-top:0px;margin-bottom:2px;font-size:14px;color:#B1B1B1;">
                                                                            
                                                                            ${+prod.qty}
                                                                            </p>
                                                                            `
                                                                                  
                                                                                
                                                                            : ""
                                                                        }
                                                                    </span>
                                                                </td>
                                                   
                                                            </tr>`
                                                                  )
                                                                  .join("")}
                 
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>`;
    }
    return table;
  }, 

  OrderOutForDeliveryDetailsOld: async function (orderDetails) {
    // order table
    let settings = await Settings.findOne({}).lean();
    // let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings?.apilink;
    let table = "";
    if (orderDetails) {
      table += `<tr>
                    <td style="background-color:#fff;">
                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="content-mailer">
                            <tbody>
                                <tr>
                                    <td style="padding:15px;" class="mailer-start-prduct">
                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" style="background-color:#F9F9F9;border:1px solid #d1d1d1;padding:15px;" class="mailer-product-header" >
                                            <tbody>
                                                <tr>
                                                    <td>
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-status">
                                                            <tbody>
                                                                <tr>
                                                                    <td style="vertical-align:top;">
                                                                        <h6 style="margin:0px;font-size:16px; color:#323232;">${
                                                                           orderDetails.booking_code
                                                                        }</h6>
                                                                        <p style="margin:0px;color:#7E7E7E;font-size:12px;">${
                                                                          orderDetails.dates
                                                                            ? "Subscription"
                                                                            : "Order"
                                                                        } Placed on: <strong style="color:#323232;font-size:12px;">${orderDetails.createDate.toDateString()}</strong></p>
                                                                    </td>
                                                              
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                
                                                
                                                <tr>
                                                    <td>
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-order-item">
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                        <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;font-weight:700;">${
                                                                          orderDetails.dates
                                                                            ? "Subscription"
                                                                            : "Order"
                                                                        } Items</h6>
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="vertical-align:top; max-height: 230px; overflow: hidden; overflow-y: inherit;    display: block;" class="content-datab-box">
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-product-list" >
                                                            <tbody>
                                                                
                                                                ${orderDetails.products
                                                                  .map(
                                                                    (
                                                                      prod
                                                                    ) => `<tr>
                                                                <td style="vertical-align:top;padding-bottom:10px;">
                                                                    <span style="display:table-cell;vertical-align:top;">
                                                                    <img height="64" width="64" src="${apiUrl}/upload/${
                                                                      prod
                                                                        .product_images[0]
                                                                        ? prod
                                                                            .product_images[0]
                                                                             ||
                                                                          prod
                                                                            .product_images[0]
                                                                        : settings.image
                                                                    }">
                                                                    </span>
                                                                    <span style="display:table-cell; vertical-align:top;padding-left:8px;">
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"><strong style="color:#f9b1b1;font-size:14px;">${module.exports.toTitleCase(
                                                                          prod.product_name
                                                                        )}</strong> ${
                                                                      prod.TypeOfProduct ==
                                                                      "simple"
                                                                        ? `- ${
                                                                          prod.qty
                                                                        
                                                                          }`
                                                                        : ""
                                                                    }
                                                                    </p>
                                                                    ${
                                                                      prod.TypeOfProduct ==
                                                                      "configurable"
                                                                        ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${((
                                                                            vn
                                                                          ) => {
                                                                            return vn
                                                                              .split(
                                                                                "__"
                                                                              )
                                                                              .reduce(
                                                                                (
                                                                                  acc,
                                                                                  x,
                                                                                  i
                                                                                ) => {
                                                                                  if (
                                                                                    i %
                                                                                      2 ==
                                                                                    1
                                                                                  )
                                                                                    return (
                                                                                      acc +
                                                                                      (acc
                                                                                        ? ", "
                                                                                        : "") +
                                                                                      x
                                                                                    );
                                                                                  else
                                                                                    return (
                                                                                      acc +
                                                                                      ""
                                                                                    );
                                                                                },
                                                                                ""
                                                                              );
                                                                          })(
                                                                            prod.variant_name
                                                                          )}</p>`
                                                                        : ""
                                                                    }
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;">Quantity ${
                                                                          prod.qty
                                                                        }</p>
                                                                        ${
                                                                          prod.TypeOfProduct ==
                                                                          "group"
                                                                            ? `
                                                                               
                                                                                                 
                                                                            <p style="margin-top:0px;margin-bottom:2px;font-size:14px;color:#B1B1B1;">
                                                                            
                                                                            ${+prod.qty}
                                                                            </p>
                                                                            `
                                                                                  
                                                                                
                                                                            : ""
                                                                        }
                                                                    </span>
                                                                </td>
                                                   
                                                            </tr>`
                                                                  )
                                                                  .join("")}
                 
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td class="shipping-box-detail">
                                                        <table  cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-shipping" >
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                    <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;margin-bottom:5px; font-weight:700;">Shipping Details</h6>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td style="font-size:14px;color:#B1B1B1;">${module.exports.toTitleCase(
                                                                      orderDetails.name
                                                                    )}<br/> 
                                                                    ${module.exports.toTitleCase(
                                                                      orderDetails.address ||
                                                                        ""
                                                                    )}<br/> 
                                                                    <span  style="font-size:14px;color:#B1B1B1;">Delivery Slot - ${
                                                                      orderDetails.deliverySlot ||
                                                                      ""
                                                                    }</span></td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                          
                                               
                                            </tbody>
                                        </table>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>`;
    }
    return table;
  }, 

  OrderCourierStatusUpdateDetails: async function (orderDetails) {
    // order table
    let settings = await Settings.findOne({}).lean();
    // let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings?.apilink;
    let table = "";
    if (orderDetails) {
      table += `<tr>
                    <td style="background-color:#fff;">
                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="content-mailer">
                            <tbody>
                                <tr>
                                    <td style="padding:15px;" class="mailer-start-prduct">
                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" style="background-color:#F9F9F9;border:1px solid #d1d1d1;padding:15px;" class="mailer-product-header" >
                                            <tbody>
                                                <tr>
                                                    <td>
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-status">
                                                            <tbody>
                                                                <tr>
                                                                    <td style="vertical-align:top;">
                                                                        <h6 style="margin:0px;font-size:16px; color:#323232;">${
                                                                           orderDetails.booking_code
                                                                        }</h6>
                                                                        <p style="margin:0px;color:#7E7E7E;font-size:12px;">${
                                                                          orderDetails.dates
                                                                            ? "Subscription"
                                                                            : "Order"
                                                                        } Placed on: <strong style="color:#323232;font-size:12px;">${orderDetails.createDate.toDateString()}</strong></p>
                                                                    </td>
                                                              
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                
                                                
                                                <tr>
                                                    <td>
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-order-item">
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                        <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;font-weight:700;">${
                                                                          orderDetails.dates
                                                                            ? "Subscription"
                                                                            : "Order"
                                                                        } Items</h6>
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="vertical-align:top; max-height: 230px; overflow: hidden; overflow-y: inherit;    display: block;" class="content-datab-box">
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-product-list" >
                                                            <tbody>
                                                                
                                                                ${orderDetails.products
                                                                  .map(
                                                                    (
                                                                      prod
                                                                    ) => `<tr>
                                                                <td style="vertical-align:top;padding-bottom:10px;">
                                                                    <span style="display:table-cell;vertical-align:top;">
                                                                    <img height="64" width="64" src="${apiUrl}/upload/${
                                                                      prod
                                                                        .product_images[0]
                                                                        ? prod
                                                                            .product_images[0]
                                                                             ||
                                                                          prod
                                                                            .product_images[0]
                                                                        : settings.image
                                                                    }">
                                                                    </span>
                                                                    <span style="display:table-cell; vertical-align:top;padding-left:8px;">
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"><strong style="color:#f9b1b1;font-size:14px;">${module.exports.toTitleCase(
                                                                          prod.product_name
                                                                        )}</strong> ${
                                                                      prod.TypeOfProduct ==
                                                                      "simple"
                                                                        ? `- ${
                                                                          prod.qty
                                                                        
                                                                          }`
                                                                        : ""
                                                                    }
                                                                    </p>
                                                                    ${
                                                                      prod.TypeOfProduct ==
                                                                      "configurable"
                                                                        ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${((
                                                                            vn
                                                                          ) => {
                                                                            return vn
                                                                              .split(
                                                                                "__"
                                                                              )
                                                                              .reduce(
                                                                                (
                                                                                  acc,
                                                                                  x,
                                                                                  i
                                                                                ) => {
                                                                                  if (
                                                                                    i %
                                                                                      2 ==
                                                                                    1
                                                                                  )
                                                                                    return (
                                                                                      acc +
                                                                                      (acc
                                                                                        ? ", "
                                                                                        : "") +
                                                                                      x
                                                                                    );
                                                                                  else
                                                                                    return (
                                                                                      acc +
                                                                                      ""
                                                                                    );
                                                                                },
                                                                                ""
                                                                              );
                                                                          })(
                                                                            prod.variant_name
                                                                          )}</p>`
                                                                        : ""
                                                                    }
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;">Quantity ${
                                                                          prod.qty
                                                                        }</p>
                                                                        ${
                                                                          prod.TypeOfProduct ==
                                                                          "group"
                                                                            ? `
                                                                               
                                                                                                 
                                                                            <p style="margin-top:0px;margin-bottom:2px;font-size:14px;color:#B1B1B1;">
                                                                            
                                                                            ${+prod.qty}
                                                                            </p>
                                                                            `
                                                                                  
                                                                                
                                                                            : ""
                                                                        }
                                                                    </span>
                                                                </td>
                                                   
                                                            </tr>`
                                                                  )
                                                                  .join("")}
                 
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td class="shipping-box-detail">
                                                        <table  cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-shipping" >
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                    <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;margin-bottom:5px; font-weight:700;">Shipping Details</h6>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td style="font-size:14px;color:#B1B1B1;">${module.exports.toTitleCase(
                                                                      orderDetails.name
                                                                    )}<br/> 
                                                                    ${module.exports.toTitleCase(
                                                                      orderDetails.address ||
                                                                        ""
                                                                    )}<br/> 
                                                                    <span  style="font-size:14px;color:#B1B1B1;">Courier Id - ${
                                                                      orderDetails.courier_id ||
                                                                      ""
                                                                    }</span>
                                                                    <br/> 
                                                                    <span  style="font-size:14px;color:#B1B1B1;">Courier Status - ${
                                                                      orderDetails.courier_status ||
                                                                      ""
                                                                    }</span></td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                          
                                               
                                            </tbody>
                                        </table>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>`;
    }
    return table;
  }, 
  OrderDeliveredDetails: async function (orderDetails) {
    // order table
    let settings = await Settings.findOne({}).lean();
    // let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings?.apilink;
    let table = "";
    if (orderDetails) {
      table += `<tr>
                    <td style="background-color:#fff;">
                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="content-mailer">
                            <tbody>
                                <tr>
                                    <td style="padding:15px;" class="mailer-start-prduct">
                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" style="background-color:#F9F9F9;border:1px solid #d1d1d1;padding:15px;" class="mailer-product-header" >
                                            <tbody>
                                                <tr>
                                                    <td>
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-status">
                                                            <tbody>
                                                                <tr>
                                                                    <td style="vertical-align:top;">
                                                                        <h6 style="margin:0px;font-size:16px; color:#323232;">${
                                                                           orderDetails.booking_code
                                                                        }</h6>
                                                                        <p style="margin:0px;color:#7E7E7E;font-size:12px;">${
                                                                          orderDetails.dates
                                                                            ? "Subscription"
                                                                            : "Order"
                                                                        } Placed on: <strong style="color:#323232;font-size:12px;">${orderDetails.createDate.toDateString()}</strong></p>
                                                                    </td>
                                                              
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                
                                                
                                                <tr>
                                                    <td>
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-order-item">
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                        <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;font-weight:700;">${
                                                                          orderDetails.dates
                                                                            ? "Subscription"
                                                                            : "Order"
                                                                        } Items</h6>
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="vertical-align:top; max-height: 230px; overflow: hidden; overflow-y: inherit;    display: block;" class="content-datab-box">
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-product-list" >
                                                            <tbody>
                                                                
                                                                ${orderDetails.products
                                                                  .map(
                                                                    (
                                                                      prod
                                                                    ) => `<tr>
                                                                <td style="vertical-align:top;padding-bottom:10px;">
                                                                    <span style="display:table-cell;vertical-align:top;">
                                                                    <img height="64" width="64" src="${apiUrl}/upload/${
                                                                      prod
                                                                        .product_images[0]
                                                                        ? prod
                                                                            .product_images[0]
                                                                             ||
                                                                          prod
                                                                            .product_images[0]
                                                                        : settings.image
                                                                    }">
                                                                    </span>
                                                                    <span style="display:table-cell; vertical-align:top;padding-left:8px;">
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"><strong style="color:#f9b1b1;font-size:14px;">${module.exports.toTitleCase(
                                                                          prod.product_name
                                                                        )}</strong> ${
                                                                      prod.TypeOfProduct ==
                                                                      "simple"
                                                                        ? `- ${
                                                                          prod.qty
                                                                        
                                                                          }`
                                                                        : ""
                                                                    }
                                                                    </p>
                                                                    ${
                                                                      prod.TypeOfProduct ==
                                                                      "configurable"
                                                                        ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${((
                                                                            vn
                                                                          ) => {
                                                                            return vn
                                                                              .split(
                                                                                "__"
                                                                              )
                                                                              .reduce(
                                                                                (
                                                                                  acc,
                                                                                  x,
                                                                                  i
                                                                                ) => {
                                                                                  if (
                                                                                    i %
                                                                                      2 ==
                                                                                    1
                                                                                  )
                                                                                    return (
                                                                                      acc +
                                                                                      (acc
                                                                                        ? ", "
                                                                                        : "") +
                                                                                      x
                                                                                    );
                                                                                  else
                                                                                    return (
                                                                                      acc +
                                                                                      ""
                                                                                    );
                                                                                },
                                                                                ""
                                                                              );
                                                                          })(
                                                                            prod.variant_name
                                                                          )}</p>`
                                                                        : ""
                                                                    }
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;">Quantity ${
                                                                          prod.qty
                                                                        }</p>
                                                                        ${
                                                                          prod.TypeOfProduct ==
                                                                          "group"
                                                                            ? `
                                                                               
                                                                                                 
                                                                            <p style="margin-top:0px;margin-bottom:2px;font-size:14px;color:#B1B1B1;">
                                                                            
                                                                            ${+prod.qty}
                                                                            </p>
                                                                            `
                                                                                  
                                                                                
                                                                            : ""
                                                                        }
                                                                    </span>
                                                                </td>
                                                   
                                                            </tr>`
                                                                  )
                                                                  .join("")}
                 
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td class="shipping-box-detail">
                                                        <table  cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-shipping" >
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                    <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;margin-bottom:5px; font-weight:700;">Shipping Details</h6>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td style="font-size:14px;color:#B1B1B1;">${module.exports.toTitleCase(
                                                                      orderDetails.name
                                                                    )}<br/> 
                                                                    ${module.exports.toTitleCase(
                                                                      orderDetails.address ||
                                                                        ""
                                                                    )}<br/> 
                                                                    <span  style="font-size:14px;color:#B1B1B1;">Delivery Slot - ${
                                                                      orderDetails.deliverySlot ||
                                                                      ""
                                                                    }</span><br/> 
                                                                    ${orderDetails.detail_of_recipient.name? `<span  style="font-size:14px;color:#B1B1B1;">order taken by :${orderDetails.detail_of_recipient.name}
                                                                    , relation to receiver: ${orderDetails.detail_of_recipient.relations}, at time: ${orderDetails.detail_of_recipient.delivery_time}
                                                                     </span><br/> `:''}
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                          
                                               
                                            </tbody>
                                        </table>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>`;
    }
    return table;
  },

  OrderPlaceToVendorDetailsOld: async function (orderDetails) {
    // order table
    let settings = await Settings.findOne({}).lean();
    // let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings?.apilink;
    let table = "";
    if (orderDetails) {
      table += `
      <tr>
                    <td style="background-color:#fff;">
                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="content-mailer">
                            <tbody>
                                <tr>
                                    <td style="padding:15px;" class="mailer-start-prduct">
                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" style="background-color:#F9F9F9;border:1px solid #d1d1d1;padding:15px;" class="mailer-product-header" >
                                            <tbody>
                                                <tr>
                                                    <td>
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-status">
                                                            <tbody>
                                                                <tr>
                                                                    <td style="vertical-align:top;">
                                                                        <h6 style="margin:0px;font-size:16px; color:#323232;">${
                                                                           orderDetails.order_id
                                                                        }</h6>
                                                                        <p style="margin:0px;color:#7E7E7E;font-size:12px;">${
                                                                          orderDetails.dates
                                                                            ? "Subscription"
                                                                            : "Order"
                                                                        } Placed on: <strong style="color:#323232;font-size:12px;">${orderDetails.createDate.toDateString()}</strong></p>
                                                                    </td>
                                                               
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                
                                                
                                                <tr>
                                                    <td>
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-order-item">
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                        <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;font-weight:700;">${
                                                                          orderDetails.dates
                                                                            ? "Subscription"
                                                                            : "Order"
                                                                        } Items</h6>
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="vertical-align:top; max-height: 230px; overflow: hidden; overflow-y: inherit;    display: block;" class="content-datab-box">
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-product-list" >
                                                            <tbody>
                                                                
                                                                ${orderDetails.products
                                                                  .map(
                                                                    (
                                                                      prod
                                                                    ) => `<tr>
                                                                <td style="vertical-align:top;padding-bottom:10px;">
                                                                    <span style="display:table-cell;vertical-align:top;">
                                                                    <img height="64" width="64" src="http://3.109.60.204:1235//upload/${
                                                                      prod
                                                                        .product_images[0]
                                                                        ? prod
                                                                            .product_images[0]
                                                                             ||
                                                                          prod
                                                                            .product_images[0]
                                                                        : settings.image
                                                                    }">
                                                                    </span>
                                                                    <span style="display:table-cell; vertical-align:top;padding-left:8px;">
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"><strong style="color:#f9b1b1;font-size:14px;">${module.exports.toTitleCase(
                                                                          prod.product_name
                                                                        )}</strong> ${
                                                                      prod.TypeOfProduct ==
                                                                      "simple"
                                                                        ? `- ${
                                                                          prod.qty
                                                                        
                                                                          }`
                                                                        : ""
                                                                    }
                                                                    </p>
                                                                    ${
                                                                      prod.TypeOfProduct ==
                                                                      "configurable"
                                                                        ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${((
                                                                            vn
                                                                          ) => {
                                                                            return vn
                                                                              .split(
                                                                                "__"
                                                                              )
                                                                              .reduce(
                                                                                (
                                                                                  acc,
                                                                                  x,
                                                                                  i
                                                                                ) => {
                                                                                  if (
                                                                                    i %
                                                                                      2 ==
                                                                                    1
                                                                                  )
                                                                                    return (
                                                                                      acc +
                                                                                      (acc
                                                                                        ? ", "
                                                                                        : "") +
                                                                                      x
                                                                                    );
                                                                                  else
                                                                                    return (
                                                                                      acc +
                                                                                      ""
                                                                                    );
                                                                                },
                                                                                ""
                                                                              );
                                                                          })(
                                                                            prod.variant_name
                                                                          )}</p>`
                                                                        : ""
                                                                    }
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;">Quantity ${
                                                                          prod.qty
                                                                        }</p>
                                                                        ${
                                                                          prod.TypeOfProduct ==
                                                                          "group"
                                                                            ? `
                                                                               
                                                                                                 
                                                                            <p style="margin-top:0px;margin-bottom:2px;font-size:14px;color:#B1B1B1;">
                                                                            
                                                                            ${+prod.qty}
                                                                            </p>
                                                                            `
                                                                                  
                                                                                
                                                                            : ""
                                                                        }
                                                                    </span>
                                                                </td>
                                                                <td style="text-align:right; vertical-align:top; padding-bottom:10px; font-size:14px;color:#323232; font-weight:700; padding-right:15px;">
                                                                    ₹${
                                                                      prod.vendor_price - prod.qty
                                                                    }
                                                                </td>
                                                            </tr>`
                                                                  )
                                                                  .join("")}
                                                          
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td class="shipping-box-detail">
                                                        <table  cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-shipping" >
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                    <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;margin-bottom:5px; font-weight:700;">Shipping Details</h6>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td style="font-size:14px;color:#B1B1B1;">
                                                                    ${orderDetails.message_on_letter ? `<span  style="font-size:14px;color:#B1B1B1;">Message On Card:  ${
                                                                      orderDetails.message_on_letter 
                                                                    }</span>`: '' }<br/> 
                                                                    ${orderDetails.message_on_cake ? `<span  style="font-size:14px;color:#B1B1B1;">Message On Cake:  ${
                                                                      orderDetails.message_on_cake 
                                                                    }</span>`: '' }<br/> 
                                                                    ${module.exports.toTitleCase(
                                                                      orderDetails.address ||
                                                                        ""
                                                                    )}<br/> 
                                                                    <span  style="font-size:14px;color:#B1B1B1;">Delivery Date - ${
                                                                      orderDetails.DeliveryDate ||
                                                                      ""
                                                                    }</span><br/> 
                                                                    <span  style="font-size:14px;color:#B1B1B1;">Delivery Time - ${
                                                                      orderDetails.DeliveryTime ||
                                                                      ""
                                                                    }</span><br/> 
                                                                    <span  style="font-size:14px;color:#B1B1B1;">Delivery Slot - ${
                                                                      orderDetails.deliverySlot ||
                                                                      ""
                                                                    }</span><br/> 
                                                                    <span  style="font-size:14px;color:#B1B1B1;">Delivery Charges - ${
                                                                      orderDetails.vendor_delivery_charges ||
                                                                      ""
                                                                    }</span><br/> 
                                                                    <span  style="font-size:14px;color:#B1B1B1;">Total Order Value - ${
                                                                      orderDetails.vendor_total_order_value ||
                                                                      ""
                                                                    }</span>
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>`;
    }
    return table;
  },
  OrderPlaceToVendorDetails: async function (orderDetails) {
    let settings = await Settings.findOne({}).lean();
    // let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings?.apilink;
    let table = "";
    if(orderDetails){
    //   table += `
    //   <tr>
    //   <td style="padding:0px 0px 30px 0px; border-bottom:1px solid #f0f0f0;">
    //     <table cellpadding="0" cellspacing="0" width="100%">
    //       <tbody>
    //         <tr>
    //           <td style="padding:0px 20px;">
    //             <h4 style="margin:0px;">Product Information</h4>
    //           </td>
    //         </tr>
    //         <tr>
    //           <td style="padding:10px 20px 30px 20px; ">
    //             <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0;">
    //               <tbody>
                    
    //                 <tr>
    //                   <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Product Image</th>
    //                   <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Item details </th>
    //                   <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Qty </th>
    //                   <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Amount</th>
    //                 </tr>
    //                 ${orderDetails.products
    //                   .map(
    //                     (
    //                       prod
    //                     ) => {return `
    //                 <tr>
    //                   <td style="text-align:left; padding:5px 10px;">   <img height="64" width="64" src="http://localhost:1235/upload/${
    //                     prod
    //                       .product_images[0]
    //                       ? prod
    //                           .product_images[0]
    //                            ||
    //                         prod
    //                           .product_images[0]
    //                       : settings.image
    //                   }"></td>
    //                   <td style="text-align:left; padding:5px 10px;"><strong>${module.exports.toTitleCase(
    //                     prod.vendor_desc
    //                   )}</strong>
    //               ${
    //                 prod.TypeOfProduct ==
    //                 "configurable"
    //                   ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${
    //                       prod.variant_name.replace(/__/g, ' ')
    //                     }</p>`
    //                   : ""
    //               }</td>
    //                   <td style="text-align:left; padding:5px 10px;">${+prod.qty}</td>
    //                   <td style="text-align:left; padding:5px 10px;">₹${
    //                     prod.vendor_price*prod.qty
    //                   } </td>
    //                 </tr>
    //                 `})}
    //               </tbody>
    //             </table>
    //           </td>
    //         </tr>
    //         <tr>
    //           <td style="padding:0px 0px 30px 0px;">
    //             <table cellpadding="0" cellspacing="0" width="100%">
    //               <tbody>
    //                 <tr>
    //                   <td style="padding:0px 20px;">
    //                     <h4 style="margin:0px;">Payment Details </h4>
    //                   </td>
    //                 </tr>
    //                 <tr>
    //                   <td style="padding:10px 20px 0px;">
    //                     <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0;">
    //                       <tbody>
    //                         <tr>
    //                           <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6;font-weight:600;">${ orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery Charges' : 'Delivery Charges'}</th>
    //                           <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600;">Total Order Value</th>
    //                         </tr>
    //                         <tr>
    //                           <td style="text-align:left; padding:5px 10px;">₹${orderDetails.vendor_delivery_charges ? +orderDetails.vendor_delivery_charges.toFixed( 2 ) : 0}</td> 
    //                           <td style="text-align:left; padding:5px 10px;">₹${orderDetails.vendor_total_order_value ? +orderDetails.vendor_total_order_value.toFixed( 2 ) : 0}</td>
    //                         </tr>
    //                       </tbody>
    //                     </table>
    //                   </td>
    //                 </tr>
    //               </tbody>
    //             </table>
    //           </td>
    //         </tr>
    //         <tr>
    //           <td style="padding:0px 20px 30px;">
    //             <table cellpadding="0" cellspacing="0" width="100%">
    //               <tbody>
    //                 <tr>
    //                   <td>
    //                     <h4 style="margin:0px 0px 10px 0px;">RECIPIENT NAME AND ADDRESS: </h4>
    //                    ${module.exports.toTitleCase( orderDetails.shipAddressName || "" )} <br/>
    //                    ${module.exports.toTitleCase(orderDetails.shippingAddress || "")}<br/>Phone: ${orderDetails.shipAddressTelephone ||""}  
    //                     </td>
             
    //                 </tr>
    //               </tbody>
    //             </table>
    //           </td>
    //         </tr>
 
    //         <tr>
              
    //           <td style="padding:30px 20px 0px 20px;">
    //             ${orderDetails.message_on_letter ? `<p style="margin:0px 0px 10px 0px;"><strong>MESSAGE:</strong><br/>${orderDetails.message_on_letter}</p>` : ''}
    //             ${orderDetails.senderName ? `<p style="margin:0px 0px 10px 0px;"><strong>Love/From</strong><br/>${orderDetails.senderName}</p>` : ''}
    //             ${orderDetails.message_on_cake ? `<p style="margin:0px 0px 10px 0px;"><strong>Cake Message</strong><br/>${orderDetails.message_on_cake}</p>` : ''}
    //             ${orderDetails.delivery_instructions ? `<p style="margin:0px 0px 0px 0px;"><strong>Instructions for us</strong><br/>${orderDetails.delivery_instructions}</p>` : ''}
    //             ${orderDetails.deliverySlot ? `<p style="margin:0px 0px 0px 0px;"><strong>Delivery</strong><br/>${orderDetails.deliverySlot=='standardDelivery'? 'Standard Delivery':orderDetails.deliverySlot=='midNightDelivery'? 'MidNight Delivery':orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery': orderDetails.deliverySlot}</p>` : ''}
    //             ${orderDetails.DeliveryTime ? `<p style="margin:0px 0px 0px 0px;"><strong>Fixed Delivery Time</strong><br/>${orderDetails.DeliveryTime}</p>` : ''}
               

    //           </td>
    //         </tr>
    //       </tbody>
    //     </table>
    //   </td>
    // </tr>`;

  //   table += `
  //   <tr>
  //   <td style="padding:0px 0px 30px 0px; border-bottom:1px solid #f0f0f0;">
  //     <table cellpadding="0" cellspacing="0" width="100%">
  //       <tbody>
  //         <tr>
  //           <td style="padding:0px 20px;">
  //             <h4 style="margin:0px;">Product Information</h4>
  //           </td>
  //         </tr>
  //         <tr>
  //           <td style="padding:10px 20px 0px 20px; ">
  //             <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0; table-layout:fixed;">
  //               <tbody>
                  
  //                 <tr>
  //                   <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Product Image</th>
  //                   <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Item details </th>
  //                   <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Qty </th>
  //                   <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Amount</th>
  //                 </tr>
  //                 ${orderDetails.products
  //                   .map(
  //                     (
  //                       prod
  //                     ) => {return `
  //                 <tr>
  //                   <td style="text-align:left; padding:5px 10px;">   <img height="64" width="64" src="http://localhost:1235/upload/${
  //                     prod
  //                       .product_images[0]
  //                       ? prod
  //                           .product_images[0]
  //                            ||
  //                         prod
  //                           .product_images[0]
  //                       : settings.image
  //                   }"></td>
  //                   <td style="text-align:left; padding:5px 10px;"><strong>${module.exports.toTitleCase(
  //                     prod.vendor_desc
  //                   )}</strong>
  //               ${
  //                 prod.TypeOfProduct ==
  //                 "configurable"
  //                   ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${
  //                       prod.variant_name.replace(/__/g, ' ')
  //                     }</p>`
  //                   : ""
  //               }</td>
  //                   <td style="text-align:left; padding:5px 10px;">${+prod.qty}</td>
  //                   <td style="text-align:left; padding:5px 10px;">₹${
  //                     prod.vendor_price*prod.qty
  //                   } </td>
  //                 </tr>
  //                 `})}
  //               </tbody>
  //             </table>
  //           </td>
  //         </tr>
  //         <tr>
  //           <td style="padding:0px 0px 20px 0px;">
  //             <table cellpadding="0" cellspacing="0" width="100%" style="box-sizing:border-box;">
  //               <tbody>
  //                 <!--<tr>
  //                   <td style="padding:0px 20px;">
  //                     <h4 style="margin:0px;">Payment Details </h4>
  //                   </td>
  //                 </tr>-->
  //                 <tr>
  //                   <td style="padding:0px 20px 0px;">
  //                     <table cellpadding="0" cellspacing="0" width="100%" style="box-sizing:border-box;" >
  //                       <tbody>
  //                         <tr>
  //             <td colspan="2" style="width:50%;">&nbsp;</td>
  //             <td style="text-align:left;padding:5px 10px; font-weight:600; width:25%; border:1px solid #f0f0f0;">${ orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery Charges' :orderDetails.deliverySlot=='midNightDelivery'? 'Midnight Delivery Charges' : 'Delivery Charges'}</td>
  //             <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.vendor_delivery_charges ? +orderDetails.vendor_delivery_charges.toFixed( 2 ) : 0}</td>
  //                         </tr>
  //                         <tr>
  //             <td colspan="2" style="width:50%;">&nbsp;</td>
  //             <td style="text-align:left; padding:5px 10px; font-weight:600; width:25%; border:1px solid #f0f0f0;">Total Order Value</td>							  
  //             <td style="text-align:left; padding:5px 10px; width:25%; border:1px solid #f0f0f0;">₹${orderDetails.vendor_total_order_value ? +orderDetails.vendor_total_order_value.toFixed( 2 ) : 0}</td>
  //                         </tr>
  //                       </tbody>
  //                     </table>
  //                   </td>
  //                 </tr>
  //               </tbody>
  //             </table>
  //           </td>
  //         </tr>
  //         <tr>
  //           <td style="padding:0px 20px 30px;">
  //             <table cellpadding="0" cellspacing="0" width="100%">
  //               <tbody>
  //                 <tr>
  //                   <td>
  //                     <h4 style="margin:0px 0px 10px 0px;">Recipient's name and address: </h4>
  //                    ${module.exports.toTitleCase( orderDetails.shipAddressName || "" )} <br/>
  //                    ${module.exports.toTitleCase(orderDetails.shippingAddress || "")}<br/>Phone: ${orderDetails.shipAddressTelephone ||""}  
  //                     </td>
           
  //                 </tr>
  //               </tbody>
  //             </table>
  //           </td>
  //         </tr>

  //         <tr>
            
  //           <td style="padding:30px 20px 0px 20px;">
  //             ${orderDetails.message_on_letter ? `<p style="margin:0px 0px 10px 0px;"><strong>Message:</strong><br/>${orderDetails.message_on_letter}</p>` : ''}
  //             ${orderDetails.senderName ? `<p style="margin:0px 0px 10px 0px;"><strong>Love/From</strong><br/>${module.exports.toTitleCase(
  //               orderDetails.senderName
  //             )}</p>` : ''}
  //             ${orderDetails.message_on_cake ? `<p style="margin:0px 0px 10px 0px;"><strong>Cake Message</strong><br/>${orderDetails.message_on_cake}</p>` : ''}
  //             ${orderDetails.delivery_instructions ? `<p style="margin:0px 0px 10px 0px;"><strong>Customer's Request</strong><br/>${orderDetails.delivery_instructions}</p>` : ''}
  //             ${orderDetails.deliverySlot ? `<p style="margin:0px 0px 10px 0px;"><strong>Delivery</strong><br/>${orderDetails.deliverySlot=='standardDelivery'? 'Standard Delivery':orderDetails.deliverySlot=='midNightDelivery'? 'Midnight Delivery':orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery': orderDetails.deliverySlot}</p>` : ''}
  //             ${(orderDetails.DeliveryTime && orderDetails.deliverySlot == 'fixedTimeDelivery') ? `<p style="margin:0px 0px 10px 0px;"><strong>Fixed Delivery Time</strong><br/>${orderDetails.DeliveryTime}</p>` : ''}
             

  //           </td>
  //         </tr>
  //       </tbody>
  //     </table>
  //   </td>
  // </tr>`;

  table += `
  <tr>
  <td style="padding:0px 0px 20px 0px; border-bottom:1px solid #f0f0f0;">
    <table cellpadding="0" cellspacing="0" width="100%">
      <tbody>
        <tr>
          <td style="padding:0px 20px;">
            <h4 style="margin:0px;">Product Information</h4>
          </td>
        </tr>
        <tr>
          <td style="padding:10px 20px 0px 20px; ">
            <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0;">
              <tbody>
                
                <tr>
                  <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600; width:30%;">Product Image</th>
                  <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600; width:50%;">Item details </th>
                  <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600; width:10%;">Qty </th>
                  <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600; width:10%;text-align:right;">Amount</th>
                </tr>
                ${orderDetails.products
                  .map(
                    (
                      prod
                    ) => {
                      let vendor_desc_of_pdt= prod.vendor_desc ;

                      return `
                <tr>
                  <td style="text-align:left; padding:5px 10px;width:30%; box-sizing:border-box;">   <img style="width:100%;" src="http://localhost:1235/upload/${
                    prod
                      .product_images[0]
                      ? prod
                          .product_images[0]
                           ||
                        prod
                          .product_images[0]
                      : settings.image
                  }"></td>
                  <td style="text-align:left; padding:5px 10px; width:50%; box-sizing:border-box;"><strong>${module.exports.htmlToPlainText(
                    prod.vendor_desc
                  )}</strong>
              ${
                prod.TypeOfProduct ==
                "configurable"
                  ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#333;"> ${
                      prod.variant_name.replace(/__/g, ' ')
                    }</p>`
                  : ""
              }</td>
                  <td style="text-align:left; padding:5px 10px; width:10%; box-sizing:border-box;">${+prod.qty}</td>
                 <td style="text-align:left; padding:5px 10px; width:10%; box-sizing:border-box; text-align:right;">₹${ 
                   prod.vendor_price*prod.qty 
                   } </td> 
				 
                </tr>
                `}).join('')}
              </tbody>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:0px 0px 0px 0px;">
            <table cellpadding="0" cellspacing="0" width="100%" style="box-sizing:border-box;">
              <tbody>
                <!--<tr>
                  <td style="padding:0px 20px;">
                    <h4 style="margin:0px;">Payment Details </h4>
                  </td>
                </tr>-->
                <tr>
                  <td style="padding:0px 20px 0px;">
                    <table cellpadding="0" cellspacing="0" width="100%" style="box-sizing:border-box;" >
                      <tbody>
                        <tr>
            <td  style="width:25%;">&nbsp;</td>
            <td  style="width:25%;">&nbsp;</td>
            <td style="text-align:left;padding:5px 10px; font-weight:600; width:30%; border:1px solid #f0f0f0;     word-break: break-all; text-align:right;">${ orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery Charges' :orderDetails.deliverySlot=='midNightDelivery'? 'Midnight Delivery Charges' : 'Delivery Charges'}</td>
             <td style="text-align:left; padding:5px 10px; width:20%; border:1px solid #f0f0f0; word-break: break-all; text-align:right;">₹${orderDetails.vendor_delivery_charges ? +orderDetails.vendor_delivery_charges.toFixed( 2 ) : 0}</td> 
			
                        </tr>
                        <tr>
            <td  style="width:25%;">&nbsp;</td>
            <td  style="width:30%;">&nbsp;</td>
            <td style="text-align:left; padding:5px 10px; font-weight:600; width:30%; border:1px solid #f0f0f0;     word-break: break-all; text-align:right;">Total Order Value</td>							  
             <td style="text-align:left; padding:5px 10px; width:20%; border:1px solid #f0f0f0; word-break: break-all; text-align:right;">₹${orderDetails.vendor_total_order_value ? +orderDetails.vendor_total_order_value.toFixed( 2 ) : 0}</td> 
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
    <tr>
    <td style="padding:20px 20px 20px 20px;"><hr style="border-bottom: solid 1px #f0f0f0 !important; height: 1px; border-spacing: 0px; border: 0; margin-top: 0; margin-bottom: 0px;" /></td>
    </tr>
        <tr>
          <td style="padding:0px 20px 0px;">
            <table cellpadding="0" cellspacing="0" width="100%">
              <tbody>
                <tr>
                  <td>
                    <h4 style="margin:0px 0px 10px 0px;">Recipient's name and address: </h4>
                   ${module.exports.toTitleCase( orderDetails.shipAddressName || "" )} <br/>
                   ${module.exports.toTitleCase(orderDetails.shippingAddress || "")}<br/>Phone: ${orderDetails.shipAddressTelephone ||""}  
                    </td>
         
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
     <tr>
    <td style="padding:20px 20px 20px 20px;"><hr style="border-bottom: solid 1px #f0f0f0 !important; height: 1px; border-spacing: 0px; border: 0; margin-top: 0; margin-bottom: 0px;" /></td>
    </tr>
        <tr>
          
          <td style="padding:0px 20px 0px 20px;">
            ${(orderDetails.message_on_letter && orderDetails.message_on_letter != 'null') ? `<p style="margin:0px 0px 10px 0px;"><strong>Message:</strong><br/>${orderDetails.message_on_letter}</p>` : ''}
            ${orderDetails.senderName ? `<p style="margin:0px 0px 10px 0px;"><strong>Love/From</strong><br/>${module.exports.toTitleCase(
              orderDetails.senderName
            )}</p>` : ''}
            ${(orderDetails.message_on_cake && orderDetails.message_on_cake != 'null') ? `<p style="margin:0px 0px 10px 0px;"><strong>Cake Message</strong><br/>${orderDetails.message_on_cake}</p>` : ''}
            ${(orderDetails.delivery_instructions  && orderDetails.delivery_instructions != 'null') ? `<p style="margin:0px 0px 10px 0px;"><strong>Customer's Request</strong><br/>${orderDetails.delivery_instructions}</p>` : ''}
            ${orderDetails.deliverySlot ? `<p style="margin:0px 0px 10px 0px;"><strong>Delivery</strong><br/>${orderDetails.deliverySlot=='standardDelivery'? 'Standard Delivery':orderDetails.deliverySlot=='midNightDelivery'? 'Midnight Delivery':orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery': orderDetails.deliverySlot}</p>` : ''}
            ${(orderDetails.DeliveryTime && orderDetails.deliverySlot == 'fixedTimeDelivery') ? `<p style="margin:0px 0px 10px 0px;"><strong>Fixed Delivery Time</strong><br/>${orderDetails.DeliveryTime}</p>` : ''}
           

          </td>
        </tr>
    
      </tbody>
    </table>
  </td>
</tr>`;

  }
    return table;
  },
  // OrderPlaceToVendorDetails: async function (orderDetails) {
  //   let settings = await Settings.findOne({}).lean();
  //   // let hostUrl = settings.weblink.split("/#/")[0];
  //   let apiUrl = settings?.apilink;
  //   let table = "";
  //   if(orderDetails){
  //     table += `
  //     <tr>
  //     <td style="padding:0px 0px 30px 0px; border-bottom:1px solid #f0f0f0;">
  //       <table cellpadding="0" cellspacing="0" width="100%">
  //         <tbody>
  //           <tr>
  //             <td style="padding:0px 20px;">
  //               <h4 style="margin:0px;">Product Information</h4>
  //             </td>
  //           </tr>
  //           <tr>
  //             <td style="padding:10px 20px 30px 20px; ">
  //               <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0;">
  //                 <tbody>
                    
  //                   <tr>
  //                     <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Product Image</th>
  //                     <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Item details </th>
  //                     <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Qty </th>
  //                     <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6; font-weight:600;">Amount</th>
  //                   </tr>
  //                   ${orderDetails.products
  //                     .map(
  //                       (
  //                         prod
  //                       ) => {return `
  //                   <tr>
  //                     <td style="text-align:left; padding:5px 10px;">   <img height="64" width="64" src="http://localhost:1235/upload/${
  //                       prod
  //                         .product_images[0]
  //                         ? prod
  //                             .product_images[0]
  //                              ||
  //                           prod
  //                             .product_images[0]
  //                         : settings.image
  //                     }"></td>
  //                     <td style="text-align:left; padding:5px 10px;"><strong>${module.exports.toTitleCase(
  //                       prod.vendor_desc
  //                     )}</strong>
  //                 ${
  //                   prod.TypeOfProduct ==
  //                   "configurable"
  //                     ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${
  //                         prod.variant_name.replace(/__/g, ' ')
  //                       }</p>`
  //                     : ""
  //                 }</td>
  //                     <td style="text-align:left; padding:5px 10px;">${+prod.qty}</td>
  //                     <td style="text-align:left; padding:5px 10px;">₹${
  //                       prod.vendor_price*prod.qty
  //                     } </td>
  //                   </tr>
  //                   `})}
  //                 </tbody>
  //               </table>
  //             </td>
  //           </tr>
  //           <tr>
  //             <td style="padding:0px 0px 30px 0px;">
  //               <table cellpadding="0" cellspacing="0" width="100%">
  //                 <tbody>
  //                   <tr>
  //                     <td style="padding:0px 20px;">
  //                       <h4 style="margin:0px;">Payment Details </h4>
  //                     </td>
  //                   </tr>
  //                   <tr>
  //                     <td style="padding:10px 20px 0px;">
  //                       <table cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #f0f0f0;">
  //                         <tbody>
  //                           <tr>
  //                             <th style="text-align:left;padding:5px 10px;background-color:#f6f6f6;font-weight:600;">${ orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery Charges' : 'Delivery Charges'}</th>
  //                             <th style="text-align:left; padding:5px 10px;background-color:#f6f6f6;font-weight:600;">Total Order Value</th>
  //                           </tr>
  //                           <tr>
  //                             <td style="text-align:left; padding:5px 10px;">₹${orderDetails.vendor_delivery_charges ? +orderDetails.vendor_delivery_charges.toFixed( 2 ) : 0}</td> 
  //                             <td style="text-align:left; padding:5px 10px;">₹${orderDetails.vendor_total_order_value ? +orderDetails.vendor_total_order_value.toFixed( 2 ) : 0}</td>
  //                           </tr>
  //                         </tbody>
  //                       </table>
  //                     </td>
  //                   </tr>
  //                 </tbody>
  //               </table>
  //             </td>
  //           </tr>
  //           <tr>
  //             <td style="padding:0px 20px 30px;">
  //               <table cellpadding="0" cellspacing="0" width="100%">
  //                 <tbody>
  //                   <tr>
  //                     <td>
  //                       <h4 style="margin:0px 0px 10px 0px;">RECIPIENT NAME AND ADDRESS: </h4>
  //                      ${module.exports.toTitleCase( orderDetails.shipAddressName || "" )} <br/>
  //                      ${module.exports.toTitleCase(orderDetails.shippingAddress || "")}<br/>Phone: ${orderDetails.shipAddressTelephone ||""}  
  //                       </td>
             
  //                   </tr>
  //                 </tbody>
  //               </table>
  //             </td>
  //           </tr>
 
  //           <tr>
              
  //             <td style="padding:30px 20px 0px 20px;">
  //               ${orderDetails.message_on_letter ? `<p style="margin:0px 0px 10px 0px;"><strong>MESSAGE:</strong><br/>${orderDetails.message_on_letter}</p>` : ''}
  //               ${orderDetails.senderName ? `<p style="margin:0px 0px 10px 0px;"><strong>Love/From</strong><br/>${orderDetails.senderName}</p>` : ''}
  //               ${orderDetails.message_on_cake ? `<p style="margin:0px 0px 10px 0px;"><strong>Cake Message</strong><br/>${orderDetails.message_on_cake}</p>` : ''}
  //               ${orderDetails.delivery_instructions ? `<p style="margin:0px 0px 0px 0px;"><strong>Instructions for us</strong><br/>${orderDetails.delivery_instructions}</p>` : ''}
  //               ${orderDetails.deliverySlot ? `<p style="margin:0px 0px 0px 0px;"><strong>Delivery</strong><br/>${orderDetails.deliverySlot=='standardDelivery'? 'Standard Delivery':orderDetails.deliverySlot=='midNightDelivery'? 'MidNight Delivery':orderDetails.deliverySlot=='fixedTimeDelivery'? 'Fixed Time Delivery': orderDetails.deliverySlot}</p>` : ''}
  //               ${orderDetails.DeliveryTime ? `<p style="margin:0px 0px 0px 0px;"><strong>Fixed Delivery Time</strong><br/>${orderDetails.DeliveryTime}</p>` : ''}
               

  //             </td>
  //           </tr>
  //         </tbody>
  //       </table>
  //     </td>
  //   </tr>`;
  //   }
  //   return table;
  // },
    AbandonedCartDetail: async function (orderDetails) {
    // order table
    let settings = await Settings.findOne({}).lean();
    // let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings?.apilink;
    let table = "";
    if (orderDetails) {
      table += `<tr>
                    <td style="background-color:#fff;">
                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="content-mailer">
                            <tbody>
                                <tr>
                                    <td style="padding:15px;" class="mailer-start-prduct">
                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" style="background-color:#F9F9F9;border:1px solid #d1d1d1;padding:15px;" class="mailer-product-header" >
                                            <tbody>
                                                <tr>
                                                    <td>
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-status">
                                                            <tbody>
                                                                <tr>
                                                                    <td style="vertical-align:top;">
                                                                
                                                                        <p style="margin:0px;color:#7E7E7E;font-size:12px;">
                                                                         Added to cart on: <strong style="color:#323232;font-size:12px;">${orderDetails.createDate.toDateString()}</strong></p>
                                                                    </td>
                                                                
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                
                                                
                                                <tr>
                                                    <td>
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-order-item">
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                        <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;font-weight:700;">${
                                                                          orderDetails.dates
                                                                            ? "Subscription"
                                                                            : "Order"
                                                                        } Items</h6>
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="vertical-align:top; max-height: 230px; overflow: hidden; overflow-y: inherit;    display: block;" class="content-datab-box">
                                                        <table cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-product-list" >
                                                            <tbody>
                                                                
                                                                ${orderDetails.products
                                                                  .map(
                                                                    (
                                                                      prod
                                                                    ) => `<tr>
                                                                <td style="vertical-align:top;padding-bottom:10px;">
                                                                    <span style="display:table-cell;vertical-align:top;">
                                                                    <img height="64" width="64" src="${apiUrl}/upload/${
                                                                      prod
                                                                        .images[0]
                                                                        ? prod
                                                                            .images[0]
                                                                             ||
                                                                          prod
                                                                            .images[0]
                                                                        : settings.image
                                                                    }">
                                                                    </span>
                                                                    <span style="display:table-cell; vertical-align:top;padding-left:8px;">
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"><strong style="color:#f9b1b1;font-size:14px;">${module.exports.toTitleCase(
                                                                          prod.product_name
                                                                        )}</strong> ${
                                                                      prod.TypeOfProduct ==
                                                                      "simple"
                                                                        ? `- ${
                                                                          prod.qty
                                                                        
                                                                          }`
                                                                        : ""
                                                                    }
                                                                    </p>
                                                                    ${
                                                                      prod.TypeOfProduct ==
                                                                      "configurable"
                                                                        ? `<p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"> ${((
                                                                            vn
                                                                          ) => {
                                                                            return vn
                                                                              .split(
                                                                                "__"
                                                                              )
                                                                              .reduce(
                                                                                (
                                                                                  acc,
                                                                                  x,
                                                                                  i
                                                                                ) => {
                                                                                  if (
                                                                                    i %
                                                                                      2 ==
                                                                                    1
                                                                                  )
                                                                                    return (
                                                                                      acc +
                                                                                      (acc
                                                                                        ? ", "
                                                                                        : "") +
                                                                                      x
                                                                                    );
                                                                                  else
                                                                                    return (
                                                                                      acc +
                                                                                      ""
                                                                                    );
                                                                                },
                                                                                ""
                                                                              );
                                                                          })(
                                                                            prod.variant_name
                                                                          )}</p>`
                                                                        : ""
                                                                    }
                                                                        <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;">Quantity ${
                                                                          prod.qty
                                                                        }</p>
                                                                        ${
                                                                          prod.TypeOfProduct ==
                                                                          "group"
                                                                            ? `
                                                                               
                                                                                                 
                                                                            <p style="margin-top:0px;margin-bottom:2px;font-size:14px;color:#B1B1B1;">
                                                                            
                                                                            ${+prod.qty}
                                                                            </p>
                                                                            `
                                                                                  
                                                                                
                                                                            : ""
                                                                        }
                                                                    </span>
                                                                </td>
                                                                <td style="text-align:right; vertical-align:top; padding-bottom:10px; font-size:14px;color:#323232; font-weight:700; padding-right:15px;">
                                                                    ₹${
                                                                      prod.totalprice
                                                                    }
                                                                </td>
                                                            </tr>`
                                                                  )
                                                                  .join("")}
                                                                  ${(orderDetails?.customProducts && orderDetails.customProducts.length > 0) ?  orderDetails.customProducts
                                                                    .map(
                                                                      (
                                                                        prod
                                                                      ) => `<tr>
                                                                  <td style="vertical-align:top;padding-bottom:10px;">
                                                                      <span style="display:table-cell;vertical-align:top;">
                                                                      <img height="64" width="64" src="${apiUrl}/upload/wMcnxJbnTn1683106225166.png">
                                                                      </span>
                                                                      <span style="display:table-cell; vertical-align:top;padding-left:8px;">
                                                                          <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;"><strong style="color:#f9b1b1;font-size:14px;">${module.exports.toTitleCase(
                                                                            prod.product_name
                                                                          )}</strong><span></span></p>
                                                                      
                                                                          <p style="margin-top:0px;margin-bottom:5px;font-size:14px;color:#B1B1B1;">Quantity ${
                                                                            prod.qty
                                                                          }</p>
                                                                      </span>
                                                                  </td>
                                                                  <td style="text-align:right; vertical-align:top; padding-bottom:10px; font-size:14px;color:#323232; font-weight:700; padding-right:15px;">
                                                                      ₹ ${
                                                                        prod.price*prod.qty
                                                                      }
                                                                  </td>
                                                              </tr>`
                                                                    )
                                                                    .join("") : ""}
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td class="shipping-box-detail">
                                                        <table  cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-shipping" >
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                    <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;margin-bottom:5px; font-weight:700;">Shipping Details</h6>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td style="font-size:14px;color:#B1B1B1;">${module.exports.toTitleCase(
                                                                      orderDetails.name
                                                                    )}<br/> 
                                                                    ${module.exports.toTitleCase(
                                                                      orderDetails.address ||
                                                                        ""
                                                                    )}<br/> 
                                                                    <span  style="font-size:14px;color:#B1B1B1;">Delivery Slot - ${
                                                                      orderDetails.deliverySlot ||
                                                                      ""
                                                                    }</span></td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                ${orderDetails.paymentMethod ? ` 

                                                <tr>
                                                    <td class="payment-box-detail">
                                                        <table  cellpadding="0" cellspacing="0" width="100%" align="center" class="mailer-payment" >
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                    <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;margin-bottom:5px; font-weight:700;">Payment Details</h6>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td style="font-size:14px;color:#B1B1B1;">${
                                                                      orderDetails.paymentMethod.toLowerCase() ==
                                                                      "cod"
                                                                        ? orderDetails.paymentMethod.toUpperCase()
                                                                        : module.exports.toTitleCase(
                                                                            orderDetails.paymentMethod
                                                                          )
                                                                    }</td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>`:''}
                                                <tr>
                                                    <td class="Order-Details" class="mailer-order-det">
                                                        <table  cellpadding="0" cellspacing="0" width="100%" align="center" >
                                                            <tbody>
                                                                <tr>
                                                                    <td>
                                                                    <h6 class="heading-row" style="font-size:14px; color:#323232;border-bottom:1px solid #EBEBEB;padding-bottom:5px;margin-bottom:5px; font-weight:700;">Order Details</h6>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td>
                                                                        <table  cellpadding="0" cellspacing="0" width="100%" align="center" class="order-content-stuts-wer">
                                                                            <tbody>

                                                                                <tr>
                                                                                    <td class="order-left" style="font-size: 14px; color: #B1B1B1;padding-top:10px;">Sub-Total</td>
                                                                                    <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;padding-top:10px;">₹${
                                                                                      orderDetails.totalCartPrice.toFixed(2)}</td>
                                                                                </tr>
                                                                                
                                                                                ${
                                                                                  orderDetails.couponApplied
                                                                                    ? `<tr>
                                                                                            <td class="order-left" style="font-size: 14px; color: #B1B1B1;">Coupon Applied </td>
                                                                                            <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.couponApplied}</td>
                                                                                        </tr>`
                                                                                    : ""
                                                                                }
                                                                                ${
                                                                                  orderDetails.discountAmount
                                                                                    ? `<tr>
                                                                                            <td class="order-left" style="font-size: 14px; color: #B1B1B1;">Discount </td>
                                                                                            <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.discountAmount.toFixed(
                                                                                              2
                                                                                            )}</td>
                                                                                        </tr>`
                                                                                    : ""
                                                                                }
                                                                                ${
                                                                                  orderDetails.redeemDiscount
                                                                                    ? `<tr>
                                                                                            <td class="order-left" style="font-size: 14px; color: #B1B1B1;">Redeem Point Discount </td>
                                                                                            <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.redeemDiscount.toFixed(
                                                                                              2
                                                                                            )}</td>
                                                                                        </tr>`
                                                                                    : ""
                                                                                }
                                                                                ${
                                                                                  orderDetails.referralDiscount
                                                                                    ? `<tr>
                                                                                            <td class="order-left" style="font-size: 14px; color: #B1B1B1;">Referral Discount </td>
                                                                                            <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.referralDiscount.toFixed(
                                                                                              2
                                                                                            )}</td>
                                                                                        </tr>`
                                                                                    : ""
                                                                                }
                                                                                ${orderDetails.gst ? 
                                                                                `<tr>
                                                                                    <td class="order-left" style="font-size: 14px; color: #B1B1B1;">GST</td>
                                                                                    <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.gst.toFixed(
                                                                                      2
                                                                                    )}</td>
                                                                                </tr>`: ''
                                                                                }

                                                                                ${
                                                                                  orderDetails.deliveryCharges
                                                                                    ? `<tr>
                                                                                                <td class="order-left" style="font-size: 14px; color: #B1B1B1;">Delivery Charges</td>
                                                                                                <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">₹${orderDetails.deliveryCharges}</td>
                                                                                            </tr>`
                                                                                    : ""
                                                                                }

                                                                                ${
                                                                                  orderDetails.codCharges
                                                                                    ? `<tr>
                                                                                                <td class="order-left" style="font-size: 14px; color: #B1B1B1;padding-bottom:10px;">COD Charges</td>
                                                                                                <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;padding-bottom:10px;">₹${orderDetails.codCharges}</td>
                                                                                            </tr>`
                                                                                    : ""
                                                                                }

                                                                                ${
                                                                                  orderDetails.dates
                                                                                    ? `<tr>
                                                                                            <td class="order-left" style="font-size: 14px; color: #B1B1B1;">No. Of Days </td>
                                                                                            <td class="order-right" style="font-size: 14px; color:#B1B1B1;text-align:right;">${orderDetails.dates.length}</td>
                                                                                        </tr>`
                                                                                    : ""
                                                                                }
                                                                                
                                                                                <tr>
                                                                                    <td style="font-size:16px; color:#323232;padding-top:10px;border-top:1px solid #EBEBEB;font-weight:700;">Total</td>
                                                                                    <td style="font-size:16px; color:#323232;text-align:right; padding-top:10px;border-top:1px solid #EBEBEB; font-weight:700;">₹${
                                                                                      orderDetails.dates
                                                                                        ? orderDetails.total_payment *
                                                                                          orderDetails
                                                                                            .dates
                                                                                            .length
                                                                                        : orderDetails.total_payment
                                                                                    }</td>
                                                                                </tr>
                                                                            </tbody>
                                                                        </table>
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>`;
    }
    return table;
  },  



  sendDynamicEmail: async (params, MailLogger = null) => {
    console.log(params,"emaaaaaaaaaaaaaaaaaaaaaaaa")
    let settings = await Settings.findOne({}).lean();
    //Get email template
    var emailTemplatesHtml = fs.readFileSync(
      path.join(__dirname, "emailTemplate.html"),
      "utf8"
    );
    if(params.keys?.bookingId){
      emailTemplatesHtml = emailTemplatesHtml.replace(
        /##downloadInvoiceUrl##/g,
       ` http://35.74.48.203:1234/api/invoice/generateInvoiceFromMail?booking_code=${params.keys?.bookingId}`
      );
    } else if(params.keys?.OrderDetail?.booking_code){
      emailTemplatesHtml = emailTemplatesHtml.replace(
        /##downloadInvoiceUrl##/g,
       ` http://35.74.48.203:1234/api/invoice/generateInvoiceFromMail?booking_code=${params.keys.OrderDetail.booking_code}`
      );
    }
    emailTemplatesHtml = emailTemplatesHtml.replace(
      /##DYNAMIC_EMAIL_HTML##/g,
      params.message
    );
    emailTemplatesHtml = emailTemplatesHtml.replace(/##logo##/g, settings.logo);
    emailTemplatesHtml = emailTemplatesHtml.replace(
      /##mailBanner##/g,
      settings.mailBanner
    );
    emailTemplatesHtml = emailTemplatesHtml.replace(
      /##companyName##/g,
      settings.companyName
    );
    emailTemplatesHtml = emailTemplatesHtml.replace(
      /##apilink##/g,
      settings.apilink
    );
    emailTemplatesHtml = emailTemplatesHtml.replace(
      /##phone2##/g,
      settings.phone2
    );
    emailTemplatesHtml = emailTemplatesHtml.replace(
      /##weblink##/g,
      settings.weblink
    );
    emailTemplatesHtml = emailTemplatesHtml.replace(
      /##email1##/g,
      settings.email1
    );
    emailTemplatesHtml = emailTemplatesHtml.replace(
      /##facebook##/g,
      settings.facebook
    );
    emailTemplatesHtml = emailTemplatesHtml.replace(
      /##instagram##/g,
      settings.instagram
    );
    emailTemplatesHtml = emailTemplatesHtml.replace(
      /##registeredOffice##/g,
      settings.registeredOffice
    );
    emailTemplatesHtml = emailTemplatesHtml.replace(
      /##slogan##/g,
      settings.slogan ?  
      `<tr><td style="font-size:12px; color:#A9A9A9;padding:15px;border-top:1px solid #EBEBEB;" class="footr-bottom">
      ${settings.slogan }</td></tr>`: ""
    );
    // var userFooter = `seacatchindia.com<br/>
    // Phone: +91 9350 551 301, +91 9350 299 802<br/>
    // WhatsApp no.:  9871 888 344<br/>
    // Email: <a href="serve@seacatchindia.com">serve@seacatchindia.com</a><br/>
    // Website: <a href="http://www.seacatchindia.com">http://www.seacatchindia.com</a><br/>`
    if(params.keys.type == 'user'){
      var userFooter = `<tr>
      <td style="padding:20px;background-color: #fef5ea;border-bottom: 5px solid #3d4094;">Warm Regards,<br/><br/><a href="http://www.seacatchindia.com" style="text-decoration:none; color:#565656; font-weight:bold;">seacatchindia.com</a><br/><strong>Phone:</strong> +91 9350 551 301, +91 9350 299 802<br/><strong>WhatsApp no.:</strong> +91 9871 888 344<br/><strong>Email:</strong> <a href="mailto:serve@seacatchindia.com" style="text-decoration:none; color:#565656;">serve@seacatchindia.com</a><br/>
  <strong>Website:</strong> <a href="http://www.seacatchindia.com" style="text-decoration:none; color:#565656;">http://www.seacatchindia.com</a>
  </td>
    </tr>`;
    }
    else if(params.keys.staticBy == 'byVendor' ){
      var userFooter = `<tr>
      <td style="padding:20px;background-color: #fef5ea;border-bottom: 5px solid #3d4094;">Warm Regards,<br/><br/>
  <strong>${params.keys.vendorName ||  params.keys.vendorFirm}:</strong> 
  </td>
    </tr>`;
    }
    else if(params.keys.type == 'vendor' ){
      var userFooter = `<tr>
      <td style="padding:20px;background-color: #fef5ea;border-bottom: 5px solid #3d4094;">Warm Regards,<br/><br/><strong>Team- seacatchindia</strong><br/><br/><strong>Email:</strong> <a href="mailto:orders@seacatchindia.com" style="text-decoration:none; color:#565656;">orders@seacatchindia.com</a><br/>
  <strong>Tel : +91 9350 299 802</strong>
  </td>
    </tr>`;
    }
    else{
      var userFooter = `<tr>
      <td style="padding:20px;background-color: #fef5ea;border-bottom: 5px solid #3d4094;">Warm Regards,<br/><br/><strong>Team- seacatchindia</strong><br/><br/>
  </td>
    </tr>`;


    }

    emailTemplatesHtml = emailTemplatesHtml.replace(
      /##FOOTER##/g,
      userFooter
    );
    emailTemplatesHtml = emailTemplatesHtml.replace(
      /##NOTE##/g,
      params.keys.Notes ? 	
      `<tr>
        <td style="font-size:10px;">
          ${params.keys.Notes} 
        </td>
      </tr>`: ""
    );
  //   let transporter = nodemailer.createTransport({
  //     host: settings.mail_host,
  //     port: +settings.mail_port,
  //     secure: true,
  //     auth: {
  //       user: settings.mail_username, // generated ethereal user
  //       pass: settings.mail_password, // generated ethereal password
  //     },
  //   });
  //   let hostUrl = settings.weblink.split("/#/")[0];
  //   let apiUrl = settings.apilink;
  //   console.log(settings.mail_username, params.to);
  //   transporter.sendMail(
  //     {
  //       from: settings.mail_username,
  //       to: params.to, // receiver
  //       subject: params.subject,
  //       html: emailTemplatesHtml, // body
  //     },
  //     function (error, response) {
  //       if (error) {
  //         MailLogger &&
  //           MailLogger.info(JSON.stringify(error), "Mail not sent by gmail");
  //       } else {
  //         MailLogger &&
  //           MailLogger.info(JSON.stringify(response), "Mail sent by gmail");
  //       }
  //       MailLogger && MailLogger.info("transporter close");
  //       transporter.close();
  //     }
  //   );
    
  //   smtp config
  //   let transporter = nodemailer.createTransport({
  //     host: "smtp.gmail.com",
  //     port: 465, // Use port 465 for secure SSL connection
  //     secure: true,
  //     auth: {
  //       user: "gymspace2@gmail.com", // generated ethereal user
  //       pass: "kfphnptvrrnkrqyn", // generated ethereal password
  //     },
  //   });

  //     let hostUrl = settings.weblink.split("/#/")[0];
  // transporter.sendMail(
  //   {
  //     from: "gymspace2@gmail.com",
  //     to: params.to, // receiver
  //     subject: params.subject,
  //     html: emailTemplatesHtml, // body
  //   },
  if(params.keys?.type == 'vendor'){
    let transporter = nodemailer.createTransport({
      // host: "smtp.mail.us-west-2.awsapps.com",
      // host: "smtp.gmail.com",
      // port: 465, 
      // secure: true,
      service: 'gmail',
      auth: {
        user: "orders@seacatchindia.com", // generated ethereal user
        pass: "jsrkoicqcxudqzhb", // generated ethereal password
      },
    });
    

    transporter.sendMail(
      {
        from: "orders@seacatchindia.com",
        to: `${params.to}, info@seacatchindia.com`, // receiver
        subject: params.subject,
        html: emailTemplatesHtml, // body
      },
      function (error, response) {
        if (error) {
          MailLogger &&
            MailLogger.info(JSON.stringify(error), "Mail not sent by gmail");
            console.log(error,"Mail not sent by gmail" )
        } else {
          MailLogger &&
            MailLogger.info(JSON.stringify(response), "Mail sent by gmail");
        }
        MailLogger && MailLogger.info("transporter close");
        transporter.close();
      }
    );
  }

  else{
    let transporter = nodemailer.createTransport({
      // host: "smtp.gmail.com",
      // port: 465, // Use port 465 for secure SSL connection
      // secure: true,
      service: 'gmail',
      auth: {
        user: "serve@seacatchindia.com", // generated ethereal user
        pass: "kzxavrtigfbkwesz", // generated ethereal password
      },
    });
    

    transporter.sendMail(
      {
        from: "serve@seacatchindia.com",
        to: `${params.to}, info@seacatchindia.com`, // receiver
        subject: params.subject,
        html: emailTemplatesHtml, // body
      },
      function (error, response) {
        if (error) {
          MailLogger &&
            MailLogger.info(JSON.stringify(error), "Mail not sent by gmail");
            console.log(error,"Mail not sent by gmail" )
        } else {
          MailLogger &&
            MailLogger.info(JSON.stringify(response), "Mail sent by gmail");
        }
        MailLogger && MailLogger.info("transporter close");
        transporter.close();
      }
    );
  }
  },

  dynamicEmail: async function (keys, MailLogger = null) {
    let settings = await Settings.findOne({}).lean();
    EmailTemp.findOne({ template_name: keys.template_name, status: true })
      .lean()
      .exec(async function (err, data) {
        if (data) {
          //get static email message body
          var message = data.email_text;
          //make static to dynamic email message body
          message = message.replace(
            /##Admin_Name##/g,
            keys.adminName ? module.exports.toTitleCase(keys.adminName) : ""
          );
          message = message.replace(
            /##Customer_Name##/g,
            keys.userName ? module.exports.toTitleCase(keys.userName) : ""
          );
          message = message.replace(
            /##Vendor_Name##/g,
            keys.vendorName ? module.exports.toTitleCase(keys.vendorName) : ""
          );
          message = message.replace(
            /##Payment_Session##/g,
            keys.paymentSession ? module.exports.toTitleCase(keys.paymentSession) : ""
          );
          message = message.replace(
            /##Invoice_Number##/g,
            keys.invoiceNumber ? keys.invoiceNumber : ""
          );
          message = message.replace(
            /##Amount##/g,
            keys.amount ? keys.amount : ""
          );
          message = message.replace(
            /##Customer_Mobile##/g,
            keys.userMobile ? keys.userMobile : ""
          );
          message = message.replace(
            /##Customer_Email##/g,
            keys.userEmail ? keys.userEmail : ""
          );
          message = message.replace(
            /##Order_Link##/g,
            keys.orderLink ? keys.orderLink : ""
          );
          message = message.replace(
            /##Customer_City##/g,
            keys.userCity ? module.exports.toTitleCase(keys.userCity) : ""
          );
          message = message.replace(
            /##Customer_Feedback##/g,
            keys.feedback ? keys.feedback : ""
          );
          message = message.replace(
            /##Update_Password_URL##/g,
            keys.UpdatePasswordURL ? keys.UpdatePasswordURL : ""
          );
          message = message.replace(
            /##Order_Id##/g,
            keys.bookingId ? keys.bookingId : ""
          );
          message = message.replace(
            /##Order_ID##/g,
            keys.bookingId ? keys.bookingId : ""
          );
          message = message.replace(
            /##Tracking_Id##/g,
            keys.trackingId ? keys.trackingId : ""
          );
          message = message.replace(
            /##Courier##/g,
            keys.Courier ? keys.Courier : ""
          );
          message = message.replace(
            /##Tracking_Link##/g,
            keys.trackingLink ? keys.trackingLink : ""
          );
          message = message.replace(
            /##BirthDay_Collection_Link##/g,
            keys.bdayCollectionLink ? keys.bdayCollectionLink : ""
          );
          message = message.replace(
            /##Occasion##/g,
            keys.occasion ? keys.occasion : ""
          );
          message = message.replace(
            /##Gift_To##/g,
            keys.giftToName ? keys.giftToName : ""
          );
          message = message.replace(
            /##Order_Date##/g,
            keys.orderDate ? keys.orderDate : ""
          );
          message = message.replace(
            /##Order_Total##/g,
            keys.orderTotal ? keys.orderTotal : ""
          );
          message = message.replace(
            /##Ship_To_Name##/g,
            keys.shipToName ? keys.shipToName : ""
          );
          message = message.replace(
            /##Ship_To_Phone##/g,
            keys.shipToPhone ? keys.shipToPhone : ""
          );
          message = message.replace(
            /##Shipping_Address##/g,
            keys.shippingAddress ? keys.shippingAddress : ""
          );
          message = message.replace(
            /##Shipping_Pin##/g,
            keys.shippingPin ? keys.shippingPin : ""
          );
          message = message.replace(
            /##Customer_Attachment##/g,
            keys.attachment ? keys.attachment : ""
          );
          message = message.replace(
            /##Wallet_Amount##/g,
            keys.walletAmount ? keys.walletAmount : ""
          );
          message = message.replace(
            /##Loyalty_Points##/g,
            keys.Loyalty_Points ? keys.Loyalty_Points : ""
          );
          message = message.replace(
            /##Referral_Benefit_Points##/g,
            keys.Referral_Benefit_Points ? keys.Referral_Benefit_Points : ""
          );
          message = message.replace(/##Website_Link##/g, settings.weblink);
          // message = message.replace(
          //   /##Order_Delivery_Date##/g,
          //   keys.dlvrDate ? keys.dlvrDate.split(' ').join(', ') : ""
          // );
          message = message.replace(
            /##Order_Delivery_Date##/g,
            keys.dlvrDate ? keys.dlvrDate : ""
          );
          message = message.replace(
            /##Order_Amount##/g,
            keys.OrderAmount ? keys.OrderAmount : ""
          );
          message = message.replace(
            /##Reason_To_Give_Loyalty_Points##/g,
            keys.reason ? keys.reason : ""
          ); // loyality points
          message = message.replace(
            /##Loyalty_Points_Expiry_Date##/g,
            keys.PointExpiryDate ? keys.PointExpiryDate : ""
          );
          message = message.replace(
            /##Referral_By##/g,
            keys.referralBy ? keys.referralBy : ""
          );
          message = message.replace(
            /##Subscription_Dates##/g,
            keys.subscriptionDates ? keys.subscriptionDates : ""
          );
          message = message.replace(
            /##Product_Detail##/g,
            keys.ProductDetail ? keys.ProductDetail : ""
          );
          message = message.replace(
            /##Order_Detail##/g,
            keys.OrderDetail ? keys.OrderDetail : ""
          );
          message = message.replace(
            /##Order_Detail_With_Courieritems##/g,
            keys.OrderDetailWithCourierItem ? keys.OrderDetailWithCourierItem : ""
          );
          message = message.replace(
            /##Payment_Message##/g,
            keys.PaymentMessage ? keys.PaymentMessage : ""
          );
          message = message.replace(
            /##Ticket_Detail##/g,
            keys.TicketDetail ? keys.TicketDetail : ""
          );
          message = message.replace(
            /##Ticket_Id##/g,
            keys.TicketId ? keys.TicketId : ""
          );
          message = message.replace(
            /##Comment_Detail##/g,
            keys.CommentDetail ? keys.CommentDetail : ""
          );
          message = message.replace(
            /##Update_Detail##/g,
            keys.UpdateDetail ? keys.UpdateDetail : ""
          );
          message = message.replace(
            /##Bill_Date##/g,
            keys.BillDate ? keys.BillDate : ""
          );
          message = message.replace(
            /##Bill_Time##/g,
            keys.BillTime ? keys.BillTime : ""
          );
          message = message.replace(
            /##Bill_No##/g,
            keys.BillNo ? keys.BillNo : ""
          );
          message = message.replace(
            /##Supplier_Name##/g,
            keys.supplierName
              ? module.exports.toTitleCase(keys.supplierName)
              : ""
          );
          message = message.replace(
            /##Total_Quantity##/g,
            keys.TotalQty ? keys.TotalQty : ""
          );
          message = message.replace(
            /##Total_Cost##/g,
            keys.TotalCost ? keys.TotalCost : ""
          );
          message = message.replace(
            /##NOTE##/g,
            keys.Note ? keys.Note : ""
          );
          message = message.replace(
            /##User_Email##/g,
            keys.UserEmail ? keys.UserEmail : ""
          );
          message = message.replace(
            /##User_Password##/g,
            keys.UserPassword ? keys.UserPassword : ""
          );
          message = message.replace(
            /##Driver_Name##/g,
            keys.DriverName ? module.exports.toTitleCase(keys.DriverName) : ""
          );
          message = message.replace(
            /##Driver_Mobile##/g,
            keys.DriverMobile ? keys.DriverMobile : ""
          );
          message = message.replace(
            /##AWB_Number##/g,
            keys.AWB_Number ? keys.AWB_Number : ""
          );
          message = message.replace(
            /##Products##/g,
            keys.Products ? keys.Products : ""
          );
          if(keys?.bookingId){
            message = message.replace(
              /##downloadInvoiceUrl##/g,
             ` http://35.74.48.203:1234/api/invoice/generateInvoiceFromMail?booking_code=${keys?.bookingId}`
            );
          } else if(keys?.OrderDetail?.booking_code){
            message = message.replace(
              /##downloadInvoiceUrl##/g,
             ` http://35.74.48.203:1234/api/invoice/generateInvoiceFromMail?booking_code=${keys.OrderDetail.booking_code}`
            );
          }
          // message = message.replace(/##ProductDetail##/g, keys.ProductDetail ? keys.ProductDetail : '')
          // message = message.replace(/##ProductDetail##/g, keys.ProductDetail ? keys.ProductDetail : '')

          if (keys.type === "user") {
            var toEmail = keys.userEmail;

          } else if (keys.type === "admin") {
            var toEmail = keys.adminEmail;
    
          } else if (keys.type === "supplier") {
            var toEmail = keys.supplierEmail;
          } 
          else if (keys.type === "vendor") {
            var toEmail = keys.vendorEmail;
       
          }else {
            var toEmail = "test@mailinator.com";
          }
          var subject = data.email_subject;
          subject = subject.replace(
            /##Order_Id##/g,
            keys.bookingId ? keys.bookingId : ""
          );
          subject = subject.replace(
            /##Customer_Email##/g,
            keys.userEmail ? keys.userEmail : ""
          );
          subject = subject.replace(
            /##Loyalty_Points_Expiry_Date##/g,
            keys.PointExpiryDate ? keys.PointExpiryDate : ""
          );
          subject = subject.replace(
            /##Ticket_Id##/g,
            keys.TicketId ? keys.TicketId : ""
          );
          subject = subject.replace(
            /##Vendor_Name##/g,
            keys.vendorName ? keys.vendorName : ""
          );
          subject = subject.replace(
            /##Order_Date##/g,
            keys.orderDate ? keys.orderDate : ""
          );
          subject = subject.replace(
            /##Order_Delivery_Date##/g,
            keys.dlvrDate ? keys.dlvrDate : ""
          );
          subject = subject.replace(
            /##Occasion##/g,
            keys.occasion ? keys.occasion : ""
          );
          subject = subject.replace(
            /##Gift_To##/g,
            keys.giftToName ? keys.giftToName : ""
          );
          subject = subject.replace(
            /##City##/g,
            keys.city ? keys.city : ""
          );
          subject = subject.replace(
            /##Payment_Session##/g,
            keys.paymentSession ? module.exports.toTitleCase(keys.paymentSession) : ""
          );

          var params = {
            to: toEmail,
            //to: "chitrasingh.cs85@gmail.com",
            subject: subject,
            message: message,
            keys:keys
          };
          await module.exports.sendDynamicEmail(params, MailLogger);
        }
      });
  },
  sendMail: async (
    email,
    subject,
    name,
    message,
    data,
    orderDetails = null
  ) => {
    try {
      let settings = await Settings.findOne({}).lean();
      let transporter = nodemailer.createTransport({
        host: settings.mail_host,
        port: +settings.mail_port,
        secure: true,
        auth: {
          user: settings.mail_username, // generated ethereal user
          pass: settings.mail_password, // generated ethereal password
        },
      });
      let hostUrl = settings.weblink.split("/#/")[0];
      let apiUrl = settings.apilink;
      var name = name;
      var content = message;
      // order table
      let table = "";
      // order table ends
      var BodyMessage = "";
      //header start
      BodyMessage += `<body style="margin:0;padding:15px;word-spacing:normal;background-color:#f3f3f3;font-family: "Montserrat", sans-serif;font;"><table cellpadding="0" cellspacing="0" width="650" align="center" class="main-table" style="border:1px solid #d1d1d1;border-bottom:5px solid #f9b1b1;font-family: "Montserrat", sans-serif;font; font-weight:400;"><thead><tr><th style="text-align:center; padding:0px;background-color:#fff;" class="header-mailer"><table cellpadding="0" cellspacing="0" width="100%" align="center" ><tbody><tr><td style="padding:15px;" class="mailer-logo"><a href="https://www.krishicress.com/"><img src="${apiUrl}/emailimage/footer-mailer-logo.png" style="max-width:100vw;"></a></td></tr><tr><td style="" class="mailer-header"><img src="${apiUrl}/upload/${settings.mailBanner}" style="display:block; max-width:100%;"></td></tr></tbody></table></th></tr></thead><tbody>`;
      BodyMessage += `<tr><td style="background-color:#fff;"><table cellpadding="0" cellspacing="0" width="100%" align="center" class="content-mailer"><tbody><tr><td style="background-color:#fff;padding:30px 15px 15px 15px;" class="mailer-intro"><strong style="text-transform:capitalize;">
            ${name ? `Dear ${module.exports.toTitleCase(name)},` : ""}
            </strong><p style="margin:0px;font-size:14px;color:#323232; font-weight:400;padding-top:10px;">
            ${content}
            </p></td></tr>
            ${table}
            </tbody></table></td></tr>`;
      //footer start
      // BodyMessage += `</tbody><tfoot><tr><td style="padding: 0px 0px 10px 10px; background-color:#fff;" class="footer-detail"><table  cellpadding="0" cellspacing="0" width="100%" align="center" class="footer-start"><tbody><tr><td style="padding-bottom:15px;" class="mailr-regard"><table  cellpadding="0" cellspacing="0" width="100%" align="center"><tbody><tr><td style="padding:15px 0px;font-size:14px;font-weight:400;color:#323232;">Thanks<br/>Team Krishi Cress</td></tr></tbody></table></td></tr><tr><td style="padding:15px;" class="mailer-co-info"><table  cellpadding="0" cellspacing="0" width="100%" align="center" class="maile-detail-info"><tbody><tr><td style="width:50%;display:table-cell; padding-right:10px;"> <a href="https://www.krishicress.com/"><img src="${apiUrl}/emailimage/footer-mailer-logo.png"></a></td><td style="width:50%;display:table-cell;padding-left:10px;border-left:1px solid #EBEBEB;"><p class="mailer-phone" style="margin:0px;font-size:14px;"><strong style="font-size:14px;"></strong> <span style="color:#B0B0B0;">Direct to consumer: +9198105 41604</span></p><p class="mailer-phone" style="margin:0px;font-size:14px;"><strong style="font-size:14px;"></strong> <span style="color:#B0B0B0;">Hospitality and Retail: 98117 79910</span></p><p class="web-link" style="margin:0px;"><strong style="font-size:14px;"></strong> <a href="https://www.krishicress.com/" style="text-decoration:none; color:#B0B0B0; font-size:14px;">${settings.weblink}</a></p><p class="mailer-order" style="margin:0px;"><strong style="font-size:14px;"></strong> <a href="mailto:${settings.email1}" style="text-decoration:none; color:#B0B0B0;font-size:14px;">${settings.email1}</a></p><p class="mailer-social" style="margin-bottom:0px;"><span><a href="${settings.facebook}"><img src="${apiUrl}/emailimage/facebook.png"></a></span><span style="padding-left: 5px;"><a href="${settings.instagram}"><img src="${apiUrl}/emailimage/insta.png"></a></span></p></td></tr></tbody></table></td></tr><tr><td style="font-size:12px; color:#A9A9A9;padding:15px;border-top:1px solid #EBEBEB;" class="footr-bottom">${settings.registeredOffice}<br/>Delivering fresh produce, kombucha, artisanal farm products and ferments to Delhi, Gurgaon, Noida and Faridabad daily.</td></tr></tbody></table></td></tr></tfoot></table></body>`;
      let mailOptions = {
        // from: "kcorders@krishicress.com", // sender address
        from: settings.mail_username, // sender address
        to: email.toString(), // list of receivers
        subject: subject, // Subject line
        html: BodyMessage,
        //html: '<p>Html Here</p>'
      };
      let info = await transporter.sendMail(mailOptions);
      return info;
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
    }
  },
  sendSMS: async (text,mobile) => {
    const sUrl = 'http://api.smscountry.com/SMSCwebservice_bulk.aspx';
  
    try {
      const response = await axios.post(sUrl, null, {
        params: {
          User: "seacatchindia",
          passwd: "del@1788",
          mobilenumber: mobile,
          message: text,
          sid:"CGSPLI",
          mtype:"N",
          DR:"Y"
        },
      });
      console.log(response.data)

      return;
      // res.json({ response: response.data });
    } catch (error) {
      // res.status(500).json({ error: error.message });
      console.log(error);
    }
  },

  removeNullAndCapitalize(obj) {
    Object.keys(obj).forEach((key) => {
      obj[key] = obj[key]
        ? module.exports.toTitleCase(obj[key].toString())
        : "";
    });
    return obj;
  },

  //custom form validator
  formValidate: function (key, res) {
    //if (value == null) {
    return res.status(400).json({
      status: "error",
      result: key + " required",
    });
    //}
  },

  errorResponce: function (statusCode, error, res) {
    return res.status(statusCode).json({
      status: "error",
      result: err,
      code: 0,
    });
  },

  //booking paypal function
  bookingPaypal: async (paymentDetails,orderId, booking_id, res, booking_code = '') => {
    console.log(paymentDetails);
    const payment = {
      intent: 'sale',
      payer: {
        payment_method: 'paypal',
      },
      redirect_urls: {
        return_url: `https://www.seacatchindia.com/checkout/onepage/success/?booking_code=${orderId}`, //'YOUR_SUCCESS_URL',
        cancel_url: 'https://www.seacatchindia.com/checkout/onePage/cancel',
      },
      transactions: [
        { 
      //     "item_list": {
      //     "items": [{
      //         "name": "Red Sox Hat",
      //         "sku": "001",
      //         "price": "25.00",
      //         "currency": "USD",
      //         "quantity": 1
      //     }]
      // },
          amount: {
            total: String(paymentDetails.amount),
            currency: paymentDetails.currency,
 
          },
          description: booking_code        
        },
      ],
    };
    paypal.payment.create(payment, async (error, payment) => {
      if (error) {

        console.error(error);
        console.error('PayPal API Details:', error?.response?.details);
        res.redirect('/error'); // Handle error
      } else {
        // console.log(payment);
        const data = await bookingDataBase.findOneAndUpdate(
          { _id: booking_id },
          { $push: {paypal_payment_id: payment.id},$set:{paypal_payment_link:payment.links[1].href} }, {new:true}
        );
        // Redirect to PayPal for payment
        // res.redirect(payment.links[1].href);
        res.status(200).json({redirect:payment.links[1].href, order_id: booking_code});

        // res.send(payment.links[1].href);

      }
    });
  },
  refundByPaypal: async (transactionId, refundRequest, booking_id) => {

    paypal.sale.refund(transactionId, refundRequest, (error, refund) => {
      if (error) {
        console.error(error);
        return res.status(500).json({ error: 'Refund failed' });
      } else {
        console.log('Refund successful');
        bookingDataBase.findOneAndUpdate(
          { _id: booking_id },
          { $set: {BookingStatusByAdmin:'refunded', payment:'refunded',refund_amount:refundRequest.amount.total } }
        );
    
        
        return res.status(200).json({ message: 'Refund successful', refund });
      }
    });
  },

  updatePaymentStatusByPaypal: async (post_data, paymentStatus, res) => {
    var paypal_payment_id = post_data.id;var payment;
    if(paymentStatus == 'failed' ){
      payment = "Failed"
    }else if(paymentStatus == 'approved' || paymentStatus == 'captured' || paymentStatus == 'completed'){
      payment = "Complete"
    }else if(paymentStatus == 'canceled'){
      payment = "Canceled"
    }
    else if(paymentStatus == 'expired'){
      payment = "Expired"
    }
    // let settings = await Settings.findOne({}).lean();

    // let hostUrl = settings.weblink.split("/#/")[0];
    // let apiUrl = settings.apilink;
    if (payment == "Failed" || payment == "Canceled" || payment == "Expired") {
      var BookingStatusByAdmin = "Failed";
    } else {
      var BookingStatusByAdmin = "To be forwarded";
    }
    let checkBooking = await bookingDataBase.count(
      { paypal_payment_id: {$in:[paypal_payment_id]},payment: "Complete"});
    if(checkBooking>0){
      console.log("payment already completed")
      return res.status(200).json({message:"payment already completed"})
    }
    var updateData = {
      payment: payment,
      // MID: post_data.MID,
      // TXNID: post_data.TXNID,
      // TXNAMOUNT: post_data.TXNAMOUNT,
      // PAYMENTMODE: post_data.PAYMENTMODE,
      // CURRENCY: post_data.CURRENCY,
      // TXNDATE: post_data.TXNDATE,
      // STATUS: post_data.STATUS,
      // RESPCODE: post_data.RESPCODE,
      // RESPMSG: post_data.RESPMSG,
      // GATEWAYNAME: post_data.GATEWAYNAME,
      // BANKTXNID: post_data.BANKTXNID,
      // BANKNAME: post_data.BANKNAME,
      // CHECKSUMHASH: post_data.CHECKSUMHASH,
      BookingStatusByAdmin: BookingStatusByAdmin,
    };
    let CreateBookingData = await bookingDataBase.findOneAndUpdate(
      { paypal_payment_id: {$in:[paypal_payment_id]} },
      { $set: updateData },{new:true}
    );

    try {
      if (payment == "Complete") {
        var bookingID = CreateBookingData._id;
        // await module.exports.reduceQtyFormproductAndInventory(bookingID, res);
        // await module.exports.processLoyaltyAndRefferal(
        //   post_data.ORDERID,
        //   settings.loyalityProgramOnOff,
        //   settings.refferalPointsOnOff
        // );
        // await addToCartDataBase.findOneAndUpdate(
        //   { user_id: CreateBookingData.user_id },
        //   {
        //     $set: {
        //       user_id: CreateBookingData.user_id,
        //       totalCartPrice: 0,
        //       CartDetail: [],
        //     },
        //   }
        // );
        let InvoiceNumber = await storeheySettingsModel.find()
        let currentInvoiceNo = String(InvoiceNumber[0].currentInvoice)
        let invoiceLength = currentInvoiceNo.length
        let prefixInvoice = `100000`
         currentInvoiceNo =  prefixInvoice.substring(0, 6 - invoiceLength) + currentInvoiceNo ;
  
         var insertedData = await bookingDataBase.findOneAndUpdate(
          { _id: CreateBookingData._id },
          { $set: { 
             BookingStatusByAdmin: "To be forwarded",
             invoiceNO: currentInvoiceNo
             } }
        ).populate({path: 'user_id', select: 'version'});
        if(insertedData.couponId){
          await couponDataBase.findOneAndUpdate({_id:insertedData.couponId},{$inc:{couponNoOfUsed:1}});
        }
        await storeheySettingsModel.findOneAndUpdate({_id:InvoiceNumber[0]._id},{ $inc: { currentInvoice: 1 } })
        if(CreateBookingData.user_id){
          const updatedCart = {
            userName: null,
            userEmail: null,
            // userMobile: null,
            prices: null,
            billing_address: null,
            pincode: null,
            shipping_address:null,
            selected_shipping_method: null,
            message_on_cake:  null,
            message_on_letter:  null,
            delivery_instructions: null,
            selected_payment_method: null,
            applied_coupons:  null,
            // customerEmail: null,
            CartDetail:[],
            occasion: null,
            device_name: null,
            CURRENCY: null,
            senderName: null,
            DeliveryDate: null,
            DeliveryTime: null,
            deliverySlot: null,
            deliveryCharges: null,
            updatedAt: null,
            mailSent:true,
            extraDeliveryCharges:false
    
          }
          await addToCartDataBase.findOneAndUpdate({
            _id: mongoose.Types.ObjectId(CreateBookingData.addToCartID)
          },{$set:updatedCart});
        }else{
          await addToCartDataBase.findByIdAndRemove(CreateBookingData.addToCartID);
        }
      

      // let notifs = await OnOffDataBase.findOne({}).lean();
      var products; var isFree = false
      for(k of CreateBookingData.bookingdetail){
        if(!k.free){
          continue
        }
        isFree = true
        products.push(k)
      }
      var freeProductDetail
      if(isFree){
        var freeProductsDetails = {
          products: products,
          
        };
  
         freeProductDetail = await module.exports.FreeProductDetails(freeProductsDetails);
      }
      var orderDetails = {
        name: CreateBookingData.userName,
        booking_code: CreateBookingData.booking_code,
        createDate: CreateBookingData.createDate,
        BookingStatusByAdmin: CreateBookingData.BookingStatusByAdmin,
        products: CreateBookingData.bookingdetail,

        shipAddressName:  CreateBookingData.shipping_address.name,
        shipAddressTelephone: CreateBookingData.shipping_address.telephone,   

        shippingAddress:    
        [CreateBookingData.shipping_address.houseNo,
        CreateBookingData.shipping_address.street,
        CreateBookingData.shipping_address.locality,
        CreateBookingData.shipping_address.city,
        CreateBookingData.shipping_address.district,
        CreateBookingData.shipping_address.state,
        CreateBookingData.shipping_address.country,
        CreateBookingData.shipping_address.pincode].filter((cc)=>cc).join(', '),

        billAddressName:  CreateBookingData.billing_address.name,
        billAddressTelephone: CreateBookingData.billing_address.telephone,   

        billingAddress:    
        [CreateBookingData.billing_address.houseNo,
        CreateBookingData.billing_address.street,
        CreateBookingData.billing_address.locality,
        CreateBookingData.billing_address.city,
        CreateBookingData.billing_address.district,
        CreateBookingData.billing_address.state,
        CreateBookingData.billing_address.country,
        CreateBookingData.billing_address.pincode].filter((cc)=>cc).join(', '),

        message_on_letter: CreateBookingData.message_on_letter ? CreateBookingData.message_on_letter : null,
        message_on_cake: (CreateBookingData.message_on_cake && CreateBookingData.message_on_cake != 'null') ? CreateBookingData.message_on_cake : null,
        delivery_instructions: CreateBookingData.delivery_instructions ? CreateBookingData.delivery_instructions : null,

        paymentMethod: CreateBookingData.paymentmethod,
        paymentStatus: "Complete",
        gst: CreateBookingData.gst ? CreateBookingData.gst : 0,
        allGstLists: CreateBookingData.allGstLists,
        taxType: CreateBookingData.taxType,
        totalCartPrice: CreateBookingData.totalCartPriceWithoutGST ? CreateBookingData.totalCartPriceWithoutGST : 0,
        deliveryCharges: CreateBookingData.deliveryCharges ? CreateBookingData.deliveryCharges : 0,
        adminDiscount: CreateBookingData.adminDiscount ? CreateBookingData.adminDiscount : 0,
        discountAmount: CreateBookingData.discountAmount ? CreateBookingData.discountAmount : 0,
        redeemDiscount: CreateBookingData.redeemDiscount ? CreateBookingData.redeemDiscount : 0,
        referralDiscount: CreateBookingData.referralDiscount ? CreateBookingData.referralDiscount : 0,
        codCharges: CreateBookingData.codCharges ? CreateBookingData.codCharges : 0,
        total_payment: CreateBookingData.total_payment ? CreateBookingData.total_payment : 0,
        deliverySlot: CreateBookingData.deliverySlot ? CreateBookingData.deliverySlot : null,
        freeProductDetail: freeProductDetail ? freeProductDetail : null ,
        senderName: CreateBookingData.senderName ? CreateBookingData.senderName : null,  
        DeliveryTime: CreateBookingData.DeliveryTime ? CreateBookingData.DeliveryTime : null,  
        // Note:true
      };
      var ProductDetail = await module.exports.OrderDetails(orderDetails);
      var email = CreateBookingData.userEmail;
      var contactNumber = CreateBookingData.userMobile;
      var name = CreateBookingData.userName;
      var dlvrDate =  new Date(CreateBookingData.DeliveryDate).toDateString().split(' ')
      var dlvrDateParts = `${dlvrDate[0] + ', ' + dlvrDate[1] +'. '+ dlvrDate[2] + ', '+ dlvrDate[3]}`

      var keys = {
        userName: module.exports.toTitleCase(name),
        userMobile: contactNumber,
        OrderDetail: ProductDetail,
        type: "user",
        template_name: "order place mail to user",
        userEmail: email,
        bookingId:CreateBookingData.booking_code,
        dlvrDate:dlvrDateParts, //moment(CreateBookingData.DeliveryDate).format('DD/MM/YYYY'),//insertedData.DeliveryDate.toDateString(),
        OrderAmount:CreateBookingData.total_payment,


      };
      module.exports.dynamicEmail(keys);

      let smsData = {}
      smsData.text = `Dear ${name}, Payment for Order ${CreateBookingData.booking_code} has been authorized and your Order will be delivered on ${CreateBookingData.DeliveryDate.toDateString()} seacatchindia.com - CGSPL`;

      smsData.mobile = contactNumber;
     
      module.exports.sendSMS(smsData.text,smsData.mobile);

      // if(insertedData.user_id){
      //   if(insertedData.user_id.version == 'new'){
      //     var count = await bookingDataBase.count({user_id:insertedData.user_id._id, payment:{$ne:'Failed'}})
      //     if(count>1){
      //       await User.findOneAndUpdate({ _id: insertedData.user_id._id } ,{ $set: { version: 'old',} })
      //     }
      //   }
  
      //   // await common.processLoyaltyAndRefferal(insertedData.booking_code, getSettings?.loyalityProgramOnOff, getSettings?.refferalPointsOnOff);
      // }

      if(insertedData.user_id){

        var d = new Date();
        d.setDate(d.getDate() + 90);
        let expiryDate = new Date(d);

        if(insertedData.user_id.version == 'new'){
          var count = await bookingDataBase.count({user_id:insertedData.user_id._id, payment:{$ne:'Failed'}})
          if(count>1){
            await User.findOneAndUpdate({ _id: insertedData.user_id._id } ,{   $inc:  {  NoOfOrder: 1   },
              $set: { version: 'old', LastOrderDate: new Date(),  expiryDate: expiryDate} })
            }
        }else{
          await User.findOneAndUpdate({ _id: insertedData.user_id._id } ,{   $inc:  {  NoOfOrder: 1   },
            $set: { LastOrderDate: new Date(),  expiryDate: expiryDate} })
        }
      }

      var selectedVendor;var selectedVendorObj = {};
      var prodVendors; var vendorData = [];var vndrId;
      var count = 0
      var commentData; var commentDataArray = [];
      var bookingData = JSON.parse(JSON.stringify(CreateBookingData));
      for( let i of bookingData.bookingdetail){
        prodVendors = []
        for(j=0;j<i.product_vendors.length;j++){
          prodVendors.push(mongoose.Types.ObjectId(i.product_vendors[j]))
        }
      // if(i.product_vendors.length == 1){
        //   selectedVendor = await vendorModel.aggregate([
        //   {$match:{ _id: {$in:prodVendors}, status: "Active"}},
        //   {$unwind: '$pinCodes'},
        //   {$match:{'pinCodes.pincode':bookingData.pincode}},
        //   {$addFields:{
        //     deliveryCharges: '$pinCodes.deliveryCharges',
        //   }},
  
        //   {$project:{
        //     deliveryCharges: 1,
        //     _id:1
        //   }}
        // ])
        // if(selectedVendor.length == 1){
          selectedVendor = await vendorModel.aggregate([
            {$match:{ _id: {$in:prodVendors}, status: "Active"}},
            {$unwind: '$pinCodes'},
            {$match:{'pinCodes.pincode':bookingData.pincode}},
            {$addFields:{
              deliveryCharges: '$pinCodes.deliveryCharges',
              fixedTimeDeliveryCharges: '$pinCodes.fixedTimeDeliveryCharges',
              midNightDeliveryCharges: '$pinCodes.midNightDeliveryCharges',
            }},
    
            {$project:{
              deliveryCharges: 1,
              fixedTimeDeliveryCharges: 1,
              midNightDeliveryCharges: 1,
              _id:1
            }}
          ])
          if(selectedVendor.length == 1){
            
            if(bookingData.deliverySlot == 'fixedTimeDelivery'){
              selectedVendor[0].deliveryCharges =  selectedVendor[0].fixedTimeDeliveryCharges ? selectedVendor[0].fixedTimeDeliveryCharges : 150;
            }
            else if(bookingData.deliverySlot == 'midNightDelivery'){
              selectedVendor[0].deliveryCharges = selectedVendor[0].midNightDeliveryCharges ? selectedVendor[0].midNightDeliveryCharges : 200;
            }
          if(!selectedVendorObj[selectedVendor[0]._id.toString()] ){
          count++
          vndrId = selectedVendor[0]._id.toString()

          selectedVendorObj[selectedVendor[0]._id.toString()] = {vendorData: {}}
          if(i.TypeOfProduct == 'simple' ){
            selectedVendorObj[vndrId].vendorData = {
              order_id:`${bookingData.booking_code}-${count}`, 
              vendor_id : selectedVendor[0]._id,
              products:[{
                  product_id : i.product_id,
                  product_name: i.product_name,
                  vendor_desc: i.vendor_desc,
                  TypeOfProduct: i.TypeOfProduct,
                  // variant_name:
                  vendor_price: i.simpleData.vendor_price,
                  qty:i.qty
                  
              }],
              message_on_letter: bookingData.message_on_letter,
              message_on_cake: bookingData.message_on_cake,
              vendor_delivery_charges:selectedVendor[0].deliveryCharges,
              vendor_total_order_value: i.simpleData.vendor_price*i.qty + selectedVendor[0].deliveryCharges
            }
            commentData = {}
            commentData.comment = `Order has been assigned to vendor for Product:${i.product_name}, qty:${i.qty}`
            commentData.by = `Auto`
            commentDataArray.push(commentData)
      

          }
          else if(i.TypeOfProduct == 'configurable' ){

            if(selectedVendor.length == 1){
              var vendor_price
              for(l=0;l<i.configurableData.length;l++){
                if(i.configurableData[l].variant_name == i.variant_name ){
                  vendor_price = i.configurableData[l].vendor_price
                }
              }
  
              vendor_price
              selectedVendorObj[vndrId].vendorData  = {
                order_id:`${bookingData.booking_code}-${count}`, 
                vendor_id : selectedVendor[0]._id,
                products:[{
                    product_id : i.product_id,
                    product_name: i.product_name,
                    vendor_desc: i.vendor_desc,
                    TypeOfProduct: i.TypeOfProduct,
                    variant_name: i.variant_name,
                    vendor_price: vendor_price,
                    qty:i.qty
                    
                }],
                message_on_letter: bookingData.message_on_letter,
                message_on_cake: bookingData.message_on_cake,
                vendor_delivery_charges:selectedVendor[0].deliveryCharges,
                vendor_total_order_value: vendor_price*i.qty  + selectedVendor[0].deliveryCharges
              }
              commentData = {}
              commentData.comment = `Order has been assigned to vendor for Product:${i.product_name +' - '+ i.variant_name}, qty:${i.qty}`
              commentData.by = `Auto`
              commentDataArray.push(commentData)
        
            }
          }
        }else{
          if(i.TypeOfProduct == 'simple' ){
            selectedVendorObj[vndrId].vendorData.products.push({
              product_id : i.product_id,
              product_name: i.product_name,
              vendor_desc: i.vendor_desc,
              TypeOfProduct: i.TypeOfProduct,
              // variant_name:
              vendor_price: i.simpleData.vendor_price,
              qty:i.qty
              
          });
          selectedVendorObj[vndrId].vendorData.vendor_total_order_value += i.simpleData.vendor_price*i.qty;

          commentData = {}
          commentData.comment = `Order has been assigned to vendor for Product:${i.product_name}, qty:${i.qty}`
          commentData.by = `Auto`
          commentDataArray.push(commentData)
    

        }
        else if(i.TypeOfProduct == 'configurable' ){
          var vendor_price
          for(l=0;l<i.configurableData.length;l++){
            if(i.configurableData[l].variant_name == i.variant_name ){
              vendor_price = i.configurableData[l].vendor_price
            }
          }
          selectedVendorObj[vndrId].vendorData.products.push({
            product_id : i.product_id,
            product_name: i.product_name,
            vendor_desc: i.vendor_desc,
            TypeOfProduct: i.TypeOfProduct,
            variant_name: i.variant_name,
            vendor_price: vendor_price,
            qty:i.qty
            
        });
        selectedVendorObj[vndrId].vendorData.vendor_total_order_value += vendor_price*i.qty;
        commentData = {}
        commentData.comment = `Order has been placed to vendor for Product:${i.product_name +' - '+ i.variant_name}, qty:${i.qty}`
        commentData.by = `Auto`
        commentDataArray.push(commentData)
  


        }
      }

      }
    }
      for(j in selectedVendorObj){
        vendorData.push(selectedVendorObj[j].vendorData)
      }
      // await bookingDataBase.findByIdAndUpdate(bookingData._id, { vendorData: vendorData } ); 
      const placeVendorOrder = await bookingDataBase.findByIdAndUpdate(bookingData._id, { vendorData: vendorData, $push:{ comments: {$each:commentDataArray } } },{new:true} ).populate({path:'vendorData.vendor_id',select:'email business_name'});   
      var bookingDataUpdated = JSON.parse(JSON.stringify(placeVendorOrder))
      var countProd = bookingDataUpdated.bookingdetail.length;
      var countVendorProd = 0;
      for(let n=0; n<bookingDataUpdated.vendorData.length; n++){
        countVendorProd += bookingDataUpdated.vendorData[n].products.length;
      }
      if(countProd == countVendorProd){
        await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Forwarded'}})
      }
      const vendorDataRetrive = JSON.parse(JSON.stringify(placeVendorOrder.vendorData))
      for(k of vendorDataRetrive){
          for(l of bookingData.bookingdetail){
            for(m of k.products)
            if(m.product_id.toString() ==  l.product_id.toString()){
              m.product_images = l.product_images
              console.log('image',l.product_images);
            }
          }

          var orderDetails = {
            // name: bookingData.userName,
            order_id: k.order_id,
            // createDate: bookingData.createDate,
            // BookingStatusByAdmin: bookingData.BookingStatusByAdmin,
            products: k.products,
            vendor_delivery_charges: k.vendor_delivery_charges,
            vendor_total_order_value: k.vendor_total_order_value,
            message_on_letter: k.message_on_letter ? k.message_on_letter : null,
            message_on_cake: k.message_on_cake ? k.message_on_cake : null,
            // address: bookingData.shipping_address.locality + ', ' + bookingData.shipping_address.pincode,
            // business_name: k.vendor_id.business_name,
            // DeliveryDate: bookingData.DeliveryDate,
            // DeliveryTime: bookingData.DeliveryTime,
            // deliverySlot: bookingData.deliverySlot ? bookingData.deliverySlot : null,
            DeliveryTime: bookingData?.DeliveryTime,
            deliverySlot: bookingData.deliverySlot ? bookingData?.deliverySlot : null,
            shipAddressName:  bookingData.shipping_address.name,
            shipAddressTelephone: bookingData.shipping_address.telephone,   
    
            shippingAddress:    
            [bookingData.shipping_address.houseNo,
            bookingData.shipping_address.street,
            bookingData.shipping_address.locality,
            bookingData.shipping_address.city,
            bookingData.shipping_address.district,
            bookingData.shipping_address.state,
            bookingData.shipping_address.country,
            bookingData.shipping_address.pincode].filter((cc)=>cc).join(", "),
            // createDate: new Date(),
            delivery_instructions: bookingData?.delivery_instructions,
            senderName: bookingData?.senderName,
          };
          var ProductDetail = await module.exports.OrderPlaceToVendorDetails(orderDetails);
          var dlvrDate =  new Date(bookingData.DeliveryDate).toDateString().split(' ')
          var dlvrDateParts = `${dlvrDate[0] + ', ' + dlvrDate[1] +'. '+ dlvrDate[2] + ', '+ dlvrDate[3]}`

          var keys = {
            vendorName: k.vendor_id.business_name,
            OrderDetail: ProductDetail,
            bookingId: k.order_id,
            type: "vendor",
            template_name: "order place mail to vendor",
            vendorEmail: k.vendor_id.email,
            dlvrDate: dlvrDateParts, //new Date(bookingData.DeliveryDate).toDateString(),
            city:bookingData.shipping_address.city,
          };
          // var keys = {
          //   userName: k.vendor_id.business_name,
          //   OrderDetail: ProductDetail,
          //   bookingId: k.order_id,
          //   type: "user",
          //   template_name: "order place mail to vendor",
          //   userEmail: k.vendor_id.email,
          // };
          module.exports.dynamicEmail(keys);


    }
  }
      // let selectedNotif =
      //   paymentStatus == "Failed" ? notifs.order_failed : notifs.order_placed;
      if (payment == "Failed") {
        res.send('Payment is failed');
      }

      // if (selectedNotif.user_email) {
      //   var template_name =
      //     paymentStatus == "Failed"
      //       ? "order failed mail to user"
      //       : "order place mail to user";
      //   var keys = {
      //     userName: module.exports.toTitleCase(name),
      //     userMobile: mobile,
      //     OrderDetail: ProductDetail,
      //     type: "user",
      //     template_name: template_name,
      //     userEmail: email,
      //   };
      //   module.exports.dynamicEmail(keys);
      //   //module.exports.sendMail(email, subject, name, message, data, orderDetails);
      // }

      // let users = await Admin.find(
      //   { user_role: { $in: selectedNotif.admin_roles } },
      //   { username: 1, email: 1 }
      // ).lean();

      // if (selectedNotif.admin_email) {
      //   users.forEach((user) => {
      //     var template_name =
      //       paymentStatus == "Failed"
      //         ? "order failed mail to admin"
      //         : "order place mail to admin";
      //     var keys = {
      //       userName: module.exports.toTitleCase(name),
      //       userMobile: mobile,
      //       userEmail: email,
      //       OrderDetail: ProductDetail,
      //       type: "admin",
      //       template_name: template_name,
      //       adminEmail: user.email,
      //       adminName: user.username,
      //     };
      //     commodule.exportsmon.dynamicEmail(keys);
      //   });
      // }

      res.statusCode = 302;
      if (payment == "Complete"){
      res.send('Payment is approved');
      
      }
      return res.end();
      //   res.setHeader("Location", hostUrl + "/thankyou");
      // else res.setHeader("Location", hostUrl + "/failed/" + booking_id);
      // return res.end();
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      console.log("errorr in booking :::::: ", err);
      res.statusCode = 302;
      if (payment == "Complete")
      res.send('Payment is approved');
        // res.setHeader("Location", hostUrl + "/thankyou");
      else res.send('Payment is not approved');//res.setHeader("Location", hostUrl + "/failed/" + booking_id);
      return res.end();
    }
  },

  //booking paynow function
  bookingPayNow: async (paymentDetails, res) => {
    if (
      !paymentDetails.CHANNEL_ID ||
      !paymentDetails.ORDER_ID ||
      !paymentDetails.amount ||
      !paymentDetails.customerId ||
      !paymentDetails.customerEmail ||
      !paymentDetails.customerPhone
    ) {
      res.status(400).send("Payment Failed");
    } else {
      let settings = await Settings.findOne({}).lean();

      let hostUrl = settings.weblink.split("/#/")[0];
      let apiUrl = settings.apilink;

      let [paytm_doc] = await PaymentOptions.aggregate([
        { $match: { name: "Paytm" } },
      ]);

      paytmLogger.debug(
        "sending to paytm following params : ",
        JSON.stringify(paymentDetails)
      );
      if (paymentDetails.CHANNEL_ID === "WAP") {
        var environment = Paytm.LibraryConstants.STAGING_ENVIRONMENT;
        //var environment = Paytm.LibraryConstants.PRODUCTION_ENVIRONMENT;

        var mid = paytm_doc.keys.merchantid;
        var key = paytm_doc.keys.key;
        var website = paytm_doc.keys.website;
        var client_id = paymentDetails.customerId;
        var callbackUrl = apiUrl + "/PaytmResponseCallbackForMobile";

        Paytm.MerchantProperties.setCallbackUrl(callbackUrl);

        Paytm.MerchantProperties.initialize(
          environment,
          mid,
          key,
          client_id,
          website
        );

        var channelId = Paytm.EChannelId.WAP;
        var orderId = paymentDetails.ORDER_ID;
        var txnAmount = Paytm.Money.constructWithCurrencyAndValue(
          Paytm.EnumCurrency.INR,
          paymentDetails.amount
        );
        var userInfo = new Paytm.UserInfo("customer_id");
        var paymentDetailBuilder = new Paytm.PaymentDetailBuilder(
          channelId,
          orderId,
          txnAmount,
          userInfo
        );
        var paymentDetail = paymentDetailBuilder.build();

        var response = Paytm.Payment.createTxnToken(paymentDetail);
        response.then((resdata) => {
          var object = {};
          object.orderId = orderId;
          object.txnAmount = txnAmount;
          object.resdata = resdata;
          return res.status(200).json({
            message: "ok",
            data: object,
            code: 0,
          });
          //res.end();
          //return res
        });
      } else {
        var params = {};
        params["MID"] = paytm_doc.keys.merchantid;
        params["WEBSITE"] = paytm_doc.keys.website;
        params["CHANNEL_ID"] = paymentDetails.CHANNEL_ID;
        params["INDUSTRY_TYPE_ID"] = "Retail";
        params["ORDER_ID"] = paymentDetails.ORDER_ID;
        params["CUST_ID"] = paymentDetails.customerId;
        params["TXN_AMOUNT"] = paymentDetails.amount;
        params["CALLBACK_URL"] = apiUrl + "/PaytmResponseCallback";
        params["EMAIL"] = paymentDetails.customerEmail;
        params["MOBILE_NO"] = paymentDetails.customerPhone;

        checksum_lib.genchecksum(params, paytm_doc.keys.key, function (
          err,
          checksum
        ) {
          var txn_url = paytm_doc.staging
            ? paytm_doc.staging_txn_url
            : paytm_doc.production_txn_url;

          var form_fields = "";
          for (var x in params) {
            form_fields +=
              "<input type='hidden' name='" +
              x +
              "' value='" +
              params[x] +
              "' >";
          }
          form_fields +=
            "<input type='hidden' name='CHECKSUMHASH' value='" +
            checksum +
            "' >";

          res.writeHead(200, { "Content-Type": "text/html" });
          res.write(
            '<html><head><title>Merchant Checkout Page</title></head><body><center><h1>Please do not refresh this page...</h1></center><form method="post" action="' +
              txn_url +
              '" name="f1">' +
              form_fields +
              '</form><script type="text/javascript">document.f1.submit();</script></body></html>'
          );
          res.end();
        });
      }
    }
  },

  //update paymnet status in booking of user
  updatePaymentStatusByPaytm: async (post_data, paymentStatus, res) => {
    var booking_id = post_data.ORDERID;

    let settings = await Settings.findOne({}).lean();

    let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings.apilink;
    if (paymentStatus == "Failed") {
      var BookingStatusByAdmin = "Failed";
    } else {
      var BookingStatusByAdmin = "Pending";
    }
    var updateData = {
      payment: paymentStatus,
      MID: post_data.MID,
      TXNID: post_data.TXNID,
      TXNAMOUNT: post_data.TXNAMOUNT,
      PAYMENTMODE: post_data.PAYMENTMODE,
      CURRENCY: post_data.CURRENCY,
      TXNDATE: post_data.TXNDATE,
      STATUS: post_data.STATUS,
      RESPCODE: post_data.RESPCODE,
      RESPMSG: post_data.RESPMSG,
      GATEWAYNAME: post_data.GATEWAYNAME,
      BANKTXNID: post_data.BANKTXNID,
      BANKNAME: post_data.BANKNAME,
      CHECKSUMHASH: post_data.CHECKSUMHASH,
      BookingStatusByAdmin: BookingStatusByAdmin,
    };
    let data = await bookingDataBase.updateMany(
      { booking_code: post_data.ORDERID },
      { $set: updateData }
    );

    let CreateBookingData = await bookingDataBase
      .findOne({ booking_code: post_data.ORDERID })
      .lean();

    try {
      if (paymentStatus == "Complete") {
        var bookingID = CreateBookingData._id;
        await module.exports.reduceQtyFormproductAndInventory(bookingID, res);
        await module.exports.processLoyaltyAndRefferal(
          post_data.ORDERID,
          settings.loyalityProgramOnOff,
          settings.refferalPointsOnOff
        );
        await addToCartDataBase.findOneAndUpdate(
          { user_id: CreateBookingData.user_id },
          {
            $set: {
              user_id: CreateBookingData.user_id,
              totalCartPrice: 0,
              CartDetail: [],
            },
          }
        );
      }

      let notifs = await OnOffDataBase.findOne({}).lean();
      var orderDetails = {
        name: CreateBookingData.userName,
        booking_code: CreateBookingData.booking_code,
        createDate: CreateBookingData.createDate,
        BookingStatusByAdmin: CreateBookingData.BookingStatusByAdmin,
        products: CreateBookingData.bookingdetail,
        address:
          CreateBookingData.booking_address.address +
          ", " +
          CreateBookingData.booking_address.locality +
          ", " +
          CreateBookingData.booking_address.city,
        paymentMethod: CreateBookingData.paymentmethod,
        paymentStatus: CreateBookingData.payment,
        gst: CreateBookingData.gst ? CreateBookingData.gst : 0,
        allGstLists: CreateBookingData.allGstLists,
        totalCartPrice: CreateBookingData.totalCartPriceWithoutGST
          ? CreateBookingData.totalCartPriceWithoutGST
          : 0,
        deliveryCharges: CreateBookingData.deliveryCharges
          ? CreateBookingData.deliveryCharges
          : 0,
        adminDiscount: CreateBookingData.adminDiscount
          ? CreateBookingData.adminDiscount
          : 0,
        discountAmount: CreateBookingData.discountAmount
          ? CreateBookingData.discountAmount
          : 0,
        redeemDiscount: CreateBookingData.redeemDiscount
          ? CreateBookingData.redeemDiscount
          : 0,
        referralDiscount: CreateBookingData.referralDiscount
          ? CreateBookingData.referralDiscount
          : 0,
        codCharges: CreateBookingData.codCharges
          ? CreateBookingData.codCharges
          : 0,
        total_payment: CreateBookingData.total_payment
          ? CreateBookingData.total_payment
          : 0,
        deliverySlot: CreateBookingData.deliverySlot
          ? CreateBookingData.deliverySlot
          : "",
      };
      var ProductDetail = await module.exports.OrderDetails(orderDetails);
      var email = CreateBookingData.userEmail;
      var contactNumber = CreateBookingData.userMobile;
      var name = CreateBookingData.userName;

      let selectedNotif =
        paymentStatus == "Failed" ? notifs.order_failed : notifs.order_placed;
      if (paymentStatus == "Failed") {
      } else {
        let data = CreateBookingData.booking_code;
        var mobileMsg = `Thank you for ordering at Krishi Cress. Your order ${data} has been placed. Questions? Get in touch with us +919667066462 or email us.`;
        var mobile = CreateBookingData.userMobile;
        if (notifs.order_placed.sms) {
          module.exports.sendOtp(mobile, mobileMsg);
        }
      }

      if (selectedNotif.user_email) {
        var template_name =
          paymentStatus == "Failed"
            ? "order failed mail to user"
            : "order place mail to user";
        var keys = {
          userName: module.exports.toTitleCase(name),
          userMobile: mobile,
          OrderDetail: ProductDetail,
          type: "user",
          template_name: template_name,
          userEmail: email,
        };
        module.exports.dynamicEmail(keys);
        //module.exports.sendMail(email, subject, name, message, data, orderDetails);
      }

      let users = await Admin.find(
        { user_role: { $in: selectedNotif.admin_roles } },
        { username: 1, email: 1 }
      ).lean();

      if (selectedNotif.admin_email) {
        users.forEach((user) => {
          var template_name =
            paymentStatus == "Failed"
              ? "order failed mail to admin"
              : "order place mail to admin";
          var keys = {
            userName: module.exports.toTitleCase(name),
            userMobile: mobile,
            userEmail: email,
            OrderDetail: ProductDetail,
            type: "admin",
            template_name: template_name,
            adminEmail: user.email,
            adminName: user.username,
          };
          commodule.exportsmon.dynamicEmail(keys);
        });
      }

      res.statusCode = 302;
      if (paymentStatus == "Complete")
        res.setHeader("Location", hostUrl + "/thankyou");
      else res.setHeader("Location", hostUrl + "/failed/" + booking_id);
      return res.end();
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      console.log("errorr in booking :::::: ", err);
      res.statusCode = 302;
      if (paymentStatus == "Complete")
        res.setHeader("Location", hostUrl + "/thankyou");
      else res.setHeader("Location", hostUrl + "/failed/" + booking_id);
      return res.end();
    }
  },

  // Paytm methods for Subscription
  SubscriptionPayNow: async (paymentDetails, res) => {
    var ab = "WAP";
    let settings = await Settings.findOne({}).lean();

    let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings.apilink;

    let [paytm_doc] = await PaymentOptions.aggregate([
      { $match: { name: "Paytm" } },
    ]);
    //paymentDetails.CHANNEL_ID

    paytmLogger.debug(
      "sending to paytm following params : ",
      JSON.stringify(paymentDetails)
    );
    if (paymentDetails.CHANNEL_ID === "WAP") {
      var environment = Paytm.LibraryConstants.STAGING_ENVIRONMENT;
      //var environment = Paytm.LibraryConstants.PRODUCTION_ENVIRONMENT;

      // var mid = "JLAwJU93944774287842";
      // var key = "3BrUaj7p5XLu!B9d";
      // var website = "WEBSTAGING";
      var mid = paytm_doc.keys.merchantid;
      var key = paytm_doc.keys.key;
      var website = paytm_doc.keys.website;
      var client_id = paymentDetails.customerId;

      var callbackUrl = apiUrl + "/PaytmResponseCallbackForSubscriptionsMobile";
      //var callbackUrl = "http://18.190.24.89:3003/PaytmResponseCallbackForSubscriptionsMobile";
      Paytm.MerchantProperties.setCallbackUrl(callbackUrl);

      Paytm.MerchantProperties.initialize(
        environment,
        mid,
        key,
        client_id,
        website
      );

      var channelId = Paytm.EChannelId.WAP;
      var orderId = paymentDetails.ORDER_ID;
      var txnAmount = Paytm.Money.constructWithCurrencyAndValue(
        Paytm.EnumCurrency.INR,
        paymentDetails.amount
      );
      var userInfo = new Paytm.UserInfo("customer_id");
      var paymentDetailBuilder = new Paytm.PaymentDetailBuilder(
        channelId,
        orderId,
        txnAmount,
        userInfo
      );
      var paymentDetail = paymentDetailBuilder.build();
      var response = Paytm.Payment.createTxnToken(paymentDetail);

      response.then((resdata) => {
        var object = {};
        object.orderId = orderId;
        object.txnAmount = txnAmount;
        object.resdata = resdata;
        return res.status(200).json({
          message: "ok",
          data: object,
          code: 0,
        });
        //res.end();
        //return res
      });
    } else {
      var params = {};
      params["MID"] = paytm_doc.keys.merchantid;
      params["WEBSITE"] = paytm_doc.keys.website;
      params["CHANNEL_ID"] = paymentDetails.CHANNEL_ID;
      params["INDUSTRY_TYPE_ID"] = "Retail";
      params["ORDER_ID"] = paymentDetails.ORDER_ID;
      params["CUST_ID"] = paymentDetails.customerId;
      params["TXN_AMOUNT"] = paymentDetails.amount;
      params["CALLBACK_URL"] =
        apiUrl + "/PaytmResponseCallbackForSubscriptions";
      params["EMAIL"] = paymentDetails.customerEmail;
      params["MOBILE_NO"] = paymentDetails.customerPhone;
      // params["EXTEND_INFO"] = JSON.stringify({
      //     udf1: paymentDetails.customerId,
      // });

      checksum_lib.genchecksum(params, paytm_doc.keys.key, function (
        err,
        checksum
      ) {
        var txn_url = paytm_doc.staging
          ? paytm_doc.staging_txn_url
          : paytm_doc.production_txn_url;

        var form_fields = "";
        for (var x in params) {
          form_fields +=
            "<input type='hidden' name='" + x + "' value='" + params[x] + "' >";
        }
        form_fields +=
          "<input type='hidden' name='CHECKSUMHASH' value='" + checksum + "' >";

        res.writeHead(200, { "Content-Type": "text/html" });
        res.write(
          '<html><head><title>Merchant Checkout Page</title></head><body><center><h1>Please do not refresh this page...</h1></center><form method="post" action="' +
            txn_url +
            '" name="f1">' +
            form_fields +
            '</form><script type="text/javascript">document.f1.submit();</script></body></html>'
        );
        res.end();
      });
    }
  },

  updatePaymentStatusByPaytmForSubscriptions: async (
    post_data,
    paymentStatus,
    _result,
    res
  ) => {
    var SubscriptionID = post_data.ORDERID;

    let settings = await Settings.findOne({}).lean();

    let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings.apilink;
    if (paymentStatus == "Complete") {
      var updateData = {
        payment: "Complete",
        MID: post_data.MID,
        TXNID: post_data.TXNID,
        TXNAMOUNT: post_data.TXNAMOUNT,
        PAYMENTMODE: post_data.PAYMENTMODE,
        CURRENCY: post_data.CURRENCY,
        TXNDATE: post_data.TXNDATE,
        STATUS: post_data.STATUS,
        RESPCODE: post_data.RESPCODE,
        RESPMSG: post_data.RESPMSG,
        GATEWAYNAME: post_data.GATEWAYNAME,
        BANKTXNID: post_data.BANKTXNID,
        BANKNAME: post_data.BANKNAME,
        CHECKSUMHASH: post_data.CHECKSUMHASH,
      };
      Subscriptions.findOneAndUpdate(
        { SubscriptionID },
        { $set: updateData },
        async (err, isUpdated) => {
          let sub = await Subscriptions.findOne({ SubscriptionID }).lean();
          if (sub.preOrder === true) {
            var subPrimeryID = sub._id;
            await module.exports.reducePreOrderQtyFormproductAndInventory(
              subPrimeryID
            );
            await module.exports.processLoyaltyAndRefferal(
              SubscriptionID,
              settings.loyalityProgramOnOff,
              settings.refferalPointsOnOff
            );
          }
          var regionID = sub.regionID;
          var user_id = sub.user_id;
          if (err) {
            return res.status(500).json({
              message: "error",
              error: err,
              code: 0,
            });
          } else {
            let jsonData = {
              user_id: user_id,
              totalCartPrice: 0,
              regionID: regionID,
              CartDetail: [],
            };

            addToCartDataBase.findOneAndUpdate(
              { user_id: user_id },
              { $set: jsonData },
              { new: true },
              async function (err, data) {
                if (err) {
                  return res.status(500).json({
                    message: "error in emptying the cart",
                    error: err,
                    code: 0,
                  });
                } else {
                  let notifs = await OnOffDataBase.findOne({}).lean();
                  let userData = await User.findOne({
                    _id: user_id,
                  });

                  var orderDetails = {
                    name: sub.userName,
                    SubscriptionID: SubscriptionID,
                    createDate: sub.createDate,
                    BookingStatusByAdmin: sub.BookingStatusByAdmin,
                    products: sub.bookingdetail,
                    address:
                      sub.booking_address.address +
                      ", " +
                      sub.booking_address.locality +
                      ", " +
                      sub.booking_address.city,
                    paymentMethod: sub.paymentmethod,
                    paymentStatus: sub.payment,
                    gst: sub.gst ? sub.gst : 0,
                    allGstLists: sub.allGstLists,
                    totalCartPrice: sub.totalCartPriceWithoutGST
                      ? sub.totalCartPriceWithoutGST
                      : 0,
                    deliveryCharges: sub.deliveryCharges
                      ? sub.deliveryCharges
                      : 0,
                    adminDiscount: sub.adminDiscount ? sub.adminDiscount : 0,
                    discountAmount: sub.discountAmount ? sub.discountAmount : 0,
                    redeemDiscount: sub.redeemDiscount ? sub.redeemDiscount : 0,
                    referralDiscount: sub.referralDiscount
                      ? sub.referralDiscount
                      : 0,
                    codCharges: sub.codCharges ? sub.codCharges : 0,
                    total_payment: sub.total_payment ? sub.total_payment : 0,
                    dates: sub.dates,
                    preOrder: sub.preOrder,
                    deliverySlot: sub.deliverySlot ? sub.deliverySlot : "",
                  };

                  if (orderDetails.preOrder === true) {
                    var abc = "on the pre-order date";
                    var adminAbc = "on the pre-order date";
                  } else {
                    var abc = "to you on the following days";
                    var adminAbc = "on the following days";
                  }

                  var email = userData.email;
                  var name = userData.name;
                  let subject = "Order Placed Successfully";
                  var message = `<p>Thank You for placing your order with Krishi Cress. It will be delivered ${abc} –<br/>
              ${orderDetails.dates
                .map((item) => `${item.date.toDateString()}`)
                .join(`, </br>`)}
              <p> Please see subscription details below.</p>`;
                  var adminMessage = `A subscription has been placed successfully. It will be delivered ${adminAbc} – <br/> 
            ${orderDetails.dates
              .map((item) => `${item.date.toDateString()}`)
              .join(`, <br/>`)}
            <p> Please see subscription details below.</p>
            <p><strong>Name: </strong>${module.exports.toTitleCase(name)}</p>
              <p style="margin-top: -10px;"><strong>Mobile: </strong>${
                userData.contactNumber
              }</p>
              <p style="margin-top: -10px;"><strong>Email: </strong>${email}</p>`;

                  var data = SubscriptionID;
                  if (notifs.subscription_placed.user_email) {
                    module.exports.sendMail(
                      email,
                      subject,
                      name,
                      message,
                      data,
                      orderDetails
                    );
                  }

                  let users = await Admin.find(
                    {
                      user_role: {
                        $in: notifs.subscription_placed.admin_roles,
                      },
                    },
                    { username: 1, email: 1 }
                  ).lean();

                  if (notifs.subscription_placed.admin_email) {
                    users.forEach((user) => {
                      module.exports.sendMail(
                        user.email,
                        subject,
                        user.username,
                        adminMessage,
                        data,
                        orderDetails
                      );
                    });
                  }

                  res.statusCode = 302;
                  res.setHeader("Location", hostUrl + "/thankyou");
                  return res.end();
                }
              }
            );
          }
        }
      );
    } else {
      Subscriptions.deleteOne({ SubscriptionID })
        .then(function () {
          // res.status(400).json({
          //   message: "error",
          //   data: _result.RESPMSG,
          //   status: _result.STATUS,
          //   code: 0,
          // });
          res.statusCode = 302;
          res.setHeader("Location", hostUrl + "/failed/" + SubscriptionID);
          res.end();
        })
        .catch(function (error) {
          errorLogger.error(err, "\n", "\n");
          // res.status(400).json({
          //   message: "error",
          //   data: _result.RESPMSG,
          //   status: _result.STATUS,
          //   code: 0,
          // });
          res.statusCode = 302;
          res.setHeader("Location", hostUrl + "/failed/" + SubscriptionID);
          res.end();
        });
    }
  },

  // Paytm methods for Wallet
  WalletPayNow: async (paymentDetails, res) => {
    let settings = await Settings.findOne({}).lean();

    let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings.apilink;

    let [paytm_doc] = await PaymentOptions.aggregate([
      { $match: { name: "Paytm" } },
    ]);
    console.log("walletPayNow paytm_doc ::: ", paytm_doc);

    if (paymentDetails.CHANNEL_ID === "WAP") {
      var environment = Paytm.LibraryConstants.STAGING_ENVIRONMENT;
      //var environment = Paytm.LibraryConstants.PRODUCTION_ENVIRONMENT;

      // var mid = "JLAwJU93944774287842";
      // var key = "3BrUaj7p5XLu!B9d";
      // var website = "WEBSTAGING";
      var mid = paytm_doc.keys.merchantid;
      var key = paytm_doc.keys.key;
      var website = paytm_doc.keys.website;
      var client_id = paymentDetails.customerId;

      var callbackUrl = apiUrl + "/PaytmResponseCallbackForWalletsMobile";
      //var callbackUrl = "http://18.190.24.89:3003/PaytmResponseCallbackForWalletsMobile";
      Paytm.MerchantProperties.setCallbackUrl(callbackUrl);

      Paytm.MerchantProperties.initialize(
        environment,
        mid,
        key,
        client_id,
        website
      );

      var channelId = Paytm.EChannelId.WAP;
      var orderId = paymentDetails.ORDER_ID;
      var txnAmount = Paytm.Money.constructWithCurrencyAndValue(
        Paytm.EnumCurrency.INR,
        paymentDetails.amount
      );
      var userInfo = new Paytm.UserInfo("customer_id");
      var paymentDetailBuilder = new Paytm.PaymentDetailBuilder(
        channelId,
        orderId,
        txnAmount,
        userInfo
      );
      var paymentDetail = paymentDetailBuilder.build();
      var response = Paytm.Payment.createTxnToken(paymentDetail);

      response.then((resdata) => {
        var object = {};
        object.orderId = orderId;
        object.txnAmount = txnAmount;
        object.resdata = resdata;
        return res.status(200).json({
          message: "ok",
          data: object,
          code: 0,
        });
        //res.end();
        //return res
      });
    } else {
      var params = {};
      params["MID"] = paytm_doc.keys.merchantid;
      params["WEBSITE"] = paytm_doc.keys.website;
      params["CHANNEL_ID"] = "WEB";
      params["INDUSTRY_TYPE_ID"] = "Retail";
      params["ORDER_ID"] = paymentDetails.ORDER_ID;
      params["CUST_ID"] = paymentDetails.customerId;
      params["TXN_AMOUNT"] = paymentDetails.amount;
      params["CALLBACK_URL"] = apiUrl + "/PaytmResponseCallbackForWallets";
      params["EMAIL"] = paymentDetails.customerEmail;
      params["MOBILE_NO"] = paymentDetails.customerPhone;

      checksum_lib.genchecksum(params, paytm_doc.keys.key, function (
        err,
        checksum
      ) {
        var txn_url = paytm_doc.staging
          ? paytm_doc.staging_txn_url
          : paytm_doc.production_txn_url;

        var form_fields = "";
        for (var x in params) {
          form_fields +=
            "<input type='hidden' name='" + x + "' value='" + params[x] + "' >";
        }
        form_fields +=
          "<input type='hidden' name='CHECKSUMHASH' value='" + checksum + "' >";

        res.writeHead(200, { "Content-Type": "text/html" });
        res.write(
          '<html><head><title>Merchant Checkout Page</title></head><body><center><h1>Please do not refresh this page...</h1></center><form method="post" action="' +
            txn_url +
            '" name="f1">' +
            form_fields +
            '</form><script type="text/javascript">document.f1.submit();</script></body></html>'
        );
        console.log("sending paytm html !!!!");
        res.end();
      });
    }
  },

  updatePaymentStatusByPaytmForWallets: async (
    post_data,
    paymentStatus,
    res
  ) => {
    let user_id = post_data.ORDERID.split("-")[0];

    let settings = await Settings.findOne({}).lean();

    let hostUrl = settings.weblink.split("/#/")[0];
    let apiUrl = settings.apilink;

    console.log("updatePaymentStatusByPaytmForWallets ends");

    if (paymentStatus == "Complete") {
      var walletHistory = {
        user_id,
        amount: post_data.TXNAMOUNT,
        type: "credit",
        paymentStatus: "Complete",
        TXNID: post_data.TXNID,
        TXNAMOUNT: post_data.TXNAMOUNT,
        PAYMENTMODE: post_data.PAYMENTMODE,
        CURRENCY: post_data.CURRENCY,
        TXNDATE: post_data.TXNDATE,
        STATUS: post_data.STATUS,
        RESPCODE: post_data.RESPCODE,
        RESPMSG: post_data.RESPMSG,
        GATEWAYNAME: post_data.GATEWAYNAME,
        BANKTXNID: post_data.BANKTXNID,
        BANKNAME: post_data.BANKNAME,
        CHECKSUMHASH: post_data.CHECKSUMHASH,
      };

      User.findOneAndUpdate(
        { _id: user_id },
        { $inc: { walletAmount: post_data.TXNAMOUNT } },
        (err, updated) => {
          if (err) {
            res.status(500).json({
              msg: "Something went wrong",
              status: "error while updating wallet amount",
              error: err,
              code: 0,
            });
          } else {
            WalletHistories.create(walletHistory, async (err, doc) => {
              if (err) {
                res.status(500).json(err);
              } else {
                let notifs = await OnOffDataBase.findOne({}).lean();

                let userData = await User.findOne({
                  _id: user_id,
                });
                //let message = `An amount of Rs ${post_data.TXNAMOUNT} has been successfully credited to your wallet`;

                let name = userData.name;
                let contactNumber = userData.contactNumber;
                let email = userData.email;
                let subject = "Money added to wallet successfully!";
                let data = "Money added to wallet successfully!";
                // module.exports.sendOtp(contactNumber, message);
                if (notifs.wallet_add.user_email) {
                  var keys = {
                    userName: name,
                    walletAmount: post_data.TXNAMOUNT,
                    type: "user",
                    template_name: "wallet money added mail to user",
                    userEmail: email,
                  };
                  module.exports.dynamicEmail(keys);
                  //module.exports.sendMail(email, subject, name, message, data);
                }

                let users = await Admin.find(
                  { user_role: { $in: notifs.wallet_add.admin_roles } },
                  { username: 1, email: 1 }
                ).lean();
                //   admin user message
                let adminMessage = ``;

                if (notifs.wallet_add.admin_email) {
                  users.forEach((user) => {
                    var keys = {
                      userName: name,
                      userMobile: userData.contactNumber,
                      walletAmount: post_data.TXNAMOUNT,
                      type: "admin",
                      template_name: "wallet money added mail to admin",
                      userEmail: email,
                      adminEmail: user.email,
                      adminName: user.username,
                    };
                    module.exports.dynamicEmail(keys);
                  });
                }

                res.statusCode = 302;
                res.setHeader("Location", hostUrl + "/#/Thank-you");
                return res.end();

                // res.status(200).json({
                //     message: "ok",
                //     data: "wallet money added successfully",
                //     code: 1,
                // });
              }
            });
          }
        }
      );
    } else {
      res.statusCode = 302;
      res.setHeader("Location", hostUrl + "/failed");
      return res.end();
    }
  },

  // reduceLostQtyFromInventory: async (product_id, regionID, qty, voucherType, variant_name = null) => {
  //   console.log(product_id, regionID, qty, voucherType);
  //   try {
  //     var lostQTY = voucherType == "lost" ? qty : 0;
  //     var returnQTY = voucherType == "return" ? qty : 0;
  //     var inhouseQTY = voucherType == "inhouse" ? qty : 0;

  //     //qty reduce from inventory
  //     let remaining_qty = +qty;
  //     let skip = 0;
  //     while (+remaining_qty !== 0) {
  //       {
  //         console.log("ab");
  //         let data = await inventoryItemTable
  //           .find({
  //             product_id: product_id,
  //             region: regionID,
  //             availableQuantity: { $gt: 0 },
  //           })
  //           .sort({
  //             created_at: 1,
  //           })
  //           // .skip(skip)
  //           .limit(1)
  //           .lean();
  //         let check = false;
  //         if (data.length > 0) {
  //           let inventory = data[0];
  //           let inventory_id = inventory._id;
  //           delete inventory._id;
  //           //console.log(inventory, "lost inventory");

  //           if (+remaining_qty <= +inventory.availableQuantity) {
  //             // remove remaining_qty from this single record and exit loop
  //             var lostQTY = voucherType == "lost" ? +remaining_qty : 0;
  //             var returnQTY = voucherType == "return" ? +remaining_qty : 0;
  //             var inhouseQTY = voucherType == "inhouse" ? +remaining_qty : 0;

  //             inventory.availableQuantity = Decimal(+inventory.availableQuantity).minus(remaining_qty);
  //             // inventory.lostQuantity = Decimal(+inventory.lostQuantity).plus(
  //             //   lostQTY
  //             // );
  //             inventory.returnQuantity = Decimal(+inventory.returnQuantity).plus(returnQTY);
  //             inventory.inhouseQuantity = Decimal(+inventory.inhouseQuantity).plus(inhouseQTY);
  //             inventory.lostQuantity = Decimal(+inventory.lostQuantity).plus(lostQTY);

  //             check = true;
  //           } else {
  //             console.log("elseeeeeeeeeeeeeeeeeeeeeeee");
  //             // make this single record empty and get next in line record and reduce the extra from it
  //             var lostQTY = voucherType == "lost" ? +qty : 0;
  //             var returnQTY = voucherType == "return" ? +qty : 0;
  //             var inhouseQTY = voucherType == "inhouse" ? +qty : 0;
  //             if (voucherType == "lost") {
  //               var qtyReduce = lostQTY;
  //             } else if (voucherType == "return") {
  //               var qtyReduce = returnQTY;
  //             } else if (voucherType == "inhouse") {
  //               var qtyReduce = inhouseQTY;
  //             }
  //             inventory.lostQuantity = Decimal(+qty).plus(lostQTY);

  //             inventory.returnQuantity = Decimal(+inventory.returnQuantity).plus(returnQTY);

  //             inventory.inhouseQuantity = Decimal(+inventory.inhouseQuantity).plus(inhouseQTY);

  //             inventory.availableQuantity = Number(Decimal(+inventory.availableQuantity).minus(+qtyReduce));

  //             inventory.product_expiry = inventory.product_expiry ? inventory.product_expiry : null;

  //             remaining_qty = Number(Decimal(+remaining_qty).minus(+qty));
  //             skip++;
  //           }

  //           //console.log(inventory);
  //           await inventoryItemTable.findOneAndUpdate(
  //             {
  //               _id: inventory_id,
  //             },
  //             {
  //               $set: inventory,
  //             }
  //           );
  //         } else {
  //           break;
  //         }
  //         if (check) {
  //           break;
  //         }
  //       }
  //     }
  //   } catch (err) {
  //     errorLogger.error(err, "\n", "\n");
  //     console.log("errorr in reduceLostQtyFromInventory :::::: ", err);
  //   }
  // },
  // GetBookingCode: async function(deliveryDate){
  //   var y = +deliveryDate.getFullYear();
  //   var m = +deliveryDate.getMonth();
  //   const year = {
  //     2023:'A',
  //     2024:'B',
  //     2025:'C',
  //     2026:'D',
  //     2027:'E',
  //     2028:'F',
  //     2029:'G',
  //     2030:'H',
  //     2031:'I',
  //     2032:'J',
  //     2033:'K',

  //   }

  //   const month = {
  //     0:'A',
  //     1:'B',
  //     2:'C',
  //     3:'D',
  //     4:'E',
  //     5:'F',
  //     6:'G',
  //     7:'H',
  //     8:'I',
  //     9:'J',
  //     10:'K',
  //     11:'L',

  //   }
  //   y = year[y]
  //   m = month[m]
  //   const min = 1000; // Minimum value (inclusive)
  //   const max = 9999; // Maximum value (inclusive)
  //   const randomFourDigitNumber = Math.floor(Math.random() * (max - min + 1)) + min;
  //   return `${y}${m}${randomFourDigitNumber}`;
  // },
   GetBookingCode : async function (deliveryDate) {
    const yearCode = {
        2023: 'A', 2024: 'B', 2025: 'C', 2026: 'D', 2027: 'E',
        2028: 'F', 2029: 'G', 2030: 'H', 2031: 'I', 2032: 'J', 2033: 'K',
    };

    const monthCode = {
        0: 'A', 1: 'B', 2: 'C', 3: 'D', 4: 'E', 5: 'F',
        6: 'G', 7: 'H', 8: 'I', 9: 'J', 10: 'K', 11: 'L',
    };

    const y = yearCode[deliveryDate.getFullYear()];
    const m = monthCode[deliveryDate.getMonth()];

    const generateRandomFourDigitNumber = () => {
        const min = 1000; // Minimum value (inclusive)
        const max = 9999; // Maximum value (inclusive)
        return Math.floor(Math.random() * (max - min + 1)) + min;
    };

    let code;
    let checkBooking;

    do {
        code = `${y}${m}${generateRandomFourDigitNumber()}`;
        checkBooking = await bookingDataBase.findOne({ booking_code: code });
    } while (checkBooking);
    return code;
},
  reduceLostQtyFromInventory: async (
    product_id,
    regionID,
    qty,
    voucherType,
    variant_name 
  ) => {
    try {
      var lostQTY = voucherType == "lost" ? qty : 0;
      var returnQTY = voucherType == "return" ? qty : 0;
      var inhouseQTY = voucherType == "inhouse" ? qty : 0;

      //qty reduce from inventory
      let remaining_qty = +qty;
      let skip = 0;
      while (+remaining_qty !== 0) {
        {
          console.log("ab");
          let obj = {
            product_id: product_id,
            region: regionID,
            availableQuantity: { $gt: 0 },
          }
          if(variant_name){
            obj = { ...obj,variant_name:variant_name}
          }
          let data = await inventoryItemTable
            .find(obj)
            .sort({
              created_at: 1,
            })
            // .skip(skip)
            .limit(1)
            .lean();
          let check = false;
          if (data.length > 0) {
            //console.log(data, "datadatadatadatadata");
            let inventory = data[0];
            let inventory_id = inventory._id;
            delete inventory._id;
            //console.log(inventory, "lost inventory");
            let reducedQty = 0;
            if (+remaining_qty <= +inventory.availableQuantity) {
              reducedQty = +remaining_qty;
              // remove remaining_qty from this single record and exit loop
              var lostQTY = voucherType == "lost" ? +reducedQty : 0;
              var returnQTY = voucherType == "return" ? +reducedQty : 0;
              var inhouseQTY = voucherType == "inhouse" ? +reducedQty : 0;

              inventory.availableQuantity = Decimal(
                +inventory.availableQuantity
              ).minus(reducedQty);
              // inventory.lostQuantity = Decimal(+inventory.lostQuantity).plus(
              //   lostQTY
              // );
              inventory.returnQuantity = Decimal(
                +inventory.returnQuantity
              ).plus(returnQTY);
              inventory.inhouseQuantity = Decimal(
                +inventory.inhouseQuantity
              ).plus(inhouseQTY);
              inventory.lostQuantity = Decimal(+inventory.lostQuantity).plus(
                lostQTY
              );

              check = true;
            } else {
              reducedQty = +inventory.availableQuantity;
              // make this single record empty and get next in line record and reduce the extra from it
              var lostQTY = voucherType == "lost" ? +reducedQty : 0;
              var returnQTY = voucherType == "return" ? +reducedQty : 0;
              var inhouseQTY = voucherType == "inhouse" ? +reducedQty : 0;
              if (voucherType == "lost") {
                var qtyReduce = lostQTY;
              } else if (voucherType == "return") {
                var qtyReduce = returnQTY;
              } else if (voucherType == "inhouse") {
                var qtyReduce = inhouseQTY;
              }

              inventory.lostQuantity = Decimal(+inventory.lostQuantity).plus(
                lostQTY
              );

              inventory.returnQuantity = Decimal(
                +inventory.returnQuantity
              ).plus(returnQTY);

              inventory.inhouseQuantity = Decimal(
                +inventory.inhouseQuantity
              ).plus(inhouseQTY);

              inventory.availableQuantity = Number(
                Decimal(+inventory.availableQuantity).minus(+qtyReduce)
              );

              inventory.product_expiry = inventory.product_expiry
                ? inventory.product_expiry
                : null;

              remaining_qty = Number(
                Decimal(+remaining_qty).minus(+reducedQty)
              );
              console.log(
                Number(Decimal(+remaining_qty).minus(+reducedQty)),
                " Number(Decimal(+remaining_qty).minus(+qty))"
              );
              skip++;
            }

            await inventoryItemTable.findOneAndUpdate(
              {
                _id: inventory_id,
              },
              {
                $set: inventory,
              }
            );
          } else {
            break;
          }
          if (check) {
            break;
          }
        }
      }
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      console.log("errorr in reduceLostQtyFromInventory :::::: ", err);
    }
  },
  //preorder qty code start########################################
  //qty reduce form inventory and product in case of preorder booking
  reducePreOrderQty: async (
    product_id,
    regionID,
    qty,
    subPrimeryID,
    MainProductId,
    res
  ) => {
    try {
      //qty reduce from inventory
      let remaining_qty = qty;
      let skip = 0;
      while (+remaining_qty !== 0) {
        let prevInventory = null;
        let nextInventory = null;
        {
          // simple inventory reduction
          let data = await inventoryItemTable
            .find({
              product_id: product_id,
              region: regionID,
              availableQuantity: { $gt: 0 },
            })
            .sort({
              created_at: 1,
            })
            // .skip(skip)
            .limit(1)
            .lean();
          // console.log("inside 1");
          let check = false;
          console.log(data, "chitraaaaaaaaaaaaaaaaaaaaaaaaa");
          if (data.length > 0) {
            let inventory = data[0];
            let inventory_id = inventory._id;
            delete inventory._id;

            let reducedQty = 0;
            if (remaining_qty <= +inventory.availableQuantity) {
              // remove remaining_qty from this single record and exit loop
              reducedQty = +remaining_qty;
              inventory.bookingQuantity = Decimal(
                +inventory.bookingQuantity
              ).plus(+reducedQty);
              inventory.availableQuantity = Number(
                Decimal(+inventory.availableQuantity).minus(+reducedQty)
              );

              check = true;
            } else {
              // make this single record empty and get next in line record and reduce the extra from it
              reducedQty = +inventory.availableQuantity;
              inventory.bookingQuantity = Decimal(
                +inventory.bookingQuantity
              ).plus(+reducedQty);
              inventory.availableQuantity = Number(
                Decimal(+inventory.availableQuantity).minus(+reducedQty)
              );
              remaining_qty = Number(
                Decimal(+remaining_qty).minus(+reducedQty)
              );
              skip++;
            }

            await inventoryItemTable.findOneAndUpdate(
              {
                _id: inventory_id,
              },
              {
                $set: inventory,
              }
            );
            await Subscriptions.update(
              { _id: subPrimeryID },
              {
                $push: {
                  inventory_ids: {
                    inventory_id,
                    product_id,
                    qty: reducedQty,
                    variant_name: null,
                  },
                },
              }
            );

            // console.log("inside 3");
          } else {
            break;
          }
          if (check) {
            break;
          }
        }
      }
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      console.log("errorr in reducePreOrderQty :::::: ", err);
    }
  },

  reducePreOrderQtyFormproductAndInventory: async (subPrimeryID) => {
    try {
      var CreateBookingData = await Subscriptions.findOne({
        _id: subPrimeryID,
      }).lean();
      var BookingDetail = CreateBookingData.bookingdetail;

      for (var z = 0; z < BookingDetail.length; z++) {
        var BookingDetailZ = BookingDetail[z];
        var MainProductId = BookingDetailZ.product_id._id;

        //if (BookingDetailZ.preOrder === false) {
        if (BookingDetailZ.TypeOfProduct == "group") {
          for (let j = 0; j < BookingDetailZ.groupData.length; j++) {
            let set = BookingDetailZ.groupData[j];
            let setQty = 0;
            for (let k = 0; k < set.sets.length; k++) {
              let product_id = set.sets[k].product._id;
              var regionID = CreateBookingData.regionID;
              var qty = (set.sets[k].package
                ? Decimal(set.sets[k].package.packet_size)
                : Decimal(set.sets[k].unitQuantity)
              )
                .times(set.sets[k].qty)
                .times(BookingDetailZ.qty);
              qty = qty ? qty : 0;
              await module.exports.reducePreOrderQty(
                product_id,
                regionID,
                +qty,
                subPrimeryID,
                MainProductId
              );
            }
          }
        } else if (BookingDetailZ.TypeOfProduct == "simple") {
          var product_id = BookingDetailZ.product_id._id;
          var regionID = CreateBookingData.regionID;
          var qty = (BookingDetailZ.without_package
            ? Decimal(BookingDetailZ.unitQuantity)
            : Decimal(BookingDetailZ.simpleItem.packet_size)
          ).times(BookingDetailZ.qty);
          qty = qty ? qty : 0;
          await module.exports.reducePreOrderQty(
            product_id,
            regionID,
            +qty,
            subPrimeryID,
            MainProductId
          );
        } else {
          var product_id = BookingDetailZ.product_id._id;
          var regionID = CreateBookingData.regionID;
          var qty = Decimal(BookingDetailZ.unitQuantity).times(
            BookingDetailZ.qty
          );
          qty = qty ? qty : 0;
          await module.exports.reducePreOrderQty(
            product_id,
            regionID,
            +qty,
            subPrimeryID,
            MainProductId,
            BookingDetailZ.variant_name
          );
        }
        //}
      }
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      console.log(
        "errorr in reducePreOrderQtyFormproductAndInventory :::::: ",
        err
      );
    }
  },

  reversePreOrderQtyToInventory: async (subPrimeryID) => {
    try {
      let CreateBookingData = await Subscriptions.findOne({
        _id: subPrimeryID,
      }).lean();
      var inventory_ids = CreateBookingData.inventory_ids;
      for (const obj of inventory_ids) {
        {
          // update inventory
          await inventoryItemTable.findOneAndUpdate(
            { _id: obj.inventory_id },
            {
              $inc: {
                bookingQuantity: -obj.qty,
                availableQuantity: obj.qty,
              },
            }
          );
        }
        {
          // pull inventory ids array from booking
          await Subscriptions.update(
            { _id: subPrimeryID },
            {
              $pull: {
                inventory_ids: obj,
              },
            }
          );
        }
      }
      console.log("preorder qty Reversedddddddddddddddddd");
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      console.log("errorr in reverseQtyToInventory :::::: ", err);
    }
  },
  //preorder qty code end

  //reduce qty function start while booking
  reduceQty: async (
    product_id,
    // regionID,
    product_vendors,
    qty,
    bookingID,
    MainProductId,
    variant_name
  ) => {
    let timeStamp = +new Date();
    try {
      let productDate = await products.findById(product_id)
      if(productDate?.manageInventory == false){
        return
      }
      ilogger.info(
        "starting for id " +
          timeStamp +
          " :::::: " +
          JSON.stringify({
            product_id,
            // regionID,
            product_vendors,
            total_quantity: qty,
            bookingID,
            MainProductId,
            variant_name,
          })
      );

      //qty reduce from inventory
      let remaining_qty = qty;
      let skip = 0;
      while (+remaining_qty !== 0) {
        {
          // simple inventory reduction
          let data = await inventoryItemTable
            .find({
              product_id: product_id,
              // region: regionID,
              product_vendors: product_vendors,
              availableQuantity: { $gt: 0 },
            })
            .sort({
              created_at: 1,
            })
            // .skip(skip)
            .lean();
            if(variant_name){
              data = data.filter((cur)=>cur.variant_name = variant_name)
            }
          // console.log("inside 1");
          let check = false;
          if (data.length > 0) {
            let inventory = data[0];
            let inventory_id = inventory._id;
            delete inventory._id;

            let reducedQty = 0;
            console.log(remaining_qty, inventory.availableQuantity);
            if (remaining_qty <= +inventory.availableQuantity) {
              // remove remaining_qty from this single record and exit loop
              console.log(
                "remove remaining_qty from this single record and exit loop"
              );
              reducedQty = +remaining_qty;
              inventory.bookingQuantity = Decimal(
                +inventory.bookingQuantity
              ).plus(+reducedQty);
              inventory.availableQuantity = Number(
                Decimal(+inventory.availableQuantity).minus(+reducedQty)
              );

              check = true;
            } else {
              // make this single record empty and get next in line record and reduce the extra from it
              console.log(
                "make this single record empty and get next in line record and reduce the extra from it"
              );
              reducedQty = +inventory.availableQuantity;
              inventory.bookingQuantity = Decimal(
                +inventory.bookingQuantity
              ).plus(+reducedQty);
              inventory.availableQuantity = Number(
                Decimal(+inventory.availableQuantity).minus(+reducedQty)
              );
              remaining_qty = Number(
                Decimal(+remaining_qty).minus(+reducedQty)
              );
              skip++;
            }

            await inventoryItemTable.findOneAndUpdate(
              {
                _id: inventory_id,
              },
              {
                $set: inventory,
              }
            );
            await bookingDataBase.updateOne(
              { _id: bookingID },
              {
                $push: {
                  inventory_ids: {
                    inventory_id,
                    product_id,
                    qty: reducedQty,
                    variant_name: null,
                  },
                },
              }
            );

            // console.log("inside 3");
          } else {
            break;
          }
          if (check) {
            break;
          }
        }
      }

      ilogger.info("end successfull for id " + timeStamp);
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      console.log("errorr in reduceQty :::::: ", err);
    }
  },

  reduceQtyFormproductAndInventory: async (bookingID, vendor_id) => {
    try {
      const e = new Error();
      const Location = e.stack.split("\n")[2].split(" at ")[1];

      ilogger.debug("Reduce Quantity Start");
      ilogger.trace(Location);

      let CreateBookingData = await bookingDataBase
        .findOne({
          _id: bookingID,
        },{vendorData:1})
        .lean();

      ilogger.info(
        "booking Id and code: ",
        bookingID,
        CreateBookingData.booking_code,
        vendor_id
      );
      
      var bookedProducts = CreateBookingData.vendorData.reduce((arr,vendor) => {if(vendor.vendor_id == vendor_id){ arr.push(vendor.products)} return arr},[]);
      // var BookingDetail = CreateBookingData.bookingdetail;
      console.log(bookedProducts);
      var booked;
      for (var i = 0; i<bookedProducts.length;i++ ){
        booked = bookedProducts[i]
  
        for (var z = 0; z < booked.length; z++) {
          var BookingDetailZ = booked[z];
          var MainProductId = BookingDetailZ.product_id;

          if (BookingDetailZ.TypeOfProduct == "group") {
              let sets = await products.findOne({ _id: BookingDetailZ.product_id })
              .populate("groupData.sets.product")
              .exec();
              let set = sets.groupData.sets            // let set = BookingDetailZ.groupData.sets;

              let setQty = 0; 
              for (let k = 0; k < set.length; k++) {
                if(set[k].product.manageInventory == false || set[k].product.continueSellingEvenOutofStock == true )
                {
                  continue;
                }
                let product_id = set[k].product._id;
    
                var qty = set[k].preset * BookingDetailZ.qty
                qty = qty ? qty : 0;
                await module.exports.reduceQty(
                  product_id,
                  // regionID,
                  vendor_id,
                  +qty,
                  bookingID,
                  MainProductId
                );
              }
            }
          else if (BookingDetailZ.TypeOfProduct == "simple") {
            var product_id = BookingDetailZ.product_id;
            // var product_vendors = BookingDetailZ.product_vendors;

            if(BookingDetailZ.manageInventory == false || BookingDetailZ.continueSellingEvenOutofStock == true )
            {
              continue;
            }          

            var qty = BookingDetailZ.qty ;
            qty = qty ? qty : 0;
            await module.exports.reduceQty(
              product_id,
              vendor_id,
              +qty,
              bookingID,
              MainProductId
            );
          } else {
            if(BookingDetailZ.manageInventory == false || BookingDetailZ.continueSellingEvenOutofStock == true )
            {
              continue;
            }   
            var product_id = BookingDetailZ.product_id;
     
            qty = BookingDetailZ.qty ? qty : 0;
            await module.exports.reduceQty(
              product_id,
              vendor_id,
              +qty,
              bookingID,
              MainProductId,
              BookingDetailZ.variant_name
            );
          }
          //}
        }
      }

      var ab = await bookingDataBase.updateMany(
        { _id: bookingID },
        { $set: { qtyReduce: true } }
      );
      ilogger.debug("Reduce Quantity End", "\n");
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      console.log("errorr in reduceQtyFormproductAndInventory :::::: ", err);
    }
  },
  //end code

  // reverse quantity code start-------------------------------------
  reverseQtyToInventory: async (bookingID) => {
    try {
      let CreateBookingData = await bookingDataBase
        .findOne({ _id: bookingID })
        .lean();

      var inventory_ids = CreateBookingData.inventory_ids;

      ilogger.info(
        "reverseQty start for booking_id " + CreateBookingData.booking_code
      );
      for (const obj of inventory_ids) {
        ilogger.info("reverseQty item ::: " + obj);
        {
          // update inventory
          await inventoryItemTable.findOneAndUpdate(
            { _id: obj.inventory_id },
            {
              $inc: {
                bookingQuantity: -obj.qty,
                availableQuantity: obj.qty,
              },
            }
          );
        }
        {
          // pull inventory ids array from booking
          await bookingDataBase.update(
            { _id: bookingID },
            {
              $pull: {
                inventory_ids: obj,
              },
            }
          );
        }
      }

      ilogger.info(
        "reverseQty end for booking_id " + CreateBookingData.booking_code
      );
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      console.log("errorr in reverseQtyToInventory :::::: ", err);
    }
  },

  processLoyaltyAndRefferal: async (
    orderId,
    loyalityProgramOnOff,
    refferalPointsOnOff
  ) => {
    try {
      let order;
      if (orderId.includes("KC")) {
        order = await bookingDataBase
          .findOne({
            booking_code: orderId,
          })
          .lean();
      } else {
        order = await Subscriptions.findOne({
          SubscriptionID: orderId,
        }).lean();
      }

      let userData = await User.findOne({
        _id: mongoose.Types.ObjectId(order.user_id),
      }).lean();

      if (loyalityProgramOnOff == "on") {
        // add redeem history (loyalty points)

        if (order.redeem_point) {
          await LoyalityProgramHistory.create({
            user_id: order.user_id,
            [orderId.includes("KC") ? "orderID" : "subscriptionID"]: order._id,
            [orderId.includes("KC")
              ? "booking_code"
              : "subscription_code"]: orderId,
            point:
              Math.round(Number(order.redeem_point)) *
              (orderId.includes("KC") ? 1 : order.dates.length),
            pointStatus: "Redeemed",
            loyalityName: order.loyaltyProgram.name,
            loyalityPercentage: order.loyaltyProgram.redeem,
          });

          //var email = userData.email;
          // var email = "chitra@mailinator.com";
          // var name = userData.name;
          // var subject = "Redeemed Loyalty Points";
          // var message = `Congratualtion, you have just redeemed ${Math.round(Number(order.redeem_point))} loyalty points by placing order on Krishi Cress.`;

          // var data = orderId;

          // await common.sendMail(email, subject, name, message, data);
        }

        // add loyalty points gained history
        let pointsGained =
          (Number(order.total_payment) *
            Number(order.loyaltyProgram.accumulation)) /
          100;
        await LoyalityProgramHistory.create({
          user_id: order.user_id,
          [orderId.includes("KC") ? "orderID" : "subscriptionID"]: order._id,
          [orderId.includes("KC")
            ? "booking_code"
            : "subscription_code"]: orderId,
          point:
            Math.round(Number(pointsGained)) *
            (orderId.includes("KC") ? 1 : order.dates.length),
          pointStatus: "Added",
          loyalityName: order.loyaltyProgram.name,
          loyalityPercentage: order.loyaltyProgram.accumulation,
          TotalAmount:
            +order.total_payment *
            (orderId.includes("KC") ? 1 : order.dates.length),
        });

        //var email = userData.email;
        // var email = "chitra@mailinator.com";
        // var name = userData.name;
        // var subject = "Gained Loyalty Points";
        // var message = `Congratualtion, you have just gained ${Math.round(Number(pointsGained))} loyalty points by placing order on Krishi Cress.`;

        // var data = orderId;

        // await common.sendMail(email, subject, name, message, data);

        var ab = await User.findOneAndUpdate(
          { _id: userData._id },
          {
            $set: { oneweek: false, twentyfourhour: false },
            $inc: {
              TotalPoint:
                Math.round(+pointsGained) *
                  (orderId.includes("KC") ? 1 : order.dates.length) -
                Math.round(+order.redeem_point) *
                  (orderId.includes("KC") ? 1 : order.dates.length),
            },
          }
        );
      }

      // referral discount
      if (refferalPointsOnOff == "on" && order.referralDiscount > 0) {
        var referralUser = await User.findOne({
          myRefferalCode: userData.refferalCodeFrom,
        }).lean();

        // add loyalty points to referral user
        let pointsGained =
          userData.NoOfOrder + userData.prevNoOfOrder == 0
            ? 50
            : userData.NoOfOrder + userData.prevNoOfOrder == 1
            ? 100
            : 150;
        // console.log(
        //     "pointsGained::::::::::::::::",
        //     pointsGained
        // );
        await LoyalityProgramHistory.create({
          user_id: referralUser._id,
          [orderId.includes("KC") ? "orderID" : "subscriptionID"]: order._id,
          [orderId.includes("KC")
            ? "booking_code"
            : "subscription_code"]: orderId,
          point: Number(pointsGained),
          pointStatus: "Added",
          reason: `Referral Benefit for order ${
            userData.NoOfOrder + userData.prevNoOfOrder + 1
          } placed by ${userData.name}`,
          TotalAmount:
            order.total_payment *
            (orderId.includes("KC") ? 1 : order.dates.length),
        });

        if (notifs.referral_benefit.user_email) {
          var email = referralUser.email;
          var name = referralUser.name;
          var point = Number(pointsGained);
          var referralBy = module.exports.toTitleCase(referralUser.name);
          var data = orderId;
          var keys = {
            userName: module.exports.toTitleCase(name),
            Referral_Benefit_Points: point,
            Referral_By: referralBy,
            type: "user",
            template_name: "referral benefit mail to user",
            userEmail: email,
          };
          await module.exports.dynamicEmail(keys);
          //common.sendMail(email, subject, name, message, data);
        }

        // var d = new Date();
        // d.setDate(d.getDate() + 90);
        // let expiryDate = new Date(
        //     d
        // );

        await User.findOneAndUpdate(
          {
            _id: referralUser._id,
          },
          {
            $inc: {
              TotalPoint: pointsGained,
            },
          }
        );
      }

      var d = new Date();
      d.setDate(d.getDate() + 90);
      let expiryDate = new Date(d);

      await User.findOneAndUpdate(
        { _id: userData._id },
        {
          $inc: {
            NoOfOrder: 1,
          },
          LastOrderDate: new Date(),
          expiryDate: expiryDate,
        }
      );
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      console.log("errorr in processLoyaltyAndRefferal :::::: ", err);
    }
  },
  uniqueFieldsCheckerForAdd: async function (uniqueFields, database, res, req) {
    var error = {};
    for (i = 0; i < uniqueFields.length; i++) {
      var filterData = await database.find(uniqueFields[i]);
      var fld = uniqueFields[i];
      if (filterData.length > 0) {
        error[Object.keys(fld)[0]] = "already exist";
      }
    }
    return error;
  },
  uniqueFieldsCheckerForUpdate: async function (
    _id,
    uniqueFields,
    database,
    res,
    req
  ) {
    var error = {};
    for (i = 0; i < uniqueFields.length; i++) {
      var filterData = await database.find(uniqueFields[i]);
      var fld = uniqueFields[i];
      if (filterData.length > 0) {
        if (filterData[0]._id != _id) {
          error[Object.keys(fld)[0]] = "already exist";
        }
      }
    }
    return error;
  },
  uniqueId: function (length) {
    var result = "";
    var characters =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    var charactersLength = characters.length;
    for (var i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  },

  //common function to get all document from collection
  GetAllDocument: async function (StagesData, database, req, res) {
    try {
      console.log(StagesData, "hhhhhhhhhhhhhhhh", database);
      let GetData = await database.aggregate([
        ...StagesData,
        {
          $facet: {
            resultData: [{ $match: {} }],
            pageInfo: [{ $count: "TotalRecords" }],
          },
        },
      ]);
      if (GetData) {
        console.log(GetData[0].resultData);
        return res.status(200).json({
          data: GetData[0] ? GetData[0].resultData : null,
          error: null,
          success: true,
        });
      } else {
        return res
          .status(404)
          .json({ data: "no data found", error: null, success: false });
      }
    } catch (err) {
      console.log(err);
      return res
        .status(500)
        .json({ data: "Something Went Wrong", error: err, success: false });
    }
  },

  //common function to get one document from collection
  GetOneDocument: async function (StagesData, _id, database, req, res) {
    try {
      let missing = module.exports.bodyValidate({ _id });
      if (missing && missing.length > 0) {
        return res.status(403).json({ required: missing, success: false });
      }
      let GetData = await database.aggregate(StagesData);
      if (GetData.length > 0) {
        return res
          .status(200)
          .json({ data: GetData, error: null, success: true });
      } else {
        return res
          .status(404)
          .json({ data: "No data found", error: null, success: false });
      }
    } catch (err) {
      console.log(err);
      return res
        .status(500)
        .json({ data: "Something Went Wrong", error: err, success: false });
    }
  },

  //common function to delete document from collection
  DeleteDocument: async function (_id, database, req, res) {
    try {
      let missing = module.exports.bodyValidate({ _id });
      if (missing && missing.length > 0) {
        return res.status(403).json({ required: missing, success: false });
      }
      let GetData = await database.remove({ _id: _id });
      return res
        .status(200)
        .json({ data: "Data Deleted", error: null, success: true });
    } catch (err) {
      console.log(err);
      return res
        .status(500)
        .json({ data: "Something Went Wrong", error: err, success: false });
    }
  },

  StateCode: (state) => {
    if (state) {
      if (state === "Andhra Pradesh" || state === "andhra pradesh") {
        return "37";
      }
      if (state === "Arunachal Pradesh" || state === "arunachal pradesh") {
        return "12";
      }
      if (state === "Assam" || state === "assam") {
        return "18";
      }
      if (state === "Bihar" || state === "bihar") {
        return "10";
      }
      if (state === "Chattisgarh" || state === "chattisgarh") {
        return "22";
      }
      if (state === "Delhi" || state === "delhi") {
        return "07";
      }
      if (state === "Goa" || state === "goa") {
        return "30";
      }
      if (state === "Gujarat" || state === "gujarat") {
        return "24";
      }
      if (state === "Haryana" || state === "haryana") {
        var ab = "06";
        return ab;
      }
      if (state === "Himachal Pradesh" || state === "himachal pradesh") {
        return "02";
      }
      if (state === "Jammu and Kashmir" || state === "jammu and kashmir") {
        return "01";
      }
      if (state === "Jharkhand" || state === "jharkhand") {
        return "20";
      }
      if (state === "Karnataka" || state === "karnataka") {
        return "29";
      }
      if (state === "Kerala" || state === "kerala") {
        return "32";
      }
      if (state === "Lakshadweep Islands" || state === "lakshadweep islands") {
        return "31";
      }
      if (state === "Madhya Pradesh" || state === "madhya pradesh") {
        return "23";
      }
      if (state === "Maharashtra" || state === "maharashtra") {
        return "27";
      }
      if (state === "Manipur" || state === "manipur") {
        return "14";
      }
      if (state === "Meghalaya" || state === "meghalaya") {
        return "17";
      }
      if (state === "Mizoram" || state === "mizoram") {
        return "15";
      }
      if (state === "Nagaland" || state === "nagaland") {
        return "13";
      }
      if (state === "Odisha" || state === "odisha") {
        return "21";
      }
      if (state === "Pondicherry" || state === "pondicherry") {
        return "34";
      }
      if (state === "Punjab" || state === "punjab") {
        return "03";
      }
      if (state === "Rajasthan" || state === "rajasthan") {
        return "08";
      }
      if (state === "Sikkim" || state === "sikkim") {
        return "11";
      }
      if (state === "Tamil Nadu" || state === "tamil nadu") {
        return "33";
      }
      if (state === "Telangana" || state === "telangana") {
        return "36";
      }
      if (state === "Tripura" || state === "tripura") {
        return "16";
      }
      if (state === "Uttar Pradesh" || state === "uttar pradesh") {
        return "09";
      }
      if (state === "Uttarakhand" || state === "uttarakhand") {
        return "05";
      }
      if (state === "West Bengal" || state === "west bengal") {
        return "19";
      }
      if (
        state === "Andaman and Nicobar Islands" ||
        state === "andaman and Nicobar Islands"
      ) {
        return "35";
      }
      if (state === "Chandigarh" || state === "chandigarh") {
        return "04";
      }
      if (
        state === "Dadra & Nagar Haveli and Daman & Diu" ||
        state === "dadra & nagar haveli and daman & diu"
      ) {
        return "26";
      }
      if (state === "Ladakh" || state === "ladakh") {
        return "38";
      }
    } else {
      null;
    }
  },

  logger,
  ilogger,
  paytmLogger,
  paytmStatusLogger,
  orderStatusLogs,
  ThresholdLogger,
  OutOfStockLogger,
  iBodyLogger,
  errorLogger,
};

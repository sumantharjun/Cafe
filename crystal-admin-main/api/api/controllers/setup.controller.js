require("dotenv").config();
const mongoose = require("mongoose");
const Admin = mongoose.model("admin");
const common = require("../../common");
const Permissions = mongoose.model("role_modules");
const Roles = mongoose.model("role");
const Tax = mongoose.model("taxs");
const Category = mongoose.model("categories");
const jwt = require("jsonwebtoken");
const supplierTable = mongoose.model("supplier_masters");
const measurementTable = mongoose.model("unit_measurements");
const emailTemplatesTable = mongoose.model("email_templates");
const regionTable = mongoose.model("regions");
const SettingsModel = mongoose.model("settings");
const storeheyTable = mongoose.model("storeheysettings");
const pincodeSetting = mongoose.model("pincodesettings");
const Company = mongoose.model("companies");
const Pages = mongoose.model("pages");

const jsonImport = require("../../jsonImport");
const state = require("../../stateData");

// const jsonImport = {
//     permissions: {
//         loyalty_program: false,
//         wallet: true,
//         addloyalitypoints: false,
//         viewinventory: false,
//         inhouseusage: false,
//         returndamage: false,
//         lostdamage: false,
//         addinventory: false,
//         variantcat: false,
//         supplier: false,
//         coupon: false,
//         variant: false,
//         feedback: false,
//         stock: false,
//         region: true,
//     },
//     adminLoginCredentials: {
//         email: 'ishwer.sharma@tech9logy.in',
//         password: 'XYZ',
//         mobile:'1234567891'

//     },
//     databaseName: 'saasEcommerce',
//     companyDetails: {

//             address: 'xyz',
//             country: 'xyz',
//             state: 'xyz',
//             state_code: 1234,
//             city: 'xyz',
//             pincode:'110004',
//             locality: 'xyz',
//             latitude: 'xyz',
//             longitude: 'xyz',
//             isDefault: true,
//             FSSAI_NO: 'xyz',
//             GSTIN_UIN: 'xyz',
//             email: 'xyz',
//             // logo: 'xyz',
//             consumer_number: '+919667066462 or +917217675253',
//             hospitality_number: 'xyz',
//        },
//        baseUrl: "https://api.krishicress.com",
//        brandName:'Krishi Cress',
//        orderSlogan:'Happly Cooking!'

// }
if (/india/i.test(jsonImport.companyDetails.address.country)) {
  for (const i of state) {
    // if (new RegExp(`${jsonImport.companyDetails.state}`, "i").test(i.state)) {
      if (jsonImport.companyDetails.address.state === i.state) {

      var stateData = i;
      var regionData = [];
      for (const j of i.districts) {
        regionData.push({
            // _id: id,  
          district: j,
          deliveryCharges: 0,
          codAvailable: false,
          codCharges: 0,
          status: true,
          minimumOrderValue: 0,
        });
      }
      break;
    }
  }
}

const stateObj = {
  name: "default region",
  stateData: [
    {
      stateName: stateData.state,
      status: true,
      regionData: regionData,
    },
  ],
  status: true,
};
const permission = [
  {
    name: "banners",
    status: true,
  },
  {
    name: "sales analytics",
    status: true,
  },
  {
    name: "tearm_condition",
    status: true,
  },
  {
    name: "privacy_policy",
    status: true,
  },
  {
    name: "about_us",
    status: true,
  },
  {
    name: "loyalty_program",
    status: jsonImport.permissions.loyalty_program,
  },
  {
    name: "delivery",
    status: true,
  },
  {
    name: "general",
    status: true,
  },
  {
    name: "wallet",
    status: jsonImport.permissions.wallet,
  },
  {
    name: "addloyalitypoints",
    status: jsonImport.permissions.addloyalitypoints,
  },
  {
    name: "faq",
    status: true,
  },
  {
    name: "driver",
    status: true,
  },
  {
    name: "customer",
    status: true,
  },
  {
    name: "report",
    status: true,
  },
  {
    name: "adminuserrole",
    status: true,
  },
  {
    name: "adminuser",
    status: true,
  },
  {
    name: "tax",
    status: true,
  },
  {
    name: "blogcat",
    status: true,
  },
  {
    name: "blog",
    status: true,
  },
  {
    name: "viewinventory",
    status: jsonImport.permissions.viewinventory,
  },
  {
    name: "viewproduct",
    status: true,
  },
  {
    name: "inhouseusage",
    status: jsonImport.permissions.inhouseusage,
  },
  {
    name: "returndamage",
    status: jsonImport.permissions.returndamage,
  },
  {
    name: "lostdamage",
    status: jsonImport.permissions.lostdamage,
  },
  {
    name: "addinventory",
    status: jsonImport.permissions.addinventory,
  },
  {
    name: "variantcat",
    status: jsonImport.permissions.variantcat,
  },
  {
    name: "product",
    status: true,
  },
  {
    name: "user",
    status: true,
  },
  {
    name: "supplier",
    status: jsonImport.permissions.supplier,
  },
  {
    name: "coupon",
    status: jsonImport.permissions.coupon,
  },
  {
    name: "payment api",
    status: true,
  },
  {
    name: "measurement",
    status: true,
  },
  {
    name: "variant",
    status: jsonImport.permissions.variant,
  },
  {
    name: "feedback",
    status: jsonImport.permissions.feedback,
  },
  {
    name: "order",
    status: true,
  },
  {
    name: "category",
    status: true,
  },
  {
    name: "stock",
    status: true,
  },
  {
    name: "region",
    status: true,
  },
  {
    name: "banners",
    status: true,
  },
  {
    name: "slides",
    status: true,
  },
  {
    name: "subscribe",
    status: true,
  },
];

const allowedModules = permission.reduce((result, cur) => {
  if (cur.status) {
    result.push(cur.name);
  }
  return result;
}, []);
const taxlist = [
  {
    name: "Interstate 28%",
    totalTax: "28",
    status: true,
    taxData: [
      {
        tax_percent: 28,
        tax_name: "IGST",
      },
    ],
  },
  {
    name: "Interstate 18%",
    totalTax: "18",
    status: true,
    taxData: [
      {
        tax_percent: 18,
        tax_name: "IGST",
      },
    ],
  },
  {
    name: "Interstate 12%",
    totalTax: "12",
    status: true,
    taxData: [
      {
        tax_percent: 12,
        tax_name: "IGST",
      },
    ],
  },
  {
    name: "Interstate 5%",
    totalTax: "5",
    status: true,
    taxData: [
      {
        tax_percent: 5,
        tax_name: "IGST",
      },
    ],
  },
  {
    name: "Local 28%",
    totalTax: "28",
    status: true,
    taxData: [
      {
        tax_percent: 14,
        tax_name: "SGST",
      },
      {
        tax_percent: 14,
        tax_name: "CGST",
      },
    ],
  },
  {
    name: "Local 12%",
    totalTax: "12",
    status: true,
    taxData: [
      {
        tax_percent: 6,
        tax_name: "SGST",
      },
      {
        tax_percent: 6,
        tax_name: "CGST",
      },
    ],
  },
  {
    name: "local  5%",
    totalTax: "5",
    status: true,
    taxData: [
      {
        tax_name: "SGST",
        tax_percent: 2.5,
      },
      {
        tax_name: "CGST",
        tax_percent: 2.5,
      },
    ],
  },
  {
    name: "Local 18%",
    totalTax: "18",
    status: true,
    taxData: [
      {
        tax_percent: 9,
        tax_name: "SGST",
      },
      {
        tax_percent: 9,
        tax_name: "CGST",
      },
    ],
  },
  {
    status: true,
    taxData: [
      {
        tax_percent: null,
        tax_name: "",
      },
      {
        tax_percent: null,
        tax_name: "",
      },
    ],
    name: "Exempt",
    totalTax: "0",
  },
];

const emailTemplates = [
  {
    template_name: "when a ticket is raised by a vendor",
    email_subject: "The ticket ID ##Ticket_Id## raised against order ID ##Order_Id##",
    email_text: "<p>Dear Team,</p>\n\n\n"+
		"<p>Thanks for assigning this order to us!</p>\n\n\n"+ 
		"<p>We have raised a ticket against the order ##Order_Id## on the Panel related to ##Ticket_Detail##. Please check and reply to us.</p>\n\n\n"+
		"<p>We appreciate your cooperation in this regard.</p>\n\n\n", 
    status: true,
  },
  {
    template_name: "occasion reminder mail to user",
    email_subject: "Time for ##Gift_To##  ##Occasion## celebrations again!!",
    email_text: "<p>Dear ##Customer_Name## , </p>\n\n"+
		"<p>Hope you have your calendar marked on ##Order_Delivery_Date## to wish ##Gift_To##  on ##Occasion##..</p>\n\n"+ 
		"<p>We believe last year's Celebrations were simply perfect with a special gift from crystalsea.com.</p>\n\n"+
		"<p>This year choose again from our exclusive ##Occasion## collection of flowers, cakes and fruits and many more.</p>\n\n"+ 
		"<p>We are sure your special one would be elated even more than last year.</p>\n\n"+ 
		"<p>With Celebrations & Joy</p>\n\n"+
		"<p>Flowerly Yours </p>\n\n"+
		"<p><a href=\"crystalsea.com\">crystalsea.com.</a></p>\n\n",
    status: true,
  },
  {
    template_name: "courier data update mail to user",
    email_subject: "Order ID ##Order_Id##: Waybill/Tracking ID is updated",
    email_text: "<p>Dear ##Customer_Name## , </p>\n\n"+
		"<p>Greetings from crystalsea!</p>\n\n"+ 
		"<p>Your order ##Order_Id## has been updated with tracking ID ##Tracking_Id##. Track your order online using the link provided below to stay updated.</p>\n"+
		"<p><a href=\"##Tracking_Link##\">Track Now</a></p>\n\n"+ 
		"<p>Your order is expected to be delivered on ##Order_Delivery_Date##, between 8 Am to 8 Pm.</p>\n\n"+ 
		"<p>Keep Shopping with a smile!</p>\n\n",
    status: true,
  },
  {
    template_name: "order place mail to vendor",
    email_subject: "Order No: ##Order_Id## for ##City## on ##Order_Delivery_Date##",
    email_text: "<p>Dear ##Vendor_Name## , </p>\n"+
		"<p>Please find the order details below.</p>\n"+ 
		"<p>Order Details:</p>\n"+		
		"<p>Order No. ##Order_Id##</p>\n"+
		"<p>Delivery Date: ##Order_Delivery_Date##</p>\n"+
		"<p>##Order_Detail##</p>\n"+
		// "<p>Customer's Request:</p>\n"+
		// "<p>Please call the number mentioned if unable to find the exact location</p>\n"+
		"<p>Please acknowledge receipt of the above order and please deliver it as soon as possible</p>\n",
	
    status: true
	},
//   {
//     template_name : "order place mail to user",
//     email_subject : "Confirmation of Order No. ##Order_Id##",
//     email_text : "<p>Dear ##Customer_Name## , </p>\n\n<p>Thanks for placing your order on crystalsea. We appreciate your trust in us for being our premium customer.</p>\n\n<p>We confirm the receipt of Order No. ##Order_Id##, which is expected to be delivered on ##Order_Delivery_Date##. Your payment has been verified for Rs. ##Order_Amount## as per the below-provided details:</p>\n\n<p>##Order_Detail##</p>\n\n<p>We hope you had a pleasant experience with crystalsea.com, and assure you that the product will be delivered to your desired location on time. You can easily track your order anytime by login to the product tracking page.</p>\n\n",
//     status: true
// },
{
	template_name : "order place mail to user",
	email_subject : "Confirmation of Order No. ##Order_Id##",
	email_text : "<p>Dear ##Customer_Name## , </p>\n\n<p>Thanks for placing your order on crystalsea. We appreciate your trust in us for being our premium customer.</p>\n\n<p>We confirm the receipt of Order No. ##Order_Id##, which is going to be delivered on ##Order_Delivery_Date##. Your payment has been verified for Rs. ##Order_Amount## as per the below-provided details:</p>\n\n<p>##Order_Detail##</p>\n\n<p style=\"padding:15px\">We hope you had a pleasant experience with crystalsea.com, and assure you that the product will be delivered to your desired location on time. You can easily track your order anytime by login to the product tracking page.</p>\n\n",
	status : true
},
  {
    template_name: "profile update mail to vendor",
    email_subject: "Your Account Details are updated",
    email_text: "<p>Dear ##Vendor_Name##, </p>\n"+  
		"<p>We have successfully updated your account details. It includes your Store Name/Address/Bank a/c details/Email address/Contact no or serviceable zip/pin codes.</p>\n"+ 
		"<p>Click here to login: <a href=\"http://13.127.113.44:4000/vendor-login\">Login</a> </p>\n"+
		"<p> If you have any questions, please feel free to contact us at: +91 9350 551 301, +91 9350 299 802</p>\n"+
		"<p>Have a nice day!</p>\n\n",
    status: true
	},
  {
    template_name: "ticket status check now mail to vendor",
    email_subject: "Vendor Ticket Status Changed to Check Now",
    email_text: "<p>Dear ##Vendor_Name##, </p>\n"+  
		"<p>A ticket has been raised by you against order ID ##Order_Id## you can check Now on our panel.</p>\n"+ 
		"<p>Kindly get the Order delivered as early as possible at the designated time.</p>\n"+
		"<p>If you have any questions, please contact us at: +91 9350 551 301, +91 9350 299 802</p>\n\n",
    status: true
	},
  {
    template_name: "payment alert mail to vendor",
    email_subject: "Your Bill has been paid for ##Payment_Session## ",
    email_text: "<p>Dear ##Vendor_Name##, </p>\n"+  
		"<p>Greetings from crystalsea!</p>\n"+ 
		"<p>We have paid you INR ##Amount## against Invoice no.  ##Invoice_Number## for ##Payment_Session## .</p>\n"+
		"<p>We thank you for your efforts made towards successful business every time.</p>\n"+
		"<p>For queries, please contact at: +91 9350 551 301, +91 9350 299 802</p>\n"+
		"<p>Have a nice day!</p>\n\n",
    status: true
	},
  {
    template_name: "new vendor registration mail to vendor",
    email_subject: "Welcome to Our New Supplier/Vendor ",
    email_text: "<p>Dear ##Vendor_Name##, </p>\n"+  
		"<p>We welcome you on-board to crystalsea!</p>\n"+ 
		"<p>For any queries, please contact us at: +91 9350 299 802, +91 9350 551 301 </p>\n"+
		"<p>Or </p>\n"+
		"<p>Email us at <a href=\"mailto:orders@crystalsea.com\" style='text-decoration:none; color:#565656;'>orders@crystalsea.com</a>.</p>\n"+
		"<p>Best wishes for having a mutually beneficial business! </p>\n\n",
    status: true
	},
  {
    template_name: "vendor invoice raised mail to account team",
    email_subject: "New Invoice from ##Vendor_Name## for ##Payment_Session## ",
    email_text: "<p>Dear Accounts, </p>\n\n"+  
		"<p>Kindly check the new invoice submitted by ##Vendor_Name## for the month of ##Payment_Session##. </p>\n"+ 
		"<p>Kindly validate and process the payment.</p>\n",
    status: true
	},
  {
    template_name: "abandoned cart mail to user",
    email_subject: "Products are left in Cart/Complete your purchase",
    email_text: "<p>Dear ##Customer_Name## , </p>\n\n"+  
		"<p>We noticed that you left ##Order_Detail## in your cart on our website. We want to retain your trust for a hassle-free shopping experience.</p>\n"+ 
		"<p>Simply <a href=\"##Order_Link##\">Click Here</a> to place your order.</p>\n"+		
		"<p>For any queries, please contact us at: +91 9350 299 802, +91 9350 551 301.</p>\n"+
		"<p>We would love to hear from you!</p>\n\n"+
		"<p>Happy Shopping!</p>\n",
		
    status: true
	},
  {
    template_name: "order refunded mail to user",
    email_subject: "Order No. ##Order_Id## is refunded",
    email_text: "<p>Dear ##Customer_Name## , </p>\n\n"+
		"<p>Greetings from crystalsea!</p>\n\n"+ 
		"<p>As per your request, we have initiated full refund of the paid amount. You will be receiving the amount soon as per standard banking procedure.</p>\n\n"+
		"<p>We hope that you will give us another chance to serve you in future.</p>\n\n"+
		"<p><a href=\"##Order_Link##\">Click Here</a> to view your refund status.</p>\n\n",
    status: true
	},
  {
    template_name: "ticket resolved mail to user",
    email_subject: "Ticket ##Ticket_Id## has been resolved",
    email_text: "<p>Dear ##Customer_Name## , </p>\n\n"+
		"<p>Greetings from crystalsea!</p>\n\n"+ 
		"<p>We have resolved the ticket ID ##Ticket_Id## you raised on account of ##Ticket_Detail##</p>\n"+
		"<p>Kindly confirm that your issue is resolved now.</p>\n\n\n\n"+
		"<p>If you have any query, feel free to contact at +91 9350 551 301 or +91 9350 299 802.</p>\n\n",
    status: true
	},
  {
    template_name: "order update mail to user",
    email_subject: "Order No. ##Order_Id##: Details have been updated",
    email_text: "<p>Dear ##Customer_Name## , </p>\n\n"+
		"<p>Greetings from crystalsea!</p>\n\n"+ 
		"<p>Your order details have been updated as per your request. Please verify your order details by <a href=\"##Order_Link##\">clicking here</a>.</p>\n\n"+
		"<p> We are happy to help you in delivering heartfelt love and wishes to your near and dear ones with your gifts.</p>\n\n"+
		"<p>Thanks for your visit to <a href=\"http://www.crystalsea.com\">www.crystalsea.com.</a>.</p>\n\n",
		
    status: true
	},
  {
    template_name: "order delivered mail to user",
    email_subject: "Order No. ##Order_Id## Delivered",
    email_text: "<p>Dear ##Customer_Name## , </p>\n\n"+
		"<p>Your order has been delivered to the following address.</p>\n\n"+ 
		"<p>##Ship_To_Name##, </p>\n"+
		"<p> ##Shipping_Address## ,</p>\n"+
		"<p>Pin: ##Shipping_Pin## ,</p>\n\n"+
		"<p>Items Delivered: ##Order_Detail##</p>\n\n"+
		"<p>On being our valuable member, you can continue enjoying following services:  </p>\n\n"+
		"<p>Reminder Service - Now, don’t forget anything, just let us remember everything for you and we will remind at the time you request with your query.</p>\n\n"+ 	
		"<p>You can also check your orders from the Customized Products section, which can be ordered from there also. The product is created for you and will be available to you only. </p>\n\n"+				
		"<p>Combo or Hampers - Buy combo products and avail discounts by accessing our user-friendly website. For more details click here. </p>\n\n"+
		"<p>Looking forward to your active participation in placing orders. We will provide you reliable and personalised customer service with lots of benefits on <a href=\"http://www.crystalsea.com\">www.crystalsea.com.</a></p>\n\n"+
		"<p>We value your feedback. Please write to us at <a href=\"mailto:serve@crystalsea.com\">serve@crystalsea.com</a> to let us know your experience and how we can serve you better.</p>\n\n"+
		"<p>We share as we care!</p>\n",
    status: true
	},

  {
    template_name: "order out for delivery mail to user",
    email_subject: "Order No. ##Order_Id## is out for delivery/Dispatched",
    email_text: "<p>Dear ##Customer_Name## , </p>\n\n"+
		"<p>Greetings from crystalsea!</p>\n\n"+ 
		"<p>Your order ##Order_Id## is on its way and we are trying to deliver it as soon as possible. We appreciate your time for making us privileged to serve you better services.  </p>\n\n"+
		"<p>You can track this order anytime with Order no. ##Order_Id##. Our delivery partner is at work and your product will reach its destination soon. </p>\n\n"+ 	
		"<p>Order Summary:</p>\n"+		
		"<p>Order ##Order_Id##</p>\n"+
		"<p>Order Date: ##Order_Date##</p>\n"+
		"<p>Order Total: ##Order_Total##</p>\n"+
		"<p>##Ship_To_Name##, </p>\n"+
		"<p> ##Shipping_Address## ,</p>\n"+
		"<p>Pin: ##Shipping_Pin## ,</p>\n"+
		"<p>Order Items Shipped: ##Order_Detail##</p>\n\n"+
		"<p>For any query: Call us at +91-9350-299-802, </p>\n",
    status: true
	},

  {
    template_name: "order failed mail to user",
    email_subject: "Payment not received for Order No. ##Order_Id##",
    email_text: "<p>Dear ##Customer_Name## , </p>\n\n"+
		"<p>We are unable to obtain authorization for your <Razorpay/PayPal> details for placing your order this time. This may be due to following reasons:</p>\n\n"+ 
		"<p>1. You might not have filled payment details correctly. </p>\n"+
		"<p>2. There could be some temporary problem with your online banking service portal/network. </p>\n\n"+ 
		"<p>You can click on the payment links given below and try payment submission again for this order. You can track your order and use the alternate payment options. </p>\n\n"+ 
		"<p>Your order details are:</p>\n\n"+
		"<p>##Order_Detail##</p>\n\n",
    status: true,
	},
	{
    template_name: "forget password mail to user",
    email_subject: "Recover Your Crystal Sea ##Customer_Email## Account Password",
    email_text: "<p>Dear ##Customer_Name## , </p>\n\n"+
		"<p>It seems that you have forgotten your crystalsea account password. It’s very easy to retrieve. </p>\n\n"+
		"<p>You can recover your password anytime by clicking on <a href=\"##Update_Password_URL##\">Retrieve Password link</a>. An email will be sent to your registered email ID with the necessary login credentials.</p>\n\n" +
		"<p>You can change your personal data and email preferences there after logging in to the customer section. </p>\n\n"+
		"<p>Please keep your password safe for a hassle-free shopping experience. </p>\n\n"+	
		"<p>Happy Shopping with crystalsea. </p>\n\n",
    status: true,
	},
	{
    template_name: "after delivery feedback mail to user",
    email_subject: "Order No. ##Order_Id## Feedback",
    email_text: "<p>Dear ##Customer_Name## , </p>\n\n"+
		"<p>Thank you for placing order with crystalsea.com. We hope you had a great experience with us. crystalsea, having 20 years of experience, deals in gifts and flowers.  We promise to serve reliability with best products and most customer-centric features..</p>\n\n"+
		"<p>Please provide your valuable feedback to let us improve our services.<a href=\"http://3.109.60.204:3000/contact\"> Click here</a> for the same.</p>\n\n",		
    status: true,
	},
  {
    template_name: "feedback mail to admin",
    email_subject: "Query From Website by ##Customer_Email##",
    email_text: `<p>Hello ##Admin_Name##</p>\n\n<p>##Customer_Name## tried to reach you through Contact Us page. Please find below the details.</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n\n<p><strong>City: </strong>##Customer_City##</p>\n\n<p><strong>Feedback: </strong>##Customer_Feedback##</p>\n\n<p><strong>Order ID: </strong>##Order_Id##</p>\n\n<p><strong>Attachment: </strong> <a href=\"${jsonImport.baseUrl}/##Customer_Attachment##\" target=\"_blank\">Click Here</a></p>\n`,
    status: jsonImport.permissions.feedback,
  },
  {
    template_name: "feedback mail to user",
    email_subject: "Query submitted successfully",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>You tried to reach us through Contact Us page. Please find below the details.</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n\n<p><strong>City: </strong>##Customer_City##</p>\n\n<p><strong>Feedback: </strong>##Customer_Feedback##</p>\n\n<p><strong>Order ID: </strong>##Order_Id##</p>\n\n<p><strong>Attachment: </strong> <a href=\"${jsonImport.baseUrl}/upload/##Customer_Attachment##\" target=\"_blank\">Click Here</a></p>\n`,
    status: jsonImport.permissions.feedback,
  },
  {
    template_name: "inventory added mail to admin",
    email_subject: "Inventory Added",
    email_text: `<p>Hello ##Admin_Name##</p>\n\n<p>Inventory has been added on ##Bill_Date## at ##Bill_Time## against bill no: ##Bill_No##.</p>\n\n<p><strong>Supplier Name: </strong>##Supplier_Name##</p>\n\n<p>Detail of inventory added in the following manner.</p>\n\n<p>##Product_Detail##</p>\n`,
    status: jsonImport.permissions.addinventory,
  },
  {
    template_name: "inventory added mail to supplier",
    email_subject: "Inventory Added",
    email_text:
      "<p>Hello ##Supplier_Name##</p>\n\n<p>We have added the following items today against bill no. ##Bill_No## dated ##Bill_Date## at ##Bill_Time##.</p>\n\n<p>##Product_Detail##</p>\n\n<p>In case of any discrepancy please reach out to us.</p>\n\n<p>Thank you for your cooperation.</p>\n",
    status: jsonImport.permissions.supplier,
  },
  {
    template_name: "inventory updated mail to admin",
    email_subject: "Inventory Updated",
    email_text:
      "<p>Hello ##Admin_Name##</p>\n\n<p>Inventory has been updated on ##Bill_Date## at ##Bill_Time## against bill no: ##Bill_No##.</p>\n\n<p><strong>Supplier Name: </strong>##Supplier_Name##</p>\n\n<p>Detail of inventory added in the following manner.</p>\n\n<p>##Product_Detail##</p>\n",
    status: jsonImport.permissions.addinventory,
  },
  {
    template_name: "inventory updated mail to supplier",
    email_subject: "Inventory Updated",
    email_text:
      "<p>Hello ##Supplier_Name##</p>\n\n<p>We have updated the following items today against bill no. ##Bill_No## dated ##Bill_Date## at ##Bill_Time##.</p>\n\n<p>##Product_Detail##</p>\n\n<p>In case of any discrepancy please reach out to us.</p>\n\n<p>Thank you for your cooperation.</p>\n",
    status: jsonImport.permissions.supplier,
  },
  {
    template_name: "loyality point mail to user",
    email_subject: "Add Loyality points to your account",
    email_text:
      "<p>Hello ##Customer_Name##</p>\n\n<p>We have added ##Loyalty_Points## loyalty points. ##Reason_To_Give_Loyalty_Points##</p>\n",
    status: jsonImport.permissions.loyalty_program,
  },
  {
    template_name: "order accepted mail to admin",
    email_subject: "Order Accepted",
    email_text:
      "<p>Hello ##Admin_Name##</p>\n\n<p>The order with Id ##Order_Id## has been accepted and will be delivered on ##Order_Delivery_Date##.</p>\n",
    status: true,
  },
  // {
  //     "template_name": "order accepted mail to user",
  //     "email_subject": "Order Accepted",
  //     "email_text": `<p>Hello ##Customer_Name##</p>\n\n<p>Thank you for ordering at ${jsonImport.brandName}. Your order ##Order_Id## has been accepted. It will be delivered to you on ##Order_Delivery_Date## .</p>\n\n<p>Congratualtion, you have just gained ##Loyalty_Points## loyalty points by placing order on Krishi Cress.</p>\n\n<p>1. For more details on loyalty points redeemed and accumulated, please click here <a href=\"##webLink##/my-Seed\">Krishi Seeds</a></p>\n\n<p>2. We will not be sending you order-dispatched and order-delivered emails. Please check your text messages for those updates.</p>\n\n<p>&nbsp;</p>\n\n<p>In case of any queries please feel free to contact us at ${jsonImport.companyDetails.consumer_number} </p>\n\n<p>${jsonImport.orderSlogan}</p>\n`,
  //     "status": true,
  // },

  {
    template_name: "order accepted mail to user",
    email_subject: "Order Accepted",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Thank you for ordering at ${jsonImport.brandName}. Your order ##Order_Id## has been accepted. It will be delivered to you on ##Order_Delivery_Date## .</p>\n\n<p>2. We will not be sending you order-dispatched and order-delivered emails. Please check your text messages for those updates.</p>\n\n<p>&nbsp;</p>\n\n<p>In case of any queries please feel free to contact us at ${jsonImport.companyDetails.consumer_number} </p>\n\n<p>${jsonImport.orderSlogan}</p>\n`,
    status: true,
  },

  {
    template_name: "order courier status update mail to user",
    email_subject: "Order Courier Status Update",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Your order's following items courier status has been updated.</p>\n\n<p>##Order_Detail##</p>\n\n<p>In case of any queries please contact us at ${jsonImport.companyDetails.consumer_number} or <a href=\"https://wa.me/${jsonImport.companyDetails.consumer_number}\">WhatsApp Us</a></p>\n`,
    status: true,
  },
  {
    template_name: "order failed mail to admin",
    email_subject: "Order Failed",
    email_text: `<p>Hello ##Admin_Name##</p>\n\n<p>An order with ${jsonImport.brandName} failed. Please find your order details below.</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n\n<p>##Order_Detail##</p>\n`,
    status: true,
  },
  {
    template_name: "order failed mail to user",
    email_subject: "Order Failed",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Your order with ${jsonImport.brandName} failed. Please find your order details below.</p>\n\n<p>##Order_Detail##</p>\n`,
    status: true,
  },
  // {
  //     "template_name": "order out for delivery mail to user",
  //     "email_subject": "Order Dispatched! Order ID ##Order_Id##",
  //     "email_text": `<p>Hello ##Customer_Name##</p>\n\n<p>Your order has been dispatched. It will be delivered by ##Driver_Name##(##Driver_Mobile##)</p>\n\n<p>In case of any queries please contact us at ${jsonImport.companyDetails.consumer_number} or <a href=\"https://api.whatsapp.com/message/HG67IZESTU7PE1\">WhatsApp Us</a></p>\n",
  //     "status": true,
  // },
  // {
  //   template_name: "order out for delivery mail to user",
  //   email_subject: "Order Dispatched! Order ID ##Order_Id##",
  //   email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Your order's following items has been dispatched. It will be delivered by ##Driver_Name##(##Driver_Mobile##)</p>\n\n<p>##Order_Detail##</p>\n\n<p>In case of any queries please contact us at ${jsonImport.companyDetails.consumer_number} or <a href=\"https://wa.me/${jsonImport.companyDetails.consumer_number}\">WhatsApp Us</a></p>\n`,
  //   status: true,
  // },

  {
    template_name: "order out for delivery mail to user",
    email_subject: "Order Dispatched! Order ID ##Order_Id##",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Your order's following items are out for delivery.</p>\n\n<p>##Order_Detail##</p>\n\n<p>In case of any queries please contact us at ${jsonImport.companyDetails.consumer_number} or <a href=\"https://wa.me/${jsonImport.companyDetails.consumer_number}\">WhatsApp Us</a></p>\n`,
    status: true,
  },

  {
    template_name: "order delivered mail to user",
    email_subject: "Order Delivered! Order ID ##Order_Id##",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Your order's following items has been delivered.<p>##Order_Detail##</p>\n\n<p>In case of any queries please contact us at ${jsonImport.companyDetails.consumer_number} or <a href=\"https://wa.me/${jsonImport.companyDetails.consumer_number}\">WhatsApp Us</a></p>\n`,
    status: true,
  },
  {
    template_name: "order place mail to admin",
    email_subject: "Order Placed!",
    email_text:
      "<p>Hello ##Admin_Name##</p>\n\n<p>An order has been placed successfully. Please find order details below.</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n\n<p>##Order_Detail##</p>\n",
    status: true,
  },
  {
    template_name: "order place mail to user",
    email_subject: "Order Placed!",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Thank you for placing your order with ${jsonImport.brandName}. Please find your order details below.</p>\n\n<p>##Order_Detail##</p>\n`,
    status: true,
  },
  {
    template_name: "coupon product benefit mail to user",
    email_subject: "Congratulations!!! You Got Huge Discount!",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>You are benefitted with huge discount of free products on your order on ${jsonImport.brandName}. Following are your gains on this order.</p>\n\n<p>##Order_Detail##</p>\n`,
    status: true,
  },
  {
    template_name: "abandoned cart mail to user",
    email_subject: "Continue Shopping",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>There are items in your cart of ${jsonImport.brandName}. Please find your cart details below.</p>\n\n<p>##Order_Detail##</p>\n`,
    status: true,
  },
  {
    template_name: "password change mail to user",
    email_subject: "Password Changed",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Your ${jsonImport.brandName} password has been changed</p>\n`,
    status: true,
  },
  {
    template_name: "new user registration mail to user",
    email_subject: "New Customer Registration",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Welcome to ${jsonImport.brandName}</p>\n`,
    status: true,
  },
  {
    template_name: "profile update mail to user",
    email_subject: `Your ${jsonImport.brandName} Profile has been updated`,
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Your ${jsonImport.brandName} profile has been updated</p>\n`,
    status: true,
  },

  {
    template_name: "ticket resolved mail to user",
    email_subject: "Ticket Resolved",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Your ticket has been resolved.</p>\n<p> Following are details of your ticket.</p>\n\n<p>##Ticket_Detail##</p>\n\n<p>In case of any queries please contact us at ${jsonImport.companyDetails.consumer_number} or <a href=\"https://wa.me/${jsonImport.companyDetails.consumer_number}\">WhatsApp Us</a></p>\n`,
    status: true,
  },

  {
    template_name: "order refunded mail to user",
    email_subject: "Order Refunded For! Order ID ##Order_Id##",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Your order has been redunded.</p>\n<p> Following are details of refund.</p>\n\n<p>##Order_Detail##</p>\n\n<p>In case of any queries please contact us at ${jsonImport.companyDetails.consumer_number} or <a href=\"https://wa.me/${jsonImport.companyDetails.consumer_number}\">WhatsApp Us</a></p>\n`,
    status: true,
  },

  {
    template_name: "order update mail to user",
    email_subject: "Your Order For! Order ID ##Order_Id## Has Been Updated",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Your order has been updated.</p>\n<p> Following are details of update.</p>\n\n<p>##Update_Detail##</p>\n\n<p>In case of any queries please contact us at ${jsonImport.companyDetails.consumer_number} or <a href=\"https://wa.me/${jsonImport.companyDetails.consumer_number}\">WhatsApp Us</a></p>\n`,
    status: true,
  },
  {
    template_name: "admin comment on order mail to user",
    email_subject: "Comment On Your Order Order ID ##Order_Id##",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Your order Order ID ##Order_Id## is commented by ${jsonImport.brandName}'s executive.</p>\n\n<p>##Comment_Detail##</p>\n\n<p>In case of any queries please contact us at ${jsonImport.companyDetails.consumer_number} or <a href=\"https://wa.me/${jsonImport.companyDetails.consumer_number}\">WhatsApp Us</a></p>\n`,
    status: true,
  },
  {
    template_name: "payment alert mail to vendor",
    email_subject: "Payment Alert",
    email_text: `<p>Hello ##Vendor_Name##</p>\n\n<p>Payment has been made to your account by ${jsonImport.brandName}. Please find details below.</p>\n\n<p>##Payment_Message##</p>\n`,
    status: true,
  },

  {
    template_name: "vendor invoice raised mail to account team",
    email_subject: "Vendor Invoice Raised Alert",
    email_text: `<p>Hello ##Admin_Name##</p>\n\n<p>Payment invoice has been raised by vendor. Please find details below.</p>\n\n<p>##Payment_Message##</p>\n`,
    status: true,
  },

  {
    template_name: "new vendor registration mail to vendor",
    email_subject: "New Vendor Registration",
    email_text: `<p>Hello ##Vendor_Name##</p>\n\n<p>Welcome to ${jsonImport.brandName}</p>\n`,
    status: true,
  },
  {
    template_name: "profile update mail to vendor",
    email_subject: `Your ${jsonImport.brandName} Profile has been updated`,
    email_text: `<p>Hello ##Vendor_Name##</p>\n\n<p>Your ${jsonImport.brandName} profile has been updated</p>\n`,
    status: true,
  },

  {
    template_name: "ticket status check now mail to vendor",
    email_subject: "Ticket Status Changed",
    email_text: `<p>Hello ##Vendor_Name##</p>\n\n<p>Your ticket status has changed.</p>\n<p> Following are details of your ticket.</p>\n\n<p>##Ticket_Detail##</p>\n\n<p>In case of any queries please contact us at ${jsonImport.companyDetails.consumer_number} or <a href=\"https://wa.me/${jsonImport.companyDetails.consumer_number}\">WhatsApp Us</a></p>\n`,
    status: true,
  },


  {
    template_name: "abandoned cart mail to customer Team",
    email_subject: "Left Cart Customer",
    email_text: `<p>Hello ##Admin_Name##</p>\n\n<p>There are items in customer cart of ${jsonImport.brandName}. Please find cart details below.</p>\n\n<p>##Order_Detail##</p>\n`,
    status: true,
  },
  
  {
    template_name: "order place mail to vendor",
    email_subject: "Order Placed!",
    email_text: `<p>Hello ##Vendor_Name##</p>\n\n<p>Order is placed by ${jsonImport.brandName} in your order list. Please find your order details below.</p>\n\n<p>##Order_Detail##</p>\n`,
    status: true,
  },
  {
    template_name: "order update mail to vendor",
    email_subject: "Order Updated!",
    email_text: `<p>Hello ##Vendor_Name##</p>\n\n<p>Order is updated by ${jsonImport.brandName} in your order list. Please find your order details below.</p>\n\n<p>##Order_Detail##</p>\n`,
    status: true,
  },
  {
    template_name: "order rejected mail to admin",
    email_subject: "Order Rejected",
    email_text:
      "<p>Hello ##Admin_Name##</p>\n\n<p>The order with Id ##Order_Id## has been rejected.</p>\n",
    status: true,
  },
  {
    template_name: "order rejected mail to user",
    email_subject: "Order Rejected",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Thank you for ordering at ${jsonImport.brandName}. Your order ##Order_Id## has been rejected. Questions? Get in touch with us at ${jsonImport.companyDetails.consumer_number} or email us.</p>\n`,
    status: true,
  },
  // {
  //   template_name: "point expiry mail to user",
  //   email_subject: "Points will be expire on ##Loyalty_Points_Expiry_Date##",
  //   email_text:
  //     "<p>Hello ##Customer_Name##</p>\n\n<p>Your ##Loyalty_Points## Krishi Seeds(Loyalty points) will expire on ##Loyalty_Points_Expiry_Date##. Redeem them in your next order with us!</p>\n",
  //   status: false,
  // },
  {
    template_name: "products expiration mail to admin",
    email_subject: "Product Expiration Mail",
    email_text:
      "<p>Hello ##Admin_Name##</p>\n\n<p>Please find below products which are going to expire soon:</p>\n\n<p>##Product_Detail##</p>\n",
    status: jsonImport.permissions.addinventory,
  },
  {
    template_name: "products out of stock mail to admin",
    email_subject: "Products Has Reached Out Of Stock",
    email_text:
      "<p>Hello ##Admin_Name##</p>\n\n<p>Following products has reached out of stock in the inventory.</p>\n\n<p>##Product_Detail##</p>\n\n<p>Please place procure more or turn it off from the website.</p>\n",
    status: jsonImport.permissions.addinventory,
  },
  {
    template_name: "products threshold mail to admin",
    email_subject: "Products Has Reached Threshold Level",
    email_text:
      "<p>Hello ##Admin_Name##</p>\n\n<p>Following products has reached threshold level in the inventory.</p>\n\n<p>##Product_Detail##</p>\n\n<p>Please place procure more or turn it off from the website.</p>\n",
    status: jsonImport.permissions.addinventory,
  },
  {
    template_name: "vendor ticket SLA breach",
    email_subject: "vendor ticket SLA breach",
    email_text:
      "<p>Hello ##Admin_Name##</p>\n\n<p>Following vendor tickets has breached SLA.</p>\n\n<p>##Product_Detail##</p>\n\n<p>Please take action on following tickets.</p>\n",
    status: jsonImport.permissions.addinventory,
  },
  {
    template_name: "referral benefit mail to user",
    email_subject: "Referral Successful",
    email_text:
      "<p>Hello ##userName##</p>\n\n<p>Congratulations, you have just gained ##Referral_Benefit_Points## loyalty points on a successful referral.<br />\nReferral code used by - ##Referral_By##.</p>\n",
    status: jsonImport.permissions.loyalty_program,
  },
  {
    template_name: "subscription accepted mail to user",
    email_subject: "Order Accepted",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Thank you for ordering at ${jsonImport.brandName}. Your subscription ##Order_Id## has been accepted. It will be delivered to you on the following days -<br />\n##Subscription_Dates##</p>\n\n<p>In case of any queries please feel free to contact us at ${jsonImport.companyDetails.consumer_number}.</p>\n\n<p>${jsonImport.orderSlogan}</p>\n`,
    status: true,
  },
  {
    template_name: "subscription cancelled mail to admin",
    email_subject: "Subscription Cancelled",
    email_text:
      "<p>Hello ##Admin_Name##</p>\n\n<p>A subscription ##Order_Id## has been cancelled</p>\n\n<p>Please see subscription details below.</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n",
    status: true,
  },
  {
    template_name: "subscription cancelled mail to user",
    email_subject: "Subscription Cancelled",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Your subscription ##Order_Id## has been cancelled. Please note if there was any delivery due for today, it will not be cancelled.</p>\n\n<p>Your refund will be process offline, it will 7-9 working days to reflect in your account.</p>\n\n<p>For any further queries please contact ${jsonImport.companyDetails.consumer_number}.</p>\n`,
    status: false,
  },
  {
    template_name: "subscription place mail to admin",
    email_subject: "Subscription Order Placed!",
    email_text:
      "<p>Hello ##Admin_Name##</p>\n\n<p>A subscription has been placed successfully. It will be delivered on the following days -<br />\n##Subscription_Dates##</p>\n\n<p>Please see subscription details below.</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n\n<p>##Order_Detail##</p>\n",
    status: false,
  },
  {
    template_name: "subscription place mail to user",
    email_subject: "Subscription Order Placed!",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Thank You for placing your order with ${jsonImport.brandName}. It will be delivered to you on the following days &ndash;<br />\n##Subscription_Dates##</p>\n\n<p>&nbsp;Please see subscription details below.</p>\n\n<p>##Order_Detail##</p>\n`,
    status: false,
  },
  {
    template_name: "subscription rejected mail to user",
    email_subject: "Order Rejected",
    email_text: `<p>Hello ##Customer_Name##</p>\n\n<p>Thank you for ordering at ${jsonImport.brandName}. Your subscription ##Order_Id## has been rejected.</p>\n\n<p>In case of any queries please feel free to contact us at ${jsonImport.companyDetails.consumer_number}.</p>\n\n<p>${jsonImport.orderSlogan}</p>\n`,
    status: false,
  },
  {
    template_name: "wallet money added mail to admin",
    email_subject: "Money added to wallet successfully!",
    email_text:
      "<p>An amount of Rs ##Wallet_Amount## has been successfully credited to following customer&#39;s wallet</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n",
    status: jsonImport.permissions.wallet,
  },
  {
    template_name: "wallet money added mail to user",
    email_subject: "Money added to wallet successfully!",
    email_text:
      "<p>Hello ##Customer_Name##</p>\n\n<p>An amount of Rs ##Wallet_Amount## has been successfully credited to your wallet</p>\n",
    status: jsonImport.permissions.wallet,
  },
];

const measurements = [
  {
    name: "unit",
    availability: "yes",
    status: true,
  },
  {
    name: "piece",
    availability: "yes",
    status: true,
  },
  {
    name: "millilitres",
    availability: "yes",
    status: true,
  },
  {
    name: "litre",
    availability: "yes",
    status: true,
  },
  {
    name: "grams",
    availability: "yes",
    status: true,
  },
  {
    name: "kg",
    availability: "yes",
    status: true,
  },
  {
    name: "millimeter",
    availability: "yes",
    status: true,
  },
  {
    name: "meter",
    availability: "yes",
    status: true,
  },
];
const addCategory = {
  category_name: "featured",
  slug: "featured",
  priority: 1,
  parent: null,
  banner: "",
  icon: "",
  category_code: "",
  meta_title: "",
  meta_keyword: "",
  meta_desc: "",
  status: true,
};

const addSupplier = {
  name: "Default Supplier",
  company_name: "Default Supplier",
  email: "Supplier@gmail.com",
  phone: 1234567891,
  gst_no: "",
  paymentTerm: 15,
  returnPolicy: "",
  address: "",
  attachment: null,
  status: true,
};

const contactUsPage =   {
  name: "Contact Us",
  title: "Contact Us",
  priority: 2,
  detail: "Get in touch",
  meta_title: `Contact Us ${jsonImport.brandName}`,
  meta_desc: `Get in touch with ${jsonImport.brandName}`,
  slug: common.slugify("Contact Us"),

};


module.exports.setupLogin = async function (req, res) {
  // let adminCount = await Admin.count();
  // if (adminCount == 0) {
    await Permissions.deleteMany();
    let allpermissions = await Permissions.insertMany(permission);
    await Roles.deleteMany();
    let createdRole = await Roles.create({
      role_name: "super admin",
      modules: allowedModules,
      status: true,
    });

    await measurementTable.insertMany(measurements);

    if (
      jsonImport.permissions.addinventory ||
      jsonImport.permissions.supplier
    ) {
      await supplierTable.create(addSupplier);
    }

    let CreateUser = await Admin.create({
      username: "super user",
      user_role: createdRole._id,
      email: jsonImport.adminLoginCredentials.email.trim(),
      mobile: jsonImport.adminLoginCredentials.mobile,
      password: jsonImport.adminLoginCredentials.password.trim(),
      status: true,
      user_type: "admin",
    });
    let token = jwt.sign({ ID: CreateUser._id }, "hyhelrtmfhosidfyfohr", {
      expiresIn: "24h",
    });
    await emailTemplatesTable.insertMany(emailTemplates);
    await Tax.insertMany(taxlist);
    await Category.create(addCategory);
    await regionTable.create(stateObj);
    await SettingsModel.create({loyalityProgramOnOff:"off",refferalPointsOnOff:"off",image:"sampleImage.jpeg", logo:"sampleImage.jpeg"});
    await storeheyTable.create({currentInvoice:1});
    await pincodeSetting.create(jsonImport.deliveryDetails);
    await Company.create(jsonImport.companyDetails);
    await Pages.create(contactUsPage);
    res
      .status(404)
      .json({
        message: "New Admin created Login with same email and password",
      });
  // } 
  // else {
  //   var email = req.body.email.trim();
  //   var password = req.body.password.trim();
  //   if (email && password) {
  //     Admin.findOne({ email: email, password: password, status: true })
  //       .populate("user_role")
  //       .lean()
  //       .exec(function (err, Admin) {
  //         if (err) {
  //           res.status(404).json(err);
  //           return;
  //         } else if (!Admin) {
  //           res.status(404).json({ message: "Invalid credentials !" });
  //           return;
  //         } else {
  //           let token = jwt.sign({ ID: Admin._id }, "hyhelrtmfhosidfyfohr", {
  //             expiresIn: "24h", // expires in 24 hours
  //           });
  //           return res.status(200).json({ ...Admin, token });
  //         }
  //       });
  //   } else {
  //     res
  //       .status(404)
  //       .json({ message: "Please send the both key email and password!" });
  //   }
  // }
};

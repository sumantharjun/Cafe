var mongoose = require("mongoose");
var Admin = mongoose.model("admin");
var common = require("../../common");
var Permissions = mongoose.model('role_modules');
var Roles = mongoose.model('role');
var Tax = mongoose.model('taxs');
const Category = mongoose.model("categories");
const setup  = require('./setup.controller');
var nodemailer = require("nodemailer");


let jwt = require("jsonwebtoken");
require("dotenv").config();
let taxlist = [
	{
		"name": "Interstate 28%",
		"totalTax": "28",
		"status": true,
		"taxData": [
			{
				"tax_percent": 28,
				"tax_name": "IGST"
			}
		],
	},
	{
		"name": "Interstate 18%",
		"totalTax": "18",
		"status": true,
		"taxData": [
			{
				"tax_percent": 18,
				"tax_name": "IGST"
			}
		],
	},
	{
		"name": "Interstate 12%",
		"totalTax": "12",
		"status": true,
		"taxData": [
			{
				"tax_percent": 12,
				"tax_name": "IGST"
			}
		],
	},
	{
		"name": "Interstate 5%",
		"totalTax": "5",
		"status": true,
		"taxData": [
			{
				"tax_percent": 5,
				"tax_name": "IGST"
			}
		],
	},
	{
		"name": "Local 28%",
		"totalTax": "28",
		"status": true,
		"taxData": [
			{
				"tax_percent": 14,
				"tax_name": "SGST"
			},
			{
				"tax_percent": 14,
				"tax_name": "CGST"
			}
		],
	},
	{
		
		"name": "Local 12%",
		"totalTax": "12",
		"status": true,
		"taxData": [
			{
				"tax_percent": 6,
				"tax_name": "SGST"
			},
			{
				"tax_percent": 6,
				"tax_name": "CGST"
			}
		],
	},
	{
		"name": "local  5%",
		"totalTax": "5",
		"status": true,
		"taxData": [
			{
				"tax_name": "SGST",
				"tax_percent": 2.5,
			},
			{
				"tax_name": "CGST",
				"tax_percent": 2.5,
			}
		],
	},
	{
		"name": "Local 18%",
		"totalTax": "18",
		"status": true,
		"taxData": [
			{
				"tax_percent": 9,
				"tax_name": "SGST"
			},
			{
				"tax_percent": 9,
				"tax_name": "CGST"
			}
		],
	},
	{
		"status": true,
		"taxData": [
			{
				"tax_percent": null,
				"tax_name": ""
			},
			{
				"tax_percent": null,
				"tax_name": ""
			}
		],
		"name": "Exempt",
		"totalTax": "0"
	}
]
module.exports.adminLogin = async function (req, res) {
  let adminCount = await Admin.count();
  if(adminCount == 0){
    setup.setupLogin(req,res);
//     await Permissions.deleteMany()
// let allpermissions =  await Permissions.insertMany([
//   {
//       "name": "banners",
//       "status": true,
//   },
//   {
//       "name": "sales analytics",
//       "status": true,
//   },
//   {
//       "name": "tearm_condition",
//       "status": true,
//   },
//   {
//       "name": "privacy_policy",
//       "status": true,
//   },
//   {
//       "name": "about_us",
//       "status": true,
//   },
//   {
//       "name": "loyalty_program",
//       "status": true,
//   },
//   {
//       "name": "delivery",
//       "status": true,
//   },
//   {
//       "name": "general",
//       "status": true,
//   },
//   {
//       "name": "wallet",
//       "status": true,
//   },
//   {
//       "name": "addloyalitypoints",
//       "status": true,
//   },
//   {
//       "name": "faq",
//       "status": true,
//   },
//   {
//       "name": "driver",
//       "status": true,
//   },
//   {
//       "name": "customer",
//       "status": true,
//   },
//   {
//       "name": "report",
//       "status": true,
//   },
//   {
//       "name": "adminuserrole",
//       "status": true,
//   },
//   {
//       "name": "adminuser",
//       "status": true,
//   },
//   {
//       "name": "tax",
//       "status": true,
//   },
//   {
//            "name": "blogcat",
//       "status": true,
//   },
//   {
//            "name": "blog",
//       "status": true,
      
      
//   },
//   {
//      "name": "viewinventory",
//       "status": true,
      
//   },
//   {
//     "name": "viewproduct",
//       "status": true,
      
      
//   },
//   {
//     "name": "inhouseusage",
//       "status": true,
      
      
//   },
//   {
//       "name": "returndamage",
//       "status": true,
      
      
//   },
//   {
//       "name": "lostdamage",
//       "status": true,
      
      
//   },
//   {
//       "name": "addinventory",
//       "status": true,
      
      
//   },
//   {
//       "name": "variantcat",
//       "status": true,
      
      
//   },
//   {
//       "name": "product",
//       "status": true,
      
      
//   },
//   {
//       "name": "user",
//       "status": true,
      
      
//   },
//   {
//       "name": "supplier",
//       "status": true,
      
      
//   },
//   {
//       "name": "coupon",
//       "status": true,
      
      
//   },
//   {
//       "name": "payment api",
//       "status": true,
      
      
//   },
//   {
//       "name": "measurement",
//       "status": true,
      
      
//   },
//   {
//       "name": "variant",
//       "status": true,
      
      
//   },
//   {
//       "name": "feedback",
//       "status": true,
      
      
//   },
//   {
//       "name": "order",
//       "status": true,
      
      
//   },
//   {
//       "name": "category",
//       "status": true,
      
      
//   },
//   {
//       "name": "stock",
//       "status": true,
      
      
//   },
//   {
//       "name": "region",
//       "status": true,
      
      
//   },
//   {
//       "name": "banners",
//       "status": true,
      
      
//   },
//   {
//       "name": "slides",
//       "status": true,
      
      
//   },
//   {
//       "name": "subscribe",
//       "status": true,
//   }
// ])
// await Roles.deleteMany()
// let createdRole = await Roles.create({
//         role_name: "super admin",
// 				modules: [
//         "Feedback",
//         "Order",
//         "Stock",
//         "Category",
//         "Region",
//         "Banners",
//         "Slides",
//         "Subscribe",
//         "Supplier",
//         "Coupon",
//         "Payment Api",
//         "Measurement",
//         "Variant",
//         "User",
//         "Product",
//         "customer",
//         "report",
//         "adminuserrole",
//         "adminuser",
//         "tax",
//         "blogcat",
//         "viewinventory",
//         "blog",
//         "inhouseusage",
//         "viewproduct",
//         "variantcat",
//         "addinventory",
//         "lostdamage",
//         "returndamage",
//         "driver",
//         "faq",
//         "addloyalitypoints",
//         "tearm_condition",
//         "privacy_policy",
//         "loyalty_program",
//         "about_us",
//         "delivery",
//         "wallet",
//         "general",
//         "sales analytics"
//       ],
// 				status: true
// })
// let CreateUser = await Admin.create({
//   username: "super user",
//   user_role: createdRole._id,
//   email: req.body.email.trim(),
//   mobile: 0000000000,
//   password: req.body.password.trim(),
//   status: true,
//   user_type: "admin",
// })
// let token = jwt.sign({ ID: CreateUser._id }, "hyhelrtmfhosidfyfohr", {
//   expiresIn: "24h",
// });
// await Tax.insertMany(taxlist)
// await Category.create({
//   category_name: "All",
//   slug:"all",
//   priority: 1,
//   parent: null,
//   banner: "",
//   icon: "",
//   category_code: '',
//   meta_title: "",
//   meta_keyword: "",
//   meta_desc: "",
//   status: true,
// })
// res.status(404).json({ message: "New Admin created Login with same email and password" });
} else {
    var email = req.body.email.trim();
    var password = req.body.password.trim();
    if (email && password) {
      Admin.findOne({ email: email, password: password, status: true })
        .populate("user_role")
        .lean()
        .exec(function (err, Admin) {
          if (err) {
            res.status(404).json(err);
            return;
          } else if (!Admin) {
            res.status(404).json({ message: "Invalid credentials !" });
            return;
          } else {
            let token = jwt.sign({ ID: Admin._id }, "hyhelrtmfhosidfyfohra", {
              expiresIn: "24h", // expires in 24 hours
            });
            return res.status(200).json({ ...Admin, token });
          }
        });
    } else {
      res
        .status(404)
        .json({ message: "Please send the both key email and password!" });
    }
  }

};

module.exports.adminGetAll = function (req, res) {
  var skip = 0;
  var limit = 50;
  var maxCount = 100;

  if (req.body.limit) {
    limit = req.body.limit;
  }
  if (req.body.skip) {
    skip = req.body.skip;
  }

  if (limit > maxCount) {
    res.status(400).json({
      message: "Count limit of " + maxCount + " exceeded",
    });
    return;
  }

  if (req.body.username) {
    var username = req.body.username;
  }
  if (req.body.email) {
    var email = req.body.email;
  }
  if (req.body.mobile) {
    var mobile = parseInt(req.body.mobile);
  }
  if (req.body.status) {
    var status = req.body.status;
  }
  if (req.body.user_role) {
    var user_role = req.body.user_role;
  }

  var DataFilter = {};
  if (username != null) {
    DataFilter["username"] = { $regex: username, $options: "i" };
  }
  if (email != null) {
    DataFilter["email"] = { $regex: email, $options: "i" };
  }
  if (req.body.mobile != null) {
    // DataFilter['mobile'] = mobile
    DataFilter["$where"] = `/^${req.body.mobile}.*/.test(this.mobile)`;
  }
  if (
    req.body.status != null ||
    req.body.status == false ||
    req.body.status == true
  ) {
    DataFilter["status"] = req.body.status;
  }
  if (user_role != null) {
    DataFilter["user_role"] = user_role;
  }

  Admin.find(DataFilter)
    .count()
    .exec(function (err, count) {
      Admin.find(DataFilter)
        .skip(skip)
        .limit(limit)
        .populate("user_role")
        .sort({ created_at: "desc" })
        .exec(function (err, Admins) {
          console.log(err);
          // console.log(Admins);
          if (err) {
            console.log("Error finding Admins");
            res.status(500).json(err);
          } else {
            res.json({ message: "ok", data: Admins, count: count });
          }
        });
    });
};
module.exports.adminGetAll_for_sales_person = async function (req, res) {
  let users = await Admin.find().populate("user_role").select("user_role username");
  // let sales_persons = users.filter((cur) => cur.user_role.role_name == "sales & marketing team");
  res.status(200).json({
    success: true,
    sales_persons: users,
  });
};

module.exports.adminAddOne = function (req, res) {
  var username = req.body.username;
  var user_role = req.body.user_role;
  var email = req.body.email;
  var mobile = req.body.mobile;
  var password = req.body.password;
  var status = req.body.status;
  var user_type = req.body.user_type;

  if (
    username == "" ||
    !username ||
    username == undefined ||
    username == null
  ) {
    common.formValidate("username", res);
    return false;
  }
  if (email == "" || !email || email == undefined || email == null) {
    common.formValidate("email", res);
    return false;
  }
  if (mobile == "" || !mobile || mobile == undefined || mobile == null) {
    common.formValidate("mobile", res);
    return false;
  }
  if (
    user_role == "" ||
    !user_role ||
    user_role == undefined ||
    user_role == null
  ) {
    common.formValidate("user_role", res);
    return false;
  }
  if (
    password == "" ||
    !password ||
    password == undefined ||
    password == null
  ) {
    common.formValidate("password", res);
    return false;
  }
  if (status == "" || !status || status == undefined || status == null) {
    common.formValidate("status", res);
    return false;
  }
  var DataFilter = { email: req.body.email };
  var DataMobile = { mobile: req.body.mobile };
  var error = {};
  Admin.find(DataFilter)
    .lean()
    .exec()
    .then((GetFilter) => {
      Admin.find(DataMobile)
        .lean()
        .exec()
        .then((GetMobile) => {
          if (GetFilter.length > 0) {
            error["email"] = "Email already exist";
          }
          if (GetMobile.length > 0) {
            error["mobile"] = "Mobile already exist";
          }
          var errorArray = Object.keys(error).length;
          if (errorArray > 0) {
            return res.status(400).json({
              message: "error",
              data: [error],
              code: 0,
            });
          } else {
            Admin.create(
              {
                username: username.toLowerCase(),
                user_role: user_role,
                email: email,
                mobile: mobile,
                password: password,
                status: status,
                user_type: "admin",
              },
              function (err, Admin) {
                if (err) {
                  res.status(400).json(err);
                } else {
                  res.status(201).json(Admin);
                }
              }
            );
          }
        });
    });
};

module.exports.adminDeleteOne = function (req, res) {
  var AdminId = req.body._id;
  Admin.findByIdAndRemove(AdminId).exec(function (err, location) {
    if (err) {
      res.status(404).json(err);
    } else {
      res.status(200).json({ message: "deleted succesfully" });
      return;
    }
  });
};

module.exports.updateAdmin = function (req, res) {
  var username = req.body.username;
  var user_role = req.body.user_role;
  var email = req.body.email;
  var mobile = req.body.mobile;
  var password = req.body.password;
  var status = req.body.status;
  var user_type = req.body.user_type;
  var _id = req.body._id;

  if (_id == "" || !_id || _id == undefined || _id == null) {
    common.formValidate("_id", res);
    return false;
  }
  if (
    username == "" ||
    !username ||
    username == undefined ||
    username == null
  ) {
    common.formValidate("username", res);
    return false;
  }
  if (email == "" || !email || email == undefined || email == null) {
    common.formValidate("email", res);
    return false;
  }
  if (mobile == "" || !mobile || mobile == undefined || mobile == null) {
    common.formValidate("mobile", res);
    return false;
  }
  if (
    user_role == "" ||
    !user_role ||
    user_role == undefined ||
    user_role == null
  ) {
    common.formValidate("user_role", res);
    return false;
  }
  // if (status == "" || !status || status == undefined || status == null) {
  //   common.formValidate("status", res);
  //   return false;
  // }

  var newvalues = {
    username: username,
    email: email,
    mobile: mobile,
    user_role: user_role,
    status: status,
    password: req.body.password,
  };
  var DataFilter = { email: req.body.email };
  var DataMobile = { mobile: req.body.mobile };
  var error = {};

  Admin.find(DataFilter)
    .lean()
    .exec()
    .then((GetFilter) => {
      Admin.find(DataMobile)
        .lean()
        .exec()
        .then((GetMobile) => {
          if (GetFilter.length > 0) {
            if (GetFilter[0]._id != _id) {
              error["email"] = "email already exist";
            } else {
              console.log("else");
            }
          }

          if (GetMobile.length > 0) {
            if (GetMobile[0]._id != _id) {
              error["mobile"] = "mobile already exist";
            }
          }

          var errorArray = Object.keys(error).length;
          if (errorArray > 0) {
            return res.status(400).json({
              message: "error",
              data: [error],
              code: 0,
            });
          } else {
            Admin.update({ _id: _id }, { $set: newvalues }, function (
              err,
              data
            ) {
              if (err) {
                res.status(500).json({ message: "", data: err });
              } else {
                Admin.findOne({ _id: _id }).exec(function (err, user) {
                  res
                    .status(200)
                    .json({ message: "admin updated!", data: user, code: 1 });
                  return;
                });
              }
            });
          }
        });
    });
};

module.exports.ForgetPassword = async function (req, res) {
  var email = req.body.email.trim();
  if (!email) {
      return res
      .status(404)
      .json({ message: "Please send the email!" });
  }

  var user = await Admin.findOne({ email: email, status: true })
  if (!user){
      return res
      .status(404)
      .json({ message: "invalid email !" });
  }
  const pageLink = `https://admin.seacatchindia.com/reset-password/${user._id}`;
  const currentTime = new Date();
  const newTime = new Date(currentTime.getTime() + 10 * 60 * 1000); // Add 10 
  await Admin.findOneAndUpdate({ email: email, forgetPasswordExp: newTime})

  let transporter = nodemailer.createTransport({
    // host: "smtp.mail.us-west-2.awsapps.com",
    host: "",
    port: 587, // Use port 465 for secure SSL connection
    secure: false,
    auth: {
      user: "", // generated ethereal user
      pass: "", // generated ethereal password
    },
  });
//   let hostUrl = settings.weblink.split("/#/")[0];
transporter.sendMail(
  {
    from: '"seacatchindia" <orders@seacatchindia.com>',
    to: `${req.body.email}`,
    bcc: 'info@seacatchindia.com',
    subject: "Recover/Change Your Admin Account Password",
    html: `<p>Dear ${user.username} Ji,</p>\n\n<p>It seems that you have forgotten your admin account password.</p>\n\n<p>It is simple to retrieve in few steps, please Click on the link given below:</p>\n\n<a href="${pageLink}">${pageLink}</a><p></p>\n\n
    <p>Kindly remember or keep your password safe for a hassle-free working experience.</p>\n\n
    <p>Best Regards,</p>
    <p>Team seacatchindia</p>`,
  },
  function (error, response) {
    if (error) {
      MailLogger &&
        MailLogger.info(JSON.stringify(error), "Mail not sent by gmail");
    } else {
      MailLogger &&
        MailLogger.info(JSON.stringify(response), "Mail sent by gmail");
    }
    MailLogger && MailLogger.info("transporter close");
    transporter.close();
  }
);
return res.status(200).json({message:"Link has been sent"});
}

module.exports.UpdatePassword = async function (req, res) {
  var admin_id = req.body.admin_id.trim();;
  var password = req.body.password.trim();
  if(!admin_id || ! password){
      return res
      .status(404)
      .json({ message: "Please send the both key Id and password!" });

  }

  var user = await Admin.findOne({ _id : admin_id, status: true })
  if (!user){
      return
  }
  if (new Date() > user.forgetPasswordExp ){
      return res.status(400).json({
          message: "This Link has been expired, please request again"
      })
  }

  await Admin.findOneAndUpdate({_id: admin_id},{ password: password })
  .lean()
  return res.status(200).json({message:"Your Password has been updated!"})

}
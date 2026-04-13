var express = require("express");
var router = express.Router();

const auth = require("../middlewares/auth.js");
const decrypt= require('../middlewares/decrypt.js')
var multer = require("multer");
const storageForExcel = multer.memoryStorage(); // Store the file in memory
const uploadExcel = multer({ storageForExcel });

const storageForCSV = multer.memoryStorage(); // Store the file in memory
// const uploadCSV = multer({ storage: storageForCSV });

const uploadCSV = multer({
  storage: storageForCSV,
  limits: { fileSize: 800 * 1024 * 1024 } // Adjust the file size limit as needed
});
const useragent = require('express-useragent');
//
var ctrlUsers = require("../controllers/users.controllers.js");
var ctrlProductCategories = require("../controllers/category.controller.js");
var ctrlSizeMaster = require("../controllers/size_master.controller.js");
var ctrlColorMaster = require("../controllers/color_master.controller.js");
var ctrlCouponMaster = require("../controllers/coupon_master.controller.js");
var ctrlVoucherHeadMaster = require("../controllers/voucher_head_master.controller.js");
var ctrlStockMaster = require("../controllers/stock_master.controller.js");
var ctrlSupplierMaster = require("../controllers/supplier_master.controller.js");
var ctrlProduct = require("../controllers/productOld.controller.js");
var ctrlOrder = require("../controllers/orders.controller.js");
var ctrlCron = require("../controllers/cron.controller.js");
var ctrlReport = require("../controllers/report_summary.controller.js");
var ctrlBanner = require("../controllers/banner.controller");
var ctrlSlide = require("../controllers/slides.controller");
var ctrlPayment = require("../controllers/payment.controller");
var ctrlPaymentOptions = require("../controllers/payment_options.controller");
var ctrlSMSGateway = require("../controllers/sms_gateways.controller");
var ctrlUserAddress = require("../controllers/userAddress.controller");
var ctrlBlog = require("../controllers/blog.controller");
var ctrlFeedback = require("../controllers/feedback.controller");
var ctrlAdmin = require("../controllers/adminLogin.controllers");
var ctrlNewsletter = require("../controllers/newsletter.controller");
var ctrlAttributeGroup = require("../controllers/attribute_group.controller");
var ctrlAttribute = require("../controllers/attribute.controller");
var ctrlAccountHead = require("../controllers/account_head.controller");
var ctrlRegion = require("../controllers/region.controller");
var ctrlMeasure = require("../controllers/unit_measurement.controller");
var ctrlRole = require("../controllers/role.controller");
var ctrlRoleModule = require("../controllers/role_modules.controller");
var ctrlBlogCat = require("../controllers/blog_category.controller");
var ctrlTax = require("../controllers/tax.controller");
var ctrlInventory = require("../controllers/inventoryOld.controller.js");
var ctrlAddTocart = require("../controllers/addtocartOld.controller.js");
var ctrlFAQ = require("../controllers/faq.controller");
var ctrlBooking = require("../controllers/booking.controller");
var voucherInventory = require("../controllers/voucherInventory.controller");
var ctrlDriver = require("../controllers/drivers.controller");
var ctrlAutoAssign = require("../controllers/auto-assignment");
var ctrlSetting = require("../controllers/setting.controller");
var ctrlStoreheySetting = require("../controllers/storeheysetting.controller");
var ctrlSubscription = require("../controllers/subscription.controller");
var ctrlLoyality = require("../controllers/loyality_program.controller");
var ctrlWallet = require("../controllers/wallet.controller");
var ctrlCompany = require("../controllers/company.controller");
var ctrlPincode = require("../controllers/pincode.controller");
var ctrlOnOff = require("../controllers/email_sms_on_off.controller");
var EmailDynamic = require("../controllers/emailTemplate.controller");
var ctrlPages = require("../controllers/pages.controller");
var ctrlRR = require("../controllers/ratingreviews.controller");
var ctrlDriverPincode = require("../controllers/DriversPincode");
var ctrlPincodes = require("../controllers/pincodes.controller.js");
var ctrlAddToCartGuest = require("../controllers/addtocart.controller.js");
var ctrlVendors = require("../controllers/vendors.controller.js");
var ctrlProductfi = require("../controllers/product.controller.js");
var ctrlInventoryfi = require("../controllers/inventory.controller.js");
var ctrlPayout = require("../controllers/payout.controller.js");
var ctrlTickets= require('../controllers/ticket.controller.js')
var ctrlUpdateMonitor= require('../controllers/update_monitor.controller.js')
var ctrlHomePage= require('../controllers/home_page.controller.js')
var ctrlReminder= require('../controllers/reminder.controller.js')
var ctrlAnalytics= require('../controllers/analytics.controller.js')
var ctrlMaintenance= require('../controllers/maintenance.controller.js')
var menuController= require ('../controllers/menu.controller.js')
var ctrlUserMigration= require('../controllers/userMigration.controller.js')
var ctrlMagentoBookings= require('../controllers/magento_bookings.controller.js')

// var ctrlTest = require("../controllers/test.controller.js");

const { AvailableAddOnContext } = require("twilio/lib/rest/preview/marketplace/availableAddOn.js");

const rateLimit = require('express-rate-limit');
const { ipInfo } = require("../controllers/ipinfo.js");

const limiter2 = rateLimit({
  windowMs: 1000, // 1 second
  max: 2, // 2 requests per second
  message: 'Too many requests, please try again later.',
});

const limiter5 = rateLimit({
  windowMs: 1000, // 1 second
  max: 10, // 2 requests per second
  message: 'Too many requests, please try again later.',
});
// var ctrlWhastsapp = require("../controllers/whatsapp.controller");
// router
//   .route('/paynow')
//   .post(ctrlUsers.paynow);

// router
//   .route('/callback')
//   .post(ctrlUsers.callback)
// router.route("/UserMigration").post(auth.authenticateAdmin, uploadExcel.array('excel', 4), ctrlUserMigration.UploadUserData);
// Specify the fields you expect
const expectedFields = [
  { name: 'customerData', maxCount: 1 },
  { name: 'billingData', maxCount: 1 },
  { name: 'shippingData', maxCount: 1 }
];

//excel
// router.route("/UserMigration").post(auth.authenticateAdmin, uploadExcel.fields(expectedFields), ctrlUserMigration.UploadUserData);

//csv
router
  .route("/UserMigration")
  .post(auth.authenticateAdmin, uploadCSV.fields(expectedFields), ctrlUserMigration.UploadUserData);

  router
  .route("/UploadOnlyUserData")
  .post(auth.authenticateAdmin, uploadCSV.fields(expectedFields), ctrlUserMigration.UploadOnlyUserData);


  
  router
  .route("/OrderAddressMigration")
  .post(auth.authenticateAdmin, uploadCSV.fields([{ name: 'billingData', maxCount: 1 }]), ctrlUserMigration.UploadOderAddresses);

  router
  .route("/UserAddressMigration")
  .post(auth.authenticateAdmin, uploadCSV.fields(expectedFields), ctrlUserMigration.UploadOnlyUserAddresses);


  
//excel
// router.route("/BookingMigration").post(auth.authenticateAdmin, uploadExcel.fields([{ name: 'bookingData', maxCount: 1 }]), ctrlMagentoBookings.UploadBookingsData);
//csv
router.route("/BookingMigration").post(auth.authenticateAdmin, uploadCSV.fields([{ name: 'bookingData', maxCount: 1 }]), ctrlMagentoBookings.UploadBookingsData);
router.route("/UploadBookingsFixedTimeData").post(auth.authenticateAdmin, uploadCSV.fields([{ name: 'bookingData', maxCount: 1 }]), ctrlMagentoBookings.UploadBookingsFixedTimeData);

router.route("/oldBoookingData/getAll").post(auth.authenticateAdmin, ctrlMagentoBookings.getAll);
router.route("/user/oldBoookingData/getAll").post(auth.authenticateUser, ctrlMagentoBookings.getbyUser);
router.route("/DriverPincode/add").post(ctrlDriverPincode.AddOne);
router.route("/DriverPincode/get").get(ctrlDriverPincode.CSVGet);

// router.route("/ratingreviews/add").post(ctrlRR.AddOne);
router.route("/ratingreviews/add").post(limiter5, auth.authenticateUser, ctrlRR.AddOne);
router.route("/ratingreviews/GetAll").post(limiter5, ctrlRR.GetAll);
router.route("/ratingreviews/update").post(limiter5, auth.authenticateAdmin, ctrlRR.Update);


// email dynamic api
router.route("/emailTemp/addMany").post(EmailDynamic.addMany);
router.route("/emailTemp/add").post(EmailDynamic.AddOne);
router.route("/emailTemp/all").post(EmailDynamic.GetAll);
router.route("/emailTemp/one").post(EmailDynamic.GetOne);
router.route("/emailTemp/active/one").post(EmailDynamic.GetActiveOne);
router.route("/emailTemp/update").post(EmailDynamic.Update);
router.route("/emailTemp/delete").post(EmailDynamic.DeleteOne);

router.route("/admin/page/AddOne").post(ctrlPages.AddOne);
router.route("/admin/page/GetAll").post(ctrlPages.GetAll);
router.route("/admin/page/GetOne").post(ctrlPages.GetOne);
router.route("/admin/page/GetActiveOne").post(ctrlPages.GetActiveOne);
router.route("/admin/page/UpdateOne").post(ctrlPages.UpdateOne);
router.route("/admin/page/DeleteOne").post(ctrlPages.DeleteOne);

// User route
router.route("/users").post(ctrlUsers.usersAddOne);
router.route("/subscribe/toggle/status").post(ctrlUsers.subscribeToggleStatus);
router.route("/subscribe/toggle/status/get").post(ctrlUsers.subscribeToggleStatusGet);
router.route("/admin/usersGetAllActive").get(auth.authenticateAdmin, ctrlUsers.usersGetAllActive);
router.route("/admin/usersGetAllActive2").get(auth.authenticateAdmin, ctrlUsers.usersGetAllActive2);


router.route("/admin/usersGetAll").post(auth.authenticateAdmin, ctrlUsers.usersGetAll);
router.route("/admin/AdminUsersGetAll").post(auth.authenticateAdmin, ctrlUsers.AdminUsersGetAll);
router.route("/admin/getAllUsersBrief").get(auth.authenticateAdmin, ctrlUsers.getAllUsersBrief);

router.route("/admin/usersDeleteOne").post(auth.authenticateAdmin, ctrlUsers.usersDeleteOne);
router.route("/admin/checkUserCartId").get(auth.authenticateAdmin, ctrlUsers.checkUserCartId);
router.route("/admin/DownloadCustomersCsv").post(auth.authenticateAdmin, ctrlUsers.downloadCustomerCsv);

router.route("/usersGetOne").get(auth.authenticateUser, ctrlUsers.usersGetOne);
router.route("/admin/usersGetOne").post(auth.authenticateAdmin, ctrlUsers.admin_usersGetOne);

router.route("/userUpdate").post(limiter5, auth.authenticateUser, ctrlUsers.userUpdate);
router.route("/userUpdateMobile").post(limiter5, auth.authenticateUser, ctrlUsers.userUpdateMobile);

router.route("/updateCustomers").post( ctrlUsers.updateCustomers);


router.route("/admin/userCreateByAdmin").post(auth.authenticateAdmin, ctrlUsers.userCreateByAdmin);

router.route("/admin/userUpdateByAdmin").post(auth.authenticateAdmin, ctrlUsers.userUpdateByAdmin);

router.route("/userLogin").post(limiter5, ctrlUsers.userLogin);

// router
//   .route('/ProductThresholdMail')
//   .get(ctrlReport.ProductThresholdMail)
router.route("/userImport").get(ctrlReport.userImport);
router.route("/admin/LastMonthsaleSummary").get(auth.authenticateAdmin, ctrlReport.LastMonthsaleSummary);
router.route("/admin/TopTenCustomer").get(auth.authenticateAdmin, ctrlReport.TopTenCustomer);

router.route("/TopTenProductsOfUser").post(auth.authenticateUser, ctrlReport.TopTenProductsOfUser);
router.route("/admin/TopTenProductsOfUser").post(auth.authenticateAdmin, ctrlReport.TopTenProductsOfUserForAdmin);

router.route("/admin/DailySaleReport").post(auth.authenticateAdmin, ctrlReport.DailySaleReport);
router.route("/admin/TotalSaleReport").get(auth.authenticateAdmin, ctrlReport.TotalSaleReport);

router.route("/admin/dashboard-counts").get(auth.authenticateAdmin, ctrlReport.getDashboardCounts);
router.route("/admin/analytics-dashboard").post(ctrlReport.getAnalyticsDashboard);

router.route("/TopTenBestSellerProducts").get(ctrlReport.TopTenBestSellerProducts);
router.route("/admin/TopTenBestSellerProducts").get(auth.authenticateAdmin, ctrlReport.TopTenBestSellerProducts);

router.route("/admin/TopFiveBestSellerCategory").get(auth.authenticateAdmin, ctrlReport.TopFiveBestSellerCategory);

// router.route("/ItemConsolidated").post(ctrlReport.ItemConsolidated);

// router.route("/CSVItemConsolidated").post(ctrlReport.CSVItemConsolidated);

// router.route("/OrderWiseReport").post(ctrlReport.OrderWiseReport);

// router
//     .route("/CSVReportOrderWiseReport")
//     .post(ctrlReport.CSVReportOrderWiseReport);

// router.route("/OrderWiseSalesSummery").post(ctrlReport.OrderWiseSalesSummery);

// router
//     .route("/CSVReportOrderWiseSalesSummery")
//     .post(ctrlReport.CSVReportOrderWiseSalesSummery);

// router.route("/CustomerDataReport").post(ctrlReport.CustomerDataReport);

// router.route("/CSVCustomerDataReport").post(ctrlReport.CSVCustomerDataReport);

router.route("/admin/CSVReportGenrate").post(auth.authenticateAdmin, ctrlReport.CSVReportGenrate);

router.route("/admin/CSVReportListing").post(auth.authenticateAdmin, ctrlReport.CSVReportListing);

// Product category route
router
  .route("/admin/product_category")
  .get(auth.authenticateAdmin, ctrlProductCategories.GetAllHierarchy)
  .post(auth.authenticateAdmin, ctrlProductCategories.AddOne);
  router
  .route("/admin/product_category/all")
  .get(auth.authenticateAdmin, ctrlProductCategories.GetAll)
  router
  .route("/product_category/parent_cat")
  .get(limiter5, ctrlProductCategories.GetOnlyParentCategory)
  router
  .route("/product_category/cat_by_slug")
  .post(limiter5, ctrlProductCategories.getCatBySlug)
  router
  .route("/user/product_category/hierarchy")
  .get(limiter5, ctrlProductCategories.GetAllHierarchyForUser)
  
  router.route("/admin/menu/add").post(auth.authenticateAdmin, menuController.addCategoryInMenu)
  
  router.route("/admin/menu/remove").post(auth.authenticateAdmin, menuController.removeCategoryFromMenu)
router.route("/admin/product_category/update").post(ctrlProductCategories.Update);

router.route("/admin/product_category/GetAll").post(auth.authenticateAdmin, ctrlProductCategories.GetAll);

router.route("/admin/deleteAllCategory").post(auth.authenticateAdmin, ctrlProductCategories.deleteCategory);
router.route("/admin/updateCategoryStatus").post(auth.authenticateAdmin, ctrlProductCategories.updateCategoryStatus);

// Size master route
router.route("/size_master").get(ctrlSizeMaster.GetAll).post(ctrlSizeMaster.AddOne).put(ctrlSizeMaster.Update);

router.route("/size_master/active").get(ctrlSizeMaster.GetAllActive);

router.route("/size_master/:Id").get(ctrlSizeMaster.GetOne).delete(ctrlSizeMaster.DeleteOne);

// color master route
router.route("/color_master").get(ctrlColorMaster.GetAll).post(ctrlColorMaster.AddOne).put(ctrlColorMaster.Update);

router.route("/color_master/active").get(ctrlColorMaster.GetAllActive);

router.route("/color_master/:Id").get(ctrlColorMaster.GetOne).delete(ctrlColorMaster.DeleteOne);

// voucher head master route here ctrlVoucherHeadMaster
router.route("/voucher_head_master").get(ctrlVoucherHeadMaster.GetAll).post(ctrlVoucherHeadMaster.AddOne).put(ctrlVoucherHeadMaster.Update);

router.route("/voucher_head_master/active").get(ctrlVoucherHeadMaster.GetAllActive);

router.route("/voucher_head_master/:Id").get(ctrlVoucherHeadMaster.GetOne).delete(ctrlVoucherHeadMaster.DeleteOne);

// coupon master route here ctrlCouponMaster
router.route("/admin/coupon_master").post(auth.authenticateAdmin, ctrlCouponMaster.AddOne);

router.route("/admin/update/coupon_master").post(auth.authenticateAdmin, ctrlCouponMaster.Update);

router.route("/admin/getAll/coupon_master").post(auth.authenticateAdmin, ctrlCouponMaster.GetAll);
router.route("/admin/downloadCoupons").post(auth.authenticateAdmin, ctrlCouponMaster.DownloadCouponCsv);

router.route("/GetCouponByCode").post(ctrlCouponMaster.GetCouponByCode);

router.route("/coupons/getAllForHomePage").get(ctrlCouponMaster.getAllCatelogTrue);

router.route("/coupon_master/active").get(ctrlCouponMaster.GetAllActive);

router.route("/coupon_master/:Id").get(ctrlCouponMaster.GetOne);

router.route("/admin/coupon_master_delete").post(ctrlCouponMaster.DeleteOne);

router.route("/apply_coupon").post(ctrlCouponMaster.applyCoupon);

router.route("/apply_coupon").put(ctrlCouponMaster.applyCoupon);

// stock master route here ctrlStockMaster
router.route("/stock_master").get(ctrlStockMaster.GetAll).post(ctrlStockMaster.AddOne).put(ctrlStockMaster.Update);

router.route("/stock_master/active").get(ctrlStockMaster.GetAllActive);

router.route("/stock_master/:Id").get(ctrlStockMaster.GetOne).delete(ctrlStockMaster.DeleteOne);

router.route("/stock_count").get(ctrlStockMaster.StockCount);

router.route("/get_last_voucher_no").get(ctrlStockMaster.GetVoucherNo);

router.route("/stock_master_no_available_qty").get(ctrlStockMaster.GetAllNoqty);

router.route("/stock_master_no_available_qty_count").get(ctrlStockMaster.GetAllNoqtyCount);

router.route("/stock_approved_byadmin").put(ctrlStockMaster.stockApproved);

// product route here ctrlProduct
router.route("/productbystock/:Id").get(ctrlProduct.GetAllByStock);

router.route("/admin/product").get(auth.authenticateAdmin, ctrlProduct.GetAll).post(auth.authenticateAdmin, ctrlProduct.AddOne);

router.route("/admin/update/product").post(auth.authenticateAdmin, ctrlProduct.UpdateProduct);
router.route("/admin/duplicateProduct").post(auth.authenticateAdmin, ctrlProduct.DuplicateProduct);

router.route("/admin/getAll/product").post(ctrlProduct.GetAll);

router.route("/admin/updatePriority").post(ctrlProduct.editPriority);

router.route("/admin/getAllForPriority").post(ctrlProduct.getAllForPriority);

router.route("/addProduct").post(auth.authenticateAdmin, ctrlProduct.AddOne);

router.route("/updateProductStatus").post(ctrlProduct.updateProductStatus);
router.route("/updateProductShowStatus").post(ctrlProduct.updateProductShowStatus);
router.route("/admin/updateFarmPickUpStatus").post(auth.authenticateAdmin, ctrlProduct.updateFarmPickUpStatus);
router.route("/admin/updateSameDayDlvryStatus").post(auth.authenticateAdmin, ctrlProduct.updateSameDayDlvryStatus);
router.route("/admn/updatBulkProducts").post(auth.authenticateAdmin, ctrlProduct.updatBulkProducts);
router.route("/admn/bulkActive").post(auth.authenticateAdmin, ctrlProduct.bulkActive);
router.route("/admn/bulkDraft").post(auth.authenticateAdmin, ctrlProduct.bulkDraft);


router.route("/admin/product/active").get(auth.authenticateAdmin, ctrlProduct.GetAllActive);

router.route("/admin/product/allActiveProducts").get(auth.authenticateAdmin, ctrlProduct.getAllActiveProducts);

router.route("/admin/product/inInventory").get(auth.authenticateAdmin, ctrlProduct.getAllProductsInInventory);

router.route("/admin/product/forHome/byregion/").post(auth.authenticateAdmin, ctrlProduct.GetAllActiveProductByregion);
router.route("/admin/product/forAdmin/byregion/").post(auth.authenticateAdmin, ctrlProduct.GetAllActiveProductBriefByregion);

router.route("/GetProductByregionAndProductId").post(ctrlProduct.GetProductByregionAndProductId);
router.route("/admin/product/delete").post(auth.authenticateAdmin, ctrlProduct.DeleteOne);

router.route("/admin/product/:Id").get(auth.authenticateAdmin, ctrlProduct.GetOne).delete(auth.authenticateAdmin, ctrlProduct.DeleteOne);
router.route("/conf/admin/product/:Id").get(auth.authenticateAdmin, ctrlProduct.GetOne2).delete(auth.authenticateAdmin, ctrlProduct.DeleteOne);


router.route("/admin/getConProductByRegion").post(auth.authenticateAdmin, ctrlProduct.checkVariantByRegion);

router.route("/admin/FilterProducts").post(auth.authenticateAdmin, ctrlProduct.FilterProducts);

router.route("/searchProduct").post(ctrlProduct.searchProduct);
router.route("/searchProduct2").post(ctrlProduct.searchProduct2);

router.route("/filterVariantsByAttributes").post(ctrlProduct.filterVariantsByAttributes);

// orders route here ctrlOrder
router.route("/create_order").post(ctrlOrder.AddOne);

router.route("/orders").get(ctrlOrder.GetAll);

router.route("/orders/:Id").get(ctrlOrder.GetOne);

router.route("/order_count").get(ctrlOrder.orderCount);

router.route("/updateOrder").post(ctrlOrder.Update);

// supplier master route here
router.route("/admin/supplier_master").get(auth.authenticateAdmin, ctrlSupplierMaster.GetAll).post(auth.authenticateAdmin, ctrlSupplierMaster.AddOne);

router.route("/admin/update/supplier_master").post(auth.authenticateAdmin, ctrlSupplierMaster.Update);

router.route("/admin/get/supplier_master").post(auth.authenticateAdmin, ctrlSupplierMaster.GetAll);

router.route("/supplier_master/active").get(ctrlSupplierMaster.GetAllActive);

router.route("/admin/GetInvoiceDueDate").post(auth.authenticateAdmin, ctrlSupplierMaster.GetInvoiceDueDate);

router.route("/supplier_master/:Id").get(ctrlSupplierMaster.GetOne);

router.route("/admin/supplier_master_delete").post(ctrlSupplierMaster.DeleteOne);

// All cron routes here
router.route("/shoot-email-for-available-qty").get(ctrlCron.shootEmailForAvailableQty);

// All reports routes here
router.route("/get_reports").get(ctrlReport.GetAll);

router.route("/filter_reports").put(ctrlReport.searchGetAll);

router.route("/ledger_reports").put(ctrlReport.searchLedgers);

// Banner route
router.route("/admin/getAllBanner").get(auth.authenticateAdmin, ctrlBanner.GetAll);

router.route("/admin/createBanner").post(auth.authenticateAdmin, ctrlBanner.AddOne);

router.route("/admin/updateBanner").post(auth.authenticateAdmin, ctrlBanner.Update);

router.route("/getActiveBanner").get(ctrlBanner.GetAllActive);

router.route("/admin/deleteBanner").post(auth.authenticateAdmin, ctrlBanner.DeleteOne);

// Slide route
router.route("/getAllSlide").post(ctrlSlide.GetAll);

router.route("/admin/getAllSlide").post(auth.authenticateAdmin, ctrlSlide.GetAll);

router.route("/admin/createSlide").post(auth.authenticateAdmin, ctrlSlide.AddOne);

router.route("/admin/updateSlide").post(auth.authenticateAdmin, ctrlSlide.Update);

router.route("/getActiveSlide").get(ctrlSlide.GetAllActive);

router.route("/admin/deleteSlide").post(auth.authenticateAdmin, ctrlSlide.DeleteOne);

//payment data

router.route("/addPaymentDetail").post(ctrlPayment.addPaymentDetail);

router.route("/getAllPayments").get(ctrlPayment.getAllPayments);

router.route("/getOnePayment").post(ctrlPayment.getOnePayment);

router.route("/completePayment").post(ctrlPayment.completePayment);

router.route("/admin/updateOrderStatus").post(auth.authenticateAdmin, ctrlPayment.UpdateStatus);

router.route("/getUserOrders").post(ctrlPayment.getUserOrders);

router.route("/filterPayment").post(ctrlPayment.filterPayment);

router.route("/GetCategorySubCat").post(ctrlProductCategories.GetCategorySubCat);
router.route("/category/GetAllActive").get(ctrlProductCategories.GetAllActive);

router.route("/getAllDescendantCategories").post(ctrlProductCategories.getAllDescendantCategories);

router.route("/getUserTotalPayment").post(ctrlPayment.getUserTotalPayment);

// user auth

router.route("/signup").post(limiter5,ctrlUsers.SignUp);
router.route("/login").post(limiter5,ctrlUsers.Login);
router.route("/changePassword").post(limiter5, auth.authenticateUser,ctrlUsers.changePassword);
router.route("/user/ForgetPassword").post(limiter5, ctrlUsers.ForgetPassword);
router.route("/user/UpdateForgetPassword").post(limiter5, ctrlUsers.UpdateForgetPassword);


router.route("/mobileSignUp").post(ctrlUsers.mobileSignUp);
router.route("/deleteAccount").post(auth.authenticateUser,ctrlUsers.deleteAccount);

router.route("/createUserWhileSignup").post(ctrlUsers.createUserWhileSignup);

router.route("/userUpdate").post(limiter5, ctrlUsers.userUpdate);

router.route("/userMobileVerification").post(ctrlUsers.userMobileVerification);

router.route("/resendOtp").post(ctrlUsers.resendOtp);

router.route("/updateMobile").post(ctrlUsers.updateMobile);

// payment keys
router.route("/admin/payment/gateway/add").post(auth.authenticateAdmin, ctrlPaymentOptions.Add);
router.route("/admin/payment/gateway/update").post(auth.authenticateAdmin, ctrlPaymentOptions.Update);
router.route("/admin/payment/gateway/getAll").get(auth.authenticateAdmin, ctrlPaymentOptions.GetAll);

router.route("/payment/gateway/getAllActive").get(ctrlPaymentOptions.GetAll);

router.route("/admin/payment/gateway/getOne").get(auth.authenticateAdmin, ctrlPaymentOptions.GetOne);
router.route("/admin/payment/gateway/delete").post(auth.authenticateAdmin, ctrlPaymentOptions.DeleteOne);

// sms api
router.route("/admin/sms/gateway/add").post(ctrlSMSGateway.Add);
router.route("/admin/sms/gateway/update").post(ctrlSMSGateway.Update);
router.route("/admin/sms/gateway/getAll").get(ctrlSMSGateway.GetAll);
router.route("/admin/sms/gateway/getOne").get(ctrlSMSGateway.GetOne);
router.route("/admin/sms/gateway/delete").post(ctrlSMSGateway.DeleteOne);

// user address

router.route("/getUserAddress").get( limiter5, auth.authenticateUser, ctrlUserAddress.GetUserAddress);
router.route("/admin/getUserAddress").post(auth.authenticateAdmin, ctrlUserAddress.admin_GetUserAddress);

router.route("/addUserAddress").post( limiter5, ctrlUserAddress.AddOne);
router.route("/admin/addUserAddress").post(auth.authenticateAdmin, ctrlUserAddress.admin_AddOne);
router.route("/uploadCustumerData").post(ctrlUserAddress.uploadCustumerData);

router.route("/admin/deleteUserAddress").post(auth.authenticateAdmin, ctrlUserAddress.DeleteOne);
router.route("/deleteUserAddress").post(auth.authenticateUser, ctrlUserAddress.DeleteOne);

router.route("/updateUserAddress").post( limiter5, ctrlUserAddress.Update);
router.route("/admin/updateUserAddress").post(auth.authenticateAdmin, ctrlUserAddress.admin_Update);

// blogs

router.route("/admin/getAllBlog").get(auth.authenticateAdmin, ctrlBlog.GetAll);
router.route("/getAllBlog").get(ctrlBlog.GetAll2);


router.route("/admin/getAllBlog").post(auth.authenticateAdmin, ctrlBlog.GetAll);

router.route("/SearchBlog").post(ctrlBlog.SearchBlog);

router.route("/LatestFiveBlogs").get(ctrlBlog.LatestFiveBlogs);

router.route("/getOneBlog").post(ctrlBlog.GetOne);

router.route("/admin/addBlog").post(auth.authenticateAdmin, ctrlBlog.AddOne);

router.route("/admin/deleteBlog").post(auth.authenticateAdmin, ctrlBlog.DeleteOne);

router.route("/admin/updateBlog").post(auth.authenticateAdmin, ctrlBlog.Update);

// Feedbacks

router.route("/admin/getAllFeedback").post(auth.authenticateAdmin, ctrlFeedback.GetAll);
router.route("/admin/GetAllFeedbackDownloadCSV").post(auth.authenticateAdmin, ctrlFeedback.GetAllDownloadCSV);


router.route("/addFeedback").post(ctrlFeedback.AddOne);

router.route("/admin/deleteFeedback").post(auth.authenticateAdmin, ctrlFeedback.DeleteOne);

router.route("/updateFeedback").post(auth.authenticateAdmin, ctrlFeedback.Update);

//adminLogin

router.route("/admin/adminAddOne").post(ctrlAdmin.adminAddOne);

router.route("/adminLogin").post(ctrlAdmin.adminLogin);

router.route("/admin/adminGetAll").post(auth.authenticateAdmin, ctrlAdmin.adminGetAll);

router.route("/admin/adminDeleteOne").post(auth.authenticateAdmin, ctrlAdmin.adminDeleteOne);

router.route("/admin/updateAdmin").post(auth.authenticateAdmin, ctrlAdmin.updateAdmin);

router.route("/admin/adminGetAll_for_sales_person").post(ctrlAdmin.adminGetAll_for_sales_person);

// newsletter

router.route("/addNewsletter").post(ctrlNewsletter.AddOne);

router.route("/getAllNewsletter").post(ctrlNewsletter.GetAll);

router.route("/deleteNewsletter").post(ctrlNewsletter.DeleteOne);

//account head api
router.route("/getAccountHead").post(ctrlAccountHead.GetAll);

router.route("/addAccountHead").post(ctrlAccountHead.AddOne);

router.route("/deleteAccountHead").post(ctrlAccountHead.DeleteOne);

router.route("/updateAccountHead").post(ctrlAccountHead.Update);

// Attribute Groups
router.route("/admin/attributeGroups/getAll").post(auth.authenticateAdmin, ctrlAttributeGroup.GetAll);

router.route("/admin/attributeGroups/add").post(auth.authenticateAdmin, ctrlAttributeGroup.AddOne);

router.route("/admin/attributeGroups/delete").post(auth.authenticateAdmin, ctrlAttributeGroup.DeleteOne);

router.route("/admin/attributeGroups/update").post(auth.authenticateAdmin, ctrlAttributeGroup.UpdateOne);

router.route("/admin/attributeGroups/getAllActive").post(auth.authenticateAdmin, ctrlAttributeGroup.GetAllActive);

// Attributes
router.route("/admin/attributes/getAll").post(auth.authenticateAdmin, ctrlAttribute.GetAll);

router.route("/admin/attributes/add").post(auth.authenticateAdmin, ctrlAttribute.AddOne);

router.route("/admin/attributes/delete").post(auth.authenticateAdmin, ctrlAttribute.DeleteOne);

router.route("/admin/attributes/update").post(auth.authenticateAdmin, ctrlAttribute.Update);

router.route("/admin/attributes/getAllActive").post(ctrlAttribute.GetAllActive);

router.route("/admin/getAttributesInSingleGroup").get(auth.authenticateAdmin, ctrlAttribute.GetAttributesInSingleGroup);

//region
router.route("/admin/getRegion").post(ctrlRegion.GetAll);

router.route("/GetAllCity").get(ctrlRegion.GetAllCity);

router.route("/admin/GetAllCity").get(auth.authenticateAdmin, ctrlRegion.GetAllCity);

router.route("/admin/addRegion").post(auth.authenticateAdmin, ctrlRegion.AddOne);

router.route("/admin/deleteRegion").post(auth.authenticateAdmin, ctrlRegion.DeleteOne);

router.route("/admin/updateRegion").post(auth.authenticateAdmin, ctrlRegion.Update);

router.route("/GetAllActiveRegion").get(ctrlRegion.GetAllActive);

router.route("/admin/GetAllActiveRegion").get(auth.authenticateAdmin, ctrlRegion.GetAllActive);
//tax
router.route("/admin/getTax").post(auth.authenticateAdmin, ctrlTax.GetAll);
router.route("/admin/getTax/active").get(auth.authenticateAdmin, ctrlTax.GetAllActive);

router.route("/admin/addTax").post(auth.authenticateAdmin, ctrlTax.AddOne);

router.route("/admin/deleteTax").post(auth.authenticateAdmin, ctrlTax.DeleteOne);

router.route("/admin/updateTax").post(auth.authenticateAdmin, ctrlTax.Update);

// ctrlMeasure
router.route("/admin/getUnitMeasurement").post(auth.authenticateAdmin, ctrlMeasure.GetAll);

router.route("/admin/addUnitMeasurement").post(auth.authenticateAdmin, ctrlMeasure.AddOne);

router.route("/admin/deleteUnitMeasurement").post(auth.authenticateAdmin, ctrlMeasure.DeleteOne);

router.route("/admin/updateUnitMeasurement").post(auth.authenticateAdmin, ctrlMeasure.Update);

router.route("/admin/GetAllActiveUnitMeasurement").get(auth.authenticateAdmin, ctrlMeasure.GetAllActive);

// role
router.route("/admin/getAllRole").post( ctrlRole.GetAll);

router.route("/admin/addRole").post(ctrlRole.AddOne);

router.route("/admin/deleteRole").post(auth.authenticateAdmin, ctrlRole.DeleteOne);

router.route("/admin/updateRole").post(auth.authenticateAdmin, ctrlRole.Update);

// role modules
router.route("/admin/getRoleModules").post( ctrlRoleModule.GetAll);

router.route("/addRoleModules").post(ctrlRoleModule.AddOne);

router.route("/deleteRoleModules").post(ctrlRoleModule.DeleteOne);

router.route("/updateRoleModules").post(ctrlRoleModule.Update);

//blog category 1
router.route("/admin/getBlogCat").post(auth.authenticateAdmin, ctrlBlogCat.GetAll);
// router.route("/getBlogCat").post(ctrlBlogCat.GetAll);


router.route("/GetCategoryBlogs").get(ctrlBlogCat.GetCategoryBlogs);
router.route("/GetCategoryBlogsMobile").get(ctrlBlogCat.GetCategoryBlogsMobile);

router.route("/admin/GetAllBlogByCategory").post(auth.authenticateAdmin, ctrlBlogCat.GetAllBlogByCategory);

router.route("/GetAllBlogByCategory").post(ctrlBlogCat.GetAllBlogByCategory);

router.route("/admin/addBlogCat").post(auth.authenticateAdmin, ctrlBlogCat.AddOne);

router.route("/admin/deleteBlogCat").post(auth.authenticateAdmin, ctrlBlogCat.DeleteOne);

router.route("/admin/updateBlogCat").post(auth.authenticateAdmin, ctrlBlogCat.Update);

router.route("/admin/addInventory").post(auth.authenticateAdmin, ctrlInventory.AddOne);
router.route("/admin/GetNewBillNo").get(auth.authenticateAdmin, ctrlInventory.GetNewBillNo);
router.route("/admin/editInventory").post(auth.authenticateAdmin, ctrlInventory.UpdateOne);
router.route("/admin/generate/supplier_bill").post(auth.authenticateAdmin, ctrlInventory.generateSupplierBill);

router.route("/admin/updateInventoryPaymentByAdmin").post(auth.authenticateAdmin, ctrlInventory.UpdatePaymentStatus);

router.route("/admin/getInventory").post(auth.authenticateAdmin, ctrlInventory.GetAll);

router.route("/admin/GetOneInventory").post(auth.authenticateAdmin, ctrlInventory.GetOneInventory);

router.route("/admin/DeleteOneInventoryItem").post(ctrlInventory.DeleteOneInventoryItem);

router.route("/GetAllInventoryByProduct").post(ctrlInventory.GetAllInventoryByProduct);
router.route("/admin/updateQuantity").post(ctrlInventory.updateQuantity);

router.route("/addtocart").post(ctrlAddTocart.AddOne);

router.route("/update/addtocart").post(ctrlAddTocart.UpdateOne);

// router
//  .route('/add/addtocart')
//  .post(ctrlAddTocart.AddAllItem)

router.route("/get/addtocart/:user_id").get(ctrlAddTocart.GetAll).post(ctrlAddTocart.GetAll);

//variant category 1
router.route("/getFAQ").post(ctrlFAQ.GetAll);

router.route("/getFAQ/active").post(ctrlFAQ.GetAllActive);

router.route("/addFAQ").post(ctrlFAQ.AddOne);

router.route("/deleteFAQ").post(ctrlFAQ.DeleteOne);

router.route("/updateFAQ").post(ctrlFAQ.Update);
router.route("/markPaid").post(ctrlBooking.markPaid);

router.route("/createBooking").post(limiter5, ctrlBooking.createBooking);
router.route("/admin/updateBooking").post(auth.authenticateAdmin, ctrlBooking.updateBookingByAdmin);
router.route("/admin/updatedraftBookingByAdmin").post(auth.authenticateAdmin, ctrlBooking.updatedraftBookingByAdmin);

router.route("/admin/UpdateBalancePaymentStatus").post(auth.authenticateAdmin, ctrlBooking.UpdateBalancePaymentStatus);

router.route("/admin/createBookingFromAdmin").post(auth.authenticateAdmin, ctrlBooking.createBookingFromAdmin);
router.route("/admin/createDraftBookingFromAdmin").post(auth.authenticateAdmin, ctrlBooking.createDraftBookingFromAdmin);
router.route("/admin/placeOrderFromDraft").post(auth.authenticateAdmin, ctrlBooking.placeOrderFromDraft);

router.route("/re-order").post(auth.authenticateUser, ctrlBooking.repeatOrder);

router.route("/admin/getAllBooking").post(auth.authenticateAdmin, ctrlBooking.getAllBooking);
router.route("/admin/getAllDraftBooking").post(auth.authenticateAdmin, ctrlBooking.getAllDraftBooking);


router.route("/admin/getOneBooking").post(auth.authenticateAdmin, ctrlBooking.getOneBooking);
router.route("/admin/getOnedraftBooking").post(auth.authenticateAdmin, ctrlBooking.getOnedraftBooking);


router.route("/getUserBooking").post(limiter5, auth.authenticateUser, ctrlBooking.getUserBooking);

router.route("/admin/UpdateBookingStatus").post(auth.authenticateAdmin, ctrlBooking.UpdateBookingStatus);
router.route("/admin/BulkUpdateBookingStatus").post(auth.authenticateAdmin, ctrlBooking.BulkUpdateBookingStatus);

router.route("/UpdateDriverDetail").post(ctrlBooking.UpdateDriverDetail);
router.route("/admin/bulk/UpdateDriverDetail").post(auth.authenticateAdmin, ctrlBooking.BulkUpdateDriverDetail);

router.route("/admin/UpdateDeliveryStatus").post(auth.authenticateAdmin, ctrlBooking.UpdateDeliveryStatus);
router.route("/admin/bulk/UpdateDeliveryStatus").post(auth.authenticateAdmin, ctrlBooking.BulkUpdateDeliveryStatus);

router.route("/admin/UpdatePaymentStatus").post(auth.authenticateAdmin, ctrlBooking.UpdatePaymentStatus);

router.route("/admin/getTotalNumberOrder").get(auth.authenticateAdmin, ctrlBooking.getTotalNumberOrder);

router.route("/AcceptFailedOrder").post(ctrlBooking.AcceptFailedOrder);

router.route("/getCustomerManagement").post(ctrlBooking.getCustomerManagement);

router.route("/admin/add/voucherInventory").post(auth.authenticateAdmin, voucherInventory.AddOne);

router.route("/admin/all/voucherInventory").post(auth.authenticateAdmin, voucherInventory.GetAll);

router.route("/one/voucherInventory").post(voucherInventory.GetOne);

//ctrlDriver head api



router.route("/admin/getDriver").post(auth.authenticateAdmin, ctrlDriver.GetAllByAdmin);
router.route("/admin/updateDriver").post(auth.authenticateAdmin, ctrlDriver.UpdateByAdmin);
router.route("/admin/addDriver").post(auth.authenticateAdmin, ctrlDriver.AddOneByAdmin);
router.route("/admin/deleteDriver").post(auth.authenticateAdmin, ctrlDriver.DeleteOne);
router.route("/admin/downloadDriversCsvByAdmin").post(auth.authenticateAdmin, ctrlDriver.DownloadDriverCsv);
router.route("/vendor/getDriver").post(limiter5, auth.authenticateVendor, ctrlDriver.GetAllForVendor);

// router.route("/admin/addDriver").post(auth.authenticateAdmin, ctrlDriver.AddOne);
router.route("/vendor/addDriver").post(limiter5, auth.authenticateVendor, ctrlDriver.AddOne);

router.route("/vendor/updateDriver").post(limiter5, auth.authenticateVendor, ctrlDriver.Update);

// Driver Location Tracking API
router.route("/driver/updateLocation").post(limiter5, ctrlDriver.UpdateLocation);
router.route("/driver/location/:orderId").get(ctrlDriver.GetDriverLocationByOrder);
router.route("/admin/assignDriver").post(auth.authenticateAdmin, ctrlDriver.AssignDriverToOrder);
router.route("/admin/availableDrivers").get(auth.authenticateAdmin, ctrlDriver.GetAvailableDrivers);

// Auto Driver Assignment API
router.route("/admin/autoAssignDriver").post(auth.authenticateAdmin, ctrlAutoAssign.AutoAssignDriver);
router.route("/admin/markDriverAvailable").post(auth.authenticateAdmin, ctrlAutoAssign.MarkDriverAvailable);
router.route("/admin/driverStats").get(auth.authenticateAdmin, ctrlAutoAssign.GetDriverStats);

//setting API
router.route("/getSetting").get(ctrlSetting.GetAll);
router.route("/admin/getSetting").get(auth.authenticateAdmin, ctrlSetting.GetAll);
router.route("/Setting/AddOne").post(ctrlSetting.AddOne);
router.route("/Setting/getAbout").get(ctrlSetting.getAbout);
router.route("/imageUpload").post(ctrlSetting.imageUpload);

router.route("/admin/Setting/addAbout").post(auth.authenticateAdmin, ctrlSetting.addAbout);
router.route("/admin/Setting/getAbout").get(auth.authenticateAdmin, ctrlSetting.getAbout);

router.route("/admin/Setting/addTC").post(auth.authenticateAdmin, ctrlSetting.addTC);

router.route("/Setting/getTC").get(ctrlSetting.getTC);
router.route("/admin/Setting/getTC").get(auth.authenticateAdmin, ctrlSetting.getTC);

router.route("/admin/Setting/addPrivacyPolicy").post(auth.authenticateAdmin, ctrlSetting.addPrivacyPolicy);
router.route("/admin/Setting/getPrivacyPolicy").get(auth.authenticateAdmin, ctrlSetting.getPrivacyPolicy);

router.route("/Setting/getPrivacyPolicy").get(ctrlSetting.getPrivacyPolicy);

router.route("/admin/Setting/UpdateOne").post(auth.authenticateAdmin, ctrlSetting.UpdateOne);

//storehey setting API
router.route("/storehey/getSetting").get(ctrlStoreheySetting.GetAll);
router.route("/admin/storehey/getSetting").get(auth.authenticateAdmin, ctrlStoreheySetting.GetAll);
router.route("/storehey/AddOne").post(ctrlStoreheySetting.AddOne);
router.route("/admin/storehey/UpdateOne").post(auth.authenticateAdmin, ctrlStoreheySetting.UpdateOne);

//Loyality program API start
router.route("/loyality/addProgram").post(ctrlLoyality.addProgram);
router.route("/admin/loyality/updateProgram").post(auth.authenticateAdmin, ctrlLoyality.updateProgram);
router.route("/admin/loyality/getAllPrograms").post(auth.authenticateAdmin, ctrlLoyality.getAllPrograms);
router.route("/admin/loyality/AddPointsToUser").post(auth.authenticateAdmin, ctrlLoyality.AddPointsToUser);
router.route("/loyality/LoyalityHistoryOfAllUser").post(auth.authenticateUser, ctrlLoyality.LoyalityHistoryOfAllUser);
router.route("/admin/loyality/LoyalityHistoryOfAllUser").post(auth.authenticateAdmin, ctrlLoyality.admin_LoyalityHistoryOfAllUser);

router.route("/booking/checkLoyaltyStatus").get(auth.authenticateUser, ctrlBooking.checkLoyaltyStatus);
router.route("/booking/checkRefferalStatus").get(auth.authenticateUser, ctrlBooking.checkRefferalStatus);

// subscription Controller APIs
router.route("/subscription/cancelOne").post(ctrlSubscription.cancelOne);
router.route("/subscription/addOne").post(ctrlSubscription.addOne);
router.route("/subscription/getAll").get(auth.authenticateUser, ctrlSubscription.getAll);
router.route("/admin/subscription/admin-getAll").post(auth.authenticateAdmin, ctrlSubscription.adminGetAll);
router.route("/admin/getTotalNumberSubscriptions").get(auth.authenticateAdmin, ctrlSubscription.getTotalNumberSubscriptions);
router.route("/admin/subscription/UpdateBookingStatus").post(auth.authenticateAdmin, ctrlSubscription.UpdateBookingStatusForSubscriptions);

// Wallet API's
router.route("/wallet/addMoney").post(auth.authenticateUser, ctrlWallet.addMoney);
router.route("/wallet/getUserWalletAmount").get(auth.authenticateUser, ctrlWallet.getUserWalletAmount);
router.route("/admin/wallet/getAllTransactions").post(auth.authenticateAdmin, ctrlWallet.getAllTransactions);
router.route("/wallet/getUserTransactions").post(auth.authenticateUser, ctrlWallet.getUserTransactions);
router.route("/wallet/addMoneyByRozarpay").post(ctrlWallet.addMoneyByRozarpay);

// download invoice api's
router.route("/invoice/generate").post(auth.authenticateUser, ctrlReport.generateInvoice);
router.route("/admin/invoice/generate").post(auth.authenticateAdmin, ctrlReport.generateInvoice);
router.route("/admin/invoice/generateMultiple").post(ctrlReport.generateInvoiceMultiple);
router.route("/admin/invoice/generateMultiple2").post(ctrlReport.generateInvoiceMultiple2);
router.route("/invoice/generateInvoiceFromMail").get(ctrlReport.generateInvoiceFromMail);



// company API's
router.route("/company/addOne").post(ctrlCompany.addOne);
router.route("/admin/company/getAll").get(auth.authenticateAdmin, ctrlCompany.getAll);

router.route("/pincode/add").post(ctrlPincode.AddOne);
router.route("/pincode/all").post(ctrlPincode.GetAll);
router.route("/pincode/CSVGet").get(ctrlPincode.CSVGet);
router.route("/pincode/one").post(ctrlPincode.GetOne);
router.route("/admin/pincodeSetting/one").get(ctrlPincode.GetOnePincodeSetting);
router.route("/admin/pincodeSetting/add").post(ctrlPincode.AddOnePincodeSetting);
router.route("/admin/pincodeSetting/update").post(auth.authenticateAdmin, ctrlPincode.UpdatePincodeSetting);

// Email and SMS enable/disable
router.route("/admin/email_sms_on_off/add").get(ctrlOnOff.addOne);
router.route("/admin/email_sms_on_off/update").post(ctrlOnOff.updateOne);
router.route("/admin/email_sms_on_off/get").get(ctrlOnOff.getOne);

//router.route("/updatealldatabase").post(ctrlBlog.updatealldatabase);
//router.route("/updatealldatabase").post(ctrlBlogCat.updatealldatabase);
router.route("/updatealldatabase").post(ctrlProduct.updatealldatabase);

//products import/export
router.route("/admin/products/exportXls").get(ctrlProduct.exportXls);
router.route("/admin/products/importXls").post(ctrlProduct.importXls);
//products sample import/export
router.route("/admin/products/exportSampleXls").get(ctrlProduct.exportSampleXls);
router.route("/admin/products/importSampleXls").post(ctrlProduct.importSampleXls);

router.route("/products/remodelPackages").get(ctrlProduct.remodelPackages);
router.route("/products/remodelPackages2").get(ctrlProduct.remodelPackages2);
router.route("/products/remodelPackages3").get(ctrlProduct.remodelPackages3);
router.route("/products/correction").get(ctrlProduct.correction);
router.route("/products/qtycorrectionPI").get(ctrlProduct.qtycorrectionPI);

router.route("/products/getPackage").post(ctrlProduct.getPackageObj);
router.route("/products/createOrGetPackage").post(ctrlProduct.createOrGetPackage);

// router.route("/whatsapp/startConnection").get(ctrlWhastsapp.startConn);
// router.route("/whatsapp/checkStatus").get(ctrlWhastsapp.checkStatus);
// router.route("/whatsapp/sendTestMsg").get(ctrlWhastsapp.sendMsg);
// router.route("/whatsapp/stopConnection").get(ctrlWhastsapp.stopConn).post(ctrlWhastsapp.stopConn);
router.route("/updateRazorpayPaymentStatus").post( ctrlBooking.updateRazorpayPaymentStatus);
router.route("/ccEvenuePaymentResponce").post( ctrlBooking.ccEvenueResponce);


//old method which is commented
// router.route("/updatePaypalPaymentStatus").post( ctrlBooking.updatePaypalPaymentStatus);


//additional routes for flora india 
router.route("/pincode").post(ctrlPincodes.AddOne);
router.route("/pincode").get(ctrlPincodes.GetAll);
router.route("/getActivePincode").get(ctrlPincodes.GetAllActive);
router.route("/getOnePincode/:id").get(ctrlPincodes.GetOne);
router.route("/pincode").patch(ctrlPincodes.Update);
router.route("/pincodeRemove/:id").post(ctrlPincodes.DeleteOne);

router.route("/pincode/downloadSheet").post(ctrlPincodes.DownloadServicablePin);
router.route("/pincode/napin").get(ctrlPincodes.NAServicablePin);


//new add to cart routes
router.route("/checkProdAtPincode").post(limiter5, ctrlAddToCartGuest.checkProductAvailabilityAtPincode);
router.route("/emptyCart").post(ctrlAddToCartGuest.createEmptyGuestCart);
router.route("/updateCart").post(decrypt.decryptMiddleware, ctrlAddToCartGuest.updateGuestCart);
// router.route("/getAllGuestCart/:cartId").get(ctrlAddToCartGuest.GetAllGuestCart);
router.route("/getCart/:cartId").get(limiter5, ctrlAddToCartGuest.GetAllGuestCart);
router.route("/removeCouponFromCart/:cartId").get(limiter5, ctrlAddToCartGuest.removeCouponFromCart);
router.route("/mergeCart").post(limiter5, ctrlAddToCartGuest.mergeCart);
router.route("/updateCartWithDeliveryDate").post(limiter5, ctrlAddToCartGuest.updateCartWithDeliveryDate);
router.route("/updateCartWithShippingAddress").post(limiter5, ctrlAddToCartGuest.updateCartWithShippingAddress);
router.route("/admin/AbandonedCart").post(auth.authenticateAdmin, ctrlAddToCartGuest.AbandonedCart);
router.route("/admin/AbandonedCartDownloadExcel").post(auth.authenticateAdmin, ctrlAddToCartGuest.AbandonedCartDownloadExcel);

router.route("/user/reorder").post(limiter5,auth.authenticateUser,ctrlAddToCartGuest.ReOrder);

// admin vendors
router.route("/vendor/AddOne").post(auth.authenticateAdmin,ctrlVendors.AddOne);
router.route("/vendor/Update").post(limiter5, auth.authenticateVendor,ctrlVendors.Update);
router.route("/vendor/DeleteOne").post(auth.authenticateAdmin, ctrlVendors.DeleteOne);
router.route("/vendor/Login").post(limiter5, ctrlVendors.Login);
router.route("/vendor/ForgetPassword").post(limiter5, ctrlVendors.ForgetPassword);
router.route("/vendor/UpdatePassword").post(limiter5, ctrlVendors.UpdatePassword);
router.route("/vendor/SearchOrder").post(limiter5, auth.authenticateVendor,ctrlVendors.SearchOrder);
router.route("/vendor/SearchOrder2").post(limiter5, auth.authenticateVendor,ctrlVendors.SearchOrder2);
router.route("/vendor/updateVendorOrderStatus").post(auth.authenticateVendor,ctrlVendors.updateVendorOrderStatus);
router.route("/vendor/assignDriver").post(limiter5, auth.authenticateVendor,ctrlVendors.assignDriverToOrderByVendor);
router.route("/vendor/assignDriver2").post(limiter5, auth.authenticateVendor,ctrlVendors.assignCourierToOrderByVendor);
router.route("/vendor/markdelivered").post(limiter5, auth.authenticateVendor,ctrlVendors.DeliveredOrderByVendor);
router.route("/admin/markdeliveredbyvendor").post(limiter5,auth.authenticateAdmin,ctrlVendors.DeliveredOrderByVendor2);



router.route("/vendor/assignDriverMultipleOrder").post(limiter5, auth.authenticateVendor,ctrlVendors.assignDriverToMultipleOrderByVendor);

// router.route("/vendor/updateVendorOrderStatus").post(ctrlVendors.updateVendorOrderStatus);
router.route("/vendor/updateDetailOfRecepient").post(limiter5, auth.authenticateVendor,ctrlVendors.updateDetailOfRecepient);
router.route("/vendor/Dashboard").post(limiter5, auth.authenticateVendor,ctrlVendors.VendorDashboard);
router.route("/vendor/profile").get(limiter5, auth.authenticateVendor,ctrlVendors.GetVendorProfile);
router.route("/vendor/DashboardPerformance").post(limiter5, auth.authenticateVendor,ctrlVendors.VendorDashboardPerformance);
router.route("/vendor/bulkUpdateStatus").post(limiter5, auth.authenticateVendor,ctrlVendors.BulkUpdateByVendor);
router.route("/vendor/printOrder").post(limiter5, auth.authenticateVendor,ctrlVendors.PrintOrder);
router.route("/vendor/updateVendorOrderCourierStatus").post(limiter5, auth.authenticateVendor,ctrlVendors.updateVendorOrderCourierStatus);
router.route("/vendor/CourierDataExcelUploadByVendor").post(limiter5, auth.authenticateVendor, uploadExcel.single('excel'),ctrlVendors.CourierDataExcelUploadByVendor);



router.route("/admin/vendor/GetAll").post(auth.authenticateAdmin,ctrlVendors.GetAll);
router.route("/admin/vendor/GetAllForDropdown").post(auth.authenticateAdmin,ctrlVendors.GetAllVendorForDropdownByAdmin);
router.route("/admin/vendor/GetAllActive").post(auth.authenticateAdmin,ctrlVendors.GetAllActive);
router.route("/admin/vendor/UpdateVendor").post(auth.authenticateAdmin,ctrlVendors.UpdateVendorByAdmin);
router.route("/admin/vendor/UpdateVendorStatus").post(auth.authenticateAdmin,ctrlVendors.UpdateVendorStatusByAdmin);
router.route("/admin/vendor/GetOne").post(auth.authenticateAdmin,ctrlVendors.GetOne);
router.route("/admin/vendor/check").post(auth.authenticateAdmin,ctrlVendors.vendorCredentialCheck);
router.route("/downloadVendorsCsvByAdmin").post(auth.authenticateAdmin,ctrlVendors.DownloadVendorsCsv);


router.route("/admin/vendor/UploadVendor").post(auth.authenticateAdmin,ctrlVendors.UploadVendor);
router.route("/admin/vendor/UpdateUploadedVendor").post(auth.authenticateAdmin,ctrlVendors.UpdateUploadedVendor);

//new product module routes
router.route("/productfi/AddOne").post(auth.authenticateAdmin,ctrlProductfi.AddOne);
router.route("/productfi/getAll").post(auth.authenticateAdmin,ctrlProductfi.GetAll);
router.route("/productfi/GetOne").post(auth.authenticateAdmin,ctrlProductfi.GetSingle);
router.route("/productfi/getAllActive").post(auth.authenticateAdmin,ctrlProductfi.GetAllActive);
router.route("/productfi/update").post(auth.authenticateAdmin,ctrlProductfi.UpdateProduct);
router.route("/productfi/updateStatus").post(auth.authenticateAdmin,ctrlProductfi.UpdateProductStatus);
router.route("/user/productfi/getAll").post(limiter5, ctrlProductfi.SearchProductFi);
router.route("/user/productfi/getOne").post(limiter5, ctrlProductfi.GetProductByProductId);
router.route("/user/productfi/crossSell").post(limiter5, ctrlProductfi.CrossSell);


router.route("/user/productfi/slug").post(limiter5, ctrlProductfi.SearchProductByCatOrProdSlug);


router.route("/admin/productfi/export").get(limiter5, ctrlProductfi.ProductDownloadExcel);
router.route("/admin/productfi/export").post(auth.authenticateAdmin, ctrlProductfi.ProductDownloadExcelPost);

router.route("/admin/productfi/getVendorCategory").post(auth.authenticateAdmin, ctrlProductfi.getVendorCategory);
router.route("/admin/productfi/updateVendorsInProducts").post(auth.authenticateAdmin, ctrlProductfi.updateVendorsInProducts);
router.route("/admin/productfi/updateCategoriesInProducts").post(auth.authenticateAdmin, ctrlProductfi.updateCategoriesInProducts);

router.route("/productfi/testproductThresholdNotification").post(ctrlProductfi.testproductThresholdNotification);

//new inventory routes

router.route("/inventoryfi/AddOne").post(auth.authenticateAdmin, ctrlInventoryfi.AddOne);
router.route("/inventoryfi/UpdateOne").post(auth.authenticateAdmin,ctrlInventoryfi.UpdateOne);
router.route("/inventoryfi/GetAll").post(auth.authenticateAdmin,ctrlInventoryfi.GetAll);
router.route("/inventoryfi/DeleteOne").post(auth.authenticateAdmin,ctrlInventoryfi.DeleteOneInventoryItem);
router.route("/inventoryfi/DownloadInventory").post(auth.authenticateAdmin,ctrlInventoryfi.DownloadInventorycsv);

// router.route("/inventoryfi/InventoryByProduct").post(auth.authenticateAdmin,ctrlInventoryfi.GetAllInventoryByProduct);

// new Booking
router.route("/createBookingByAdminFi").post(auth.authenticateAdmin,ctrlBooking.createBookingFromAdmin);

router.route("/getAllBookingByAdminFi").post(auth.authenticateAdmin,ctrlBooking.getAllBooking);
//one user booking detail by id
router.route("/getbookingOfUserByAdminFi").post(auth.authenticateAdmin,ctrlBooking.getUserBookingByAdmin);
router.route("/downloadOrdersCsvByAdmin").post(auth.authenticateAdmin,ctrlBooking.downloadOrdersCsv);

router.route("/autoSplitOrder/:booking_id").post(ctrlBooking.autoSplitOrder);
router.route("/placeVendorOrder").post(auth.authenticateAdmin,ctrlBooking.placeOrderToVendor);
router.route("/updateOrderToVendor").post(auth.authenticateAdmin,ctrlBooking.updateOrderToVendor);

// router.route("/updateVendorOrderStatus").post(ctrlBooking.updateVendorOrderStatus);
router.route("/downloadInvoice").get(ctrlBooking.DownloadInvoice);
// router.route("/admin/ordersDownloadCsv").post(auth.authenticateAdmin, ctrlBooking.downloadOrdersCsv)
router.route("/createBookingFi").post(limiter5, useragent.express(),ctrlBooking.createBooking);
router.route("/updateBookingFi").post(auth.authenticateAdmin,ctrlBooking.updateBookingByAdmin);

router.route("/updateBookingByAdminNew").post(auth.authenticateAdmin,ctrlBooking.updateBookingByAdminNew);
router.route("/bookings/addComments").post(auth.authenticateAdmin,ctrlBooking.addComments);
router.route("/bookings/bulkStatusUpdateByAdmin").post(auth.authenticateAdmin,ctrlBooking.BulkStatusUpdateByAdmin);
//v2
router.route("/bookings/BulkStatusUpdateByAdminV2").post(auth.authenticateAdmin,ctrlBooking.BulkStatusUpdateByAdminV2);

router.route("/bookings/applyRefund").post(ctrlBooking.applyRefund);
router.route("/bookings/refundApproved").post(auth.authenticateAdmin,ctrlBooking.refundApproved);

router.route("/bookings/trackOrder").post(limiter5,ctrlBooking.trackOrder);

router.route("/bookings/getForGaRevenue").post(limiter5,ctrlBooking.getForGaRevenue);
router.route("/bookings/getOne").post(limiter5,ctrlBooking.getOneForUser);


//order reports
router.route("/accounting").post(auth.authenticateAdmin, ctrlReport.accounting);
router.route("/masterOrderReport").post(auth.authenticateAdmin, ctrlReport.masterOrderReport);
router.route("/paymentFailedOrderReport").post(auth.authenticateAdmin, ctrlReport.paymentFailedOrderReport);
router.route("/cartLeftReport").post(auth.authenticateAdmin, ctrlReport.cartLeftReport);
router.route("/discountOrderReport").post(auth.authenticateAdmin, ctrlReport.discountOrderReport);
router.route("/zeroValueOrderReport").post(auth.authenticateAdmin, ctrlReport.zeroValueOrderReport);
router.route("/masterOrderReportDownloadCSV").post(auth.authenticateAdmin, ctrlReport.masterOrderReportDownloadCSV);
router.route("/paymentFailedOrderReportDownloadCSV").post(auth.authenticateAdmin, ctrlReport.paymentFailedOrderReportDownloadCSV);
router.route("/cartLeftReportDownloadCSV").post(auth.authenticateAdmin, ctrlReport.cartLeftReportDownloadCSV);
router.route("/discountOrderReportDownloadCSV").post(auth.authenticateAdmin, ctrlReport.discountOrderReportDownloadCSV);
router.route("/zeroValueOrderReportDownloadCSV").post(auth.authenticateAdmin, ctrlReport.zeroValueOrderReportDownloadCSV);
router.route("/priceRevisionReportDownloadCSV").post(auth.authenticateAdmin, ctrlReport.priceRevisionReportDownloadCSV);
router.route("/couponAppliedReportDownloadCSV").post(auth.authenticateAdmin, ctrlReport.couponAppliedReportDownloadCSV);


//payout 
router.route("/payout/AddOne").post(limiter5, auth.authenticateVendor,ctrlPayout.AddOne);
router.route("/payout/All").post(limiter5, auth.authenticateVendor,ctrlPayout.GetAll);

router.route("/admin/payout/Update").post(auth.authenticateAdmin, ctrlPayout.Update);
router.route("/admin/payout/All").post(auth.authenticateAdmin,ctrlPayout.GetAllByAdmin);


//ticket routes
router.route("/vendor/ticket/All").post(limiter5, auth.authenticateVendor, ctrlTickets.GetAll);
router.route('/vendor/ticket/Add').post(limiter5, auth.authenticateVendor, ctrlTickets.RaiseTicket);

router.route('/admin/vendor/ticket/All').post(auth.authenticateAdmin, ctrlTickets.GetAllByAdmin);
router.route('/admin/vendor/ticket/update').post(auth.authenticateAdmin, ctrlTickets.UpdateByAdmin);
router.route('/admin/vendor/DownloadTicketCsv').post(auth.authenticateAdmin, ctrlTickets.DownloadTicketCsv);


router.route("/admin/forgetPassword").post(ctrlAdmin.ForgetPassword);
router.route("/admin/updatePassword").post(ctrlAdmin.UpdatePassword);

router.route('/admin/monitor_update').post(auth.authenticateAdmin, ctrlUpdateMonitor.GetAll);

// home page
router.route('/admin/home_page/getAll').post(auth.authenticateAdmin, ctrlHomePage.GetAll);
router.route('/admin/home_page/getAllFrontend').post(auth.authenticateAdmin, ctrlHomePage.GetAllFrontEnd);
router.route('/home_page/getAllFrontend').post(limiter5, ctrlHomePage.GetAllFrontEnd);
router.route('/admin/home_page/update').post(auth.authenticateAdmin, ctrlHomePage.update);
router.route('/admin/home_page/getAllImages').post(auth.authenticateAdmin, ctrlHomePage.getAllImages);
router.route('/admin/home_page/uploadImages').post(auth.authenticateAdmin, ctrlHomePage.uploadImages);


// reminder
router.route('/reminder/add').post(limiter5, auth.authenticateUser, ctrlReminder.AddOne);
router.route('/reminder/getAll').post(limiter5, auth.authenticateUser, ctrlReminder.GetAll);
router.route('/reminder/update').post(limiter5, auth.authenticateUser, ctrlReminder.Update);
router.route('/reminder/remove').post(limiter5, auth.authenticateUser, ctrlReminder.DeleteOne);

router.route('/analytics/revenue').get(auth.authenticateAdmin, ctrlAnalytics.Revenue);
router.route('/analytics/orders').get(auth.authenticateAdmin, ctrlAnalytics.Orders);
router.route('/analytics/tickets').get(auth.authenticateAdmin, ctrlAnalytics.Tickets);
router.route('/analytics/complaints').get(auth.authenticateAdmin, ctrlAnalytics.Complaints);
router.route('/analytics/customerBase').get(auth.authenticateAdmin, ctrlAnalytics.CustomerBase);
router.route('/analytics/inactive').get(auth.authenticateAdmin, ctrlAnalytics.InactiveUsers);
router.route('/analytics/repeatedUsers').get(auth.authenticateAdmin, ctrlAnalytics.RepeatedUser);
router.route('/analytics/vendorPayment').get(auth.authenticateAdmin, ctrlAnalytics.VendorPayment);
router.route('/analytics/topRevenueEarner').get(auth.authenticateAdmin, ctrlAnalytics.TopRevenueEarner);
router.route('/analytics/leastRevenueEarner').get(auth.authenticateAdmin, ctrlAnalytics.LeastRevenueEarner);
router.route('/analytics/balanceInventory').get(auth.authenticateAdmin, ctrlAnalytics.BalanceInventory);
router.route('/analytics/forthComingDeliveries').get(auth.authenticateAdmin, ctrlAnalytics.ForthComingDeliveries);

//maintenance

router.route('/maintenance/get').get( ctrlMaintenance.GetOne);
router.route('/maintenance/update').post(auth.authenticateAdmin, ctrlMaintenance.Update);
router.route('/ip-info').get(ipInfo);

// router.route('/test').post( ctrlTest.test);

module.exports = router;



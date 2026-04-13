var mongoose = require("mongoose");
var table = mongoose.model("addtocarts");
var User = mongoose.model("Users");
// var request = require("request");
var common = require("../../common");
var ProductData = mongoose.model("products");
const ObjectId = mongoose.Types.ObjectId;
const async = require("async");
const cron = require("node-cron");
const { forEach } = require("../../stateData");
var settingsModel = mongoose.model("settings");
var PackagesModel = mongoose.model("packages");
var couponModel = mongoose.model("coupon_masters");
var bookingDataBase = mongoose.model("bookings");
var vendorModel = mongoose.model("vendors");
var pincodeSettingDatabase = mongoose.model("pincodesettings");
var userAddressDatabase = mongoose.model("UserAddress");
var OnOffDataBase = mongoose.model("email_sms_on_off");
var Admin = mongoose.model("admin");
const { Readable } = require('stream');
const csv = require('csv-writer').createObjectCsvStringifier;
const CryptoJS = require('crypto-js');
const secretKey = process.env.SECRET_KEY



var errorLogger = common.errorLogger;

const decryptData = (encryptedData) => {
  const bytes = CryptoJS.AES.decrypt(encryptedData, secretKey);
  return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
};

const encryptResponseData = (data) => {
  return CryptoJS.AES.encrypt(JSON.stringify(data), secretKey).toString();
};

module.exports.checkProductAvailabilityAtPincode = async function (req, res) {
  try {
    var {

      product_id,
      pincode,

      } = req.body
      if(!product_id || !pincode){
        return res.status(400).json({
          message:"product && pincode are mandatory"
        })
      }

      var extraDeliveryCharges = await pincodeSettingDatabase.aggregate([
        {$unwind: '$extraDeliveryCharges'},
        {$match: {'extraDeliveryCharges.pincode' : pincode ,'extraDeliveryCharges.status':true}},
  
        {$project:{
          amount: '$extraDeliveryCharges.amount'
        }}
      ])

      var extraDeliveryChargeMsg='';
      if(extraDeliveryCharges && extraDeliveryCharges.length>0){
        extraDeliveryChargeMsg = `At this pincode ${pincode} extra delivery charges of amount ${extraDeliveryCharges[0].amount} will be applicable. Thankyou!`;
      }


      var availableVendor = await vendorModel.find({"pinCodes.pincode" : pincode, status: "Active"},{_id:1})
      var availableVendors = availableVendor.map((data) => {return data._id})
      ProductData.findOne({_id:product_id,product_vendors:{$in:availableVendors} },{_id:1}).exec(function (err, data) {
      if(err){
        return res.status(500).json(
          {
            error:err,
            message:"something went wrong!",
            available: false
          })
      }
      else if(!data){
        return res.status(200).json(
          {
            code:1,
            message:"This Product is not available at this pincode!",
            available:false
          })
      }
      else if(data){
        return res.status(200).json(
          {
            code:1,
            message:"This Product is available at this pincode!",
            extraDeliveryChargeMsg,
            available:true
          })
      }
      })
    } catch(err){
      return res.status(500).json(
        {
          error:"err",
          message:"something went wrong!",
          data: err
        }
      )
    }
  }

module.exports.createEmptyGuestCart = async function (req, res) {
  try {
    const guestCart = await table.create({})
      res.status(200).json({
        message: "ok",
        data: guestCart,
        code: 1,
      });

  }
  catch (err) {
    errorLogger.error(err, "\n", "\n");
    console.log("errrr === ", err);
  }
}

module.exports.updateGuestCart = async function (req, res) {
  try {
    const decryptedData = req.decryptedData; 
    var {

      applied_coupons,
      cartDetail,
      // regionID,
      pincode,

      } = decryptedData
      var cartId = decryptedData.cartId
      if(!cartId){
        return res.status(400).json({
          message:"cart id is mandatory"
        })
      }
      var existingCart = await table.findOne({
        _id: mongoose.Types.ObjectId(cartId),
      });
      var user_id = decryptedData.user_id || existingCart?.user_id
      if (user_id){
        var getUser = await User.findOne({ _id: user_id })
      }
      if(user_id && !getUser){
        return res.status(400).json({message:"invalid user id"})
      }
    
      var pincode = pincode || existingCart.pincode
      var availableVendor = await vendorModel.find({"pinCodes.pincode" : pincode, status: "Active"},{_id:1})
      var availableVendors = availableVendor.map((data) => {return data._id})
 
      //   if(existingCart){
          var prod, qty, variant; var update = false
          oldCart = existingCart?.CartDetail?.map((cart) => {
                      prod = cart.product_id;
                      qty = cart.qty;
                      variant = cart.variant_name ? cart.variant_name : null
                      return {'product_id': prod, 'qty': qty, 'variant_name': variant, 'TypeOfProduct': cart.TypeOfProduct} })
          
          
          if(oldCart && oldCart.length > 0)
          for (const oldCartItem of oldCart) {
            const existingCartItem = cartDetail.find(
              (item) => mongoose.Types.ObjectId(item.product_id).equals(oldCartItem.product_id) && item.variant_name === oldCartItem.variant_name 
            );
          
            if (existingCartItem &&  existingCartItem.qty <= oldCartItem.qty) {
             
              update = true
            } 
            // else {
            //   cartDetail.push(oldCartItem);
            // }
          }

        // }
 
      // }
      cartDetail = cartDetail.reduce((obj,cart) => {
        prod = cart.product_id;
        qty = cart.qty;
        variant = cart.variant_name ? cart.variant_name : null
        if (qty>0){
          obj.push({'product_id': prod, 'qty': qty  < 1 ? 1 : qty, 'variant_name': variant, 'TypeOfProduct': cart.TypeOfProduct});
        }
        return obj },[]);


      var couponData;
      let allErrors = [];
      // if(useExistingCoupon){
      //   applied_coupons = existingCart?.applied_coupons
      // }
      // else{
      //   applied_coupons = decryptedData.applied_coupons || null;
      // }
      applied_coupons = decryptedData.applied_coupons || (existingCart && existingCart.applied_coupons) || null;
      var couponCode = applied_coupons ? applied_coupons : null 

      if (couponCode) {
       
          const data = await couponModel
            .findOne({ coupon_code: couponCode.toUpperCase(),status:true })
            .populate("discountProduct")
            .exec();
  
          if (!data) {
            return res.status(400).json({
              message: "errror",
              data: "Invalid Coupon Code",
              code: 0,
            });
          } else {
              // ... Rest of the coupon validation and processing ...
              console.log("NO of coupons used ", data.couponNoOfUsed)
              var start = data.start_date;
              var end = data.end_date;
              var todayDate = new Date();
              if (todayDate >= start && todayDate <= end) {
                if (data.usageLimit !== null) {
                  // console.log("here --------------------->>>>>> 1");
                  var usageLimit = +data.usageLimit;
                } else {
                  // console.log("here --------------------->>>>>> 2");
                  var usageLimit = Infinity;
                }
                // console.log(usageLimit);
                let couponUseInOrders = await bookingDataBase
                  .find({
                    couponId: mongoose.Types.ObjectId(data._id),
                    payment:{$ne:'Failed'},
                  })
                  .count();
                let totalUsage = couponUseInOrders
                if (totalUsage + 1 > usageLimit) {
                  return res.status(400).json({
                    message: "errror",
                    data: "Coupon has expired",
                    code: 0,
                  });
                }
              else{

  
              couponData = {
                // ... Populate couponData based on your logic ...
                _id: data._id,
                couponValue: +data.couponValue,
                name: data.name,
                description: data.description,
                image: data.image,
                tc: data.tc,
                coupon_code: data.coupon_code,
                usageLimit: data.usageLimit,
                UserType: data.UserType,
                discountType: data.discountType,
                discountAmount: +data.discountAmount,
                discountLocation: data.discountLocation,
                discountPercentage: +data.discountPercentage,
                discount_upto: +data.discount_upto,
                region: data.region,
                ProductCategoryType: data.ProductCategoryType,
                __v: data.__v,
                created_at: data.created_at,
                status: data.status,
                categoryDetail: data.categoryDetail,
                productDetail: data.productDetail,
                couponNoOfUsed: data.couponNoOfUsed,
                couponUsed: data.couponUsed,
                discountProductPackageId: data.discountProductPackageId,
                // discountProductPackagedata: packageDataPush,
                discountProduct: data.discountProduct,
                end_date: data.end_date,
                start_date: data.start_date,
              selectedVariants:data?.selectedVariants?.length > 0 ? data?.selectedVariants :[]


            }   
          }         
          }else{
            return res.status(400).json({
              message: "errror",
              data: "coupon has been expired",
              code: 0,
            });

          }
        }
      }

      var prodCouponNotAppli = false

      if( couponData && couponData.discountType != "couponValue" ){
        prodCouponNotAppli = true

      }

      let productsToCheck = [];
      cartDetail.forEach((el) => {
        
        productsToCheck.push(el.product_id.toString());});
      
      var productData, images;
      var price = 0, totalPrice=0, totalDiscount=0, subtotalExcludingTax=0, subtotalIncludingTax=0;
      var CartDetailArray = [];
      let simpleProductsQuantity = {};
      let configProductsQuantity = {};
      var itemDiscountPercentage=0,itemDiscountAmount =0;
      var occationPrice;
      var DeliveryDate = existingCart?.DeliveryDate;var discountAmount;



      for( const CartItem of cartDetail){
        if (CartItem.TypeOfProduct == 'configurable') {
        
          try{
          [productData] = await ProductData.aggregate([
            {
              $match: {
                _id: mongoose.Types.ObjectId(
                  CartItem.product_id
                ),
                product_vendors: {$in: availableVendors } ,
                "configurableData.variant_name": CartItem.variant_name,
              },
            },
            {
              $addFields: {
                simpleData: {
                  $ifNull: ["$simpleData", []],
                },
                configurableData: {
                  $ifNull: ["$configurableData", []],
                },
                groupData: {
                  $ifNull: ["$groupData", []],
                },
              },
            },
            // For adding quantity keys
            ...[
              {
                $lookup: {
                  from: "inventory_items",
                  let: { product_id: "$_id" },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            { $eq: ["$product_id", "$$product_id"] },
                            // {
                            //   $eq: [
                            //     "$region",
                            //     mongoose.Types.ObjectId(regionID),
                            //   ],
                            // },
                            {
                              product_vendors: { in: availableVendors }
                            },
                            {
                              $eq: ["$variant_name", CartItem.variant_name],
                            },
                          ],
                        },
                      },
                    },
                    {
                      $group: {
                        _id: null,
                        productQuantity: { $sum: "$productQuantity" },
                        bookingQuantity: { $sum: "$bookingQuantity" },
                        availableQuantity: { $sum: "$availableQuantity" },
                        lostQuantity: { $sum: "$lostQuantity" },
                        returnQuantity: { $sum: "$returnQuantity" },
                        inhouseQuantity: { $sum: "$inhouseQuantity" },
                      },
                    },
                    // {
                    //   $group: {
                    //     _id: null,
                    //     productQuantity: { $max: "$productQuantity" },
                    //     bookingQuantity: { $max: "$bookingQuantity" },
                    //     availableQuantity: { $max: "$availableQuantity" },
                    //     lostQuantity: { $max: "$lostQuantity" },
                    //     returnQuantity: { $max: "$returnQuantity" },
                    //     inhouseQuantity: { $max: "$inhouseQuantity" },
                    //   },
                    // },
                    { $project: { _id: 0 } },
                  ],
                  as: "inventories",
                },
              },
              {
                $unwind: {
                  path: "$inventories",
                  preserveNullAndEmptyArrays: true,
                },
              },
 
              {
                $addFields: {
                  productQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                      else: 1000,
                    },
                  },
                  bookingQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                      else: 0,
                    },
                  },
                  availableQuantity: {
                    $cond: {
                      if: { $eq: ["$status", true] },
                      then: {
                        $cond: {
                          if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                          then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                          else: 1000
                        }
                      },
                      else: 0
                    }
                  },
                  lostQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then: {
                              $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                  returnQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:   {
                              $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                  inhouseQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:  {
                              $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                },
              },
            ],
            // For Populating other keys
            ...[
              {
                $lookup: {
                  from: "unit_measurements",
                  localField: "unitMeasurement",
                  foreignField: "_id",
                  as: "unitMeasurement",
                },
              },
              {
                $unwind: {
                  path: "$unitMeasurement",
                  preserveNullAndEmptyArrays: true,
                },
              },
              {
                $lookup: {
                  from: "taxs",
                  localField: "salesTaxOutSide",
                  foreignField: "_id",
                  as: "salesTaxOutSideData",
                },
              },

              {
                $unwind: "$salesTaxOutSideData" // Unwind the array created by the $lookup
              },
              {
                  $addFields: {
                    salesTaxOutSide: "$salesTaxOutSideData" // Replace the original field with joined data
                  }
              },
              {
                  $project: {
                    salesTaxOutSideData: 0 // Remove the temporary field
                  }
              },


              {
                $unwind: { path: "$salesTaxOutSide", preserveNullAndEmptyArrays: true },
              },
              {
                $lookup: {
                    from: "taxs",
                    localField: "salesTaxWithIn",
                    foreignField: "_id",
                    as: "salesTaxWithInData" // Store joined data in a new array field
                }
              },
              {
                  $unwind: "$salesTaxWithInData" // Unwind the array created by the $lookup
              },
              {
                  $addFields: {
                      salesTaxWithIn: "$salesTaxWithInData" // Replace the original field with joined data
                  }
              },
              {
                  $project: {
                      salesTaxWithInData: 0 // Remove the temporary field
                  }
              },

            ],
            
            {
              $project: {
                product_name: 1,
                unitMeasurement: 1,
                // preOrderRemainQty: 1,
                // preOrder: 1,
                availableQuantity: 1,
                continueSellingEvenOutofStock:1,
                status: 1,
                configurableData: 1,
                product_categories: 1,
                salesTaxWithIn: 1,
                salesTaxOutSide: 1,
                // occations: 1
                fixedTimeDelivery: 1,
                standardDelivery: 1,
                midNightDelivery: 1,
                willBeDeliveredBy:1,
                slaLowerLimit:1,
                slaUpperLimit:1
     

              },
            },
          ]);
        }
        catch(err){
          console.log(err);
          return res.status(500).json({message:"error in product search", error:err.message})
        };

        if (!productData) {
          return res.status(500).json({
            message: "errror",
            data: "Product not found or not found at this location",
            code: 0,
          });
        }



          var availQty = productData.availableQuantity;
          var totalQty = CartItem.qty;
          console.log("totalQty = ", totalQty, " and availQty = ", availQty);

          if (
            !configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ]
          ) {
            configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ] = [
              productData.product_name,
              pincode,
              availQty,
              totalQty,
              productData.unitMeasurement,
              productData?.continueSellingEvenOutofStock,
            ];
          } else {
            configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ][2] = availQty;
            configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ][3] += totalQty;
            configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ][5] = productData?.continueSellingEvenOutofStock;

          }
        }
        else if (CartItem.TypeOfProduct == 'simple') {
          try {
            // var productItemId = CartDetailI.without_package
            //   ? null
            //   : CartDetailI.productItemId;
            try{
            [productData] = await ProductData.aggregate([
              {
                $match: {
                  _id: mongoose.Types.ObjectId(CartItem.product_id),
                  // "simpleData.region": mongoose.Types.ObjectId(regionID),
                  product_vendors: {$in: availableVendors } ,

                },
              },
              {
                $addFields: {
                  simpleData: {
                    $ifNull: ["$simpleData", []],
                  },
                  configurableData: {
                    $ifNull: ["$configurableData", []],
                  },
                  groupData: {
                    $ifNull: ["$groupData", []],
                  },
                },
              },
              // For adding quantity keys
              ...[
                {
                  $lookup: {
                    from: "inventory_items",
                    let: { product_id: "$_id" },
                    pipeline: [
                      {
                        $match: {
                          $expr: {
                            $and: [
                              { $eq: ["$product_id", "$$product_id"] },
                              // {
                              //   $eq: [
                              //     "$region",
                              //     mongoose.Types.ObjectId(regionID),
                              //   ],
                              // },
                              {
                                product_vendors: { in: availableVendors }
                              },
  
                            ],
                          },
                        },
                      },
                      {
                        $group: {
                          _id: null,
                          productQuantity: { $sum: "$productQuantity" },
                          bookingQuantity: { $sum: "$bookingQuantity" },
                          availableQuantity: { $sum: "$availableQuantity" },
                          lostQuantity: { $sum: "$lostQuantity" },
                          returnQuantity: { $sum: "$returnQuantity" },
                          inhouseQuantity: { $sum: "$inhouseQuantity" },
                        },
                      },
                      // {
                      //   $group: {
                      //     _id: null,
                      //     productQuantity: { $max: "$productQuantity" },
                      //     bookingQuantity: { $max: "$bookingQuantity" },
                      //     availableQuantity: { $max: "$availableQuantity" },
                      //     lostQuantity: { $max: "$lostQuantity" },
                      //     returnQuantity: { $max: "$returnQuantity" },
                      //     inhouseQuantity: { $max: "$inhouseQuantity" },
                      //   },
                      // },
                      { $project: { _id: 0 } },
                    ],
                    as: "inventories",
                  },
                },
                {
                  $unwind: {
                    path: "$inventories",
                    preserveNullAndEmptyArrays: true,
                  },
                },
                {
                  $addFields: {
                    productQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                        else: 1000,
                      },
                    },
                    bookingQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                        else: 0,
                      },
                    },
              
                    availableQuantity: {
                      $cond: {
                        if: { $eq: ["$status", true] },
                        then: {
                          $cond: {
                            if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                            then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                            else: 1000
                          }
                        },
                        else: 0
                      }
                    },
                    lostQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then: {
                                $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                    returnQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:   {
                                $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                    inhouseQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:  {
                                $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                  },
                },
              ],
              // For Populating other keys
              ...[
                {
                  $lookup: {
                    from: "unit_measurements",
                    localField: "unitMeasurement",
                    foreignField: "_id",
                    as: "unitMeasurement",
                  },
                },
                {
                  $unwind: {
                    path: "$unitMeasurement",
                    preserveNullAndEmptyArrays: true,
                  },
                },
          
                {
                  $lookup: {
                    from: "taxs",
                    localField: "salesTaxOutSide",
                    foreignField: "_id",
                    as: "salesTaxOutSideData",
                  },
                },

                {
                  $unwind: "$salesTaxOutSideData" // Unwind the array created by the $lookup
                },
                {
                    $addFields: {
                      salesTaxOutSide: "$salesTaxOutSideData" // Replace the original field with joined data
                    }
                },
                {
                    $project: {
                      salesTaxOutSideData: 0 // Remove the temporary field
                    }
                },


                {
                  $unwind: { path: "$salesTaxOutSide", preserveNullAndEmptyArrays: true },
                },
                {
                  $lookup: {
                      from: "taxs",
                      localField: "salesTaxWithIn",
                      foreignField: "_id",
                      as: "salesTaxWithInData" // Store joined data in a new array field
                  }
                },
                {
                    $unwind: "$salesTaxWithInData" // Unwind the array created by the $lookup
                },
                {
                    $addFields: {
                        salesTaxWithIn: "$salesTaxWithInData" // Replace the original field with joined data
                    }
                },
                {
                    $project: {
                        salesTaxWithInData: 0 // Remove the temporary field
                    }
                },

    
              ],
              {
                $project: {
                  product_name: 1,
                  unitMeasurement: 1,
                  // preOrderRemainQty: 1,
                  // preOrder: 1,
                  availableQuantity: 1,
                  continueSellingEvenOutofStock:1,
                  status: 1,
                  simpleData:1,
                  product_categories: 1,
                  salesTaxWithIn: 1,
                  salesTaxOutSide: 1,
                  // occations: 1
                  fixedTimeDelivery: 1,
                  standardDelivery: 1,
                  midNightDelivery: 1,
                  willBeDeliveredBy:1,
                  slaLowerLimit:1,
                  slaUpperLimit:1


                },
              },
            ]);

          }
          catch(err){
            console.log(err);
            return res.status(500).json({message:"error in product search", error:err.message})
          };

          if (!productData) {
            return res.status(500).json({
              message: "errror",
              data: "Product not found or not found at this location",
              code: 0,
            });
          }
// console.log(productData)
            //// console.log(decryptedData)
            var availQty = productData.availableQuantity;
            // var totalQty = 
            //   CartDetailI.without_package === true &&
            //   CartDetailI.preOrder == false
            //     ? CartDetailI.unitQuantity * CartDetailI.qty
            //     : CartDetailI.packet_size * CartDetailI.qty;
            var totalQty = CartItem.qty

            console.log("totalQty = ", totalQty, " and availQty = ", availQty);

            if (
              !simpleProductsQuantity[`${CartItem.product_id}__${pincode}`]
            ) {
              simpleProductsQuantity[
                `${CartItem.product_id}__${pincode}`
              ] = [
                productData.product_name,
                pincode,
                availQty,
                totalQty,
                productData.unitMeasurement,
                productData?.continueSellingEvenOutofStock,

              ];
            } else {
              simpleProductsQuantity[
                `${CartItem.product_id}__${pincode}`
              ][2] = availQty;
              simpleProductsQuantity[
                `${CartItem.product_id}__${pincode}`
              ][3] += totalQty;
              simpleProductsQuantity[
                `${CartItem.product_id}__${pincode}`
              ][5] = productData?.continueSellingEvenOutofStock;
            }

          } catch (error) {
            errorLogger.error(error, "\n", "\n");
            console.log("errror", error);
          }
        }

        else if (CartItem.TypeOfProduct == 'group') {
          try {
            try{
            productData = await ProductData.findOne(
              { _id: CartItem.product_id }
            ).populate('salesTaxOutSide salesTaxWithIn groupData.sets.product').lean();
          }
          catch(err){
            console.log(err);
            return res.status(500).json({message:"error in product search", error:err.message})
          };

          if (!productData) {
            return res.status(500).json({
              message: "errror",
              data: "Product not found or not found at this location",
              code: 0,
            });
          }
        
            // for (let j = 0; j < productData.groupData.length; j++) {
              // let set = productData.groupData[j];
              let set = productData.groupData;
              let setQty = 0;
              for (let k = 0; k < set.sets.length; k++) {
                let product = set.sets[k].product;
                let [productData1] = await ProductData.aggregate([
                  {
                    $match: {
                      _id: mongoose.Types.ObjectId(product._id),
                      // "simpleData.region": mongoose.Types.ObjectId(regionID),
                      product_vendors:{$in: availableVendors},
                    },
                  },
                  {
                    $addFields: {
                      simpleData: {
                        $ifNull: ["$simpleData", []],
                      },
                      configurableData: {
                        $ifNull: ["$configurableData", []],
                      },
                      groupData: {
                        $ifNull: ["$groupData", []],
                      },
                    },
                  },
                  // For adding quantity keys
                  ...[
                    {
                      $lookup: {
                        from: "inventory_items",
                        let: { product_id: "$_id" },
                        pipeline: [
                          {
                            $match: {
                              $expr: {
                                $and: [
                                  { $eq: ["$product_id", "$$product_id"] },
                                  // {
                                  //   $eq: [
                                  //     "$region",
                                  //     mongoose.Types.ObjectId(regionID),
                                  //   ],
                                  // },
                                  {
                                    product_vendors: { in: availableVendors }
                                  },
        
                                ],
                              },
                            },
                          },
                              {
                            $group: {
                              _id: null,
                              productQuantity: { $sum: "$productQuantity" },
                              bookingQuantity: { $sum: "$bookingQuantity" },
                              availableQuantity: { $sum: "$availableQuantity" },
                              lostQuantity: { $sum: "$lostQuantity" },
                              returnQuantity: { $sum: "$returnQuantity" },
                              inhouseQuantity: { $sum: "$inhouseQuantity" },
                            },
                          },
                          // {
                          //   $group: {
                          //     _id: null,
                          //     productQuantity: { $max: "$productQuantity" },
                          //     bookingQuantity: { $max: "$bookingQuantity" },
                          //     availableQuantity: { $max: "$availableQuantity" },
                          //     lostQuantity: { $max: "$lostQuantity" },
                          //     returnQuantity: { $max: "$returnQuantity" },
                          //     inhouseQuantity: { $max: "$inhouseQuantity" },
                          //   },
                          // },
                          { $project: { _id: 0 } },
                        ],
                        as: "inventories",
                      },
                    },
                    {
                      $unwind: {
                        path: "$inventories",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
          
                    {
                      $addFields: {
                        productQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                            else: 1000,
                          },
                        },
                        bookingQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                            else: 0,
                          },
                        },
                        availableQuantity: {
                          $cond: {
                            if: { $eq: ["$status", true] },
                            then: {
                              $cond: {
                                if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                                then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                                else: 1000
                              }
                            },
                            else: 0
                          }
                        },
                        lostQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then: {
                                    $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                        returnQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:   {
                                    $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                        inhouseQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:  {
                                    $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                      },
                    },
                  ],
                  // For Populating other keys
                  ...[
                    {
                      $lookup: {
                        from: "unit_measurements",
                        localField: "unitMeasurement",
                        foreignField: "_id",
                        as: "unitMeasurement",
                      },
                    },
                    {
                      $unwind: {
                        path: "$unitMeasurement",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
                  ],
                  {
                    $project: {
                      product_name: 1,
                      unitMeasurement: 1,
                      // preOrderRemainQty: 1,
                      // preOrder: 1,
                      availableQuantity: 1,
                      continueSellingEvenOutofStock:1,
                      // occations: 1,
                      status: 1,
                    },
                  },
                ]);
                if (!productData1) {
        
                  return res.status(500).json({
                    message: "errror",
                    data: "Something went wrong",
                    code: 0,
                  });
                }
        
    
                var availQty = productData1.availableQuantity;
                var totalQty = set.sets[k].preset * CartItem.qty;
                console.log(
                  "totalQty = ",
                  totalQty,
                  " and availQty = ",
                  availQty
                );
    
                if (
                  !simpleProductsQuantity[`${productData1._id}__${pincode}`]
                ) {
                  simpleProductsQuantity[`${productData1._id}__${pincode}`] = [
                    productData1.product_name,
                    pincode,
                    availQty,
                    totalQty,
                    productData1.unitMeasurement,
                    productData1?.continueSellingEvenOutofStock,
                  ];
                } else {
                  simpleProductsQuantity[
                    `${productData1._id}__${pincode}`
                  ][2] = availQty;
                  simpleProductsQuantity[
                    `${productData1._id}__${pincode}`
                  ][3] += totalQty;
                  simpleProductsQuantity[
                    `${productData1._id}__${pincode}`
                  ][5] = productData1?.continueSellingEvenOutofStock;
    
                }
              }
            // }
            // console.log("========================= 2");
          } catch (err) {
            console.log("err #:::::", err);
            errorLogger.error(err, "\n", "\n");
          }
        }
        else{
          return res.status(400).json({message:'product is not of any allowed type', error:'error'})
        }
        for (const key in simpleProductsQuantity) {
          if (Object.hasOwnProperty.call(simpleProductsQuantity, key)) {
            const element = simpleProductsQuantity[key];
            if (
              element[2] < element[3] &&
              productsToCheck.includes(key.split("__")[0]) && !element[5]
              // productsToCheck.includes(key) && !element[5]
  
            ) {
              allErrors.push(
                ` Your can't add ${element[0]} more than ${element[2]} ${element[4].name}`
              );
            }
          }
        }
  
        for (const key in configProductsQuantity) {
          if (Object.hasOwnProperty.call(configProductsQuantity, key)) {
            const element = configProductsQuantity[key];
            if (
              element[2] < element[3] &&
              productsToCheck.includes(key.split("__")[0]) && !element[5]
            ) {
              allErrors.push(
                ` Your can't add ${element[0]} more than ${element[2]} ${element[4].name}`
              );
            }
          }
        }
  
        // if (allErrors.length > 0) {
        //   allErrors.push({
        //     message: "errror",
        //     data: allErrors,
        //     code: 0,
        //   });
        // }
        if (allErrors.length > 0 && !update) {
          return res.status(400).json({
            message: "errror",
            data: allErrors,
            code: 0,
          });
        }
        var couponApplicable = false
        var match;
        // console.log(productData);return;
        // console.log(productData);return;
        occationPrice = 0
        var DateNow = new Date()
        if(CartItem.TypeOfProduct == 'configurable'){
          for (const item of productData?.configurableData) {
            if (item.variant_name === CartItem.variant_name) {
              for(let i of item.occations){
                
                if(DateNow >= i.start_date && DateNow <= i.end_date){
                // if( DeliveryDate && existingCart.DeliveryDate >= i.start_date && existingCart.DeliveryDate <= i.end_date ){
                   occationPrice = i.price;
                   break;
                }
              }
                // images =   item.images
                price = occationPrice ? occationPrice : item.selling_price;
                break; // No need to continue the loop once a match is found
            }
        }
        images =   productData?.configurableData[0].images

        }
        else if(CartItem.TypeOfProduct == 'simple'){   
          for(let i of productData.simpleData.occations){
            if(DateNow >= i.start_date && DateNow <= i.end_date){

            // if(DeliveryDate && DeliveryDate >= i.start_date && DeliveryDate <= i.end_date){
               occationPrice = i.price;
               break;
            }
          }
  
                price = occationPrice ? occationPrice : productData?.simpleData.selling_price; 
                images =  productData?.simpleData.images;          
          
        }
        else if(CartItem.TypeOfProduct == 'group'){
          for(let i of productData.groupData.occations){
            if(DateNow >= i.start_date && DateNow <= i.end_date){
              // if(DeliveryDate && DeliveryDate >= i.start_date && DeliveryDate <= i.end_date ){
               occationPrice = i.price;
               break;
            }
          }  
             
          price = occationPrice ? occationPrice : productData?.groupData.selling_price;
          images =  productData?.groupData.images;          
        }

        // if(CartItem.TypeOfProduct == 'configurable'){
        //   for (const item of productData?.configurableData) {
        //     if (item.variant_name === CartItem.variant_name) {
        //         price = item.selling_price;
        //         images =   item.images


        //         break; // No need to continue the loop once a match is found
        //     }
        // }
  
        // }
        // else if(CartItem.TypeOfProduct == 'simple'){     
        //         price = productData?.simpleData.selling_price; 
        //         images =  productData?.simpleData.images;  
        //       }
        // else if(CartItem.TypeOfProduct == 'group'){     
        //   price = productData?.groupData.selling_price;  
        //   images =  productData?.groupData.images; 
                  
        // }
        totalPrice = price*CartItem.qty;
        product_categories = productData?.product_categories;
        // stateData = [121004,110004];
        // if (stateData.includes(pincode)) {
        //   tax = 0; // Default tax value
        
        //   if (productData.salesTaxOutSide && productData.salesTaxOutSide.taxData) {
        //     const totalTax = productData.salesTaxOutSide.taxData.reduce(
        //       (acc, taxObj) => acc + taxObj.tax_percent,
        //       0
        //     );
        //     tax = totalTax;
        //   }
        // } else {
          tax = 0; // Default tax value
        
          if (productData.salesTaxWithIn && productData.salesTaxWithIn.taxData) {
            const totalTax = productData.salesTaxWithIn.taxData.reduce(
              (acc, taxObj) => acc + taxObj.tax_percent,
              0
            );
            tax = totalTax;
          }
        // }
        subtotalExcludingTax += price*CartItem.qty - price*CartItem.qty*tax/100
        subtotalIncludingTax += price*CartItem.qty
        
        if( couponData && couponData.discountType != "couponValue"){
        for (const coupon of couponData.categoryDetail) {
          match = product_categories.find((cat) => cat.equals(coupon.category_id));
          if (match) {
              couponApplicable = true;
              break;
          }
        }
      
          for( const coupon of couponData.productDetail) {
            if(CartItem.product_id == coupon.product_id ) {
              couponApplicable = true
              break;
            }
          }
        

          if(couponApplicable){
            prodCouponNotAppli = false

            if(couponData.discountPercentage) {
              discountAmount = CartItem.qty*price * couponData.discountPercentage/100
              if(couponData.discount_upto){
                discountAmount = discountAmount <= couponData.discount_upto ? discountAmount : couponData.discount_upto
              }              
              totalPrice = price*CartItem.qty - discountAmount;
              totalDiscount += discountAmount

              itemDiscountPercentage = (discountAmount*100)/price*CartItem.qty
                
            }
            else if ( couponData.discountAmount ) {
              discountAmount = couponData.discountAmount*CartItem.qty 
              totalPrice = price*CartItem.qty - couponData.discountAmount*CartItem.qty 
              totalDiscount += discountAmount; 
              itemDiscountAmount = discountAmount
            }
          //   else if( couponData.discountProduct ){
      
          //     try {
          //      var FreeProduct = await ProductData.findById(couponData.discountProduct)
          //      if (FreeProduct) {
          //       if(FreeProduct.TypeOfProduct == 'simple'){

          //         CartDetailArray.push({
          //           product_id: FreeProduct._id.toString(),
          //           product_name: FreeProduct?.product_name,
          //           images:FreeProduct.simpleData.images ,
          //           TypeOfProduct: FreeProduct.TypeOfProduct,
          //           variant_name: null,
          //           itemDiscountPercentage:  null,
          //           itemDiscountAmount: null,
          //           qty: 1,
          //           price:  0,
          //           totalprice: 0,
          //           free: true,
          //           status: true,
          //           createDate: Date(),
          //         });
          //       }
  
          //     }
  
          //     }catch(err){
          //       errorLogger.error(err, "\n", "\n");
          //       console.log("77777777777777", err);
          //       return res.status(500).json({
          //         allErrors: [],
          //         status: "error",
          //         msg: "Something Went Wrong! Please try agian after sometime.",
          //       });
          //     }
          
          //  }

          }
    

        } 
    
        
        CartDetailArray.push({
          product_id: CartItem.product_id,
          product_name: productData?.product_name,
          images,
          TypeOfProduct: CartItem.TypeOfProduct,
          variant_name: CartItem.variant_name,
          itemDiscountPercentage: +itemDiscountPercentage ? +itemDiscountPercentage : null,
          itemDiscountAmount: +itemDiscountAmount ? +itemDiscountAmount : null,
          qty: CartItem.qty,
          price:  price,
          totalprice: totalPrice,
          status: true,
          createDate: Date(),
          fixedTimeDelivery: productData?.fixedTimeDelivery,
          standardDelivery: productData?.standardDelivery,
          midNightDelivery: productData?.midNightDelivery,
          willBeDeliveredBy:productData?.willBeDeliveredBy,
          slaLowerLimit:productData?.slaLowerLimit,
          slaUpperLimit:productData?.slaUpperLimit
        });

  

      }
      couponError = false;

      if( couponData ){
        
        if( couponData.discountType == "couponValue"){
          if(subtotalIncludingTax >= couponData.couponValue){
            if(couponData.discountAmount){
              totalDiscount += couponData.discountAmount
            }
            else if(couponData.discountPercentage){
              discountAmount = subtotalIncludingTax * couponData.discountPercentage/100
              if(couponData.discount_upto){
                discountAmount = discountAmount <= couponData.discount_upto ? discountAmount : couponData.discount_upto
              }
              totalDiscount += discountAmount

            }
          //   else if( couponData.discountProduct ){
      
          //     try {
          //      var FreeProduct = await ProductData.findById(couponData.discountProduct)
          //      if (FreeProduct) {
          //       if(FreeProduct.TypeOfProduct == 'simple'){

          //         CartDetailArray.push({
          //           product_id: FreeProduct._id.toString(),
          //           product_name: FreeProduct?.product_name,
          //           images:FreeProduct.simpleData.images ,
          //           TypeOfProduct: FreeProduct.TypeOfProduct,
          //           variant_name: null,
          //           itemDiscountPercentage:  null,
          //           itemDiscountAmount: null,
          //           qty: 1,
          //           price:  0,
          //           totalprice: 0,
          //           free: true,
          //           status: true,
          //           createDate: Date(),
          //         });
          //       }
  
          //     }
  
          //     }catch(err){
          //       errorLogger.error(err, "\n", "\n");
          //       console.log("77777777777777", err);
          //       return res.status(500).json({
          //         allErrors: [],
          //         status: "error",
          //         msg: "Something Went Wrong! Please try agian after sometime.",
          //       });
          //     }
          
          //  }
          }else{
            applied_coupons = null;
            couponError = true

          }


        }
      }
      if( couponData && couponData.discountType != "couponValue" && prodCouponNotAppli == true){
        return res.status(400).json({
          message: "errror",
          data: "coupon not applicable",
          code: 0,
        });
      }
      var deliveryCharges = +decryptedData.deliveryCharges || existingCart?.deliveryCharges

      // Ensure deliveryCharges is non-negative
if (deliveryCharges < 0) {
  deliveryCharges = existingCart?.deliveryCharges || 0;  // Reset to existing cart delivery charges or default to 0
}
      if(decryptedData.deliverySlot == "standardDelivery"){
        deliveryCharges = +decryptedData.deliveryCharges || 0
      }
      var DeliverySlot =  decryptedData.deliverySlot || existingCart?.deliverySlot
      var DeliveryTime = null
      if(DeliverySlot== "fixedTimeDelivery"){
        DeliveryTime =   decryptedData.DeliveryTime || existingCart?.DeliveryTime;
      }


      var prices = {
        grand_total: 
           subtotalIncludingTax - totalDiscount + deliveryCharges,
        subtotal_excluding_tax: subtotalExcludingTax,
        subtotal_including_tax: subtotalIncludingTax, 
          discount: totalDiscount,
      }

      var jsonData = {
        user_id: decryptedData.user_id || existingCart?.user_id,
        userName: decryptedData.userName || existingCart?.userName || getUser?.name,
        countryCode: decryptedData.countryCode || existingCart?.countryCode || existingCart?.countryCode,
        userEmail: decryptedData.userEmail || existingCart?.userEmail || getUser?.email ,
        userMobile: decryptedData.userMobile || existingCart?.userMobile || getUser?.contactNumber,
        prices: prices,
        billing_address: decryptedData.billing_address || existingCart?.billing_address,
        shipping_address: existingCart?.shipping_address,
        // selected_shipping_method: decryptedData.selected_shipping_method || existingCart.selected_shipping_method,
        selected_payment_method: decryptedData.selected_payment_method ? decryptedData.selected_payment_method : existingCart?.selected_payment_method ? existingCart.selected_payment_method : "Razorpay" ,
        applied_coupons: applied_coupons,
        // customerEmail: decryptedData.customerEmail || existingCart.customerEmail,
        CartDetail: CartDetailArray,
        message_on_cake: decryptedData.message_on_cake || existingCart?.message_on_cake,
        message_on_letter: decryptedData.message_on_letter || existingCart?.message_on_letter ,
        delivery_instructions: decryptedData.delivery_instructions || existingCart?.delivery_instructions,
        pincode: pincode || existingCart?.pincode,
        senderName: decryptedData.senderName || existingCart?.senderName,
        occasion: decryptedData.occasion || existingCart?.occasion,
        device_name: decryptedData.device_name || existingCart?.device_name,
        CURRENCY: decryptedData.CURRENCY || existingCart?.CURRENCY,
        DeliveryDate:  existingCart?.DeliveryDate,
        DeliveryTime:  DeliveryTime, //decryptedData.DeliveryTime || existingCart?.DeliveryTime,
        deliverySlot: decryptedData.deliverySlot || existingCart?.deliverySlot,
        deliveryCharges : deliveryCharges,
        extraDeliveryCharges: existingCart?.extraDeliveryCharges,
        updatedAt:new Date(),
        mailSent:false,

      }

      const data = await table.findOneAndUpdate(
        { _id: cartId },
        { $set: jsonData },
        {new: true}).populate('billing_address').populate('shipping_address').lean();
        const encryptedCartData = encryptResponseData(data);
      res.status(200).json({
        message: "ok",
        data: encryptedCartData,
        allErrors,
        code: 1,
        couponError,
      });

  }
  catch (err) {
    errorLogger.error(err, "\n", "\n");
    console.log("errrr === ", err);
  }
}
module.exports.mergeCart = async function (req, res) {
  try {
    var {
      user_id,
      guest_cart_id,
      mergeStatus

      } = req.body
      if (!user_id){
        return res.status(400).json({message:"pls provide user id"})
      }
      var getUser = await User.findOne({ _id: user_id,staus:true })

      if (!getUser){
        return res.status(400).json({message:"incorrect user id"})
      }

      if(!guest_cart_id){
        return res.status(200).json({
          cartId : getUser.cartID
        })
      }
 
      if (user_id){
        var getUser = await User.findOne({ _id: user_id })
      }
      if(user_id && !getUser){
        return res.status(400).json({message:"invalid user id"})
      }
      var userCart = await table.findOne({
        _id: mongoose.Types.ObjectId(getUser.cartID),
      });
      var guestCart = await table.findOne({
        _id: mongoose.Types.ObjectId(guest_cart_id),
      });
      userCart = JSON.parse(JSON.stringify(userCart))
      guestCart = JSON.parse(JSON.stringify(guestCart))
      var userCartDetail = userCart.CartDetail
      var guestCartDetail = guestCart.CartDetail
      if(mergeStatus){

      
        var existingCartItem;            
            for (const guestCartItem of guestCartDetail) {
              existingCartItem = userCartDetail.find(
                (item) => mongoose.Types.ObjectId(item.product_id).equals(guestCartItem.product_id) && item.variant_name === guestCartItem.variant_name 
              );
            
              if (existingCartItem) {
                existingCartItem.qty += guestCartItem.qty;
              } else {
                userCartDetail.push(guestCartItem);
              }
            }
    
  
    
        
        var prices = {
          grand_total: 
          userCart.prices.grand_total + guestCart.prices.grand_total,
          subtotal_excluding_tax: userCart.prices.subtotal_excluding_tax + guestCart.prices.subtotal_excluding_tax,
          subtotal_including_tax: userCart.prices.subtotal_including_tax + guestCart.prices.subtotal_including_tax, 
            discount: userCart.prices.discount + guestCart.prices.discount 
        }

        var jsonData = {
          user_id: req.body.user_id,
          userName: getUser.name,
          userEmail: getUser.email ,
          userMobile: getUser.contactNumber,
          prices: prices,
          billing_address:  getUser.billing_address || guestCart.billing_address,
          shipping_address: guestCart.shipping_address || userCart.shipping_address,
          // selected_shipping_method: guestCart.selected_shipping_method || userCart.selected_shipping_method,
          selected_payment_method: guestCart.selected_payment_method || userCart.selected_payment_method,
          applied_coupons: guestCart.applied_coupons || userCart.applied_coupons,
          // customerEmail: guestCart.customerEmail || userCart.customerEmail,
          CartDetail: userCartDetail,
          message_on_cake: guestCart.message_on_cake || userCart.message_on_cake,
          message_on_letter: guestCart.message_on_letter || userCart.message_on_letter ,
          delivery_instructions: guestCart.delivery_instructions || userCart.delivery_instructions,
          pincode: guestCart.pincode || userCart.pincode,
          senderName: guestCart.senderName || userCart.senderName ,
          occasion: guestCart.occasion || userCart.occasion ,
          device_name: guestCart.device_name || userCart.device_name ,
          CURRENCY: guestCart.CURRENCY || userCart.CURRENCY ,
          DeliveryDate: guestCart.DeliveryDate || userCart.DeliveryDate ,
          DeliveryTime: guestCart.DeliveryTime || userCart.DeliveryTime ,
          deliverySlot: guestCart.deliverySlot || userCart.deliverySlot ,
          deliveryCharges: guestCart.deliveryCharges || userCart.deliveryCharges ,
          extraDeliveryCharges: guestCart.extraDeliveryCharges || userCart.extraDeliveryCharges ,
          updatedAt:new Date(),
          mailSent:false,


          
        }
      }else{
             var jsonData = {
          user_id: req.body.user_id,
          userName: getUser.name,
          userEmail: getUser.email ,
          userMobile: getUser.contactNumber,
          prices: guestCart.prices,
          billing_address:  getUser.billing_address,
          shipping_address: guestCart.shipping_address,
          // selected_shipping_method: guestCart.selected_shipping_method || userCart.selected_shipping_method,
          selected_payment_method: guestCart.selected_payment_method,
          applied_coupons: guestCart.applied_coupons,
          // customerEmail: guestCart.customerEmail || userCart.customerEmail,
          CartDetail: guestCartDetail,
          message_on_cake: guestCart.message_on_cake ,
          message_on_letter: guestCart.message_on_letter,
          delivery_instructions: guestCart.delivery_instructions,
          pincode: guestCart.pincode,
          senderName: guestCart.senderName,
          occasion: guestCart.occasion,
          device_name: guestCart.device_name,
          CURRENCY: guestCart.CURRENCY,
          DeliveryDate: guestCart.DeliveryDate,
          DeliveryTime: guestCart.DeliveryTime,
          deliverySlot: guestCart.deliverySlot,
          deliveryCharges: guestCart.deliveryCharges,
          extraDeliveryCharges: guestCart.extraDeliveryCharges,
          updatedAt:new Date(),
          mailSent:false,



          
        }

      }
      const data = await table.findOneAndUpdate(
        { _id: getUser.cartID },
        { $set: jsonData },
        {new: true}).lean()
        await table.findByIdAndRemove(guest_cart_id)
    
      res.status(200).json({
        message: "ok",
        data: data,
        code: 1,
      });

  }
  catch (err) {
    errorLogger.error(err, "\n", "\n");
    console.log("errrr === ", err);
  }
}

module.exports.GetAllGuestCart = async function (req, res) {

  var addToCartID = req.params.cartId
  let allErrors = []
  if(!addToCartID){
    return res.status(400).Json({
      message:"Bad reqeust, cart id is not provided"
    })
  }
  try {
    var existingCart =  await table.findOne({
      _id: mongoose.Types.ObjectId(addToCartID),
    }).populate('billing_address').populate('shipping_address');
    if (!existingCart){
      return res.status(400).json({message: 'cart not exist!'})
    }
    if (existingCart.CartDetail.length<1){
      return res.status(200).json({data:existingCart})
    }

    var pincode = existingCart.pincode
    var availableVendor = await vendorModel.find({"pinCodes.pincode" : pincode, status: "Active"},{_id:1})
    var availableVendors = availableVendor.map((data) => {return data._id})

    var prod, qty, variant;
    cartDetail = existingCart?.CartDetail.map((cart) => {
                prod = cart.product_id;
                qty = cart.qty;
                variant = cart.variant_name ? cart.variant_name : null
                return {'product_id': prod, 'product_name':cart.product_name, 'qty': qty, 'variant_name': variant, 'TypeOfProduct': cart.TypeOfProduct} })
    if (cartDetail.length < 1){
      return false
    }

    var couponData;
    var applied_coupons = existingCart?.applied_coupons

    var couponCode = applied_coupons ? applied_coupons : null 


    if (couponCode) {
       
      const data = await couponModel
        .findOne({ coupon_code: couponCode.toUpperCase(),status:true })
        .populate("discountProduct")
        .exec();

      if (!data) {
        allErrors.push(
          "Invalid Coupon Code",
        );
      } else {
          // ... Rest of the coupon validation and processing ...
          var start = data.start_date;
          var end = data.end_date;
          var todayDate = new Date();
          if (todayDate >= start && todayDate <= end) {
            if (data.usageLimit !== null) {
              // console.log("here --------------------->>>>>> 1");
              var usageLimit = +data.usageLimit;
            } else {
              // console.log("here --------------------->>>>>> 2");
              var usageLimit = Infinity;
            }
            // console.log(usageLimit);
            let couponUseInOrders = await bookingDataBase
              .find({
                couponId: mongoose.Types.ObjectId(data._id),
                payment:{$ne:'Failed'},

              })
              .count();
            let totalUsage = couponUseInOrders
            if (totalUsage + 1 > usageLimit) {
              // allErrors.push(
              //   "coupon has been expired",
              // );
              await table.findOneAndUpdate({_id: addToCartID},{$set:{applied_coupons:null}});
            }
          else{


          couponData = {
            // ... Populate couponData based on your logic ...
            _id: data._id,
            couponValue: +data.couponValue,
            name: data.name,
            description: data.description,
            image: data.image,
            tc: data.tc,
            coupon_code: data.coupon_code,
            usageLimit: data.usageLimit,
            UserType: data.UserType,
            discountType: data.discountType,
            discountAmount: +data.discountAmount,
            discountLocation: data.discountLocation,
            discountPercentage: +data.discountPercentage,
            discount_upto: +data.discount_upto,
            region: data.region,
            ProductCategoryType: data.ProductCategoryType,
            __v: data.__v,
            created_at: data.created_at,
            status: data.status,
            categoryDetail: data.categoryDetail,
            productDetail: data.productDetail,
            couponNoOfUsed: data.couponNoOfUsed,
            couponUsed: data.couponUsed,
            discountProductPackageId: data.discountProductPackageId,
            // discountProductPackagedata: packageDataPush,
            discountProduct: data.discountProduct,
            end_date: data.end_date,
            start_date: data.start_date,
          selectedVariants:data?.selectedVariants?.length > 0 ? data?.selectedVariants :[]


        }   
      }         
      }else{
        // allErrors.push(
        //     "coupon has been expired",
        //   );
        await table.findOneAndUpdate({_id: addToCartID},{$set:{applied_coupons:null}});


      }
    }
  }

  var prodCouponNotAppli = false

  if( couponData && couponData.discountType != "couponValue" ){
    prodCouponNotAppli = true

  }
  let productsToCheck = [];
  cartDetail.forEach((el) => {
    
    productsToCheck.push(el.product_id.toString());});
  
  var productData, images;
  var price = 0, totalPrice=0, totalDiscount=0, subtotalExcludingTax=0, subtotalIncludingTax=0;
  var CartDetailArray = [];
  let simpleProductsQuantity = {};
  let configProductsQuantity = {};
  var itemDiscountPercentage=0,itemDiscountAmount =0;
  var occationPrice; var discountAmount;


  for( const CartItem of cartDetail){
    if (CartItem.TypeOfProduct == 'configurable') {
    
      [productData] = await ProductData.aggregate([
        {
          $match: {
            _id: mongoose.Types.ObjectId(
              CartItem.product_id
            ),
            product_vendors: {$in: availableVendors } ,
            "configurableData.variant_name": CartItem.variant_name,
          },
        },
        {
          $addFields: {
            simpleData: {
              $ifNull: ["$simpleData", []],
            },
            configurableData: {
              $ifNull: ["$configurableData", []],
            },
            groupData: {
              $ifNull: ["$groupData", []],
            },
          },
        },
        // For adding quantity keys
        ...[
          {
            $lookup: {
              from: "inventory_items",
              let: { product_id: "$_id" },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ["$product_id", "$$product_id"] },
                        // {
                        //   $eq: [
                        //     "$region",
                        //     mongoose.Types.ObjectId(regionID),
                        //   ],
                        // },
                        {
                          product_vendors: { in: availableVendors }
                        },
                        {
                          $eq: ["$variant_name", CartItem.variant_name],
                        },
                      ],
                    },
                  },
                },
                {
                  $group: {
                    _id: null,
                    productQuantity: { $sum: "$productQuantity" },
                    bookingQuantity: { $sum: "$bookingQuantity" },
                    availableQuantity: { $sum: "$availableQuantity" },
                    lostQuantity: { $sum: "$lostQuantity" },
                    returnQuantity: { $sum: "$returnQuantity" },
                    inhouseQuantity: { $sum: "$inhouseQuantity" },
                  },
                },
                // {
                //   $group: {
                //     _id: null,
                //     productQuantity: { $max: "$productQuantity" },
                //     bookingQuantity: { $max: "$bookingQuantity" },
                //     availableQuantity: { $max: "$availableQuantity" },
                //     lostQuantity: { $max: "$lostQuantity" },
                //     returnQuantity: { $max: "$returnQuantity" },
                //     inhouseQuantity: { $max: "$inhouseQuantity" },
                //   },
                // },
                { $project: { _id: 0 } },
              ],
              as: "inventories",
            },
          },
          {
            $unwind: {
              path: "$inventories",
              preserveNullAndEmptyArrays: true,
            },
          },

          {
            $addFields: {
              productQuantity: {
                $cond: {
                  if: { $eq: ["$manageInventory", true] },
                  then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                  else: 1000,
                },
              },
              bookingQuantity: {
                $cond: {
                  if: { $eq: ["$manageInventory", true] },
                  then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                  else: 0,
                },
              },
              availableQuantity: {
                $cond: {
                  if: { $eq: ["$status", true] },
                  then: {
                    $cond: {
                      if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                      then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                      else: 1000
                    }
                  },
                  else: 0
                }
              },
              lostQuantity: {
                $cond: {
                  if: { $eq: ["$manageInventory", true] },
                  then: {
                          $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                        },
                  else: 0,
                },
              },
              returnQuantity: {
                $cond: {
                  if: { $eq: ["$manageInventory", true] },
                  then:   {
                          $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                        },
                  else: 0,
                },
              },
              inhouseQuantity: {
                $cond: {
                  if: { $eq: ["$manageInventory", true] },
                  then:  {
                          $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                        },
                  else: 0,
                },
              },
            },
          },
        ],
        // For Populating other keys
        ...[
          {
            $lookup: {
              from: "unit_measurements",
              localField: "unitMeasurement",
              foreignField: "_id",
              as: "unitMeasurement",
            },
          },
          {
            $unwind: {
              path: "$unitMeasurement",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $lookup: {
              from: "taxs",
              localField: "salesTaxOutSide",
              foreignField: "_id",
              as: "salesTaxOutSideData",
            },
          },

          {
            $unwind: "$salesTaxOutSideData" // Unwind the array created by the $lookup
          },
          {
              $addFields: {
                salesTaxOutSide: "$salesTaxOutSideData" // Replace the original field with joined data
              }
          },
          {
              $project: {
                salesTaxOutSideData: 0 // Remove the temporary field
              }
          },


          {
            $unwind: { path: "$salesTaxOutSide", preserveNullAndEmptyArrays: true },
          },
          {
            $lookup: {
                from: "taxs",
                localField: "salesTaxWithIn",
                foreignField: "_id",
                as: "salesTaxWithInData" // Store joined data in a new array field
            }
          },
          {
              $unwind: "$salesTaxWithInData" // Unwind the array created by the $lookup
          },
          {
              $addFields: {
                  salesTaxWithIn: "$salesTaxWithInData" // Replace the original field with joined data
              }
          },
          {
              $project: {
                  salesTaxWithInData: 0 // Remove the temporary field
              }
          },

        ],
        
        {
          $project: {
            product_name: 1,
            unitMeasurement: 1,
            product_categories: 1,

            // preOrderRemainQty: 1,
            // preOrder: 1,
            availableQuantity: 1,
            continueSellingEvenOutofStock:1,
            status: 1,
            configurableData: 1,
            product_categories: 1,
            salesTaxWithIn: 1,
            salesTaxOutSide: 1,
            // occations: 1
            fixedTimeDelivery: 1,
            standardDelivery: 1,
            midNightDelivery: 1,
            willBeDeliveredBy:1,
                slaLowerLimit:1,
                slaUpperLimit:1
 

          },
        },
      ]);
      if (!productData) {
        allErrors.push(`${CartItem.product_name} is not avaliable at this location pls remove this product`);
        // return res.status(500).json({
        //   message: "errror",
        //   data: "Something went wrong",
        //   code: 0,
        // });
      }



      var availQty = productData.availableQuantity;
      var totalQty = CartItem.qty;
      console.log("totalQty = ", totalQty, " and availQty = ", availQty);

      if (
        !configProductsQuantity[
          `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
        ]
      ) {
        configProductsQuantity[
          `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
        ] = [
          productData.product_name,
          pincode,
          availQty,
          totalQty,
          productData.unitMeasurement,
          productData?.continueSellingEvenOutofStock,
        ];
      } else {
        configProductsQuantity[
          `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
        ][2] = availQty;
        configProductsQuantity[
          `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
        ][3] += totalQty;
        configProductsQuantity[
          `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
        ][5] = productData?.continueSellingEvenOutofStock;

      }
    }
    else if (CartItem.TypeOfProduct == 'simple') {
      try {
        // var productItemId = CartDetailI.without_package
        //   ? null
        //   : CartDetailI.productItemId;

        [productData] = await ProductData.aggregate([
          {
            $match: {
              _id: mongoose.Types.ObjectId(CartItem.product_id),
              // "simpleData.region": mongoose.Types.ObjectId(regionID),
              product_vendors: {$in: availableVendors } ,

            },
          },
          {
            $addFields: {
              simpleData: {
                $ifNull: ["$simpleData", []],
              },
              configurableData: {
                $ifNull: ["$configurableData", []],
              },
              groupData: {
                $ifNull: ["$groupData", []],
              },
            },
          },
          // For adding quantity keys
          ...[
            {
              $lookup: {
                from: "inventory_items",
                let: { product_id: "$_id" },
                pipeline: [
                  {
                    $match: {
                      $expr: {
                        $and: [
                          { $eq: ["$product_id", "$$product_id"] },
                          // {
                          //   $eq: [
                          //     "$region",
                          //     mongoose.Types.ObjectId(regionID),
                          //   ],
                          // },
                          {
                            product_vendors: { in: availableVendors }
                          },

                        ],
                      },
                    },
                  },
                  {
                    $group: {
                      _id: null,
                      productQuantity: { $sum: "$productQuantity" },
                      bookingQuantity: { $sum: "$bookingQuantity" },
                      availableQuantity: { $sum: "$availableQuantity" },
                      lostQuantity: { $sum: "$lostQuantity" },
                      returnQuantity: { $sum: "$returnQuantity" },
                      inhouseQuantity: { $sum: "$inhouseQuantity" },
                    },
                  },
                  // {
                  //   $group: {
                  //     _id: null,
                  //     productQuantity: { $max: "$productQuantity" },
                  //     bookingQuantity: { $max: "$bookingQuantity" },
                  //     availableQuantity: { $max: "$availableQuantity" },
                  //     lostQuantity: { $max: "$lostQuantity" },
                  //     returnQuantity: { $max: "$returnQuantity" },
                  //     inhouseQuantity: { $max: "$inhouseQuantity" },
                  //   },
                  // },
                  { $project: { _id: 0 } },
                ],
                as: "inventories",
              },
            },
            {
              $unwind: {
                path: "$inventories",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $addFields: {
                productQuantity: {
                  $cond: {
                    if: { $eq: ["$manageInventory", true] },
                    then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                    else: 1000,
                  },
                },
                bookingQuantity: {
                  $cond: {
                    if: { $eq: ["$manageInventory", true] },
                    then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                    else: 0,
                  },
                },
          
                availableQuantity: {
                  $cond: {
                    if: { $eq: ["$status", true] },
                    then: {
                      $cond: {
                        if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                        then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                        else: 1000
                      }
                    },
                    else: 0
                  }
                },
                lostQuantity: {
                  $cond: {
                    if: { $eq: ["$manageInventory", true] },
                    then: {
                            $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                          },
                    else: 0,
                  },
                },
                returnQuantity: {
                  $cond: {
                    if: { $eq: ["$manageInventory", true] },
                    then:   {
                            $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                          },
                    else: 0,
                  },
                },
                inhouseQuantity: {
                  $cond: {
                    if: { $eq: ["$manageInventory", true] },
                    then:  {
                            $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                          },
                    else: 0,
                  },
                },
              },
            },
          ],
          // For Populating other keys
          ...[
            {
              $lookup: {
                from: "unit_measurements",
                localField: "unitMeasurement",
                foreignField: "_id",
                as: "unitMeasurement",
              },
            },
            {
              $unwind: {
                path: "$unitMeasurement",
                preserveNullAndEmptyArrays: true,
              },
            },
      
            {
              $lookup: {
                from: "taxs",
                localField: "salesTaxOutSide",
                foreignField: "_id",
                as: "salesTaxOutSideData",
              },
            },

            {
              $unwind: "$salesTaxOutSideData" // Unwind the array created by the $lookup
            },
            {
                $addFields: {
                  salesTaxOutSide: "$salesTaxOutSideData" // Replace the original field with joined data
                }
            },
            {
                $project: {
                  salesTaxOutSideData: 0 // Remove the temporary field
                }
            },


            {
              $unwind: { path: "$salesTaxOutSide", preserveNullAndEmptyArrays: true },
            },
            {
              $lookup: {
                  from: "taxs",
                  localField: "salesTaxWithIn",
                  foreignField: "_id",
                  as: "salesTaxWithInData" // Store joined data in a new array field
              }
            },
            {
                $unwind: "$salesTaxWithInData" // Unwind the array created by the $lookup
            },
            {
                $addFields: {
                    salesTaxWithIn: "$salesTaxWithInData" // Replace the original field with joined data
                }
            },
            {
                $project: {
                    salesTaxWithInData: 0 // Remove the temporary field
                }
            },


          ],
          {
            $project: {
              product_name: 1,
              unitMeasurement: 1,
              product_categories: 1,
              // preOrderRemainQty: 1,
              // preOrder: 1,
              availableQuantity: 1,
              continueSellingEvenOutofStock:1,
              status: 1,
              simpleData:1,
              product_categories: 1,
              salesTaxWithIn: 1,
              salesTaxOutSide: 1,
              // occations: 1
              fixedTimeDelivery: 1,
              standardDelivery: 1,
              midNightDelivery: 1,
              willBeDeliveredBy:1,
              slaLowerLimit:1,
              slaUpperLimit:1

            },
          },
        ]);

        if (!productData) {
          allErrors.push(`${CartItem.product_name} is not avaliable at this location pls remove this product`);

          // return res.status(500).json({
          //   message: "errror",
          //   data: "Something went wrong",
          //   code: 0,
          // });
        }

// console.log(productData)
        //// console.log(req.body)
        var availQty = productData.availableQuantity;
        // var totalQty = 
        //   CartDetailI.without_package === true &&
        //   CartDetailI.preOrder == false
        //     ? CartDetailI.unitQuantity * CartDetailI.qty
        //     : CartDetailI.packet_size * CartDetailI.qty;
        var totalQty = CartItem.qty

        console.log("totalQty = ", totalQty, " and availQty = ", availQty);

        if (
          !simpleProductsQuantity[`${CartItem.product_id}__${pincode}`]
        ) {
          simpleProductsQuantity[
            `${CartItem.product_id}__${pincode}`
          ] = [
            productData.product_name,
            pincode,
            availQty,
            totalQty,
            productData.unitMeasurement,
            productData?.continueSellingEvenOutofStock,

          ];
        } else {
          simpleProductsQuantity[
            `${CartItem.product_id}__${pincode}`
          ][2] = availQty;
          simpleProductsQuantity[
            `${CartItem.product_id}__${pincode}`
          ][3] += totalQty;
          simpleProductsQuantity[
            `${CartItem.product_id}__${pincode}`
          ][5] = productData?.continueSellingEvenOutofStock;
        }

      } catch (error) {
        errorLogger.error(error, "\n", "\n");
        console.log("errror", error);
      }
    }

    else if (CartItem.TypeOfProduct == 'group') {
      try {
        productData = await ProductData.findOne(
          { _id: CartItem.product_id }
        ).populate('salesTaxOutSide salesTaxWithIn groupData.sets.product').lean();
    
        // for (let j = 0; j < productData.groupData.length; j++) {
          // let set = productData.groupData[j];
          let set = productData.groupData;
          let setQty = 0;
          for (let k = 0; k < set.sets.length; k++) {
            let product = set.sets[k].product;
            let [productData1] = await ProductData.aggregate([
              {
                $match: {
                  _id: mongoose.Types.ObjectId(product._id),
                  // "simpleData.region": mongoose.Types.ObjectId(regionID),
                  product_vendors:{$in: availableVendors},
                },
              },
              {
                $addFields: {
                  simpleData: {
                    $ifNull: ["$simpleData", []],
                  },
                  configurableData: {
                    $ifNull: ["$configurableData", []],
                  },
                  groupData: {
                    $ifNull: ["$groupData", []],
                  },
                },
              },
              // For adding quantity keys
              ...[
                {
                  $lookup: {
                    from: "inventory_items",
                    let: { product_id: "$_id" },
                    pipeline: [
                      {
                        $match: {
                          $expr: {
                            $and: [
                              { $eq: ["$product_id", "$$product_id"] },
                              // {
                              //   $eq: [
                              //     "$region",
                              //     mongoose.Types.ObjectId(regionID),
                              //   ],
                              // },
                              {
                                product_vendors: { in: availableVendors }
                              },
    
                            ],
                          },
                        },
                      },
                          {
                        $group: {
                          _id: null,
                          productQuantity: { $sum: "$productQuantity" },
                          bookingQuantity: { $sum: "$bookingQuantity" },
                          availableQuantity: { $sum: "$availableQuantity" },
                          lostQuantity: { $sum: "$lostQuantity" },
                          returnQuantity: { $sum: "$returnQuantity" },
                          inhouseQuantity: { $sum: "$inhouseQuantity" },
                        },
                      },
                      // {
                      //   $group: {
                      //     _id: null,
                      //     productQuantity: { $max: "$productQuantity" },
                      //     bookingQuantity: { $max: "$bookingQuantity" },
                      //     availableQuantity: { $max: "$availableQuantity" },
                      //     lostQuantity: { $max: "$lostQuantity" },
                      //     returnQuantity: { $max: "$returnQuantity" },
                      //     inhouseQuantity: { $max: "$inhouseQuantity" },
                      //   },
                      // },
                      { $project: { _id: 0 } },
                    ],
                    as: "inventories",
                  },
                },
                {
                  $unwind: {
                    path: "$inventories",
                    preserveNullAndEmptyArrays: true,
                  },
                },
      
                {
                  $addFields: {
                    productQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                        else: 1000,
                      },
                    },
                    bookingQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                        else: 0,
                      },
                    },
                    availableQuantity: {
                      $cond: {
                        if: { $eq: ["$status", true] },
                        then: {
                          $cond: {
                            if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                            then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                            else: 1000
                          }
                        },
                        else: 0
                      }
                    },
                    lostQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then: {
                                $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                    returnQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:   {
                                $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                    inhouseQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:  {
                                $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                  },
                },
              ],
              // For Populating other keys
              ...[
                {
                  $lookup: {
                    from: "unit_measurements",
                    localField: "unitMeasurement",
                    foreignField: "_id",
                    as: "unitMeasurement",
                  },
                },
                {
                  $unwind: {
                    path: "$unitMeasurement",
                    preserveNullAndEmptyArrays: true,
                  },
                },
              ],
              {
                $project: {
                  product_name: 1,
                  unitMeasurement: 1,
                  // preOrderRemainQty: 1,
                  // preOrder: 1,
                  availableQuantity: 1,
                  continueSellingEvenOutofStock:1,
                  // occations: 1,
                  status: 1,
                },
              },
            ]);
            if (!productData1) {
              allErrors.push(`${CartItem.product_name} is not avaliable at this location pls remove this product`);
    
              // return res.status(500).json({
              //   message: "errror",
              //   data: "Something went wrong",
              //   code: 0,
              // });
            }
    

            var availQty = productData1.availableQuantity;
            var totalQty = set.sets[k].preset * CartItem.qty;
            console.log(
              "totalQty = ",
              totalQty,
              " and availQty = ",
              availQty
            );

            if (
              !simpleProductsQuantity[`${productData1._id}__${pincode}`]
            ) {
              simpleProductsQuantity[`${productData1._id}__${pincode}`] = [
                productData1.product_name,
                pincode,
                availQty,
                totalQty,
                productData1.unitMeasurement,
                productData1?.continueSellingEvenOutofStock,
              ];
            } else {
              simpleProductsQuantity[
                `${productData1._id}__${pincode}`
              ][2] = availQty;
              simpleProductsQuantity[
                `${productData1._id}__${pincode}`
              ][3] += totalQty;
              simpleProductsQuantity[
                `${productData1._id}__${pincode}`
              ][5] = productData1?.continueSellingEvenOutofStock;

            }
          }
        // }
        // console.log("========================= 2");
      } catch (err) {
        console.log("err #:::::", err);
        errorLogger.error(err, "\n", "\n");
      }
    }
    for (const key in simpleProductsQuantity) {
      if (Object.hasOwnProperty.call(simpleProductsQuantity, key)) {
        const element = simpleProductsQuantity[key];
        if (
          element[2] < element[3] &&
          productsToCheck.includes(key.split("__")[0]) && !element[5]
          // productsToCheck.includes(key) && !element[5]

        ) {
          allErrors.push(
            ` ${element[0]} more than ${element[2]} ${element[4].name}`
          );
        }
      }
    }

    for (const key in configProductsQuantity) {
      if (Object.hasOwnProperty.call(configProductsQuantity, key)) {
        const element = configProductsQuantity[key];
        if (
          element[2] < element[3] &&
          productsToCheck.includes(key.split("__")[0]) && !element[5]
        ) {
          allErrors.push(
            ` ${element[0]} more than ${element[2]} ${element[4].name}`
          );
        }
      }
    }

    // if (allErrors.length > 0) {
    //   allErrors.push({
    //     message: "errror",
    //     data: allErrors,
    //     code: 0,
    //   });
    // }
    var couponApplicable = false
    var match;
    occationPrice = 0
    var DateNow = new Date()
    // console.log(productData);return;
    if(CartItem.TypeOfProduct == 'configurable'){
      for (const item of productData?.configurableData) {
        if (item.variant_name === CartItem.variant_name) {
          for(let i of item.occations){
            if(DateNow >= i.start_date && DateNow <= i.end_date){
              // if(existingCart.DeliveryDate >= i.start_date && existingCart.DeliveryDate <= i.end_date){
               occationPrice = i.price;
               break;
            }
          }
            // images =   item.images
            price = occationPrice ? occationPrice : item.selling_price;
            break; // No need to continue the loop once a match is found
        }
    }
    images =   productData?.configurableData[0].images


    }
    else if(CartItem.TypeOfProduct == 'simple'){   
      for(let i of productData.simpleData.occations){
        if(DateNow >= i.start_date && DateNow <= i.end_date){
          // if(existingCart.DeliveryDate >= i.start_date && existingCart.DeliveryDate <= i.end_date ){
           occationPrice = i.price;
           break;
        }
      }

            price = occationPrice ? occationPrice : productData?.simpleData.selling_price; 
            images =  productData?.simpleData.images;          
      
    }
    else if(CartItem.TypeOfProduct == 'group'){
      for(let i of productData.groupData.occations){
        if(DateNow >= i.start_date && DateNow <= i.end_date){
          // if(existingCart.DeliveryDate >= i.start_date && existingCart.DeliveryDate <= i.end_date){
           occationPrice = i.price;
           break;
        }
      }  
         
      price = occationPrice ? occationPrice : productData?.groupData.selling_price;
      images =  productData?.groupData.images;          
    }

    // if(CartItem.TypeOfProduct == 'configurable'){
    //   for (const item of productData?.configurableData) {
    //     if (item.variant_name === CartItem.variant_name) {
    //         price = item.selling_price;
    //         images =   item.images


    //         break; // No need to continue the loop once a match is found
    //     }
    // }

    // }
    // else if(CartItem.TypeOfProduct == 'simple'){     
    //         price = productData?.simpleData.selling_price; 
    //         images =  productData?.simpleData.images;  
    //       }
    // else if(CartItem.TypeOfProduct == 'group'){     
    //   price = productData?.groupData.selling_price;  
    //   images =  productData?.groupData.images; 
              
    // }
    totalPrice = price*CartItem.qty;
    product_categories = productData?.product_categories;
    // stateData = [121004,110004];
    // if (stateData.includes(pincode)) {
    //   tax = 0; // Default tax value
    
    //   if (productData.salesTaxOutSide && productData.salesTaxOutSide.taxData) {
    //     const totalTax = productData.salesTaxOutSide.taxData.reduce(
    //       (acc, taxObj) => acc + taxObj.tax_percent,
    //       0
    //     );
    //     tax = totalTax;
    //   }
    // } else {
      tax = 0; // Default tax value
    
      if (productData.salesTaxWithIn && productData.salesTaxWithIn.taxData) {
        const totalTax = productData.salesTaxWithIn.taxData.reduce(
          (acc, taxObj) => acc + taxObj.tax_percent,
          0
        );
        tax = totalTax;
      }
    // }
    subtotalExcludingTax += price*CartItem.qty - price*CartItem.qty*tax/100
    subtotalIncludingTax += price*CartItem.qty
    
    if( couponData && couponData.discountType != "couponValue" ){
    for (const coupon of couponData.categoryDetail) {
      match = product_categories.find((cat) => cat.equals(coupon.category_id));
      if (match) {
          couponApplicable = true;
          break;
      }
    }
    for( const coupon of couponData.productDetail) {
        if(CartItem.product_id.toString() == coupon.product_id.toString() ) {
          couponApplicable = true

          break;
        }
      }
    

      if(couponApplicable){
        prodCouponNotAppli = false;
        if(couponData.discountPercentage) {
          discountAmount = CartItem.qty*price * couponData.discountPercentage/100
          if(couponData.discount_upto){
            discountAmount = discountAmount <= couponData.discount_upto ? discountAmount : couponData.discount_upto
          }
          totalPrice = price*CartItem.qty - discountAmount;
          totalDiscount += discountAmount

          itemDiscountPercentage = (discountAmount*100)/price*CartItem.qty
            
        }
        else if ( couponData.discountAmount ) {
          discountAmount = couponData.discountAmount*CartItem.qty 
          totalPrice = price*CartItem.qty - couponData.discountAmount*CartItem.qty 
          totalDiscount += discountAmount
          itemDiscountAmount = discountAmount
        }
        else if( couponData.discountProduct ){
      
          try {
           var FreeProduct = await ProductData.findById(couponData.discountProduct)
           if (FreeProduct) {
            if(FreeProduct.TypeOfProduct == 'simple'){

              CartDetailArray.push({
                product_id: FreeProduct._id.toString(),
                product_name: FreeProduct?.product_name,
                product_categories: FreeProduct?.product_categories,

                fixedTimeDelivery: FreeProduct?.fixedTimeDelivery,
                standardDelivery: FreeProduct?.standardDelivery,
                midNightDelivery: FreeProduct?.midNightDelivery,
                willBeDeliveredBy:FreeProduct?.willBeDeliveredBy,
                slaLowerLimit:FreeProduct?.slaLowerLimit,
                slaUpperLimit:FreeProduct?.slaUpperLimit,
                images:FreeProduct.simpleData.images ,
                TypeOfProduct: FreeProduct.TypeOfProduct,
                variant_name: null,
                itemDiscountPercentage:  null,
                itemDiscountAmount: null,
                qty: 1,
                price:  0,
                totalprice: 0,
                free: true,
                status: true,
                createDate: Date(),
              });
            }

          }

          }catch(err){
            errorLogger.error(err, "\n", "\n");
            console.log("77777777777777", err);
            return res.status(500).json({
              allErrors: [],
              status: "error",
              msg: "Something Went Wrong! Please try agian after sometime.",
            });
          }
      
       }

      }
 

    } 
    

    
    CartDetailArray.push({
      product_id: CartItem.product_id,
      product_name: productData?.product_name,
      product_categories: productData?.product_categories,

      fixedTimeDelivery: productData?.fixedTimeDelivery,
      standardDelivery: productData?.standardDelivery,
      midNightDelivery: productData?.midNightDelivery,
      willBeDeliveredBy:productData?.willBeDeliveredBy,
      slaLowerLimit:productData?.slaLowerLimit,
      slaUpperLimit:productData?.slaUpperLimit,
      images,
      TypeOfProduct: CartItem.TypeOfProduct,
      variant_name: CartItem.variant_name,
      itemDiscountPercentage: itemDiscountPercentage ? itemDiscountPercentage : null,
      itemDiscountAmount: itemDiscountAmount ? itemDiscountAmount : null,
      qty: CartItem.qty,
      price:  price,
      totalprice: totalPrice,
      status: true,
      createDate: Date(),
    });



  }

  if( couponData && couponData.discountType == "couponValue" ){
        

      if( subtotalIncludingTax >= couponData.couponValue ){
        
        if(couponData.discountAmount){
          totalDiscount += couponData.discountAmount
        }
        else if(couponData.discountPercentage){
          discountAmount = subtotalIncludingTax * couponData.discountPercentage/100
          if(couponData.discount_upto){
            discountAmount = discountAmount <= couponData.discount_upto ? discountAmount : couponData.discount_upto
          }
          totalDiscount += discountAmount

        }
        else if( couponData.discountProduct ){
      
          try {
           var FreeProduct = await ProductData.findById(couponData.discountProduct)
           if (FreeProduct) {
            if(FreeProduct.TypeOfProduct == 'simple'){

              CartDetailArray.push({
                product_id: FreeProduct._id.toString(),
                product_name: FreeProduct?.product_name,
                product_categories: FreeProduct?.product_categories,

                fixedTimeDelivery: FreeProduct?.fixedTimeDelivery,
                standardDelivery: FreeProduct?.standardDelivery,
                midNightDelivery: FreeProduct?.midNightDelivery,
                willBeDeliveredBy:FreeProduct?.willBeDeliveredBy,
                slaLowerLimit:FreeProduct?.slaLowerLimit,
                slaUpperLimit:FreeProduct?.slaUpperLimit,
                images:FreeProduct.simpleData.images ,
                TypeOfProduct: FreeProduct.TypeOfProduct,
                variant_name: null,
                itemDiscountPercentage:  null,
                itemDiscountAmount: null,
                qty: 1,
                price:  0,
                totalprice: 0,
                free: true,
                status: true,
                createDate: Date(),
              });
            }

          }

          }catch(err){
            errorLogger.error(err, "\n", "\n");
            console.log("77777777777777", err);
            return res.status(500).json({
              allErrors: [],
              status: "error",
              msg: "Something Went Wrong! Please try agian after sometime.",
            });
          }
      
       }
      }


  }

  if( couponData && couponData.discountType != "couponValue" && prodCouponNotAppli == true){
    allErrors.push(
      "coupon not applicable",
    );
  }

 
   
  var deliveryCharges = req.body.deliveryCharges || existingCart.deliveryCharges

  var prices = {
    grand_total: 
       subtotalIncludingTax - totalDiscount + deliveryCharges,
    subtotal_excluding_tax: subtotalExcludingTax,
    subtotal_including_tax: subtotalIncludingTax, 
      discount: totalDiscount,
  }

  var jsonData = {
    _id: addToCartID,
    user_id:  existingCart.user_id,
    userName: existingCart.userName,
    userEmail: existingCart.userEmail,
    userMobile: existingCart.userMobile,
    countryCode: existingCart.countryCode,
    prices: prices,
    billing_address:  existingCart.billing_address,
    shipping_address:  existingCart.shipping_address,
    // selected_shipping_method: existingCart.selected_shipping_method,
    selected_payment_method: existingCart.selected_payment_method ? existingCart.selected_payment_method : "Razorpay",
    applied_coupons: applied_coupons,
    // customerEmail: existingCart.customerEmail,
    CartDetail: CartDetailArray,
    message_on_cake:  existingCart.message_on_cake,
    message_on_letter: existingCart.message_on_letter ,
    delivery_instructions: existingCart.delivery_instructions,
    pincode: existingCart.pincode,
    senderName: existingCart.senderName ,
    occasion:  existingCart.occasion ,
    device_name:  existingCart.device_name ,
    CURRENCY: existingCart.CURRENCY ,
    DeliveryDate:  null, //existingCart.DeliveryDate ,
    DeliveryTime: null, //existingCart.DeliveryTime ,
    deliverySlot:  existingCart.deliverySlot ,
    deliveryCharges:  existingCart.deliveryCharges ,
    extraDeliveryCharges: existingCart.extraDeliveryCharges

    
  }
  await table.findOneAndUpdate({_id: mongoose.Types.ObjectId(addToCartID)}, {$set:{DeliveryDate:null,DeliveryTime:null, sentMail24:false}});


  res.status(200).json({
    message: "ok",
    data: jsonData,
    allErrors,
    code: 1,
  });








  }
  catch (err) {
    errorLogger.error(err, "\n", "\n");
    console.log("errrr === ", err);
  }

 
  }

module.exports.removeCouponFromCart = async function (req, res) {
  
  var existingCart =  await table.findOne({
    _id: mongoose.Types.ObjectId(req.params.cartId),
  });
  if (existingCart.length<1){
    return false
  }
  let allErrors = []

  var pincode = existingCart.pincode
  var availableVendor = await vendorModel.find({"pinCodes.pincode" : pincode, status: "Active"},{_id:1})
  var availableVendors = availableVendor.map((data) => {return data._id})
  var occationPrice;
  var prod, qty, variant;
  cartDetail = existingCart?.CartDetail.map((cart) => {
              prod = cart.product_id;
              qty = cart.qty;
              variant = cart.variant_name ? cart.variant_name : null
              return {'product_id': prod, 'qty': qty, 'variant_name': variant, 'TypeOfProduct': cart.TypeOfProduct} })
  if (cartDetail.length < 1){
    return false
  }

  var couponData;
  applied_coupons = null

  var couponCode = applied_coupons ? applied_coupons : null 

  if (couponCode) {
     
    const data = await couponModel
      .findOne({ coupon_code: couponCode.toUpperCase() })
      .populate("discountProduct")
      .exec();

    if (!data) {
      allErrors.push(
        "Invalid Coupon Code",
      );
    } else {
        // ... Rest of the coupon validation and processing ...
        var start = data.start_date;
        var end = data.end_date;
        var todayDate = new Date();
        if (todayDate >= start && todayDate <= end) {
          if (data.usageLimit !== null) {
            // console.log("here --------------------->>>>>> 1");
            var usageLimit = +data.usageLimit;
          } else {
            // console.log("here --------------------->>>>>> 2");
            var usageLimit = Infinity;
          }
          // console.log(usageLimit);
          let couponUseInOrders = await bookingDataBase
            .find({
              couponId: mongoose.Types.ObjectId(data._id),
            })
            .count();
          let totalUsage = couponUseInOrders
          if (totalUsage + 1 > usageLimit) {
            allErrors.push(
              "coupon has been expired",
            );
          }
        else{


        couponData = {
          // ... Populate couponData based on your logic ...
          _id: data._id,
          couponValue: data.couponValue,
          name: data.name,
          description: data.description,
          image: data.image,
          tc: data.tc,
          coupon_code: data.coupon_code,
          usageLimit: data.usageLimit,
          UserType: data.UserType,
          discountType: data.discountType,
          discountAmount: data.discountAmount,
          discountLocation: data.discountLocation,
          discountPercentage: data.discountPercentage,
          discount_upto: data.discount_upto,
          region: data.region,
          ProductCategoryType: data.ProductCategoryType,
          __v: data.__v,
          created_at: data.created_at,
          status: data.status,
          categoryDetail: data.categoryDetail,
          productDetail: data.productDetail,
          couponNoOfUsed: data.couponNoOfUsed,
          couponUsed: data.couponUsed,
          discountProductPackageId: data.discountProductPackageId,
          // discountProductPackagedata: packageDataPush,
          discountProduct: data.discountProduct,
          end_date: data.end_date,
          start_date: data.start_date,
        selectedVariants:data?.selectedVariants?.length > 0 ? data?.selectedVariants :[]


      }   
    }         
    }else{
      allErrors.push(
          "coupon has been expired",
        );

    }
  }
}

let productsToCheck = [];
cartDetail.forEach((el) => {
  
  productsToCheck.push(el.product_id.toString());});

var productData, images;
var price = 0, totalPrice=0, totalDiscount=0, subtotalExcludingTax=0, subtotalIncludingTax=0;
var CartDetailArray = [];
let simpleProductsQuantity = {};
let configProductsQuantity = {};
var itemDiscountPercentage=0,itemDiscountAmount =0;

for( const CartItem of cartDetail){
  if (CartItem.TypeOfProduct == 'configurable') {
  
    [productData] = await ProductData.aggregate([
      {
        $match: {
          _id: mongoose.Types.ObjectId(
            CartItem.product_id
          ),
          product_vendors: {$in: availableVendors } ,
          "configurableData.variant_name": CartItem.variant_name,
        },
      },
      {
        $addFields: {
          simpleData: {
            $ifNull: ["$simpleData", []],
          },
          configurableData: {
            $ifNull: ["$configurableData", []],
          },
          groupData: {
            $ifNull: ["$groupData", []],
          },
        },
      },
      // For adding quantity keys
      ...[
        {
          $lookup: {
            from: "inventory_items",
            let: { product_id: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ["$product_id", "$$product_id"] },
                      // {
                      //   $eq: [
                      //     "$region",
                      //     mongoose.Types.ObjectId(regionID),
                      //   ],
                      // },
                      {
                        product_vendors: { in: availableVendors }
                      },
                      {
                        $eq: ["$variant_name", CartItem.variant_name],
                      },
                    ],
                  },
                },
              },
              {
                $group: {
                  _id: null,
                  productQuantity: { $sum: "$productQuantity" },
                  bookingQuantity: { $sum: "$bookingQuantity" },
                  availableQuantity: { $sum: "$availableQuantity" },
                  lostQuantity: { $sum: "$lostQuantity" },
                  returnQuantity: { $sum: "$returnQuantity" },
                  inhouseQuantity: { $sum: "$inhouseQuantity" },
                },
              },
              // {
              //   $group: {
              //     _id: null,
              //     productQuantity: { $max: "$productQuantity" },
              //     bookingQuantity: { $max: "$bookingQuantity" },
              //     availableQuantity: { $max: "$availableQuantity" },
              //     lostQuantity: { $max: "$lostQuantity" },
              //     returnQuantity: { $max: "$returnQuantity" },
              //     inhouseQuantity: { $max: "$inhouseQuantity" },
              //   },
              // },
              { $project: { _id: 0 } },
            ],
            as: "inventories",
          },
        },
        {
          $unwind: {
            path: "$inventories",
            preserveNullAndEmptyArrays: true,
          },
        },

        {
          $addFields: {
            productQuantity: {
              $cond: {
                if: { $eq: ["$manageInventory", true] },
                then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                else: 1000,
              },
            },
            bookingQuantity: {
              $cond: {
                if: { $eq: ["$manageInventory", true] },
                then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                else: 0,
              },
            },
            availableQuantity: {
              $cond: {
                if: { $eq: ["$status", true] },
                then: {
                  $cond: {
                    if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                    then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                    else: 1000
                  }
                },
                else: 0
              }
            },
            lostQuantity: {
              $cond: {
                if: { $eq: ["$manageInventory", true] },
                then: {
                        $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                      },
                else: 0,
              },
            },
            returnQuantity: {
              $cond: {
                if: { $eq: ["$manageInventory", true] },
                then:   {
                        $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                      },
                else: 0,
              },
            },
            inhouseQuantity: {
              $cond: {
                if: { $eq: ["$manageInventory", true] },
                then:  {
                        $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                      },
                else: 0,
              },
            },
          },
        },
      ],
      // For Populating other keys
      ...[
        {
          $lookup: {
            from: "unit_measurements",
            localField: "unitMeasurement",
            foreignField: "_id",
            as: "unitMeasurement",
          },
        },
        {
          $unwind: {
            path: "$unitMeasurement",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $lookup: {
            from: "taxs",
            localField: "salesTaxOutSide",
            foreignField: "_id",
            as: "salesTaxOutSideData",
          },
        },

        {
          $unwind: "$salesTaxOutSideData" // Unwind the array created by the $lookup
        },
        {
            $addFields: {
              salesTaxOutSide: "$salesTaxOutSideData" // Replace the original field with joined data
            }
        },
        {
            $project: {
              salesTaxOutSideData: 0 // Remove the temporary field
            }
        },


        {
          $unwind: { path: "$salesTaxOutSide", preserveNullAndEmptyArrays: true },
        },
        {
          $lookup: {
              from: "taxs",
              localField: "salesTaxWithIn",
              foreignField: "_id",
              as: "salesTaxWithInData" // Store joined data in a new array field
          }
        },
        {
            $unwind: "$salesTaxWithInData" // Unwind the array created by the $lookup
        },
        {
            $addFields: {
                salesTaxWithIn: "$salesTaxWithInData" // Replace the original field with joined data
            }
        },
        {
            $project: {
                salesTaxWithInData: 0 // Remove the temporary field
            }
        },

      ],
      
      {
        $project: {
          product_name: 1,
          unitMeasurement: 1,
          // preOrderRemainQty: 1,
          // preOrder: 1,
          availableQuantity: 1,
          continueSellingEvenOutofStock:1,
          status: 1,
          configurableData: 1,
          product_categories: 1,
          salesTaxWithIn: 1,
          salesTaxOutSide: 1,
          // occations: 1


        },
      },
    ]);
    if (!productData) {
      return res.status(500).json({
        message: "errror",
        data: "Something went wrong",
        code: 0,
      });
    }



    var availQty = productData.availableQuantity;
    var totalQty = CartItem.qty;
    console.log("totalQty = ", totalQty, " and availQty = ", availQty);

    if (
      !configProductsQuantity[
        `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
      ]
    ) {
      configProductsQuantity[
        `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
      ] = [
        productData.product_name,
        pincode,
        availQty,
        totalQty,
        productData.unitMeasurement,
        productData?.continueSellingEvenOutofStock,
      ];
    } else {
      configProductsQuantity[
        `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
      ][2] = availQty;
      configProductsQuantity[
        `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
      ][3] += totalQty;
      configProductsQuantity[
        `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
      ][5] = productData?.continueSellingEvenOutofStock;

    }
  }
  else if (CartItem.TypeOfProduct == 'simple') {
    try {
      // var productItemId = CartDetailI.without_package
      //   ? null
      //   : CartDetailI.productItemId;

      [productData] = await ProductData.aggregate([
        {
          $match: {
            _id: mongoose.Types.ObjectId(CartItem.product_id),
            // "simpleData.region": mongoose.Types.ObjectId(regionID),
            product_vendors: {$in: availableVendors } ,

          },
        },
        {
          $addFields: {
            simpleData: {
              $ifNull: ["$simpleData", []],
            },
            configurableData: {
              $ifNull: ["$configurableData", []],
            },
            groupData: {
              $ifNull: ["$groupData", []],
            },
          },
        },
        // For adding quantity keys
        ...[
          {
            $lookup: {
              from: "inventory_items",
              let: { product_id: "$_id" },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ["$product_id", "$$product_id"] },
                        // {
                        //   $eq: [
                        //     "$region",
                        //     mongoose.Types.ObjectId(regionID),
                        //   ],
                        // },
                        {
                          product_vendors: { in: availableVendors }
                        },

                      ],
                    },
                  },
                },
                {
                  $group: {
                    _id: null,
                    productQuantity: { $sum: "$productQuantity" },
                    bookingQuantity: { $sum: "$bookingQuantity" },
                    availableQuantity: { $sum: "$availableQuantity" },
                    lostQuantity: { $sum: "$lostQuantity" },
                    returnQuantity: { $sum: "$returnQuantity" },
                    inhouseQuantity: { $sum: "$inhouseQuantity" },
                  },
                },
                // {
                //   $group: {
                //     _id: null,
                //     productQuantity: { $max: "$productQuantity" },
                //     bookingQuantity: { $max: "$bookingQuantity" },
                //     availableQuantity: { $max: "$availableQuantity" },
                //     lostQuantity: { $max: "$lostQuantity" },
                //     returnQuantity: { $max: "$returnQuantity" },
                //     inhouseQuantity: { $max: "$inhouseQuantity" },
                //   },
                // },
                { $project: { _id: 0 } },
              ],
              as: "inventories",
            },
          },
          {
            $unwind: {
              path: "$inventories",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $addFields: {
              productQuantity: {
                $cond: {
                  if: { $eq: ["$manageInventory", true] },
                  then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                  else: 1000,
                },
              },
              bookingQuantity: {
                $cond: {
                  if: { $eq: ["$manageInventory", true] },
                  then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                  else: 0,
                },
              },
        
              availableQuantity: {
                $cond: {
                  if: { $eq: ["$status", true] },
                  then: {
                    $cond: {
                      if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                      then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                      else: 1000
                    }
                  },
                  else: 0
                }
              },
              lostQuantity: {
                $cond: {
                  if: { $eq: ["$manageInventory", true] },
                  then: {
                          $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                        },
                  else: 0,
                },
              },
              returnQuantity: {
                $cond: {
                  if: { $eq: ["$manageInventory", true] },
                  then:   {
                          $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                        },
                  else: 0,
                },
              },
              inhouseQuantity: {
                $cond: {
                  if: { $eq: ["$manageInventory", true] },
                  then:  {
                          $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                        },
                  else: 0,
                },
              },
            },
          },
        ],
        // For Populating other keys
        ...[
          {
            $lookup: {
              from: "unit_measurements",
              localField: "unitMeasurement",
              foreignField: "_id",
              as: "unitMeasurement",
            },
          },
          {
            $unwind: {
              path: "$unitMeasurement",
              preserveNullAndEmptyArrays: true,
            },
          },
    
          {
            $lookup: {
              from: "taxs",
              localField: "salesTaxOutSide",
              foreignField: "_id",
              as: "salesTaxOutSideData",
            },
          },

          {
            $unwind: "$salesTaxOutSideData" // Unwind the array created by the $lookup
          },
          {
              $addFields: {
                salesTaxOutSide: "$salesTaxOutSideData" // Replace the original field with joined data
              }
          },
          {
              $project: {
                salesTaxOutSideData: 0 // Remove the temporary field
              }
          },


          {
            $unwind: { path: "$salesTaxOutSide", preserveNullAndEmptyArrays: true },
          },
          {
            $lookup: {
                from: "taxs",
                localField: "salesTaxWithIn",
                foreignField: "_id",
                as: "salesTaxWithInData" // Store joined data in a new array field
            }
          },
          {
              $unwind: "$salesTaxWithInData" // Unwind the array created by the $lookup
          },
          {
              $addFields: {
                  salesTaxWithIn: "$salesTaxWithInData" // Replace the original field with joined data
              }
          },
          {
              $project: {
                  salesTaxWithInData: 0 // Remove the temporary field
              }
          },


        ],
        {
          $project: {
            product_name: 1,
            unitMeasurement: 1,
            // preOrderRemainQty: 1,
            // preOrder: 1,
            availableQuantity: 1,
            continueSellingEvenOutofStock:1,
            status: 1,
            simpleData:1,
            product_categories: 1,
            salesTaxWithIn: 1,
            salesTaxOutSide: 1,
            // occations: 1


          },
        },
      ]);

      if (!productData) {
        return res.status(500).json({
          message: "errror",
          data: "Something went wrong",
          code: 0,
        });
      }

// console.log(productData)
      //// console.log(req.body)
      var availQty = productData.availableQuantity;
      // var totalQty = 
      //   CartDetailI.without_package === true &&
      //   CartDetailI.preOrder == false
      //     ? CartDetailI.unitQuantity * CartDetailI.qty
      //     : CartDetailI.packet_size * CartDetailI.qty;
      var totalQty = CartItem.qty

      console.log("totalQty = ", totalQty, " and availQty = ", availQty);

      if (
        !simpleProductsQuantity[`${CartItem.product_id}__${pincode}`]
      ) {
        simpleProductsQuantity[
          `${CartItem.product_id}__${pincode}`
        ] = [
          productData.product_name,
          pincode,
          availQty,
          totalQty,
          productData.unitMeasurement,
          productData?.continueSellingEvenOutofStock,

        ];
      } else {
        simpleProductsQuantity[
          `${CartItem.product_id}__${pincode}`
        ][2] = availQty;
        simpleProductsQuantity[
          `${CartItem.product_id}__${pincode}`
        ][3] += totalQty;
        simpleProductsQuantity[
          `${CartItem.product_id}__${pincode}`
        ][5] = productData?.continueSellingEvenOutofStock;
      }

    } catch (error) {
      errorLogger.error(error, "\n", "\n");
      console.log("errror", error);
    }
  }

  else if (CartItem.TypeOfProduct == 'group') {
    try {
      productData = await ProductData.findOne(
        { _id: CartItem.product_id }
      ).populate('salesTaxOutSide salesTaxWithIn groupData.sets.product').lean();
  
      // for (let j = 0; j < productData.groupData.length; j++) {
        // let set = productData.groupData[j];
        let set = productData.groupData;
        let setQty = 0;
        for (let k = 0; k < set.sets.length; k++) {
          let product = set.sets[k].product;
          let [productData1] = await ProductData.aggregate([
            {
              $match: {
                _id: mongoose.Types.ObjectId(product._id),
                // "simpleData.region": mongoose.Types.ObjectId(regionID),
                product_vendors:{$in: availableVendors},
              },
            },
            {
              $addFields: {
                simpleData: {
                  $ifNull: ["$simpleData", []],
                },
                configurableData: {
                  $ifNull: ["$configurableData", []],
                },
                groupData: {
                  $ifNull: ["$groupData", []],
                },
              },
            },
            // For adding quantity keys
            ...[
              {
                $lookup: {
                  from: "inventory_items",
                  let: { product_id: "$_id" },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            { $eq: ["$product_id", "$$product_id"] },
                            // {
                            //   $eq: [
                            //     "$region",
                            //     mongoose.Types.ObjectId(regionID),
                            //   ],
                            // },
                            {
                              product_vendors: { in: availableVendors }
                            },
  
                          ],
                        },
                      },
                    },
                        {
                      $group: {
                        _id: null,
                        productQuantity: { $sum: "$productQuantity" },
                        bookingQuantity: { $sum: "$bookingQuantity" },
                        availableQuantity: { $sum: "$availableQuantity" },
                        lostQuantity: { $sum: "$lostQuantity" },
                        returnQuantity: { $sum: "$returnQuantity" },
                        inhouseQuantity: { $sum: "$inhouseQuantity" },
                      },
                    },
                    // {
                    //   $group: {
                    //     _id: null,
                    //     productQuantity: { $max: "$productQuantity" },
                    //     bookingQuantity: { $max: "$bookingQuantity" },
                    //     availableQuantity: { $max: "$availableQuantity" },
                    //     lostQuantity: { $max: "$lostQuantity" },
                    //     returnQuantity: { $max: "$returnQuantity" },
                    //     inhouseQuantity: { $max: "$inhouseQuantity" },
                    //   },
                    // },
                    { $project: { _id: 0 } },
                  ],
                  as: "inventories",
                },
              },
              {
                $unwind: {
                  path: "$inventories",
                  preserveNullAndEmptyArrays: true,
                },
              },
    
              {
                $addFields: {
                  productQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                      else: 1000,
                    },
                  },
                  bookingQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                      else: 0,
                    },
                  },
                  availableQuantity: {
                    $cond: {
                      if: { $eq: ["$status", true] },
                      then: {
                        $cond: {
                          if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                          then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                          else: 1000
                        }
                      },
                      else: 0
                    }
                  },
                  lostQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then: {
                              $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                  returnQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:   {
                              $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                  inhouseQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:  {
                              $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                },
              },
            ],
            // For Populating other keys
            ...[
              {
                $lookup: {
                  from: "unit_measurements",
                  localField: "unitMeasurement",
                  foreignField: "_id",
                  as: "unitMeasurement",
                },
              },
              {
                $unwind: {
                  path: "$unitMeasurement",
                  preserveNullAndEmptyArrays: true,
                },
              },
            ],
            {
              $project: {
                product_name: 1,
                unitMeasurement: 1,
                // preOrderRemainQty: 1,
                // preOrder: 1,
                availableQuantity: 1,
                continueSellingEvenOutofStock:1,
                // occations: 1,
                status: 1,
              },
            },
          ]);
  

          var availQty = productData1.availableQuantity;
          var totalQty = set.sets[k].preset * CartItem.qty;
          console.log(
            "totalQty = ",
            totalQty,
            " and availQty = ",
            availQty
          );

          if (
            !simpleProductsQuantity[`${productData1._id}__${pincode}`]
          ) {
            simpleProductsQuantity[`${productData1._id}__${pincode}`] = [
              productData1.product_name,
              pincode,
              availQty,
              totalQty,
              productData1.unitMeasurement,
              productData1?.continueSellingEvenOutofStock,
            ];
          } else {
            simpleProductsQuantity[
              `${productData1._id}__${pincode}`
            ][2] = availQty;
            simpleProductsQuantity[
              `${productData1._id}__${pincode}`
            ][3] += totalQty;
            simpleProductsQuantity[
              `${productData1._id}__${pincode}`
            ][5] = productData1?.continueSellingEvenOutofStock;

          }
        }
      // }
      // console.log("========================= 2");
    } catch (err) {
      console.log("err #:::::", err);
      errorLogger.error(err, "\n", "\n");
    }
  }
  for (const key in simpleProductsQuantity) {
    if (Object.hasOwnProperty.call(simpleProductsQuantity, key)) {
      const element = simpleProductsQuantity[key];
      if (
        element[2] < element[3] &&
        productsToCheck.includes(key.split("__")[0]) && !element[5]
        // productsToCheck.includes(key) && !element[5]

      ) {
        allErrors.push(
          ` ${element[0]} more than ${element[2]} ${element[4].name}`
        );
      }
    }
  }

  for (const key in configProductsQuantity) {
    if (Object.hasOwnProperty.call(configProductsQuantity, key)) {
      const element = configProductsQuantity[key];
      if (
        element[2] < element[3] &&
        productsToCheck.includes(key.split("__")[0]) && !element[5]
      ) {
        allErrors.push(
          ` ${element[0]} more than ${element[2]} ${element[4].name}`
        );
      }
    }
  }

  // if (allErrors.length > 0) {
  //   allErrors.push({
  //     message: "errror",
  //     data: allErrors,
  //     code: 0,
  //   });
  // }
  var couponApplicable = false
  var match;
  // console.log(productData);return;
  // if(CartItem.TypeOfProduct == 'configurable'){
  //   for (const item of productData?.configurableData) {
  //     if (item.variant_name === CartItem.variant_name) {
  //         price = item.selling_price;
  //         images =   item.images


  //         break; // No need to continue the loop once a match is found
  //     }
  // }

  // }
  // else if(CartItem.TypeOfProduct == 'simple'){     
  //         price = productData?.simpleData.selling_price; 
  //         images =  productData?.simpleData.images;  
  //       }
  // else if(CartItem.TypeOfProduct == 'group'){     
  //   price = productData?.groupData.selling_price;  
  //   images =  productData?.groupData.images; 
            
  // }
  occationPrice = 0
  var DateNow = new Date()
  // console.log(productData);return;
  if(CartItem.TypeOfProduct == 'configurable'){
    for (const item of productData?.configurableData) {
      if (item.variant_name === CartItem.variant_name) {
        for(let i of item.occations){
          if(DateNow >= i.start_date && DateNow <= i.end_date){
            // if(existingCart.DeliveryDate >= i.start_date && existingCart.DeliveryDate <= i.end_date){
             occationPrice = i.price;
             break;
          }
        }
          // images =   item.images
          price = occationPrice ? occationPrice : item.selling_price;
          break; // No need to continue the loop once a match is found
      }
  }
  images =   productData?.configurableData[0].images


  }
  else if(CartItem.TypeOfProduct == 'simple'){   
    for(let i of productData.simpleData.occations){
      if(DateNow >= i.start_date && DateNow <= i.end_date){
        // if(existingCart.DeliveryDate >= i.start_date && existingCart.DeliveryDate <= i.end_date ){
         occationPrice = i.price;
         break;
      }
    }

          price = occationPrice ? occationPrice : productData?.simpleData.selling_price; 
          images =  productData?.simpleData.images;          
    
  }
  else if(CartItem.TypeOfProduct == 'group'){
    for(let i of productData.groupData.occations){
      if(DateNow >= i.start_date && DateNow <= i.end_date){
        // if(existingCart.DeliveryDate >= i.start_date && existingCart.DeliveryDate <= i.end_date){
         occationPrice = i.price;
         break;
      }
    }  
       
    price = occationPrice ? occationPrice : productData?.groupData.selling_price;
    images =  productData?.groupData.images;          
  }

  totalPrice = price*CartItem.qty;
  product_categories = productData?.product_categories;
  // stateData = [121004,110004];
  // if (stateData.includes(pincode)) {
  //   tax = 0; // Default tax value
  
  //   if (productData.salesTaxOutSide && productData.salesTaxOutSide.taxData) {
  //     const totalTax = productData.salesTaxOutSide.taxData.reduce(
  //       (acc, taxObj) => acc + taxObj.tax_percent,
  //       0
  //     );
  //     tax = totalTax;
  //   }
  // } else {
    tax = 0; // Default tax value
  
    if (productData.salesTaxWithIn && productData.salesTaxWithIn.taxData) {
      const totalTax = productData.salesTaxWithIn.taxData.reduce(
        (acc, taxObj) => acc + taxObj.tax_percent,
        0
      );
      tax = totalTax;
    }
  // }
  subtotalExcludingTax += price*CartItem.qty - price*CartItem.qty*tax/100
  subtotalIncludingTax += price*CartItem.qty
  
  if( couponData ){
  for (const coupon of couponData.categoryDetail) {
    match = product_categories.find((cat) => cat.equals(coupon.category_id));
    if (match) {
        couponApplicable = true;
        break;
    }
  }

    for( const coupon of couponData.productDetail) {
      if(CartItem.product_id == coupon.product_id ) {
        couponApplicable = true
        break;
      }
    }
  

    if(couponApplicable){

      if(couponData.discountPercentage) {
        discountAmount = CartItem.qty*price * couponData.discountPercentage/100
        discountAmount = discountAmount <= couponData.discount_upto ? discountAmount : couponData.discount_upto
        totalPrice = price*CartItem.qty - discountAmount;
        totalDiscount += discountAmount

        itemDiscountPercentage = discountAmount
          
      }
      else if ( couponData.discountAmount ) {
        totalDiscount += couponData.discountAmount*CartItem.qty 
        totalPrice = price*CartItem.qty - couponData.discountAmount*CartItem.qty 

        itemDiscountAmount = totalDiscount
      }

    }

  } 

  
  CartDetailArray.push({
    product_id: CartItem.product_id,
    product_name: productData?.product_name,
    images,
    TypeOfProduct: CartItem.TypeOfProduct,
    variant_name: CartItem.variant_name,
    itemDiscountPercentage: itemDiscountPercentage ? itemDiscountPercentage : null,
    itemDiscountAmount: itemDiscountAmount ? itemDiscountAmount : null,
    qty: CartItem.qty,
    price:  price,
    totalprice: totalPrice,
    status: true,
    createDate: Date(),
  });



}

if( couponData ){
  
  if( couponData.discountType == "couponValue"){
    totalDiscount += couponData.discountAmount


  }
}

var prices = {
  grand_total: 
     subtotalIncludingTax - totalDiscount,
  subtotal_excluding_tax: subtotalExcludingTax,
  subtotal_including_tax: subtotalIncludingTax, 
    discount: totalDiscount,
}

var jsonData = {
  user_id:  existingCart.user_id,
  userName: existingCart.userName,
  userEmail: existingCart.userEmail,
  userMobile: existingCart.userMobile,
  countryCode:existingCart.countryCode,
  prices: prices,
  billing_address:  existingCart.billing_address,
  shipping_address:  existingCart.shipping_address,
  selected_shipping_method: existingCart.selected_shipping_method,
  selected_payment_method: existingCart.selected_payment_method,
  applied_coupons: applied_coupons,
  customerEmail: existingCart.customerEmail,
  CartDetail: CartDetailArray,
  message_on_cake:  existingCart.message_on_cake,
  message_on_letter: existingCart.message_on_letter ,
  pincode: existingCart.delivery_instructions,
  pincode: existingCart.pincode,
  mailSent:false,
  updatedAt: new Date(),


  
}



  const data = await table.findOneAndUpdate(
    { _id: req.params.cartId },
    { $set: jsonData },
    {new: true}).lean()
    const encryptedCartData = encryptResponseData(data);
  res.status(200).json({
    message: "ok",
    data: encryptedCartData,
    allErrors,
    code: 1,
  });
}

module.exports.updateCartWithDeliveryDate = async function (req, res) {
  try {
    const encryptedData = req.body.data;
    const decryptedData = decryptData(encryptedData);
      var cartId = decryptedData.cartId
     
      if(!cartId){
        return res.status(400).json({
          message:"cart id is mandatory"
        })
      }
      var existingCart = await table.findOne({
        _id: mongoose.Types.ObjectId(cartId),
      });
      if(!existingCart){
        return res.status(400).json({message:"invalid cart id"})
      }

      var user_id = decryptedData.user_id || existingCart?.user_id
      if (user_id){
        var getUser = await User.findOne({ _id: user_id })
      }
      if(user_id && !getUser){
        return res.status(400).json({message:"invalid user id"})
      }
      var DeliveryDate = decryptedData.DeliveryDate;
      if(!DeliveryDate && !decryptedData.DeliveryDate1){
        return res.status(400).json({message:"please enter delivery date!"})
      }else{
        DeliveryDate = new Date(DeliveryDate);
      }
      if(decryptedData.DeliveryDate1){
        let temp = new Date(decryptedData.DeliveryDate1);
        temp.setHours(temp.getHours() + 5);
        temp.setMinutes(temp.getMinutes() + 30);
        DeliveryDate = temp
      }
      var pincode =  existingCart.pincode
      var availableVendor = await vendorModel.find({"pinCodes.pincode" : pincode, status: "Active"},{_id:1})
      var availableVendors = availableVendor.map((data) => {return data._id})

 
          var prod, qty, variant;
          var cartDetail = existingCart?.CartDetail.map((cart) => {
                      prod = cart.product_id;
                      qty = cart.qty;
                      variant = cart.variant_name ? cart.variant_name : null
                      return {'product_id': prod, 'qty': qty, 'variant_name': variant, 'TypeOfProduct': cart.TypeOfProduct} })
                      
      //     for (const oldCartItem of oldCart) {
      //       const existingCartItem = cartDetail.find(
      //         (item) => mongoose.Types.ObjectId(item.product_id).equals(oldCartItem.product_id) && item.variant_name === oldCartItem.variant_name 
      //       );
          
      //       if (existingCartItem) {
      //         existingCartItem.qty += oldCartItem.qty;
      //       } else {
      //         cartDetail.push(oldCartItem);
      //       }
      //     }

      //   }
 
      // }
      cartDetail = cartDetail.reduce((obj,cart) => {
        prod = cart.product_id;
        qty = cart.qty;
        variant = cart.variant_name ? cart.variant_name : null
        if (qty>0){
          obj.push({'product_id': prod, 'qty': qty, 'variant_name': variant, 'TypeOfProduct': cart.TypeOfProduct});
        }
        return obj },[]);


      var couponData;
      let allErrors = [];
      // if(useExistingCoupon){
      //   applied_coupons = existingCart?.applied_coupons
      // }
      // else{
      //   applied_coupons = decryptedData.applied_coupons || null;
      // }
      applied_coupons = decryptedData.applied_coupons || (existingCart && existingCart.applied_coupons) || null;
      var couponCode = applied_coupons ? applied_coupons : null 

      if (couponCode) {
       
          const data = await couponModel
            .findOne({ coupon_code: couponCode.toUpperCase(),status:true })
            .populate("discountProduct")
            .exec();
  
          if (!data) {
            return res.status(400).json({
              message: "errror",
              data: "Invalid Coupon Code",
              code: 0,
            });
          } else {
              // ... Rest of the coupon validation and processing ...
              var start = data.start_date;
              var end = data.end_date;
              var todayDate = new Date();
              if (todayDate >= start && todayDate <= end) {
                if (data.usageLimit !== null) {
                  // console.log("here --------------------->>>>>> 1");
                  var usageLimit = +data.usageLimit;
                } else {
                  // console.log("here --------------------->>>>>> 2");
                  var usageLimit = Infinity;
                }
                // console.log(usageLimit);
                let couponUseInOrders = await bookingDataBase
                  .find({
                    couponId: mongoose.Types.ObjectId(data._id),
                    payment:{$ne:'Failed'},
                  })
                  .count();
                let totalUsage = couponUseInOrders
                if (totalUsage + 1 > usageLimit) {
                  return res.status(400).json({
                    message: "errror",
                    data: "coupon has been expired",
                    code: 0,
                  });
                }
              else{

  
              couponData = {
                // ... Populate couponData based on your logic ...
                _id: data._id,
                couponValue: data.couponValue,
                name: data.name,
                description: data.description,
                image: data.image,
                tc: data.tc,
                coupon_code: data.coupon_code,
                usageLimit: data.usageLimit,
                UserType: data.UserType,
                discountType: data.discountType,
                discountAmount: data.discountAmount,
                discountLocation: data.discountLocation,
                discountPercentage: data.discountPercentage,
                discount_upto: data.discount_upto,
                region: data.region,
                ProductCategoryType: data.ProductCategoryType,
                __v: data.__v,
                created_at: data.created_at,
                status: data.status,
                categoryDetail: data.categoryDetail,
                productDetail: data.productDetail,
                couponNoOfUsed: data.couponNoOfUsed,
                couponUsed: data.couponUsed,
                discountProductPackageId: data.discountProductPackageId,
                // discountProductPackagedata: packageDataPush,
                discountProduct: data.discountProduct,
                end_date: data.end_date,
                start_date: data.start_date,
              selectedVariants:data?.selectedVariants?.length > 0 ? data?.selectedVariants :[]


            }   
          }         
          }else{
            return res.status(400).json({
              message: "errror",
              data: "coupon has been expired",
              code: 0,
            });

          }
        }
      }

      let productsToCheck = [];
      cartDetail.forEach((el) => {
        
        productsToCheck.push(el.product_id.toString());});
      
      var productData, images;
      var price = 0, totalPrice=0, totalDiscount=0, subtotalExcludingTax=0, subtotalIncludingTax=0;
      var CartDetailArray = [];
      let simpleProductsQuantity = {};
      let configProductsQuantity = {};
      var itemDiscountPercentage=0,itemDiscountAmount =0;
      var occationPrice;var discountAmount;
      var occasion_msg = []




      for( const CartItem of cartDetail){
        if (CartItem.TypeOfProduct == 'configurable') {
        
          [productData] = await ProductData.aggregate([
            {
              $match: {
                _id: mongoose.Types.ObjectId(
                  CartItem.product_id
                ),
                product_vendors: {$in: availableVendors } ,
                "configurableData.variant_name": CartItem.variant_name,
              },
            },
            {
              $addFields: {
                simpleData: {
                  $ifNull: ["$simpleData", []],
                },
                configurableData: {
                  $ifNull: ["$configurableData", []],
                },
                groupData: {
                  $ifNull: ["$groupData", []],
                },
              },
            },
            // For adding quantity keys
            ...[
              {
                $lookup: {
                  from: "inventory_items",
                  let: { product_id: "$_id" },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            { $eq: ["$product_id", "$$product_id"] },
                            // {
                            //   $eq: [
                            //     "$region",
                            //     mongoose.Types.ObjectId(regionID),
                            //   ],
                            // },
                            {
                              product_vendors: { in: availableVendors }
                            },
                            {
                              $eq: ["$variant_name", CartItem.variant_name],
                            },
                          ],
                        },
                      },
                    },
                    {
                      $group: {
                        _id: null,
                        productQuantity: { $sum: "$productQuantity" },
                        bookingQuantity: { $sum: "$bookingQuantity" },
                        availableQuantity: { $sum: "$availableQuantity" },
                        lostQuantity: { $sum: "$lostQuantity" },
                        returnQuantity: { $sum: "$returnQuantity" },
                        inhouseQuantity: { $sum: "$inhouseQuantity" },
                      },
                    },
                    // {
                    //   $group: {
                    //     _id: null,
                    //     productQuantity: { $max: "$productQuantity" },
                    //     bookingQuantity: { $max: "$bookingQuantity" },
                    //     availableQuantity: { $max: "$availableQuantity" },
                    //     lostQuantity: { $max: "$lostQuantity" },
                    //     returnQuantity: { $max: "$returnQuantity" },
                    //     inhouseQuantity: { $max: "$inhouseQuantity" },
                    //   },
                    // },
                    { $project: { _id: 0 } },
                  ],
                  as: "inventories",
                },
              },
              {
                $unwind: {
                  path: "$inventories",
                  preserveNullAndEmptyArrays: true,
                },
              },
 
              {
                $addFields: {
                  productQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                      else: 1000,
                    },
                  },
                  bookingQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                      else: 0,
                    },
                  },
                  availableQuantity: {
                    $cond: {
                      if: { $eq: ["$status", true] },
                      then: {
                        $cond: {
                          if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                          then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                          else: 1000
                        }
                      },
                      else: 0
                    }
                  },
                  lostQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then: {
                              $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                  returnQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:   {
                              $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                  inhouseQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:  {
                              $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                },
              },
            ],
            // For Populating other keys
            ...[
              {
                $lookup: {
                  from: "unit_measurements",
                  localField: "unitMeasurement",
                  foreignField: "_id",
                  as: "unitMeasurement",
                },
              },
              {
                $unwind: {
                  path: "$unitMeasurement",
                  preserveNullAndEmptyArrays: true,
                },
              },
              {
                $lookup: {
                  from: "taxs",
                  localField: "salesTaxOutSide",
                  foreignField: "_id",
                  as: "salesTaxOutSideData",
                },
              },

              {
                $unwind: "$salesTaxOutSideData" // Unwind the array created by the $lookup
              },
              {
                  $addFields: {
                    salesTaxOutSide: "$salesTaxOutSideData" // Replace the original field with joined data
                  }
              },
              {
                  $project: {
                    salesTaxOutSideData: 0 // Remove the temporary field
                  }
              },


              {
                $unwind: { path: "$salesTaxOutSide", preserveNullAndEmptyArrays: true },
              },
              {
                $lookup: {
                    from: "taxs",
                    localField: "salesTaxWithIn",
                    foreignField: "_id",
                    as: "salesTaxWithInData" // Store joined data in a new array field
                }
              },
              {
                  $unwind: "$salesTaxWithInData" // Unwind the array created by the $lookup
              },
              {
                  $addFields: {
                      salesTaxWithIn: "$salesTaxWithInData" // Replace the original field with joined data
                  }
              },
              {
                  $project: {
                      salesTaxWithInData: 0 // Remove the temporary field
                  }
              },

            ],
            
            {
              $project: {
                product_name: 1,
                unitMeasurement: 1,
                // preOrderRemainQty: 1,
                // preOrder: 1,
                availableQuantity: 1,
                continueSellingEvenOutofStock:1,
                status: 1,
                configurableData: 1,
                product_categories: 1,
                salesTaxWithIn: 1,
                salesTaxOutSide: 1,
                // occations: 1
                fixedTimeDelivery: 1,
                standardDelivery: 1,
                midNightDelivery: 1,
                willBeDeliveredBy:1,
                slaLowerLimit:1,
                slaUpperLimit:1

              },
            },
          ]);
          if (!productData) {
            return res.status(500).json({
              message: "errror",
              data: "Something went wrong",
              code: 0,
            });
          }



          var availQty = productData.availableQuantity;
          var totalQty = CartItem.qty;
          console.log("totalQty = ", totalQty, " and availQty = ", availQty);

          if (
            !configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ]
          ) {
            configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ] = [
              productData.product_name,
              pincode,
              availQty,
              totalQty,
              productData.unitMeasurement,
              productData?.continueSellingEvenOutofStock,
            ];
          } else {
            configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ][2] = availQty;
            configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ][3] += totalQty;
            configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ][5] = productData?.continueSellingEvenOutofStock;

          }
        }
        else if (CartItem.TypeOfProduct == 'simple') {
          try {
            // var productItemId = CartDetailI.without_package
            //   ? null
            //   : CartDetailI.productItemId;

            [productData] = await ProductData.aggregate([
              {
                $match: {
                  _id: mongoose.Types.ObjectId(CartItem.product_id),
                  // "simpleData.region": mongoose.Types.ObjectId(regionID),
                  product_vendors: {$in: availableVendors } ,

                },
              },
              {
                $addFields: {
                  simpleData: {
                    $ifNull: ["$simpleData", []],
                  },
                  configurableData: {
                    $ifNull: ["$configurableData", []],
                  },
                  groupData: {
                    $ifNull: ["$groupData", []],
                  },
                },
              },
              // For adding quantity keys
              ...[
                {
                  $lookup: {
                    from: "inventory_items",
                    let: { product_id: "$_id" },
                    pipeline: [
                      {
                        $match: {
                          $expr: {
                            $and: [
                              { $eq: ["$product_id", "$$product_id"] },
                              // {
                              //   $eq: [
                              //     "$region",
                              //     mongoose.Types.ObjectId(regionID),
                              //   ],
                              // },
                              {
                                product_vendors: { in: availableVendors }
                              },
  
                            ],
                          },
                        },
                      },
                      {
                        $group: {
                          _id: null,
                          productQuantity: { $sum: "$productQuantity" },
                          bookingQuantity: { $sum: "$bookingQuantity" },
                          availableQuantity: { $sum: "$availableQuantity" },
                          lostQuantity: { $sum: "$lostQuantity" },
                          returnQuantity: { $sum: "$returnQuantity" },
                          inhouseQuantity: { $sum: "$inhouseQuantity" },
                        },
                      },
                      // {
                      //   $group: {
                      //     _id: null,
                      //     productQuantity: { $max: "$productQuantity" },
                      //     bookingQuantity: { $max: "$bookingQuantity" },
                      //     availableQuantity: { $max: "$availableQuantity" },
                      //     lostQuantity: { $max: "$lostQuantity" },
                      //     returnQuantity: { $max: "$returnQuantity" },
                      //     inhouseQuantity: { $max: "$inhouseQuantity" },
                      //   },
                      // },
                      { $project: { _id: 0 } },
                    ],
                    as: "inventories",
                  },
                },
                {
                  $unwind: {
                    path: "$inventories",
                    preserveNullAndEmptyArrays: true,
                  },
                },
                {
                  $addFields: {
                    productQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                        else: 1000,
                      },
                    },
                    bookingQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                        else: 0,
                      },
                    },
              
                    availableQuantity: {
                      $cond: {
                        if: { $eq: ["$status", true] },
                        then: {
                          $cond: {
                            if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                            then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                            else: 1000
                          }
                        },
                        else: 0
                      }
                    },
                    lostQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then: {
                                $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                    returnQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:   {
                                $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                    inhouseQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:  {
                                $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                  },
                },
              ],
              // For Populating other keys
              ...[
                {
                  $lookup: {
                    from: "unit_measurements",
                    localField: "unitMeasurement",
                    foreignField: "_id",
                    as: "unitMeasurement",
                  },
                },
                {
                  $unwind: {
                    path: "$unitMeasurement",
                    preserveNullAndEmptyArrays: true,
                  },
                },
          
                {
                  $lookup: {
                    from: "taxs",
                    localField: "salesTaxOutSide",
                    foreignField: "_id",
                    as: "salesTaxOutSideData",
                  },
                },

                {
                  $unwind: "$salesTaxOutSideData" // Unwind the array created by the $lookup
                },
                {
                    $addFields: {
                      salesTaxOutSide: "$salesTaxOutSideData" // Replace the original field with joined data
                    }
                },
                {
                    $project: {
                      salesTaxOutSideData: 0 // Remove the temporary field
                    }
                },


                {
                  $unwind: { path: "$salesTaxOutSide", preserveNullAndEmptyArrays: true },
                },
                {
                  $lookup: {
                      from: "taxs",
                      localField: "salesTaxWithIn",
                      foreignField: "_id",
                      as: "salesTaxWithInData" // Store joined data in a new array field
                  }
                },
                {
                    $unwind: "$salesTaxWithInData" // Unwind the array created by the $lookup
                },
                {
                    $addFields: {
                        salesTaxWithIn: "$salesTaxWithInData" // Replace the original field with joined data
                    }
                },
                {
                    $project: {
                        salesTaxWithInData: 0 // Remove the temporary field
                    }
                },

    
              ],
              {
                $project: {
                  product_name: 1,
                  unitMeasurement: 1,
                  // preOrderRemainQty: 1,
                  // preOrder: 1,
                  availableQuantity: 1,
                  continueSellingEvenOutofStock:1,
                  status: 1,
                  simpleData:1,
                  product_categories: 1,
                  salesTaxWithIn: 1,
                  salesTaxOutSide: 1,
                  // occations: 1
                  fixedTimeDelivery: 1,
                  standardDelivery: 1,
                  midNightDelivery: 1,
                  willBeDeliveredBy:1,
                  slaLowerLimit:1,
                  slaUpperLimit:1


                },
              },
            ]);

            if (!productData) {
              return res.status(500).json({
                message: "errror",
                data: "Something went wrong",
                code: 0,
              });
            }
    
// console.log(productData)
            //// console.log(decryptedData)
            var availQty = productData.availableQuantity;
            // var totalQty = 
            //   CartDetailI.without_package === true &&
            //   CartDetailI.preOrder == false
            //     ? CartDetailI.unitQuantity * CartDetailI.qty
            //     : CartDetailI.packet_size * CartDetailI.qty;
            var totalQty = CartItem.qty

            console.log("totalQty = ", totalQty, " and availQty = ", availQty);

            if (
              !simpleProductsQuantity[`${CartItem.product_id}__${pincode}`]
            ) {
              simpleProductsQuantity[
                `${CartItem.product_id}__${pincode}`
              ] = [
                productData.product_name,
                pincode,
                availQty,
                totalQty,
                productData.unitMeasurement,
                productData?.continueSellingEvenOutofStock,

              ];
            } else {
              simpleProductsQuantity[
                `${CartItem.product_id}__${pincode}`
              ][2] = availQty;
              simpleProductsQuantity[
                `${CartItem.product_id}__${pincode}`
              ][3] += totalQty;
              simpleProductsQuantity[
                `${CartItem.product_id}__${pincode}`
              ][5] = productData?.continueSellingEvenOutofStock;
            }

          } catch (error) {
            errorLogger.error(error, "\n", "\n");
            console.log("errror", error);
          }
        }

        else if (CartItem.TypeOfProduct == 'group') {
          try {
            productData = await ProductData.findOne(
              { _id: CartItem.product_id }
            ).populate('salesTaxOutSide salesTaxWithIn groupData.sets.product').lean();
        
            // for (let j = 0; j < productData.groupData.length; j++) {
              // let set = productData.groupData[j];
              let set = productData.groupData;
              let setQty = 0;
              for (let k = 0; k < set.sets.length; k++) {
                let product = set.sets[k].product;
                let [productData1] = await ProductData.aggregate([
                  {
                    $match: {
                      _id: mongoose.Types.ObjectId(product._id),
                      // "simpleData.region": mongoose.Types.ObjectId(regionID),
                      product_vendors:{$in: availableVendors},
                    },
                  },
                  {
                    $addFields: {
                      simpleData: {
                        $ifNull: ["$simpleData", []],
                      },
                      configurableData: {
                        $ifNull: ["$configurableData", []],
                      },
                      groupData: {
                        $ifNull: ["$groupData", []],
                      },
                    },
                  },
                  // For adding quantity keys
                  ...[
                    {
                      $lookup: {
                        from: "inventory_items",
                        let: { product_id: "$_id" },
                        pipeline: [
                          {
                            $match: {
                              $expr: {
                                $and: [
                                  { $eq: ["$product_id", "$$product_id"] },
                                  // {
                                  //   $eq: [
                                  //     "$region",
                                  //     mongoose.Types.ObjectId(regionID),
                                  //   ],
                                  // },
                                  {
                                    product_vendors: { in: availableVendors }
                                  },
        
                                ],
                              },
                            },
                          },
                              {
                            $group: {
                              _id: null,
                              productQuantity: { $sum: "$productQuantity" },
                              bookingQuantity: { $sum: "$bookingQuantity" },
                              availableQuantity: { $sum: "$availableQuantity" },
                              lostQuantity: { $sum: "$lostQuantity" },
                              returnQuantity: { $sum: "$returnQuantity" },
                              inhouseQuantity: { $sum: "$inhouseQuantity" },
                            },
                          },
                          // {
                          //   $group: {
                          //     _id: null,
                          //     productQuantity: { $max: "$productQuantity" },
                          //     bookingQuantity: { $max: "$bookingQuantity" },
                          //     availableQuantity: { $max: "$availableQuantity" },
                          //     lostQuantity: { $max: "$lostQuantity" },
                          //     returnQuantity: { $max: "$returnQuantity" },
                          //     inhouseQuantity: { $max: "$inhouseQuantity" },
                          //   },
                          // },
                          { $project: { _id: 0 } },
                        ],
                        as: "inventories",
                      },
                    },
                    {
                      $unwind: {
                        path: "$inventories",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
          
                    {
                      $addFields: {
                        productQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                            else: 1000,
                          },
                        },
                        bookingQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                            else: 0,
                          },
                        },
                        availableQuantity: {
                          $cond: {
                            if: { $eq: ["$status", true] },
                            then: {
                              $cond: {
                                if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                                then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                                else: 1000
                              }
                            },
                            else: 0
                          }
                        },
                        lostQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then: {
                                    $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                        returnQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:   {
                                    $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                        inhouseQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:  {
                                    $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                      },
                    },
                  ],
                  // For Populating other keys
                  ...[
                    {
                      $lookup: {
                        from: "unit_measurements",
                        localField: "unitMeasurement",
                        foreignField: "_id",
                        as: "unitMeasurement",
                      },
                    },
                    {
                      $unwind: {
                        path: "$unitMeasurement",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
                  ],
                  {
                    $project: {
                      product_name: 1,
                      unitMeasurement: 1,
                      // preOrderRemainQty: 1,
                      // preOrder: 1,
                      availableQuantity: 1,
                      continueSellingEvenOutofStock:1,
                      // occations: 1,
                      status: 1,
                    },
                  },
                ]);
                if (!productData1) {
        
                  return res.status(500).json({
                    message: "errror",
                    data: "Something went wrong",
                    code: 0,
                  });
                }
        
    
                var availQty = productData1.availableQuantity;
                var totalQty = set.sets[k].preset * CartItem.qty;
                console.log(
                  "totalQty = ",
                  totalQty,
                  " and availQty = ",
                  availQty
                );
    
                if (
                  !simpleProductsQuantity[`${productData1._id}__${pincode}`]
                ) {
                  simpleProductsQuantity[`${productData1._id}__${pincode}`] = [
                    productData1.product_name,
                    pincode,
                    availQty,
                    totalQty,
                    productData1.unitMeasurement,
                    productData1?.continueSellingEvenOutofStock,
                  ];
                } else {
                  simpleProductsQuantity[
                    `${productData1._id}__${pincode}`
                  ][2] = availQty;
                  simpleProductsQuantity[
                    `${productData1._id}__${pincode}`
                  ][3] += totalQty;
                  simpleProductsQuantity[
                    `${productData1._id}__${pincode}`
                  ][5] = productData1?.continueSellingEvenOutofStock;
    
                }
              }
            // }
            // console.log("========================= 2");
          } catch (err) {
            console.log("err #:::::", err);
            errorLogger.error(err, "\n", "\n");
          }
        }
        for (const key in simpleProductsQuantity) {
          if (Object.hasOwnProperty.call(simpleProductsQuantity, key)) {
            const element = simpleProductsQuantity[key];
            if (
              element[2] < element[3] &&
              productsToCheck.includes(key.split("__")[0]) && !element[5]
              // productsToCheck.includes(key) && !element[5]
  
            ) {
              allErrors.push(
                ` ${element[0]} more than ${element[2]} ${element[4].name}`
              );
            }
          }
        }
  
        for (const key in configProductsQuantity) {
          if (Object.hasOwnProperty.call(configProductsQuantity, key)) {
            const element = configProductsQuantity[key];
            if (
              element[2] < element[3] &&
              productsToCheck.includes(key.split("__")[0]) && !element[5]
            ) {
              allErrors.push(
                ` ${element[0]} more than ${element[2]} ${element[4].name}`
              );
            }
          }
        }
  
        // if (allErrors.length > 0) {
        //   allErrors.push({
        //     message: "errror",
        //     data: allErrors,
        //     code: 0,
        //   });
        // }
        if (allErrors.length > 0) {
          return res.status(400).json({
            message: "errror",
            data: allErrors,
            code: 0,
          });
        }
        var couponApplicable = false
        var match;
        // console.log(productData);return;
        // console.log(productData);return;
        var DateNow = new Date()
        occationPrice = 0;
        if(CartItem.TypeOfProduct == 'configurable'){
          for (const item of productData?.configurableData) {
            if (item.variant_name === CartItem.variant_name) {
              for(let i of item.occations){

                if(DateNow >= i.start_date && DateNow <= i.end_date){
                  // if(DeliveryDate >= i.start_date && DeliveryDate <= i.end_date){
                   occationPrice = i.price;
                   occasion_msg.push(`on occasion of ${i.name} between date range ${i.start_date} to  ${i.end_date}  price of product ${productData?.product_name, CartItem.variant_name} is  ${i.price}`)
                   break;
                }
              }
                // images =   item.images
                price = occationPrice ? occationPrice : item.selling_price;
                break; // No need to continue the loop once a match is found
            }
        }
        images =   productData?.configurableData[0].images

  
        }
        else if(CartItem.TypeOfProduct == 'simple'){   
          for(let i of productData.simpleData.occations){
                
            // if(DeliveryDate >= i.start_date && DeliveryDate <= i.end_date){
              if(DateNow >= i.start_date && DateNow <= i.end_date){
   
                occationPrice = i.price;
               occasion_msg.push(`on occasion of ${i.name} between date range ${i.start_date} to  ${i.end_date}  price of product ${productData?.product_name} is  ${i.price}`)
               break;
            }
          }
  
                price = occationPrice ? occationPrice : productData?.simpleData.selling_price; 
                images =  productData?.simpleData.images;          
          
        }
        else if(CartItem.TypeOfProduct == 'group'){
          for(let i of productData.groupData.occations){
                
            // if(DeliveryDate >= i.start_date && DeliveryDate <= i.end_date){
              if(DateNow >= i.start_date && DateNow <= i.end_date){

              occasion_msg.push(`on occasion of ${i.name} between date range ${i.start_date} to  ${i.end_date}  price of product ${productData?.product_name} is  ${i.price}`);
               occationPrice = i.price;
               break;
            }
          }  
             
          price = occationPrice ? occationPrice : productData?.groupData.selling_price;
          images =  productData?.groupData.images;          
        }
        // if(CartItem.TypeOfProduct == 'configurable'){
        //   for (const item of productData?.configurableData) {
        //     if (item.variant_name === CartItem.variant_name) {
        //         price = item.selling_price;
        //         images =   item.images


        //         break; // No need to continue the loop once a match is found
        //     }
        // }
  
        // }
        // else if(CartItem.TypeOfProduct == 'simple'){     
        //         price = productData?.simpleData.selling_price; 
        //         images =  productData?.simpleData.images;  
        //       }
        // else if(CartItem.TypeOfProduct == 'group'){     
        //   price = productData?.groupData.selling_price;  
        //   images =  productData?.groupData.images; 
                  
        // }
        totalPrice = price*CartItem.qty;
        product_categories = productData?.product_categories;
        // stateData = [121004,110004];
        // if (stateData.includes(pincode)) {
        //   tax = 0; // Default tax value
        
        //   if (productData.salesTaxOutSide && productData.salesTaxOutSide.taxData) {
        //     const totalTax = productData.salesTaxOutSide.taxData.reduce(
        //       (acc, taxObj) => acc + taxObj.tax_percent,
        //       0
        //     );
        //     tax = totalTax;
        //   }
        // } else {
          tax = 0; // Default tax value
        
          if (productData.salesTaxWithIn && productData.salesTaxWithIn.taxData) {
            const totalTax = productData.salesTaxWithIn.taxData.reduce(
              (acc, taxObj) => acc + taxObj.tax_percent,
              0
            );
            tax = totalTax;
          }
        // }
        subtotalExcludingTax += price*CartItem.qty - price*CartItem.qty*tax/100
        subtotalIncludingTax += price*CartItem.qty
        
        if( couponData && couponData.discountType != "couponValue"){
        for (const coupon of couponData.categoryDetail) {
          match = product_categories.find((cat) => cat.equals(coupon.category_id));
          if (match) {
              couponApplicable = true;
              break;
          }
        }
      
          for( const coupon of couponData.productDetail) {
            if(CartItem.product_id.toString() == coupon.product_id.toString() ) {
              couponApplicable = true
              break;
            }
          }
        

          if(couponApplicable){

            if(couponData.discountPercentage) {
              discountAmount = CartItem.qty*price * couponData.discountPercentage/100
              if(couponData.discount_upto){
                discountAmount = discountAmount <= couponData.discount_upto ? discountAmount : couponData.discount_upto
              }              
              totalPrice = price*CartItem.qty - discountAmount;
              totalDiscount += discountAmount

              itemDiscountPercentage = (discountAmount*100)/price*CartItem.qty
                
            }
            else if ( couponData.discountAmount ) {
              discountAmount = couponData.discountAmount*CartItem.qty 
              totalPrice = price*CartItem.qty - couponData.discountAmount*CartItem.qty 
              totalDiscount += discountAmount
              itemDiscountAmount = discountAmount
            }
          //   else if( couponData.discountProduct ){
      
          //     try {
          //      var FreeProduct = await ProductData.findById(couponData.discountProduct)
          //      if (FreeProduct) {
          //       if(FreeProduct.TypeOfProduct == 'simple'){

          //         CartDetailArray.push({
          //           product_id: FreeProduct._id.toString(),
          //           product_name: FreeProduct?.product_name,
          //           images:FreeProduct.simpleData.images ,
          //           TypeOfProduct: FreeProduct.TypeOfProduct,
          //           variant_name: null,
          //           itemDiscountPercentage:  null,
          //           itemDiscountAmount: null,
          //           qty: 1,
          //           price:  0,
          //           totalprice: 0,
          //           free: true,
          //           status: true,
          //           createDate: Date(),
          //         });
          //       }
  
          //     }
  
          //     }catch(err){
          //       errorLogger.error(err, "\n", "\n");
          //       console.log("77777777777777", err);
          //       return res.status(500).json({
          //         allErrors: [],
          //         status: "error",
          //         msg: "Something Went Wrong! Please try agian after sometime.",
          //       });
          //     }
          
          //  }

          }

        } 
    
        
        CartDetailArray.push({
          product_id: CartItem.product_id,
          product_name: productData?.product_name,

          fixedTimeDelivery: productData?.fixedTimeDelivery,
          standardDelivery: productData?.standardDelivery,
          midNightDelivery: productData?.midNightDelivery,
          willBeDeliveredBy:productData?.willBeDeliveredBy,
          slaLowerLimit:productData?.slaLowerLimit,
          slaUpperLimit:productData?.slaUpperLimit,
          images,
          TypeOfProduct: CartItem.TypeOfProduct,
          variant_name: CartItem.variant_name,
          itemDiscountPercentage: itemDiscountPercentage ? itemDiscountPercentage : null,
          itemDiscountAmount: itemDiscountAmount ? itemDiscountAmount : null,
          qty: CartItem.qty,
          price:  price,
          totalprice: totalPrice,
          status: true,
          createDate: Date(),
        });

  

      }

      if( couponData ){
        
        if( couponData.discountType == "couponValue"){
          if(subtotalIncludingTax >= couponData.couponValue){
            if(couponData.discountAmount){
              totalDiscount += couponData.discountAmount
            }
            else if(couponData.discountPercentage){
              discountAmount = subtotalIncludingTax * couponData.discountPercentage/100
              if(couponData.discount_upto){
                discountAmount = discountAmount <= couponData.discount_upto ? discountAmount : couponData.discount_upto
              }
              totalDiscount += discountAmount

            }
          //   else if( couponData.discountProduct ){
      
          //     try {
          //      var FreeProduct = await ProductData.findById(couponData.discountProduct)
          //      if (FreeProduct) {
          //       if(FreeProduct.TypeOfProduct == 'simple'){

          //         CartDetailArray.push({
          //           product_id: FreeProduct._id.toString(),
          //           product_name: FreeProduct?.product_name,
          //           images:FreeProduct.simpleData.images ,
          //           TypeOfProduct: FreeProduct.TypeOfProduct,
          //           variant_name: null,
          //           itemDiscountPercentage:  null,
          //           itemDiscountAmount: null,
          //           qty: 1,
          //           price:  0,
          //           totalprice: 0,
          //           free: true,
          //           status: true,
          //           createDate: Date(),
          //         });
          //       }
  
          //     }
  
          //     }catch(err){
          //       errorLogger.error(err, "\n", "\n");
          //       console.log("77777777777777", err);
          //       return res.status(500).json({
          //         allErrors: [],
          //         status: "error",
          //         msg: "Something Went Wrong! Please try agian after sometime.",
          //       });
          //     }
          
          //  }
          }


        }
      }

      var deliveryCharges = +decryptedData.deliveryCharges || existingCart.deliveryCharges

      // Ensure deliveryCharges is non-negative
if (deliveryCharges < 0) {
  deliveryCharges = existingCart?.deliveryCharges || 0;  // Reset to existing cart delivery charges or default to 0
}

      var prices = {
        grand_total: 
           subtotalIncludingTax - totalDiscount + deliveryCharges,
        subtotal_excluding_tax: subtotalExcludingTax,
        subtotal_including_tax: subtotalIncludingTax, 
          discount: totalDiscount,
      }

      var jsonData = {
        user_id: existingCart.user_id,
        userName:  existingCart.userName || getUser?.name,
        userEmail:  existingCart.userEmail || getUser?.email ,
        userMobile:  existingCart.userMobile || getUser?.contactNumber,
        countryCode: existingCart.countryCode  ,
        prices: prices,
        billing_address:  existingCart.billing_address,
        shipping_address: existingCart.shipping_address,
        // selected_shipping_method: decryptedData.selected_shipping_method || existingCart.selected_shipping_method,
        selected_payment_method: existingCart.selected_payment_method,
        applied_coupons: applied_coupons,
        // customerEmail: decryptedData.customerEmail || existingCart.customerEmail,
        CartDetail: CartDetailArray,
        message_on_cake: existingCart.message_on_cake,
        message_on_letter: existingCart.message_on_letter ,
        delivery_instructions:  existingCart.delivery_instructions,
        pincode:  existingCart.pincode,
        senderName:  existingCart.senderName,
        occasion: existingCart.occasion,
        device_name: existingCart.device_name,
        CURRENCY:  existingCart.CURRENCY,
        DeliveryDate:  DeliveryDate,
        DeliveryTime:  null,
        deliverySlot:  decryptedData.deliverySlot || existingCart.deliverySlot,
        deliveryCharges : decryptedData.deliveryCharges || existingCart.deliveryCharges,
        extraDeliveryCharges: existingCart.extraDeliveryCharges,
        updatedAt:new Date(),
        mailSent:false

        
      }

      const data = await table.findOneAndUpdate(
        { _id: cartId },
        { $set: jsonData },
        {new: true}).populate('billing_address').populate('shipping_address').lean();
        const encryptedCartData = encryptResponseData(data);

      res.status(200).json({
        message: "ok",
        data: encryptedCartData,
        occasion_msg,
        allErrors,
        code: 1,
      });

  }
  catch (err) {
    errorLogger.error(err, "\n", "\n");
    console.log("errrr === ", err);
  }
}

module.exports.updateCartWithShippingAddress = async function (req, res) {
  try {
  
    const encryptedData = req.body.data;
    const decryptedData = decryptData(encryptedData);
      var cartId = decryptedData.cartId      
      if(!cartId){
        return res.status(400).json({
          message:"cart id is mandatory"
        })
      }
      var existingCart = await table.findOne({
        _id: mongoose.Types.ObjectId(cartId),
      });
      if(!existingCart){
        return res.status(400).json({message:"invalid cart id"})
      }

      shipping_address = decryptedData.shipping_address;
      if(!shipping_address){
        return res.status(400).json({
          message:"shipping addresscart is mandatory"
        })
      }

      var shippingPincode = await userAddressDatabase.findOne(mongoose.Types.ObjectId(shipping_address),{pincode:1});
      if(!shippingPincode){
        return res.status(400).json({message:"invalid shipping address id"})
      }
   
      var pincode = decryptedData?.pincode;
      let notAvalilableProds = [];
      let availableVendor = await vendorModel.find(
        { "pinCodes.pincode": pincode, status: "Active" },
        { _id: 1, pinCodes: 1 }
      );
      
      // Initialize variables
      var availableVendors = [];
      let deliveryObj = {
        standardDelivery: false,
        midNightDelivery: false,
        fixedTimeDelivery: false
      };
      
      // Process available vendors
      for (let vendor of availableVendor) {
        availableVendors.push(vendor._id);
      
        // Ensure vendor.pinCodes is an array
        if (!Array.isArray(vendor.pinCodes)) continue;
      
        // Find matching pincode with delivery options
        let pinWithDelivery = vendor.pinCodes.find(cc => cc.pincode == pincode);
        if (!pinWithDelivery) continue; // Skip if no matching pincode is found
      
        // Update delivery options
        deliveryObj = {
          ...deliveryObj,
          standardDelivery: deliveryObj.standardDelivery || pinWithDelivery.standardDelivery,
          midNightDelivery: deliveryObj.midNightDelivery || pinWithDelivery.midNightDelivery,
          fixedTimeDelivery: deliveryObj.fixedTimeDelivery || pinWithDelivery.fixedTimeDelivery,
        };
      }   
      for(let prodd of existingCart.CartDetail){
        let prodInfoo = await ProductData.findOne({_id:prodd.product_id,product_vendors:{$in:availableVendors} },{_id:1}).exec()
        if(!prodInfoo){
          notAvalilableProds.push(prodd.product_name ? prodd.product_name : "prodd")
        }
      }
      // if(pincode != shippingPincode.pincode){
      //   return res.status(400).json({message:`shipping address you selected is not on your selected pincode ${pincode}`})

      // }
      if(notAvalilableProds.length){
        await table.findOneAndUpdate({_id: mongoose.Types.ObjectId(cartId)},{shipping_address:null})
        return res.status(400).json({message:`${notAvalilableProds.join(', ')} are not deliverable on this address`})
      }
      var extraDeliveryCharges = await pincodeSettingDatabase.aggregate([
        {$unwind: '$extraDeliveryCharges'},
        {$match: {'extraDeliveryCharges.pincode' : pincode ,'extraDeliveryCharges.status':true}},
  
        {$project:{
          amount: '$extraDeliveryCharges.amount'
        }}
      ])

      
      if(extraDeliveryCharges.length>0){
        var prices = {
          grand_total: 
          existingCart.prices.grand_total - existingCart.deliveryCharges + extraDeliveryCharges[0].amount,
          subtotal_excluding_tax: existingCart.prices.subtotal_excluding_tax,
          subtotal_including_tax: existingCart.prices.subtotal_including_tax, 
            discount: existingCart.prices.discount,
        };
        var deliveryCharges = extraDeliveryCharges[0]?.amount;
        var deliverySlot= 'standardDelivery';
        var DeliveryTime = null
        var extraDeliveryCharges = true


        }else if(existingCart.extraDeliveryCharges){
          var prices = {
            grand_total: 
            existingCart.prices.grand_total  - existingCart.deliveryCharges,
            subtotal_excluding_tax: existingCart.prices.subtotal_excluding_tax,
            subtotal_including_tax: existingCart.prices.subtotal_including_tax, 
              discount: existingCart.prices.discount,
          }
          var deliveryCharges = null
          var deliverySlot= null;
          var DeliveryTime = null
          var extraDeliveryCharges = false

        }else{
            var prices = {
              grand_total: 
              existingCart.prices.grand_total,
              subtotal_excluding_tax: existingCart.prices.subtotal_excluding_tax,
              subtotal_including_tax: existingCart.prices.subtotal_including_tax, 
                discount: existingCart.prices.discount,
            }
            var deliveryCharges = existingCart.deliveryCharges;
            var deliverySlot= existingCart.deliverySlot;
            var DeliveryTime = existingCart.DeliveryTime;
            var extraDeliveryCharges = false


          }

      if(deliverySlot == 'standardDelivery' && !deliveryObj.standardDelivery){
        deliverySlot = null
      }
      if(deliverySlot == 'midNightDelivery' && !deliveryObj.midNightDelivery){
        deliverySlot = null
      }
      if(deliverySlot == 'fixedTimeDelivery' && !deliveryObj.fixedTimeDelivery){
        deliverySlot = null
      }
      var jsonData = {

        prices: prices,
        shipping_address: shipping_address,
        deliveryCharges,
        deliverySlot,
        DeliveryTime,
        updatedAt:new Date(),
        extraDeliveryCharges,
        mailSent:false,
        pincode



      }

      const data = await table.findOneAndUpdate(
        { _id: cartId },
        { $set: jsonData },
        {new: true}).populate('billing_address').populate('shipping_address').lean();
        const encryptedCartData = encryptResponseData({...data,deliveryObj});

      res.status(200).json({
        message: "ok",
        data: encryptedCartData,
        code: 1,
      });

  }
  catch (err) {
    errorLogger.error(err, "\n", "\n");
    console.log("errrr === ", err);
  }
}

//this cron is running for preorder false
//at every 6 hour 0 */6 * * *
//at every second   * * * * *
var abandonedCartNotification = cron.schedule(
  "0 * * * *",
  // "* * * * *",
  () => {
    if (global.IS_APP_4 == true) {

    try {
      console.log('abandoned cart cron executed');
      // console.log("abandonedCartNotification cron run");
      // code here
      // Get the current date and time
      const time2hrsbefore = new Date();

      // Subtract 2 hours from the current date
      time2hrsbefore.setHours(time2hrsbefore.getHours() - 2);

      // Get the current date and time
      const time15minbefore = new Date();

      // Subtract 15 minutes from the current date
      time15minbefore.setMinutes(time15minbefore.getMinutes() - 15);

            // Get the current date
      const currentDate = new Date();

      // Calculate one day in milliseconds (1 day = 24 hours * 60 minutes * 60 seconds * 1000 milliseconds)
      const oneDayInMilliseconds = 24 * 60 * 60 * 1000;

      // Calculate the date of one day before
      const oneDayBeforeDate = new Date(currentDate - oneDayInMilliseconds);
      table.find(
        {
          mailSent:false,
          $or: [
            { sentMailDate: { $lte: oneDayBeforeDate } },
            { sentMailDate: { $exists: false } },
            { sentMailDate: null }
          ],          
          updatedAt:{$lte:time15minbefore,$gte:time2hrsbefore},
          userEmail :{$ne:null}

        }
      ).populate('shipping_address')
        .lean()
        .exec()
        .then(async (carts) => {
          for (var i = 0; i < carts.length; i++) {
            // var orderDetails = {
            //   name: carts[i].shipping_address ? carts[i].shipping_address.name : '',
            //   createDate: carts[i].updatedAt,
            //   products: carts[i].CartDetail,
            //   address: carts[i].shipping_address  ?   
            //   carts[i].shipping_address.houseNo+ ', ' +
            //   carts[i].shipping_address.street+ ', ' +
            //   carts[i].shipping_address.locality+ ', ' +
            //   carts[i].shipping_address.city+ ', ' +
            //   carts[i].shipping_address.district+ ', ' +
            //   carts[i].shipping_address.state+ ', ' +
            //   carts[i].shipping_address.pincode+ ', ' +
            //   carts[i].shipping_address.country+ ', ' +
            //   carts[i].shipping_address.telephone : '',   
            //   paymentMethod: carts[i].selected_payment_method,
            //   // paymentStatus: "Complete",
            //   // gst: carts[i].gst ? insertedData.gst : 0,
            //   // allGstLists: carts[i].allGstLists,
            //   // taxType: carts[i].taxType,
            //   totalCartPrice: carts[i].prices.subtotal_including_tax ? (carts[i].prices.subtotal_including_tax - carts[i].prices.discount) : 0,
            //   deliveryCharges: carts[i].deliveryCharges, //? carts[i].deliveryCharges : 0,
            //   discountAmount: carts[i].prices.discount, //? carts[i].prices.discount : 0,
            //   // redeemDiscount: insertedData.redeemDiscount ? insertedData.redeemDiscount : 0,
            //   // referralDiscount: insertedData.referralDiscount ? insertedData.referralDiscount : 0,
            //   // codCharges: insertedData.codCharges ? insertedData.codCharges : 0,
            //   total_payment: carts[i].prices.grand_total ? carts[i].prices.grand_total : 0,
            //   deliverySlot: carts[i].deliverySlot ? carts[i].deliverySlot : null,
            //   couponApplied: carts[i].applied_coupons
             
            // };
      
            // var ProductDetail = await common.AbandonedCartDetail(orderDetails);
            var ProductDetail = '( ';
            carts[i].CartDetail.forEach(data => { ProductDetail += data.product_name + ', '})
            ProductDetail += ' )';
            // const user_id = req.decoded.ID;
            var mobile = carts[i].userMobile;
            var email = carts[i].userEmail;
            var name = carts[i].userName || '';
            // var subject = "Order Placed Successfully!";
            // var message = `Thank You for placing your order with  ${jsonImport.brandName}. Please find your order details below.`;
      
            // var mobile = getUser.contactNumber;
            // var mobileMsg = `Hi, your  ${jsonImport.brandName} order ${data} has been placed successfully. For order details, go to: fruitboxco.com/order`;
      
            //var mobile = getUser.contactNumber;
      
            // if (notifs?.order_placed.sms) {
            //   common.sendOtp(mobile, mobileMsg);
            // }
      
            // if (notifs?.order_placed.user_email) {
              var keys = {
                userName: common.toTitleCase(name) || '',
                userMobile: mobile,
                OrderDetail: ProductDetail,
                type: "user",
                template_name: "abandoned cart mail to user",
                userEmail: email,
                orderLink: `https://www.seacatchindia.com/abandoned-cart?cartId=${carts[i]._id}`,
                // orderLink: `https://www.seacatchindia.com`,
      
              };
              // console.log('user');
              common.dynamicEmail(keys);
              // let notifs = await OnOffDataBase.findOne({}).lean();
              // let abandoned_cart = notifs.abandoned_cart;
      
      
      
              // let users = await Admin.find({ user_role: { $in: abandoned_cart.admin_roles } }, { username: 1, email: 1 }).lean();
      
              // if (abandoned_cart.admin_email) {
              //   for (var i = 0; i < users.length; i++) {
      
              //     var keys = {
              //       OrderDetail: ProductDetail,
              //       type: "admin",
              //       template_name: "abandoned cart mail to customer Team",
              //       adminEmail: users[i].email,
              //       adminName: common.toTitleCase(users[i].username),
              //     };
              //     // console.log('admin',users[i].email);

              //     common.dynamicEmail(keys);
              //   }
              // }

            await table.findOneAndUpdate(
              { _id: carts[i]._id },
              { $set: { mailSent: true, sentMailDate: new Date } },
              {new:true}
            );
          }

        });
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      //console.log("catch error ::::: ", err);
    }
  }
  else {
    // Export an empty object or handle differently for other instances
    console.log('abandonedCartNotification running on another port');
  }
  },
  {
    scheduled: false,
    timezone: "Asia/Kolkata",
  }
);
abandonedCartNotification.start();
var abandonedCartNotification24 = cron.schedule(
  "*/10 * * * *",
  // "* * * * *",
  () => {
    if (global.IS_APP_4 == true) {

    try {
      console.log('abandoned cart cron executed');
      // console.log("abandonedCartNotification cron run");
      // code here
      // Get the current date and time
      const time2hrsbefore = new Date();
      time2hrsbefore.setDate(date.getDate() - 1);
      // Subtract 2 hours from the current date
      time2hrsbefore.setHours(time2hrsbefore.getHours() - 2);

      // Get the current date and time
      const time15minbefore = new Date();
      time15minbefore.setDate(date.getDate() - 1);
      // Subtract 15 minutes from the current date
      time15minbefore.setMinutes(time15minbefore.getMinutes() - 15);

            // Get the current date
      const currentDate = new Date();

      // Calculate one day in milliseconds (1 day = 24 hours * 60 minutes * 60 seconds * 1000 milliseconds)
      const oneDayInMilliseconds = 24 * 60 * 60 * 1000;

      // Calculate the date of one day before
      const oneDayBeforeDate = new Date(currentDate - oneDayInMilliseconds);
      table.find(
        {
          sentMail24:false,
          updatedAt:{$lte:time15minbefore,$gte:time2hrsbefore},
          userEmail :{$ne:null},
        }
      ).populate('shipping_address')
        .lean()
        .exec()
        .then(async (carts) => {
          for (var i = 0; i < carts.length; i++) {
            // var orderDetails = {
            //   name: carts[i].shipping_address ? carts[i].shipping_address.name : '',
            //   createDate: carts[i].updatedAt,
            //   products: carts[i].CartDetail,
            //   address: carts[i].shipping_address  ?   
            //   carts[i].shipping_address.houseNo+ ', ' +
            //   carts[i].shipping_address.street+ ', ' +
            //   carts[i].shipping_address.locality+ ', ' +
            //   carts[i].shipping_address.city+ ', ' +
            //   carts[i].shipping_address.district+ ', ' +
            //   carts[i].shipping_address.state+ ', ' +
            //   carts[i].shipping_address.pincode+ ', ' +
            //   carts[i].shipping_address.country+ ', ' +
            //   carts[i].shipping_address.telephone : '',   
            //   paymentMethod: carts[i].selected_payment_method,
            //   // paymentStatus: "Complete",
            //   // gst: carts[i].gst ? insertedData.gst : 0,
            //   // allGstLists: carts[i].allGstLists,
            //   // taxType: carts[i].taxType,
            //   totalCartPrice: carts[i].prices.subtotal_including_tax ? (carts[i].prices.subtotal_including_tax - carts[i].prices.discount) : 0,
            //   deliveryCharges: carts[i].deliveryCharges, //? carts[i].deliveryCharges : 0,
            //   discountAmount: carts[i].prices.discount, //? carts[i].prices.discount : 0,
            //   // redeemDiscount: insertedData.redeemDiscount ? insertedData.redeemDiscount : 0,
            //   // referralDiscount: insertedData.referralDiscount ? insertedData.referralDiscount : 0,
            //   // codCharges: insertedData.codCharges ? insertedData.codCharges : 0,
            //   total_payment: carts[i].prices.grand_total ? carts[i].prices.grand_total : 0,
            //   deliverySlot: carts[i].deliverySlot ? carts[i].deliverySlot : null,
            //   couponApplied: carts[i].applied_coupons
             
            // };
      
            // var ProductDetail = await common.AbandonedCartDetail(orderDetails);
            var ProductDetail = '( ';
            carts[i].CartDetail.forEach(data => { ProductDetail += data.product_name + ', '})
            ProductDetail += ' )';
            // const user_id = req.decoded.ID;
            var mobile = carts[i].userMobile;
            var email = carts[i].userEmail;
            var name = carts[i].userName || '';
            // var subject = "Order Placed Successfully!";
            // var message = `Thank You for placing your order with  ${jsonImport.brandName}. Please find your order details below.`;
      
            // var mobile = getUser.contactNumber;
            // var mobileMsg = `Hi, your  ${jsonImport.brandName} order ${data} has been placed successfully. For order details, go to: fruitboxco.com/order`;
      
            //var mobile = getUser.contactNumber;
      
            // if (notifs?.order_placed.sms) {
            //   common.sendOtp(mobile, mobileMsg);
            // }
      
            // if (notifs?.order_placed.user_email) {
              var keys = {
                userName: common.toTitleCase(name) || '',
                userMobile: mobile,
                OrderDetail: ProductDetail,
                type: "user",
                template_name: "abandoned cart mail to user",
                userEmail: email,
                orderLink: `https://www.seacatchindia.com/abandoned-cart?cartId=${carts[i]._id}`,
                // orderLink: `https://www.seacatchindia.com`,
      
              };
              // console.log('user');
              common.dynamicEmail(keys);
              // let notifs = await OnOffDataBase.findOne({}).lean();
              // let abandoned_cart = notifs.abandoned_cart;
      
      
      
              // let users = await Admin.find({ user_role: { $in: abandoned_cart.admin_roles } }, { username: 1, email: 1 }).lean();
      
              // if (abandoned_cart.admin_email) {
              //   for (var i = 0; i < users.length; i++) {
      
              //     var keys = {
              //       OrderDetail: ProductDetail,
              //       type: "admin",
              //       template_name: "abandoned cart mail to customer Team",
              //       adminEmail: users[i].email,
              //       adminName: common.toTitleCase(users[i].username),
              //     };
              //     // console.log('admin',users[i].email);

              //     common.dynamicEmail(keys);
              //   }
              // }

            await table.findOneAndUpdate(
              { _id: carts[i]._id },
              { $set: { mailSent: true, sentMail24: true } },
              {new:true}
            );
          }

        });
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      //console.log("catch error ::::: ", err);
    }
  }
  else {
    // Export an empty object or handle differently for other instances
    console.log('abandonedCartNotification running on another port');
  }
  },
  {
    scheduled: false,
    timezone: "Asia/Kolkata",
  }
);
abandonedCartNotification24.start();
module.exports.AbandonedCart = async function (req, res){
      try {
        var DataFilter = {}
        if(req.body.dateFrom && !req.body.dateTo){
          let dateFrom = new Date(req.body.dateFrom);  
          // Reduce 5 hours
          dateFrom.setHours(dateFrom.getHours() - 5);

          // Reduce 30 minutes
          dateFrom.setMinutes(dateFrom.getMinutes() - 30);

          DataFilter['updatedAt'] = {$gte:dateFrom};
        }
        else if(req.body.dateTo && !req.body.dateFrom){
          let dateTo = new Date(req.body.dateTo);
          // Assuming req.body.startDate is a valid date string or timestamp
          // Reduce 5 hours
          dateTo.setHours(dateTo.getHours() - 5);

          // Reduce 30 minutes
          dateTo.setMinutes(dateTo.getMinutes() - 30);

          dateTo = new Date(dateTo.getTime() + 23 * 60 * 60 * 1000 + 59 * 60 * 1000 + 59 * 1000); // Add 23:59:59

            DataFilter['updatedAt'] = {$lte :dateTo};
        }
      
        else if (req.body.dateTo && req.body.dateFrom){
          let dateFrom = new Date(req.body.dateFrom);
          let dateTo = new Date(req.body.dateTo);

          // Reduce 5 hours
          dateFrom.setHours(dateFrom.getHours() - 5);

          // Reduce 30 minutes
          dateFrom.setMinutes(dateFrom.getMinutes() - 30);
          
          
          // Assuming req.body.startDate is a valid date string or timestamp
          // Reduce 5 hours
          dateTo.setHours(dateTo.getHours() - 5);

          // Reduce 30 minutes
          dateTo.setMinutes(dateTo.getMinutes() - 30);

          dateTo = new Date(dateTo.getTime() + 23 * 60 * 60 * 1000 + 59 * 60 * 1000 + 59 * 1000); // Add 23:59:59

            DataFilter['updatedAt'] = {$gte:dateFrom,$lte :dateTo};
        }

        if(req.body.email){
          DataFilter['userEmail'] =  { $regex: req.body.email, $options: 'i'};
        }

        if(req.body.mobile){
          DataFilter['userMobile'] =  { $regex: req.body.mobile, $options: 'i'};
        }

        if(req.body.cartTotalFrom && !req.body.cartTotalTo){
          DataFilter['prices.grand_total'] = {$gte:req.body.cartTotalFrom};
        }
        else if(req.body.cartTotalTo && !req.body.cartTotalFrom){
            DataFilter['prices.grand_total'] = {$lte :req.body.cartTotalTo};
        }
      
        else if (req.body.cartTotalTo && req.body.cartTotalFrom){
            DataFilter['prices.grand_total'] = {$gte:req.body.cartTotalFrom,$lte :req.body.cartTotalTo};
        }
      
        var skip = req.body.skip || 0;
        var limit = req.body.limit || 20;
        table.find(
          {...DataFilter,
            $or:[{userEmail :{$ne:null}},{userMobile: {$ne:null}}]
          }
        ).populate('shipping_address')
        .sort({updatedAt:-1})
        .skip(skip)
        .limit(limit)
          .lean()
          .exec()
          .then(async (carts) => {
            var count =  await table.count(
              {
                ...DataFilter, $or:[{userEmail :{$ne:null}},{userMobile: {$ne:null}}]
              }
            );
           return res.status(200).json({data:carts, count:count, status:true, message:'ok', code:1})
          
          });
      } catch (err) {
        errorLogger.error(err, "\n", "\n");
        return res.status(500).json({err:err, error:'error'})
        //console.log("catch error ::::: ", err);
      }

  
} 

module.exports.AbandonedCartDownloadExcel = async function (req, res){
  try {
    var DataFilter = {}
    if(req.body.dateFrom && !req.body.dateTo){
      let dateFrom = new Date(req.body.dateFrom);  
      DataFilter['updatedAt'] = {$gte:dateFrom};
    }
    else if(req.body.dateTo && !req.body.dateFrom){
      let dateTo = new Date(req.body.dateTo);
        DataFilter['updatedAt'] = {$lte :dateTo};
    }
  
    else if (req.body.dateTo && req.body.dateFrom){
      let dateFrom = new Date(req.body.dateFrom);
      let dateTo = new Date(req.body.dateTo);
        DataFilter['updatedAt'] = {$gte:dateFrom,$lte :dateTo};
    }

    if(req.body.email){
      DataFilter['userEmail'] =  { $regex: req.body.email, $options: 'i'};
    }

    if(req.body.mobile){
      DataFilter['userMobile'] =  { $regex: req.body.mobile, $options: 'i'};
    }

    if(req.body.cartTotalFrom && !req.body.cartTotalTo){
      DataFilter['prices.grand_total'] = {$gte:req.body.cartTotalFrom};
    }
    else if(req.body.cartTotalTo && !req.body.cartTotalFrom){
        DataFilter['prices.grand_total'] = {$lte :req.body.cartTotalTo};
    }
  
    else if (req.body.cartTotalTo && req.body.cartTotalFrom){
        DataFilter['prices.grand_total'] = {$gte:req.body.cartTotalFrom,$lte :req.body.cartTotalTo};
    }
  
    var skip = req.body.skip || 0;
    var limit = req.body.limit || Infinity;
    const data = await table.find(
      {...DataFilter,
        $or:[{userEmail :{$ne:null}},{userMobile: {$ne:null}}]
      },{userName:1,userEmail:1,userMobile:1,'prices.grand_total':1,updatedAt:1,'CartDetail.product_name':1}
    ).populate({path:'shipping_address', select: 'city pincode'})
    .sort({updatedAt:-1})
    .skip(skip)
    .limit(limit)
      .lean()

      var file_Name = 'abandoned_cart_sheet'
      var report = file_Name + ".csv";
    
      const csvStringifier = csv({
        header: [
          {
            id: "userName",
            title: "Name",
          },
          {
            id: "userEmail",
            title: "Email",
          },
          {
            id: "userMobile",
            title: "Mobile",
          },
          {
            id: "city",
            title: "Shipping City",
          },
          {
            id: "pincode",
            title: "Shipping Pincode",
          },
          {
            id: "cartTotal",
            title: "Cart Total",
          },
          {
            id: "updatedAt",
            title: "Updated At",
          },
          {
            id: "products",
            title: "Products",
          },
    
        ],
          
      });
    
      var products;
          
      var jsonData = [];
      for (var i = 0; i < data.length; i++) {
        products = ``;
  
        for(j of data[i].CartDetail){
          products +=  j.product_name + `, `;
        }
  
  
      jsonData.push({
        userName: data[i].userName,
        userEmail: data[i].userEmail,
        userMobile: data[i].userMobile,
        city: data[i].shipping_address?.city,
        pincode: data[i].shipping_address?.pincode,
        cartTotal: data[i].prices?.grand_total,
        updatedAt: new Date(data[i].updatedAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
         
        }),
        products: products,
    
      });
    }
    // console.log(jsonData);
     // Write the CSV data
     const csvData = `${csvStringifier.getHeaderString()}${csvStringifier.stringifyRecords(jsonData)}`;
      // Set response headers for CSV download
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${report}"`);
    
      // Stream the CSV content to the client
      const stream = Readable.from(csvData);
      stream.pipe(res);

      // return res.json({data});

  } catch (err) {
    errorLogger.error(err.message, "\n", "\n");
    return res.status(500).json({err:err.message, error:'error'})
    //console.log("catch error ::::: ", err);
  }


} 
    
module.exports.ReOrder = async function (req, res) {
  try {
    var {
      order_id,
      cartId

      } = req.body
      if(!cartId || !order_id){
        return res.status(400).json({
          message:"cart id and order id are mandatory"
        })
      }
      var user = req.decoded.ID
      var existingCart = await table.findOne({
        _id: mongoose.Types.ObjectId(cartId),user_id:user
      });

      let orderData = await bookingDataBase.findOne({_id:order_id},{bookingdetail:1,pincode:1});
      if(!existingCart || !orderData){
        return res.status(400).json({message:'order id and cart id are not correct', error:'error'})
      }
      let orderDateOp = JSON.parse(JSON.stringify(orderData.bookingdetail));
      var pincode = orderData.pincode 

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
      existingCart =  await table.findOneAndUpdate({
        _id: mongoose.Types.ObjectId(cartId)
      },{$set:updatedCart},{new:true});

      var user_id = user || existingCart?.user_id
      if (user_id){
        var getUser = await User.findOne({ _id: user_id })
      }
      if(user_id && !getUser){
        return res.status(400).json({message:"invalid user id"})
      }
    
      var availableVendor = await vendorModel.find({"pinCodes.pincode" : pincode, status: "Active"},{_id:1})
      var availableVendors = availableVendor.map((data) => {return data._id})
 
      //   if(existingCart){
          var prod, qty, variant; var update = false
      //     oldCart = existingCart?.CartDetail?.map((cart) => {
      //                 prod = cart.product_id;
      //                 qty = cart.qty;
      //                 variant = cart.variant_name ? cart.variant_name : null
      //                 return {'product_id': prod, 'qty': qty, 'variant_name': variant, 'TypeOfProduct': cart.TypeOfProduct} })
          
          
      //     if(oldCart && oldCart.length > 0)
      //     for (const oldCartItem of oldCart) {
      //       const existingCartItem = cartDetail.find(
      //         (item) => mongoose.Types.ObjectId(item.product_id).equals(oldCartItem.product_id) && item.variant_name === oldCartItem.variant_name 
      //       );
          
      //       if (existingCartItem &&  existingCartItem.qty <= oldCartItem.qty) {
             
      //         update = true
      //       } 
      //       // else {
      //       //   cartDetail.push(oldCartItem);
      //       // }
      //     }

      //   // }
 
      // // }
      var cartDetail = orderDateOp.reduce((obj,cart) => {
        prod = cart.product_id;
        qty = cart.qty;
        variant = cart.variant_name ? cart.variant_name : null
        if (qty>0){
          obj.push({'product_id': prod, 'qty': qty, 'variant_name': variant, 'TypeOfProduct': cart.TypeOfProduct});
        }
        return obj },[]);


      var couponData;
      let allErrors = [];
      // if(useExistingCoupon){
      //   applied_coupons = existingCart?.applied_coupons
      // }
      // else{
      //   applied_coupons = req.body.applied_coupons || null;
      // }
      // applied_coupons = req.body.applied_coupons || (existingCart && existingCart.applied_coupons) || null;
      // var couponCode = applied_coupons ? applied_coupons : null 

      // if (couponCode) {
       
      //     const data = await couponModel
      //       .findOne({ coupon_code: couponCode.toUpperCase(),status:true })
      //       .populate("discountProduct")
      //       .exec();
  
      //     if (!data) {
      //       return res.status(400).json({
      //         message: "errror",
      //         data: "Invalid Coupon Code",
      //         code: 0,
      //       });
      //     } else {
      //         // ... Rest of the coupon validation and processing ...
      //         var start = data.start_date;
      //         var end = data.end_date;
      //         var todayDate = new Date();
      //         if (todayDate >= start && todayDate <= end) {
      //           if (data.usageLimit !== null) {
      //             // console.log("here --------------------->>>>>> 1");
      //             var usageLimit = +data.usageLimit;
      //           } else {
      //             // console.log("here --------------------->>>>>> 2");
      //             var usageLimit = Infinity;
      //           }
      //           // console.log(usageLimit);
      //           let couponUseInOrders = await bookingDataBase
      //             .find({
      //               couponId: mongoose.Types.ObjectId(data._id),
      //               payment:{$ne:'Failed'},
      //             })
      //             .count();
      //           let totalUsage = couponUseInOrders
      //           if (totalUsage + 1 > usageLimit) {
      //             return res.status(400).json({
      //               message: "errror",
      //               data: "coupon has been expired",
      //               code: 0,
      //             });
      //           }
      //         else{

  
      //         couponData = {
      //           // ... Populate couponData based on your logic ...
      //           _id: data._id,
      //           couponValue: +data.couponValue,
      //           name: data.name,
      //           description: data.description,
      //           image: data.image,
      //           tc: data.tc,
      //           coupon_code: data.coupon_code,
      //           usageLimit: data.usageLimit,
      //           UserType: data.UserType,
      //           discountType: data.discountType,
      //           discountAmount: +data.discountAmount,
      //           discountLocation: data.discountLocation,
      //           discountPercentage: +data.discountPercentage,
      //           discount_upto: +data.discount_upto,
      //           region: data.region,
      //           ProductCategoryType: data.ProductCategoryType,
      //           __v: data.__v,
      //           created_at: data.created_at,
      //           status: data.status,
      //           categoryDetail: data.categoryDetail,
      //           productDetail: data.productDetail,
      //           couponNoOfUsed: data.couponNoOfUsed,
      //           couponUsed: data.couponUsed,
      //           discountProductPackageId: data.discountProductPackageId,
      //           // discountProductPackagedata: packageDataPush,
      //           discountProduct: data.discountProduct,
      //           end_date: data.end_date,
      //           start_date: data.start_date,
      //         selectedVariants:data?.selectedVariants?.length > 0 ? data?.selectedVariants :[]


      //       }   
      //     }         
      //     }else{
      //       return res.status(400).json({
      //         message: "errror",
      //         data: "coupon has been expired",
      //         code: 0,
      //       });

      //     }
      //   }
      // }

      // var prodCouponNotAppli = false

      // if( couponData && couponData.discountType != "couponValue" ){
      //   prodCouponNotAppli = true

      // }

      let productsToCheck = [];
      cartDetail.forEach((el) => {
        
        productsToCheck.push(el.product_id.toString());});
      
      var productData, images;
      var price = 0, totalPrice=0, totalDiscount=0, subtotalExcludingTax=0, subtotalIncludingTax=0;
      var CartDetailArray = [];
      let simpleProductsQuantity = {};
      let configProductsQuantity = {};
      var itemDiscountPercentage=0,itemDiscountAmount =0;
      var occationPrice;
      var DeliveryDate;
      // var DeliveryDate = existingCart?.DeliveryDate;
      var discountAmount;



      for( const CartItem of cartDetail){
        if (CartItem.TypeOfProduct == 'configurable') {
        
          try{
          [productData] = await ProductData.aggregate([
            {
              $match: {
                _id: mongoose.Types.ObjectId(
                  CartItem.product_id
                ),
                product_vendors: {$in: availableVendors } ,
                "configurableData.variant_name": CartItem.variant_name,
              },
            },
            {
              $addFields: {
                simpleData: {
                  $ifNull: ["$simpleData", []],
                },
                configurableData: {
                  $ifNull: ["$configurableData", []],
                },
                groupData: {
                  $ifNull: ["$groupData", []],
                },
              },
            },
            // For adding quantity keys
            ...[
              {
                $lookup: {
                  from: "inventory_items",
                  let: { product_id: "$_id" },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            { $eq: ["$product_id", "$$product_id"] },
                            // {
                            //   $eq: [
                            //     "$region",
                            //     mongoose.Types.ObjectId(regionID),
                            //   ],
                            // },
                            {
                              product_vendors: { in: availableVendors }
                            },
                            {
                              $eq: ["$variant_name", CartItem.variant_name],
                            },
                          ],
                        },
                      },
                    },
                    {
                      $group: {
                        _id: null,
                        productQuantity: { $sum: "$productQuantity" },
                        bookingQuantity: { $sum: "$bookingQuantity" },
                        availableQuantity: { $sum: "$availableQuantity" },
                        lostQuantity: { $sum: "$lostQuantity" },
                        returnQuantity: { $sum: "$returnQuantity" },
                        inhouseQuantity: { $sum: "$inhouseQuantity" },
                      },
                    },
                    // {
                    //   $group: {
                    //     _id: null,
                    //     productQuantity: { $max: "$productQuantity" },
                    //     bookingQuantity: { $max: "$bookingQuantity" },
                    //     availableQuantity: { $max: "$availableQuantity" },
                    //     lostQuantity: { $max: "$lostQuantity" },
                    //     returnQuantity: { $max: "$returnQuantity" },
                    //     inhouseQuantity: { $max: "$inhouseQuantity" },
                    //   },
                    // },
                    { $project: { _id: 0 } },
                  ],
                  as: "inventories",
                },
              },
              {
                $unwind: {
                  path: "$inventories",
                  preserveNullAndEmptyArrays: true,
                },
              },
 
              {
                $addFields: {
                  productQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                      else: 1000,
                    },
                  },
                  bookingQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                      else: 0,
                    },
                  },
                  availableQuantity: {
                    $cond: {
                      if: { $eq: ["$status", true] },
                      then: {
                        $cond: {
                          if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                          then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                          else: 1000
                        }
                      },
                      else: 0
                    }
                  },
                  lostQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then: {
                              $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                  returnQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:   {
                              $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                  inhouseQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:  {
                              $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                },
              },
            ],
            // For Populating other keys
            ...[
              {
                $lookup: {
                  from: "unit_measurements",
                  localField: "unitMeasurement",
                  foreignField: "_id",
                  as: "unitMeasurement",
                },
              },
              {
                $unwind: {
                  path: "$unitMeasurement",
                  preserveNullAndEmptyArrays: true,
                },
              },
              {
                $lookup: {
                  from: "taxs",
                  localField: "salesTaxOutSide",
                  foreignField: "_id",
                  as: "salesTaxOutSideData",
                },
              },

              {
                $unwind: "$salesTaxOutSideData" // Unwind the array created by the $lookup
              },
              {
                  $addFields: {
                    salesTaxOutSide: "$salesTaxOutSideData" // Replace the original field with joined data
                  }
              },
              {
                  $project: {
                    salesTaxOutSideData: 0 // Remove the temporary field
                  }
              },


              {
                $unwind: { path: "$salesTaxOutSide", preserveNullAndEmptyArrays: true },
              },
              {
                $lookup: {
                    from: "taxs",
                    localField: "salesTaxWithIn",
                    foreignField: "_id",
                    as: "salesTaxWithInData" // Store joined data in a new array field
                }
              },
              {
                  $unwind: "$salesTaxWithInData" // Unwind the array created by the $lookup
              },
              {
                  $addFields: {
                      salesTaxWithIn: "$salesTaxWithInData" // Replace the original field with joined data
                  }
              },
              {
                  $project: {
                      salesTaxWithInData: 0 // Remove the temporary field
                  }
              },

            ],
            
            {
              $project: {
                product_name: 1,
                unitMeasurement: 1,
                // preOrderRemainQty: 1,
                // preOrder: 1,
                availableQuantity: 1,
                continueSellingEvenOutofStock:1,
                status: 1,
                configurableData: 1,
                product_categories: 1,
                salesTaxWithIn: 1,
                salesTaxOutSide: 1,
                // occations: 1
                fixedTimeDelivery: 1,
                standardDelivery: 1,
                midNightDelivery: 1,
                willBeDeliveredBy:1,
                slaLowerLimit:1,
                slaUpperLimit:1

              },
            },
          ]);
        }
        catch(err){
          console.log(err);
          return res.status(500).json({message:"error in product search", error:err.message})
        };

        if (!productData) {
          return res.status(500).json({
            message: "errror",
            data: "Product not found or not found at this location",
            code: 0,
          });
        }



          var availQty = productData.availableQuantity;
          var totalQty = CartItem.qty;
          console.log("totalQty = ", totalQty, " and availQty = ", availQty);

          if (
            !configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ]
          ) {
            configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ] = [
              productData.product_name,
              pincode,
              availQty,
              totalQty,
              productData.unitMeasurement,
              productData?.continueSellingEvenOutofStock,
            ];
          } else {
            configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ][2] = availQty;
            configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ][3] += totalQty;
            configProductsQuantity[
              `${CartItem.product_id}__${pincode}__${CartItem.variant_name}`
            ][5] = productData?.continueSellingEvenOutofStock;

          }
        }
        else if (CartItem.TypeOfProduct == 'simple') {
          try {
            // var productItemId = CartDetailI.without_package
            //   ? null
            //   : CartDetailI.productItemId;
            try{
            [productData] = await ProductData.aggregate([
              {
                $match: {
                  _id: mongoose.Types.ObjectId(CartItem.product_id),
                  // "simpleData.region": mongoose.Types.ObjectId(regionID),
                  product_vendors: {$in: availableVendors } ,

                },
              },
              {
                $addFields: {
                  simpleData: {
                    $ifNull: ["$simpleData", []],
                  },
                  configurableData: {
                    $ifNull: ["$configurableData", []],
                  },
                  groupData: {
                    $ifNull: ["$groupData", []],
                  },
                },
              },
              // For adding quantity keys
              ...[
                {
                  $lookup: {
                    from: "inventory_items",
                    let: { product_id: "$_id" },
                    pipeline: [
                      {
                        $match: {
                          $expr: {
                            $and: [
                              { $eq: ["$product_id", "$$product_id"] },
                              // {
                              //   $eq: [
                              //     "$region",
                              //     mongoose.Types.ObjectId(regionID),
                              //   ],
                              // },
                              {
                                product_vendors: { in: availableVendors }
                              },
  
                            ],
                          },
                        },
                      },
                      {
                        $group: {
                          _id: null,
                          productQuantity: { $sum: "$productQuantity" },
                          bookingQuantity: { $sum: "$bookingQuantity" },
                          availableQuantity: { $sum: "$availableQuantity" },
                          lostQuantity: { $sum: "$lostQuantity" },
                          returnQuantity: { $sum: "$returnQuantity" },
                          inhouseQuantity: { $sum: "$inhouseQuantity" },
                        },
                      },
                      // {
                      //   $group: {
                      //     _id: null,
                      //     productQuantity: { $max: "$productQuantity" },
                      //     bookingQuantity: { $max: "$bookingQuantity" },
                      //     availableQuantity: { $max: "$availableQuantity" },
                      //     lostQuantity: { $max: "$lostQuantity" },
                      //     returnQuantity: { $max: "$returnQuantity" },
                      //     inhouseQuantity: { $max: "$inhouseQuantity" },
                      //   },
                      // },
                      { $project: { _id: 0 } },
                    ],
                    as: "inventories",
                  },
                },
                {
                  $unwind: {
                    path: "$inventories",
                    preserveNullAndEmptyArrays: true,
                  },
                },
                {
                  $addFields: {
                    productQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                        else: 1000,
                      },
                    },
                    bookingQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                        else: 0,
                      },
                    },
              
                    availableQuantity: {
                      $cond: {
                        if: { $eq: ["$status", true] },
                        then: {
                          $cond: {
                            if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                            then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                            else: 1000
                          }
                        },
                        else: 0
                      }
                    },
                    lostQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then: {
                                $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                    returnQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:   {
                                $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                    inhouseQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:  {
                                $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                  },
                },
              ],
              // For Populating other keys
              ...[
                {
                  $lookup: {
                    from: "unit_measurements",
                    localField: "unitMeasurement",
                    foreignField: "_id",
                    as: "unitMeasurement",
                  },
                },
                {
                  $unwind: {
                    path: "$unitMeasurement",
                    preserveNullAndEmptyArrays: true,
                  },
                },
          
                {
                  $lookup: {
                    from: "taxs",
                    localField: "salesTaxOutSide",
                    foreignField: "_id",
                    as: "salesTaxOutSideData",
                  },
                },

                {
                  $unwind: "$salesTaxOutSideData" // Unwind the array created by the $lookup
                },
                {
                    $addFields: {
                      salesTaxOutSide: "$salesTaxOutSideData" // Replace the original field with joined data
                    }
                },
                {
                    $project: {
                      salesTaxOutSideData: 0 // Remove the temporary field
                    }
                },


                {
                  $unwind: { path: "$salesTaxOutSide", preserveNullAndEmptyArrays: true },
                },
                {
                  $lookup: {
                      from: "taxs",
                      localField: "salesTaxWithIn",
                      foreignField: "_id",
                      as: "salesTaxWithInData" // Store joined data in a new array field
                  }
                },
                {
                    $unwind: "$salesTaxWithInData" // Unwind the array created by the $lookup
                },
                {
                    $addFields: {
                        salesTaxWithIn: "$salesTaxWithInData" // Replace the original field with joined data
                    }
                },
                {
                    $project: {
                        salesTaxWithInData: 0 // Remove the temporary field
                    }
                },

    
              ],
              {
                $project: {
                  product_name: 1,
                  unitMeasurement: 1,
                  // preOrderRemainQty: 1,
                  // preOrder: 1,
                  availableQuantity: 1,
                  continueSellingEvenOutofStock:1,
                  status: 1,
                  simpleData:1,
                  product_categories: 1,
                  salesTaxWithIn: 1,
                  salesTaxOutSide: 1,
                  // occations: 1
                  fixedTimeDelivery: 1,
                  standardDelivery: 1,
                  midNightDelivery: 1,
                  willBeDeliveredBy:1,
                  slaLowerLimit:1,
                  slaUpperLimit:1

                },
              },
            ]);

          }
          catch(err){
            console.log(err);
            return res.status(500).json({message:"error in product search", error:err.message})
          };

          if (!productData) {
            return res.status(500).json({
              message: "errror",
              data: "Product not found or not found at this location",
              code: 0,
            });
          }
// console.log(productData)
            //// console.log(req.body)
            var availQty = productData.availableQuantity;
            // var totalQty = 
            //   CartDetailI.without_package === true &&
            //   CartDetailI.preOrder == false
            //     ? CartDetailI.unitQuantity * CartDetailI.qty
            //     : CartDetailI.packet_size * CartDetailI.qty;
            var totalQty = CartItem.qty

            console.log("totalQty = ", totalQty, " and availQty = ", availQty);

            if (
              !simpleProductsQuantity[`${CartItem.product_id}__${pincode}`]
            ) {
              simpleProductsQuantity[
                `${CartItem.product_id}__${pincode}`
              ] = [
                productData.product_name,
                pincode,
                availQty,
                totalQty,
                productData.unitMeasurement,
                productData?.continueSellingEvenOutofStock,

              ];
            } else {
              simpleProductsQuantity[
                `${CartItem.product_id}__${pincode}`
              ][2] = availQty;
              simpleProductsQuantity[
                `${CartItem.product_id}__${pincode}`
              ][3] += totalQty;
              simpleProductsQuantity[
                `${CartItem.product_id}__${pincode}`
              ][5] = productData?.continueSellingEvenOutofStock;
            }

          } catch (error) {
            errorLogger.error(error, "\n", "\n");
            console.log("errror", error);
          }
        }

        else if (CartItem.TypeOfProduct == 'group') {
          try {
            try{
            productData = await ProductData.findOne(
              { _id: CartItem.product_id }
            ).populate('salesTaxOutSide salesTaxWithIn groupData.sets.product').lean();
          }
          catch(err){
            console.log(err);
            return res.status(500).json({message:"error in product search", error:err.message})
          };

          if (!productData) {
            return res.status(500).json({
              message: "errror",
              data: "Product not found or not found at this location",
              code: 0,
            });
          }
        
            // for (let j = 0; j < productData.groupData.length; j++) {
              // let set = productData.groupData[j];
              let set = productData.groupData;
              let setQty = 0;
              for (let k = 0; k < set.sets.length; k++) {
                let product = set.sets[k].product;
                let [productData1] = await ProductData.aggregate([
                  {
                    $match: {
                      _id: mongoose.Types.ObjectId(product._id),
                      // "simpleData.region": mongoose.Types.ObjectId(regionID),
                      product_vendors:{$in: availableVendors},
                    },
                  },
                  {
                    $addFields: {
                      simpleData: {
                        $ifNull: ["$simpleData", []],
                      },
                      configurableData: {
                        $ifNull: ["$configurableData", []],
                      },
                      groupData: {
                        $ifNull: ["$groupData", []],
                      },
                    },
                  },
                  // For adding quantity keys
                  ...[
                    {
                      $lookup: {
                        from: "inventory_items",
                        let: { product_id: "$_id" },
                        pipeline: [
                          {
                            $match: {
                              $expr: {
                                $and: [
                                  { $eq: ["$product_id", "$$product_id"] },
                                  // {
                                  //   $eq: [
                                  //     "$region",
                                  //     mongoose.Types.ObjectId(regionID),
                                  //   ],
                                  // },
                                  {
                                    product_vendors: { in: availableVendors }
                                  },
        
                                ],
                              },
                            },
                          },
                              {
                            $group: {
                              _id: null,
                              productQuantity: { $sum: "$productQuantity" },
                              bookingQuantity: { $sum: "$bookingQuantity" },
                              availableQuantity: { $sum: "$availableQuantity" },
                              lostQuantity: { $sum: "$lostQuantity" },
                              returnQuantity: { $sum: "$returnQuantity" },
                              inhouseQuantity: { $sum: "$inhouseQuantity" },
                            },
                          },
                          // {
                          //   $group: {
                          //     _id: null,
                          //     productQuantity: { $max: "$productQuantity" },
                          //     bookingQuantity: { $max: "$bookingQuantity" },
                          //     availableQuantity: { $max: "$availableQuantity" },
                          //     lostQuantity: { $max: "$lostQuantity" },
                          //     returnQuantity: { $max: "$returnQuantity" },
                          //     inhouseQuantity: { $max: "$inhouseQuantity" },
                          //   },
                          // },
                          { $project: { _id: 0 } },
                        ],
                        as: "inventories",
                      },
                    },
                    {
                      $unwind: {
                        path: "$inventories",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
          
                    {
                      $addFields: {
                        productQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                            else: 1000,
                          },
                        },
                        bookingQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                            else: 0,
                          },
                        },
                        availableQuantity: {
                          $cond: {
                            if: { $eq: ["$status", true] },
                            then: {
                              $cond: {
                                if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                                then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                                else: 1000
                              }
                            },
                            else: 0
                          }
                        },
                        lostQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then: {
                                    $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                        returnQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:   {
                                    $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                        inhouseQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:  {
                                    $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                      },
                    },
                  ],
                  // For Populating other keys
                  ...[
                    {
                      $lookup: {
                        from: "unit_measurements",
                        localField: "unitMeasurement",
                        foreignField: "_id",
                        as: "unitMeasurement",
                      },
                    },
                    {
                      $unwind: {
                        path: "$unitMeasurement",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
                  ],
                  {
                    $project: {
                      product_name: 1,
                      unitMeasurement: 1,
                      // preOrderRemainQty: 1,
                      // preOrder: 1,
                      availableQuantity: 1,
                      continueSellingEvenOutofStock:1,
                      // occations: 1,
                      status: 1,
                    },
                  },
                ]);
                if (!productData1) {
        
                  return res.status(500).json({
                    message: "errror",
                    data: "Something went wrong",
                    code: 0,
                  });
                }
        
    
                var availQty = productData1.availableQuantity;
                var totalQty = set.sets[k].preset * CartItem.qty;
                console.log(
                  "totalQty = ",
                  totalQty,
                  " and availQty = ",
                  availQty
                );
    
                if (
                  !simpleProductsQuantity[`${productData1._id}__${pincode}`]
                ) {
                  simpleProductsQuantity[`${productData1._id}__${pincode}`] = [
                    productData1.product_name,
                    pincode,
                    availQty,
                    totalQty,
                    productData1.unitMeasurement,
                    productData1?.continueSellingEvenOutofStock,
                  ];
                } else {
                  simpleProductsQuantity[
                    `${productData1._id}__${pincode}`
                  ][2] = availQty;
                  simpleProductsQuantity[
                    `${productData1._id}__${pincode}`
                  ][3] += totalQty;
                  simpleProductsQuantity[
                    `${productData1._id}__${pincode}`
                  ][5] = productData1?.continueSellingEvenOutofStock;
    
                }
              }
            // }
            // console.log("========================= 2");
          } catch (err) {
            console.log("err #:::::", err);
            errorLogger.error(err, "\n", "\n");
          }
        }
        else{
          return res.status(400).json({message:'product is not of any allowed type', error:'error'})
        }
        for (const key in simpleProductsQuantity) {
          if (Object.hasOwnProperty.call(simpleProductsQuantity, key)) {
            const element = simpleProductsQuantity[key];
            if (
              element[2] < element[3] &&
              productsToCheck.includes(key.split("__")[0]) && !element[5]
              // productsToCheck.includes(key) && !element[5]
  
            ) {
              allErrors.push(
                ` Your can't add ${element[0]} more than ${element[2]} ${element[4].name}`
              );
            }
          }
        }
  
        for (const key in configProductsQuantity) {
          if (Object.hasOwnProperty.call(configProductsQuantity, key)) {
            const element = configProductsQuantity[key];
            if (
              element[2] < element[3] &&
              productsToCheck.includes(key.split("__")[0]) && !element[5]
            ) {
              allErrors.push(
                ` Your can't add ${element[0]} more than ${element[2]} ${element[4].name}`
              );
            }
          }
        }
  
        // if (allErrors.length > 0) {
        //   allErrors.push({
        //     message: "errror",
        //     data: allErrors,
        //     code: 0,
        //   });
        // }
        if (allErrors.length > 0 && !update) {
          return res.status(400).json({
            message: "errror",
            data: allErrors,
            code: 0,
          });
        }
        var couponApplicable = false
        var match;
        // console.log(productData);return;
        // console.log(productData);return;
        occationPrice = 0
        if(CartItem.TypeOfProduct == 'configurable'){
          for (const item of productData?.configurableData) {
            if (item.variant_name === CartItem.variant_name) {
              for(let i of item.occations){
                
                if(DeliveryDate && existingCart.DeliveryDate >= i.start_date && existingCart.DeliveryDate <= i.end_date){
                   occationPrice = i.price;
                   break;
                }
              }
                // images =   item.images
                price = occationPrice ? occationPrice : item.selling_price;
                break; // No need to continue the loop once a match is found
            }
        }
        images =   productData?.configurableData[0].images

        }
        else if(CartItem.TypeOfProduct == 'simple'){   
          for(let i of productData.simpleData.occations){
                
            if(DeliveryDate && DeliveryDate >= i.start_date && DeliveryDate <= i.end_date){
               occationPrice = i.price;
               break;
            }
          }
  
                price = occationPrice ? occationPrice : productData?.simpleData.selling_price; 
                images =  productData?.simpleData.images;          
          
        }
        else if(CartItem.TypeOfProduct == 'group'){
          for(let i of productData.groupData.occations){
                
            if(DeliveryDate && DeliveryDate >= i.start_date && DeliveryDate <= i.end_date){
               occationPrice = i.price;
               break;
            }
          }  
             
          price = occationPrice ? occationPrice : productData?.groupData.selling_price;
          images =  productData?.groupData.images;          
        }

        // if(CartItem.TypeOfProduct == 'configurable'){
        //   for (const item of productData?.configurableData) {
        //     if (item.variant_name === CartItem.variant_name) {
        //         price = item.selling_price;
        //         images =   item.images


        //         break; // No need to continue the loop once a match is found
        //     }
        // }
  
        // }
        // else if(CartItem.TypeOfProduct == 'simple'){     
        //         price = productData?.simpleData.selling_price; 
        //         images =  productData?.simpleData.images;  
        //       }
        // else if(CartItem.TypeOfProduct == 'group'){     
        //   price = productData?.groupData.selling_price;  
        //   images =  productData?.groupData.images; 
                  
        // }
        totalPrice = price*CartItem.qty;
        product_categories = productData?.product_categories;
        // stateData = [121004,110004];
        // if (stateData.includes(pincode)) {
        //   tax = 0; // Default tax value
        
        //   if (productData.salesTaxOutSide && productData.salesTaxOutSide.taxData) {
        //     const totalTax = productData.salesTaxOutSide.taxData.reduce(
        //       (acc, taxObj) => acc + taxObj.tax_percent,
        //       0
        //     );
        //     tax = totalTax;
        //   }
        // } else {
          tax = 0; // Default tax value
        
          if (productData.salesTaxWithIn && productData.salesTaxWithIn.taxData) {
            const totalTax = productData.salesTaxWithIn.taxData.reduce(
              (acc, taxObj) => acc + taxObj.tax_percent,
              0
            );
            tax = totalTax;
          }
        // }
        subtotalExcludingTax += price*CartItem.qty - price*CartItem.qty*tax/100
        subtotalIncludingTax += price*CartItem.qty
        
        // if( couponData && couponData.discountType != "couponValue"){
        // for (const coupon of couponData.categoryDetail) {
        //   match = product_categories.find((cat) => cat.equals(coupon.category_id));
        //   if (match) {
        //       couponApplicable = true;
        //       break;
        //   }
        // }
      
        //   for( const coupon of couponData.productDetail) {
        //     if(CartItem.product_id == coupon.product_id ) {
        //       couponApplicable = true
        //       break;
        //     }
        //   }
        

        //   if(couponApplicable){
        //     prodCouponNotAppli = false

        //     if(couponData.discountPercentage) {
        //       discountAmount = CartItem.qty*price * couponData.discountPercentage/100
        //       if(couponData.discount_upto){
        //         discountAmount = discountAmount <= couponData.discount_upto ? discountAmount : couponData.discount_upto
        //       }              
        //       totalPrice = price*CartItem.qty - discountAmount;
        //       totalDiscount += discountAmount

        //       itemDiscountPercentage = (discountAmount*100)/price*CartItem.qty
                
        //     }
        //     else if ( couponData.discountAmount ) {
        //       discountAmount = couponData.discountAmount*CartItem.qty 
        //       totalPrice = price*CartItem.qty - couponData.discountAmount*CartItem.qty 
        //       totalDiscount += discountAmount; 
        //       itemDiscountAmount = discountAmount
        //     }
        //   //   else if( couponData.discountProduct ){
      
        //   //     try {
        //   //      var FreeProduct = await ProductData.findById(couponData.discountProduct)
        //   //      if (FreeProduct) {
        //   //       if(FreeProduct.TypeOfProduct == 'simple'){

        //   //         CartDetailArray.push({
        //   //           product_id: FreeProduct._id.toString(),
        //   //           product_name: FreeProduct?.product_name,
        //   //           images:FreeProduct.simpleData.images ,
        //   //           TypeOfProduct: FreeProduct.TypeOfProduct,
        //   //           variant_name: null,
        //   //           itemDiscountPercentage:  null,
        //   //           itemDiscountAmount: null,
        //   //           qty: 1,
        //   //           price:  0,
        //   //           totalprice: 0,
        //   //           free: true,
        //   //           status: true,
        //   //           createDate: Date(),
        //   //         });
        //   //       }
  
        //   //     }
  
        //   //     }catch(err){
        //   //       errorLogger.error(err, "\n", "\n");
        //   //       console.log("77777777777777", err);
        //   //       return res.status(500).json({
        //   //         allErrors: [],
        //   //         status: "error",
        //   //         msg: "Something Went Wrong! Please try agian after sometime.",
        //   //       });
        //   //     }
          
        //   //  }

        //   }
    

        // } 
    
        
        CartDetailArray.push({
          product_id: CartItem.product_id,
          product_name: productData?.product_name,
          images,
          TypeOfProduct: CartItem.TypeOfProduct,
          variant_name: CartItem.variant_name,
          itemDiscountPercentage: +itemDiscountPercentage ? +itemDiscountPercentage : null,
          itemDiscountAmount: +itemDiscountAmount ? +itemDiscountAmount : null,
          qty: CartItem.qty,
          price:  price,
          totalprice: totalPrice,
          status: true,
          createDate: Date(),
          fixedTimeDelivery: productData?.fixedTimeDelivery,
          standardDelivery: productData?.standardDelivery,
          midNightDelivery: productData?.midNightDelivery,
          willBeDeliveredBy:productData?.willBeDeliveredBy,
          slaLowerLimit:productData?.slaLowerLimit,
          slaUpperLimit:productData?.slaUpperLimit
        });

  

      }
      // couponError = false;

      // if( couponData ){
        
      //   if( couponData.discountType == "couponValue"){
      //     if(subtotalIncludingTax >= couponData.couponValue){
      //       if(couponData.discountAmount){
      //         totalDiscount += couponData.discountAmount
      //       }
      //       else if(couponData.discountPercentage){
      //         discountAmount = subtotalIncludingTax * couponData.discountPercentage/100
      //         if(couponData.discount_upto){
      //           discountAmount = discountAmount <= couponData.discount_upto ? discountAmount : couponData.discount_upto
      //         }
      //         totalDiscount += discountAmount

      //       }
      //     //   else if( couponData.discountProduct ){
      
      //     //     try {
      //     //      var FreeProduct = await ProductData.findById(couponData.discountProduct)
      //     //      if (FreeProduct) {
      //     //       if(FreeProduct.TypeOfProduct == 'simple'){

      //     //         CartDetailArray.push({
      //     //           product_id: FreeProduct._id.toString(),
      //     //           product_name: FreeProduct?.product_name,
      //     //           images:FreeProduct.simpleData.images ,
      //     //           TypeOfProduct: FreeProduct.TypeOfProduct,
      //     //           variant_name: null,
      //     //           itemDiscountPercentage:  null,
      //     //           itemDiscountAmount: null,
      //     //           qty: 1,
      //     //           price:  0,
      //     //           totalprice: 0,
      //     //           free: true,
      //     //           status: true,
      //     //           createDate: Date(),
      //     //         });
      //     //       }
  
      //     //     }
  
      //     //     }catch(err){
      //     //       errorLogger.error(err, "\n", "\n");
      //     //       console.log("77777777777777", err);
      //     //       return res.status(500).json({
      //     //         allErrors: [],
      //     //         status: "error",
      //     //         msg: "Something Went Wrong! Please try agian after sometime.",
      //     //       });
      //     //     }
          
      //     //  }
      //     }else{
      //       applied_coupons = null;
      //       couponError = true

      //     }


      //   }
      // }
      // if( couponData && couponData.discountType != "couponValue" && prodCouponNotAppli == true){
      //   return res.status(400).json({
      //     message: "errror",
      //     data: "coupon not applicable",
      //     code: 0,
      //   });
      // }
      // var deliveryCharges = +req.body.deliveryCharges || existingCart?.deliveryCharges

      // if(req.body.deliverySlot == "standardDelivery"){
      //   deliveryCharges = +req.body.deliveryCharges || 0
      // }
      // var DeliverySlot =  req.body.deliverySlot || existingCart?.deliverySlot
      // var DeliveryTime = null
      // if(DeliverySlot== "fixedTimeDelivery"){
      //   DeliveryTime =   req.body.DeliveryTime || existingCart?.DeliveryTime;
      // }

      var deliveryCharges = 0;
      var prices = {
        grand_total: 
           subtotalIncludingTax - totalDiscount + deliveryCharges,
        subtotal_excluding_tax: subtotalExcludingTax,
        subtotal_including_tax: subtotalIncludingTax, 
          discount: totalDiscount,
      }

      var jsonData = {
        user_id: user_id,
        userName: getUser?.name,
        userEmail: getUser?.email ,
        userMobile: getUser?.contactNumber,
        prices: prices,
        // billing_address: req.body.billing_address || existingCart?.billing_address,
        // shipping_address: existingCart?.shipping_address,
        // // selected_shipping_method: req.body.selected_shipping_method || existingCart.selected_shipping_method,
        // selected_payment_method: req.body.selected_payment_method || existingCart?.selected_payment_method,
        // applied_coupons: applied_coupons,
        // // customerEmail: req.body.customerEmail || existingCart.customerEmail,
        CartDetail: CartDetailArray,
        // message_on_cake: req.body.message_on_cake || existingCart?.message_on_cake,
        // message_on_letter: req.body.message_on_letter || existingCart?.message_on_letter ,
        // delivery_instructions: req.body.delivery_instructions || existingCart?.delivery_instructions,
        pincode: pincode,
        // senderName: req.body.senderName || existingCart?.senderName,
        // occasion: req.body.occasion || existingCart?.occasion,
        // device_name: req.body.device_name || existingCart?.device_name,
        // CURRENCY: req.body.CURRENCY || existingCart?.CURRENCY,
        // DeliveryDate:  existingCart?.DeliveryDate,
        // DeliveryTime:  DeliveryTime, //req.body.DeliveryTime || existingCart?.DeliveryTime,
        // deliverySlot: req.body.deliverySlot || existingCart?.deliverySlot,
        // deliveryCharges : deliveryCharges,
        // extraDeliveryCharges: existingCart?.extraDeliveryCharges,
        updatedAt:new Date(),
        mailSent:false,

      }

      const data = await table.findOneAndUpdate(
        { _id: cartId },
        { $set: jsonData },
        {new: true});
    
      res.status(200).json({
        message: "ok",
        data: data,
        // allErrors,
        code: 1,
        // couponError,
      });

  }
  catch (err) {
    errorLogger.error(err.message, "\n", "\n");
    console.log("errrr === ", err.message);
  }
}
module.exports.AddOne = async function (req, res) {
  try {
    var user_id = req.body.user_id;
    {
      console.log("rrrr", user_id);
      var CartDetail = req.body.CartDetail;
      var regionID = req.body.regionID;
      var subscribe = req.body.subscribe;
      var error = {};
      if (
        regionID == "" ||
        !regionID ||
        regionID == undefined ||
        regionID == null
      ) {
        common.formValidate("regionID", res);
        return false;
      }
      if (
        subscribe === "undefined" ||
        subscribe === undefined ||
        subscribe === "" ||
        subscribe === "null" ||
        subscribe === null
      ) {
        common.formValidate("subscribe", res);
        return false;
      }

      let existingCart;

      if (!user_id) {
        existingCart = { CartDetail: [] };
      }

      existingCart = await table.findOne({
        user_id: mongoose.Types.ObjectId(user_id),
      });
      if (!existingCart) {
        existingCart = { CartDetail: [] };
      }
      let getUser = await User.findOne({ _id: user_id });

      // console.log("item in req body :::::::: ", CartDetail[0]);
      // console.log("item in cart :::::::: ", existingCart.CartDetail[0]);

      let productsToCheck = [];
      CartDetail.forEach((el) => {
        if (el.TypeOfProduct == "simple") {
          productsToCheck.push(el.product_id.toString());
        } else if (el.TypeOfProduct == "group") {
          for (let j = 0; j < el.groupData.length; j++) {
            let set = el.groupData[j];
            let setQty = 0;
            for (let k = 0; k < set.sets.length; k++) {
              let product = set.sets[k].product._id;
              productsToCheck.push(product.toString());
            }
          }
        }
      });

      // console.log("productsToCheck ==== ", productsToCheck);

      // change existing cart
      let newCartData = [];

      if (CartDetail.length > 1) {
        newCartData = CartDetail;
      } else if (CartDetail.length == 1) {
        found = false;
        newCartData = existingCart.CartDetail.map((item1) => {
          if (
            item1.TypeOfProduct == "simple" &&
            item1?.productItemId == CartDetail[0]?.productItemId &&
            item1.product_id == CartDetail[0].product_id.toString()
          ) {
            found = true;
            return CartDetail[0].qty == 0 ? null : CartDetail[0];
          } else if (item1.TypeOfProduct == "simple") {
            return {
              TypeOfProduct: item1.TypeOfProduct,
              packetLabel: item1.packetLabel,
              packet_size: item1.packet_size,
              preOrder: item1.preOrder,
              preOrderRemainQty: item1.preOrderRemainQty || null,
              price: item1.price,
              variant_name: item1.variant_name || null,
              itemDiscountPercentage: item1.itemDiscountPercentage || 0,
              itemDiscountAmount: item1.itemDiscountAmount || 0,
              groupData: [],
              productItemId: item1.productItemId,
              product_cat_id: item1.product_cat_id,
              product_categories: item1.product_categories,
              product_id: item1.product_id.toString(),
              product_name: item1.product_name || null,
              product_subCat1_id: item1.product_subCat1_id,
              qty: item1.qty,
              subscribe: item1.subscribe || null,
              totalprice: item1.totalprice,
              unitMeasurement: item1.unitMeasurement,
              without_package: item1.without_package,
            };
          } else if (
            item1.TypeOfProduct == "group" &&
            !CartDetail[0].newlyAdded &&
            item1.unique_id == CartDetail[0].unique_id &&
            item1.product_id == CartDetail[0].product_id.toString()
          ) {
            // console.log("found xxxxxxxxxxxxxxxxxxxxxxxxxxxx");
            found = true;
            return CartDetail[0].qty == 0 ? null : CartDetail[0];
          } else if (
            item1.TypeOfProduct == "group" &&
            item1.unique_id !== CartDetail[0].unique_id
          ) {
            return {
              TypeOfProduct: item1.TypeOfProduct,
              packetLabel: item1.packetLabel,
              packet_size: item1.packet_size,
              preOrder: item1.preOrder,
              preOrderRemainQty: item1.preOrderRemainQty || null,
              price: item1.price,
              variant_name: item1.variant_name || null,
              itemDiscountPercentage: item1.itemDiscountPercentage || 0,
              itemDiscountAmount: item1.itemDiscountAmount || 0,
              groupData: item1.groupData,
              productItemId: item1.productItemId,
              product_cat_id: item1.product_cat_id,
              product_categories: item1.product_categories,
              product_id: item1.product_id.toString(),
              unique_id: item1.unique_id,
              product_name: item1.product_name || null,
              product_subCat1_id: item1.product_subCat1_id,
              qty: item1.qty,
              subscribe: item1.subscribe || null,
              totalprice: item1.totalprice,
              unitMeasurement: item1.unitMeasurement,
              without_package: item1.without_package,
            };
          } 
          else if(newCartData.filter((cur)=>String(cur.product_id) == item1.product_id && cur?.variant_name == item1?.variant_name).length == 0 && CartDetail[0]?.variant_name != item1?.variant_name && item1.TypeOfProduct == "configurable"){
            return {
              TypeOfProduct: item1.TypeOfProduct,
              packetLabel: item1.packetLabel,
              packet_size: item1.packet_size,
              preOrder: item1.preOrder,
              preOrderRemainQty: item1.preOrderRemainQty || null,
              price: item1.price,
              variant_name: item1.variant_name || null,
              itemDiscountPercentage: item1.itemDiscountPercentage || 0,
              itemDiscountAmount: item1.itemDiscountAmount || 0,
              groupData: [],
              productItemId: item1.productItemId,
              product_cat_id: item1.product_cat_id,
              product_categories: item1.product_categories,
              product_id: item1.product_id.toString(),
              product_name: item1.product_name || null,
              product_subCat1_id: item1.product_subCat1_id,
              qty: item1.qty,
              subscribe: item1.subscribe || null,
              totalprice: item1.totalprice,
              unitMeasurement: item1.unitMeasurement,
              without_package: item1.without_package,
            };
          }
        });
        if (!found && CartDetail[0].qty > 0) {
          newCartData.push(CartDetail[0]);
        }
        // if(newCartData.filter((curD)=>String(curD?.product_id) == String(CartDetail[0]?.product_id) && curD?.variant_name == CartDetail[0]?.variant_name).length == 0 && CartDetail[0]?.qty > 0){
        if(newCartData.filter((curD)=>String(curD?.product_id) == String(CartDetail[0]?.product_id) && curD?.variant_name == CartDetail[0]?.variant_name).length == 0){

          newCartData.push(CartDetail[0]);
        }
      }

      newCartData = newCartData.filter((x) => x && x.qty > 0);
      newCartData = newCartData.reverse().reduce((acc, obj) => {
        // if (!acc.find(o => String(o?.product_id) == String(obj?.product_id))) {
        // // if (!acc.find(o => String(o?.product_id) == String(obj?.product_id) && o?.variant_name == obj?.variant_name)) {
        //   acc.push(obj);
        // }
        if(obj?.TypeOfProduct == "simple" || obj?.TypeOfProduct == "group"){
          acc.push(obj);
        } else if (!(acc.find(o => String(o?.product_id) == String(obj?.product_id) && o?.variant_name == obj?.variant_name) )) {
            acc.push(obj);
          }
        return acc;
      }, []);

       newCartData = newCartData.filter((x) => x && x.qty > 0);
     

      // const arr = [{id: 1}, {id: 2}, {id: 3}, {id: 1}, {id: 2}];
      
      console.log("newCartData length ==== ", newCartData.length);

      var totalCartPrice = 0;
      var CartDetailArray = [];
      var preOrderArrayTrue = [];
      var preOrderArrayFalse = [];
      var groupDataTrue = false;
      var simpleDataTrue = false;
      var configDataTrue = false;
      var subscribeItem = false;

      // console.log("existingCart.totalCartPriceexistingCart.totalCartPrice", existingCart);

      // totalCartPrice += existingCart.totalCartPrice;

      var settings = await settingsModel.findOne({}).lean();

      let simpleProductsQuantity = {};
      let configProductsQuantity = {};

      for (var i = 0; i < newCartData.length; i++) {
        var CartDetailI = newCartData[i];
        totalCartPrice += CartDetailI.totalprice;
        let productData = { preOrder: false };
        if (CartDetailI.TypeOfProduct == "configurable") {
          // console.log(
          //   "$$$$$$$$$$$",
          //   CartDetailI.product_id || CartDetailI.product_id._id,
          //   regionID,
          //   CartDetailI.variant_name
          // );
          [productData] = await ProductData.aggregate([
            {
              $match: {
                _id: mongoose.Types.ObjectId(
                  CartDetailI.product_id || CartDetailI.product_id._id
                ),
                "configurableData.region": mongoose.Types.ObjectId(regionID),
                "configurableData.variant_name": CartDetailI.variant_name,
              },
            },
            {
              $addFields: {
                simpleData: {
                  $ifNull: ["$simpleData", []],
                },
                configurableData: {
                  $ifNull: ["$configurableData", []],
                },
                groupData: {
                  $ifNull: ["$groupData", []],
                },
              },
            },
            // For adding quantity keys
            ...[
              {
                $lookup: {
                  from: "inventory_items",
                  let: { product_id: "$_id" },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            { $eq: ["$product_id", "$$product_id"] },
                            {
                              $eq: [
                                "$region",
                                mongoose.Types.ObjectId(regionID),
                              ],
                            },
                            {
                              $eq: ["$variant_name", CartDetailI.variant_name],
                            },
                          ],
                        },
                      },
                    },
                    {
                      $group: {
                        _id: null,
                        productQuantity: { $sum: "$productQuantity" },
                        bookingQuantity: { $sum: "$bookingQuantity" },
                        availableQuantity: { $sum: "$availableQuantity" },
                        lostQuantity: { $sum: "$lostQuantity" },
                        returnQuantity: { $sum: "$returnQuantity" },
                        inhouseQuantity: { $sum: "$inhouseQuantity" },
                      },
                    },
                    { $project: { _id: 0 } },
                  ],
                  as: "inventories",
                },
              },
              {
                $unwind: {
                  path: "$inventories",
                  preserveNullAndEmptyArrays: true,
                },
              },
 
              {
                $addFields: {
                  productQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                      else: 1000,
                    },
                  },
                  bookingQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                      else: 0,
                    },
                  },
                  availableQuantity: {
                    $cond: {
                      if: { $eq: ["$status", true] },
                      then: {
                        $cond: {
                          if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                          then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                          else: 1000
                        }
                      },
                      else: 0
                    }
                  },
                  lostQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then: {
                              $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                  returnQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:   {
                              $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                  inhouseQuantity: {
                    $cond: {
                      if: { $eq: ["$manageInventory", true] },
                      then:  {
                              $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                            },
                      else: 0,
                    },
                  },
                },
              },
            ],
            // For Populating other keys
            ...[
              {
                $lookup: {
                  from: "unit_measurements",
                  localField: "unitMeasurement",
                  foreignField: "_id",
                  as: "unitMeasurement",
                },
              },
              {
                $unwind: {
                  path: "$unitMeasurement",
                  preserveNullAndEmptyArrays: true,
                },
              },
            ],
            {
              $project: {
                product_name: 1,
                unitMeasurement: 1,
                preOrderRemainQty: 1,
                preOrder: 1,
                availableQuantity: 1,
                status: 1,
              },
            },
          ]);

          if (!productData) {
            return res.status(500).json({
              message: "errror",
              data: "Something went wrong",
              code: 0,
            });
          }
    

          var availQty = productData.availableQuantity;
          var totalQty = CartDetailI.unitQuantity * CartDetailI.qty;
          console.log("totalQty = ", totalQty, " and availQty = ", availQty);

          if (
            !configProductsQuantity[
              `${CartDetailI.product_id}__${regionID}__${CartDetailI.variant_name}`
            ]
          ) {
            configProductsQuantity[
              `${CartDetailI.product_id}__${regionID}__${CartDetailI.variant_name}`
            ] = [
              productData.product_name,
              regionID,
              availQty,
              totalQty,
              productData.unitMeasurement,
            ];
          } else {
            configProductsQuantity[
              `${CartDetailI.product_id}__${regionID}__${CartDetailI.variant_name}`
            ][2] = availQty;
            configProductsQuantity[
              `${CartDetailI.product_id}__${regionID}__${CartDetailI.variant_name}`
            ][3] += totalQty;
          }
        } else if (CartDetailI.TypeOfProduct == "simple") {
          try {
            var productItemId = CartDetailI.without_package
              ? null
              : CartDetailI.productItemId;

            [productData] = await ProductData.aggregate([
              {
                $match: {
                  _id: mongoose.Types.ObjectId(CartDetailI.product_id),
                  "simpleData.region": mongoose.Types.ObjectId(regionID),
                },
              },
              {
                $addFields: {
                  simpleData: {
                    $ifNull: ["$simpleData", []],
                  },
                  configurableData: {
                    $ifNull: ["$configurableData", []],
                  },
                  groupData: {
                    $ifNull: ["$groupData", []],
                  },
                },
              },
              // For adding quantity keys
              ...[
                {
                  $lookup: {
                    from: "inventory_items",
                    let: { product_id: "$_id" },
                    pipeline: [
                      {
                        $match: {
                          $expr: {
                            $and: [
                              { $eq: ["$product_id", "$$product_id"] },
                              {
                                $eq: [
                                  "$region",
                                  mongoose.Types.ObjectId(regionID),
                                ],
                              },
                            ],
                          },
                        },
                      },
                      {
                        $group: {
                          _id: null,
                          productQuantity: { $sum: "$productQuantity" },
                          bookingQuantity: { $sum: "$bookingQuantity" },
                          availableQuantity: { $sum: "$availableQuantity" },
                          lostQuantity: { $sum: "$lostQuantity" },
                          returnQuantity: { $sum: "$returnQuantity" },
                          inhouseQuantity: { $sum: "$inhouseQuantity" },
                        },
                      },
                      { $project: { _id: 0 } },
                    ],
                    as: "inventories",
                  },
                },
                {
                  $unwind: {
                    path: "$inventories",
                    preserveNullAndEmptyArrays: true,
                  },
                },
                {
                  $addFields: {
                    productQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                        else: 1000,
                      },
                    },
                    bookingQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                        else: 0,
                      },
                    },
              
                    availableQuantity: {
                      $cond: {
                        if: { $eq: ["$status", true] },
                        then: {
                          $cond: {
                            if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                            then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                            else: 1000
                          }
                        },
                        else: 0
                      }
                    },
                    lostQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then: {
                                $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                    returnQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:   {
                                $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                    inhouseQuantity: {
                      $cond: {
                        if: { $eq: ["$manageInventory", true] },
                        then:  {
                                $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                              },
                        else: 0,
                      },
                    },
                  },
                },
              ],
              // For Populating other keys
              ...[
                {
                  $lookup: {
                    from: "unit_measurements",
                    localField: "unitMeasurement",
                    foreignField: "_id",
                    as: "unitMeasurement",
                  },
                },
                {
                  $unwind: {
                    path: "$unitMeasurement",
                    preserveNullAndEmptyArrays: true,
                  },
                },
              ],
              {
                $project: {
                  product_name: 1,
                  unitMeasurement: 1,
                  preOrderRemainQty: 1,
                  preOrder: 1,
                  availableQuantity: 1,
                  continueSellingEvenOutofStock:1,
                  status: 1
                },
              },
            ]);

            if (!productData) {
              return res.status(500).json({
                message: "errror",
                data: "Something went wrong",
                code: 0,
              });
            }
    
// console.log(productData)
            //// console.log(req.body)
            var availQty = productData.availableQuantity;
            var totalQty =
              CartDetailI.without_package === true &&
              CartDetailI.preOrder == false
                ? CartDetailI.unitQuantity * CartDetailI.qty
                : CartDetailI.packet_size * CartDetailI.qty;
            console.log("totalQty = ", totalQty, " and availQty = ", availQty);

            if (
              !simpleProductsQuantity[`${CartDetailI.product_id}__${regionID}`]
            ) {
              simpleProductsQuantity[
                `${CartDetailI.product_id}__${regionID}`
              ] = [
                productData.product_name,
                regionID,
                availQty,
                totalQty,
                productData.unitMeasurement,
                productData?.continueSellingEvenOutofStock,

              ];
            } else {
              simpleProductsQuantity[
                `${CartDetailI.product_id}__${regionID}`
              ][2] = availQty;
              simpleProductsQuantity[
                `${CartDetailI.product_id}__${regionID}`
              ][3] += totalQty;
              simpleProductsQuantity[
                `${CartDetailI.product_id}__${regionID}`
              ][5] = productData?.continueSellingEvenOutofStock;
            }

          } catch (error) {
            errorLogger.error(error, "\n", "\n");
            console.log("errror", error);
          }
        } else if (
          CartDetailI.TypeOfProduct == "group" &&
          CartDetailI.preOrder == false
        ) {
          try {
            productData = await ProductData.findOne(
              { _id: CartDetailI.product_id },
              {
                _id: 0,
                preOrder: 1,
              }
            ).lean();

            for (let j = 0; j < CartDetailI.groupData.length; j++) {
              let set = CartDetailI.groupData[j];
              let setQty = 0;
              for (let k = 0; k < set.sets.length; k++) {
                let product = set.sets[k].product;

                let [productData1] = await ProductData.aggregate([
                  {
                    $match: {
                      _id: mongoose.Types.ObjectId(product._id),
                      "simpleData.region": mongoose.Types.ObjectId(regionID),
                    },
                  },
                  {
                    $addFields: {
                      simpleData: {
                        $ifNull: ["$simpleData", []],
                      },
                      configurableData: {
                        $ifNull: ["$configurableData", []],
                      },
                      groupData: {
                        $ifNull: ["$groupData", []],
                      },
                    },
                  },
                  // For adding quantity keys
                  ...[
                    {
                      $lookup: {
                        from: "inventory_items",
                        let: { product_id: "$_id" },
                        pipeline: [
                          {
                            $match: {
                              $expr: {
                                $and: [
                                  { $eq: ["$product_id", "$$product_id"] },
                                  {
                                    $eq: [
                                      "$region",
                                      mongoose.Types.ObjectId(regionID),
                                    ],
                                  },
                                ],
                              },
                            },
                          },
                          {
                            $group: {
                              _id: null,
                              productQuantity: { $sum: "$productQuantity" },
                              bookingQuantity: { $sum: "$bookingQuantity" },
                              availableQuantity: { $sum: "$availableQuantity" },
                              lostQuantity: { $sum: "$lostQuantity" },
                              returnQuantity: { $sum: "$returnQuantity" },
                              inhouseQuantity: { $sum: "$inhouseQuantity" },
                            },
                          },
                          { $project: { _id: 0 } },
                        ],
                        as: "inventories",
                      },
                    },
                    {
                      $unwind: {
                        path: "$inventories",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
                    // {
                    //   $addFields: {
                    //     productQuantity: {
                    //       $ifNull: [
                    //         { $toDouble: "$inventories.productQuantity" },
                    //         0,
                    //       ],
                    //     },
                    //     bookingQuantity: {
                    //       $ifNull: [
                    //         { $toDouble: "$inventories.bookingQuantity" },
                    //         0,
                    //       ],
                    //     },
                    //     availableQuantity: {
                    //       $ifNull: [
                    //         { $toDouble: "$inventories.availableQuantity" },
                    //         0,
                    //       ],
                    //     },
                    //     lostQuantity: {
                    //       $ifNull: [
                    //         { $toDouble: "$inventories.lostQuantity" },
                    //         0,
                    //       ],
                    //     },
                    //     returnQuantity: {
                    //       $ifNull: [
                    //         { $toDouble: "$inventories.returnQuantity" },
                    //         0,
                    //       ],
                    //     },
                    //     inhouseQuantity: {
                    //       $ifNull: [
                    //         { $toDouble: "$inventories.inhouseQuantity" },
                    //         0,
                    //       ],
                    //     },
                    //   },
                    // },
                    {
                      $addFields: {
                        productQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                            else: 1000,
                          },
                        },
                        bookingQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                            else: 0,
                          },
                        },
                        // availableQuantity: {
                        //   $cond: {
                        //     if: { $eq: ["$manageInventory", true] },
                        //     then: {
                        //             $ifNull: [
                        //               { $toDouble: "$inventories.availableQuantity" },
                        //               0,
                        //             ]},
                        //     else: 1000,
                        //   },
                        // },
                        availableQuantity: {
                          $cond: {
                            if: { $eq: ["$status", true] },
                            then: {
                              $cond: {
                                if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                                then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                                else: 1000
                              }
                            },
                            else: 0
                          }
                        },
                        lostQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then: {
                                    $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                        returnQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:   {
                                    $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                        inhouseQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:  {
                                    $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                      },
                    },
                  ],
                  // For Populating other keys
                  ...[
                    {
                      $lookup: {
                        from: "unit_measurements",
                        localField: "unitMeasurement",
                        foreignField: "_id",
                        as: "unitMeasurement",
                      },
                    },
                    {
                      $unwind: {
                        path: "$unitMeasurement",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
                  ],
                  {
                    $project: {
                      product_name: 1,
                      unitMeasurement: 1,
                      preOrderRemainQty: 1,
                      preOrder: 1,
                      availableQuantity: 1,
                      status: 1,
                    },
                  },
                ]);
         
                if (!productData.status) {
                  return res.status(200).json({
                    message: "error",
                    data: `${productData.product_name} has been removed by company pls remove it from cart`,
                    code: 1,
                  });
                }

                var availQty = productData1.availableQuantity;
                var totalQty =
                  (set.sets[k].package
                    ? set.sets[k].package.packet_size
                    : set.sets[k].unitQuantity) *
                  set.sets[k].qty *
                  CartDetailI.qty;
                console.log(
                  "totalQty = ",
                  totalQty,
                  " and availQty = ",
                  availQty
                );

                if (
                  !simpleProductsQuantity[`${productData1._id}__${regionID}`]
                ) {
                  simpleProductsQuantity[`${productData1._id}__${regionID}`] = [
                    productData1.product_name,
                    regionID,
                    availQty,
                    totalQty,
                    productData1.unitMeasurement,
                  ];
                } else {
                  simpleProductsQuantity[
                    `${productData1._id}__${regionID}`
                  ][2] = availQty;
                  simpleProductsQuantity[
                    `${productData1._id}__${regionID}`
                  ][3] += totalQty;
                }
              }
            }
            // console.log("========================= 2");
          } catch (err) {
            console.log("err #:::::", err);
            errorLogger.error(err, "\n", "\n");
          }
        }

        if (CartDetailI.preOrder == true || CartDetailI.preOrder == "true") {
          preOrderArrayTrue.push(true);
        } else {
          preOrderArrayFalse.push(false);
        }

        if (CartDetailI.TypeOfProduct == "group") {
          groupDataTrue = true;
        }
        if (CartDetailI.TypeOfProduct == "simple") {
          var simpleDataTrue = true;
        }
        if (CartDetailI.TypeOfProduct == "configurable") {
          var configDataTrue = true;
        }

        console.log(
          "addToCart0 -- preorder -- ",
          CartDetailI.preOrder ?? productData.preOrder
        );

        subscribeItem = subscribe === true ? true : false;
        if(availQty == 0 ){
          
        }
        //subscribeItem = subscribe == true && CartDetailI.subscribe == "yes" ? true : false;
        CartDetailArray.push({
          product_id: CartDetailI.product_id,
          unique_id: CartDetailI.unique_id,
          product_cat_id: CartDetailI.product_cat_id,
          product_subCat1_id: CartDetailI.product_subCat1_id,
          product_categories: CartDetailI.product_categories,
          productItemId: productItemId,
          TypeOfProduct: CartDetailI.TypeOfProduct,
          variant_name: CartDetailI.variant_name,
          itemDiscountPercentage: CartDetailI.itemDiscountPercentage,
          itemDiscountAmount: CartDetailI.itemDiscountAmount,
          groupData: CartDetailI.groupData ? CartDetailI.groupData : [],
          packet_size: CartDetailI.packet_size,
          packetLabel: CartDetailI.packetLabel,
          qty: CartDetailI.qty,
          price: CartDetailI.price,
          unitQuantity: CartDetailI.unitQuantity,
          unitMeasurement: CartDetailI.unitMeasurement,
          without_package: CartDetailI.without_package,
          totalprice: CartDetailI.totalprice,
          status: true,
          createDate: Date(),
          preOrder: CartDetailI.preOrder ?? productData.preOrder,
          subscribe: CartDetailI.subscribe,
        });

        // console.log("========================= 3", CartDetailArray);
      }

      let allErrors = [];
      for (const key in simpleProductsQuantity) {
        if (Object.hasOwnProperty.call(simpleProductsQuantity, key)) {
          const element = simpleProductsQuantity[key];
          if (
            element[2] < element[3] &&
            productsToCheck.includes(key.split("__")[0]) && !element[5]
            // productsToCheck.includes(key) && !element[5]

          ) {
            allErrors.push(
              ` ${element[0]} more than ${element[2]} ${element[4].name}`
            );
          }
        }
      }

      for (const key in configProductsQuantity) {
        if (Object.hasOwnProperty.call(configProductsQuantity, key)) {
          const element = configProductsQuantity[key];
          if (
            element[2] < element[3] &&
            productsToCheck.includes(key.split("__")[0]) && !element[5]
          ) {
            allErrors.push(
              ` ${element[0]} more than ${element[2]} ${element[4].name}`
            );
          }
        }
      }

      if (allErrors.length > 0) {
        return res.status(400).json({
          message: "errror",
          data: allErrors,
          code: 0,
        });
      }

      if (preOrderArrayTrue.length > 1) {
        return res.status(400).json({
          message: "error",
          data: "you can order one preorder product at a time.",
          code: 0,
        });
      }

      var productAllowed = settings?.ProductAllowedWithPre;
      var groupShowError =
        productAllowed == "group" && groupDataTrue == true ? true : false;
      var simpleShowError =
        productAllowed == "simple" && simpleDataTrue == true ? true : false;
      var configShowError =
        productAllowed == "configurable" && configDataTrue == true
          ? true
          : false;
      var subpreBoth =
        preOrderArrayTrue && subscribeItem === true ? true : false;
      var itemBoth =
        preOrderArrayTrue.length > 0 && preOrderArrayFalse.length > 0
          ? true
          : false;
      // console.log(subpreBoth, " subpreBoth");
      // console.log(itemBoth, " itemBoth");
      if (productAllowed == "none" || productAllowed == "") {
        if (
          subpreBoth === false &&
          itemBoth === true &&
          CartDetailArray.length != preOrderArrayFalse.length &&
          CartDetailArray.length != preOrderArrayTrue.length
        ) {
          // console.log("error 11111111111111111111111111111111111111111111111111 ");
          return res.status(400).json({
            message: "error",
            data: "you can not add both item",
            code: 0,
          });
        }
      }

      if (
        subscribe === true &&
        (settings?.preOrder === true || settings?.preOrder == "true")
      ) {
        if (groupShowError || simpleShowError || configShowError) {
          // console.log("error 2222222222222222222222222222222222222 ");
          return res.status(400).json({
            message: "error",
            data: "you can not add both item",
            code: 0,
          });
        }
      }

      if (
        user_id == "" ||
        !user_id ||
        user_id == undefined ||
        user_id == null
      ) {
        // common.formValidate("user_id", res);
        // return false;
        return res.status(200).json({
          message: "ok",
          data: "user is not logged in",
          code: 1,
        });
      }

      // console.log("jjjjjjjjjfsddd", CartDetailArray);

      var jsonData = {
        user_id: req.body.user_id,
        totalCartPrice: totalCartPrice,
        regionID: regionID,
        CartDetail: CartDetailArray,
        subscribe: subscribe,
        createDate: Date(),
      };

      // return;

      table
        .findOne({ user_id: user_id })
        .exec()
        .then((getDetail) => {
          if (getDetail) {
            table.findOneAndUpdate(
              { user_id: user_id },
              { $set: jsonData },
              function (err, data) {
                if (err) {
                  console.log("err @ ", err);
                }
                table
                  .findOne({ user_id: user_id })
                  .exec()
                  .then((FindData) => {
                    if (err) {
                      res.status(500).json(err);
                    } else {
                      res.status(200).json({
                        message: "ok",
                        data: FindData,
                        alert: subpreBoth == true ? true : false,
                        code: 1,
                      });
                    }
                  });
              }
            );
          } else {
            console.log("got in here ****** ");
            table.create(jsonData, function (err, data) {
              if (err) {
                console.log("errrrrr 1111", err);
                res.status(500).json(err);
              } else {
                table
                  .aggregate(
                    [
                      { $match: { user_id: mongoose.Types.ObjectId(user_id) } },
                      {
                        $unwind: {
                          path: "$CartDetail",
                          preserveNullAndEmptyArrays: true,
                        },
                      },
                      {
                        $lookup: {
                          from: "products",
                          let: {
                            product_id: "$CartDetail.product_id",
                            region_id: "$regionID",
                            variant_name: "$CartDetail.variant_name",
                          },
                          pipeline: [
                            {
                              $match: {
                                $expr: { $eq: ["$$product_id", "$_id"] },
                              },
                            },

                            // populate product categories
                            {
                              $lookup: {
                                from: "categories",
                                foreignField: "_id",
                                localField: "product_categories",
                                as: "product_categories",
                              },
                            },

                            // For adding quantity keys
                            ...[
                              {
                                $lookup: {
                                  from: "inventory_items",
                                  let: { product_id: "$_id" },
                                  pipeline: [
                                    {
                                      $match: {
                                        $expr: {
                                          $and: [
                                            {
                                              $eq: [
                                                "$product_id",
                                                "$$product_id",
                                              ],
                                            },
                                            {
                                              $eq: ["$region", "$$region_id"],
                                            },
                                            {
                                              $eq: [
                                                "$variant_name",
                                                "$$variant_name",
                                              ],
                                            },
                                          ],
                                        },
                                      },
                                    },
                                    {
                                      $group: {
                                        _id: null,
                                        productQuantity: {
                                          $sum: "$productQuantity",
                                        },
                                        bookingQuantity: {
                                          $sum: "$bookingQuantity",
                                        },
                                        availableQuantity: {
                                          $sum: "$availableQuantity",
                                        },
                                        lostQuantity: { $sum: "$lostQuantity" },
                                        returnQuantity: {
                                          $sum: "$returnQuantity",
                                        },
                                        inhouseQuantity: {
                                          $sum: "$inhouseQuantity",
                                        },
                                      },
                                    },
                                    { $project: { _id: 0 } },
                                  ],
                                  as: "inventories",
                                },
                              },
                              {
                                $unwind: {
                                  path: "$inventories",
                                  preserveNullAndEmptyArrays: true,
                                },
                              },
                              // {
                              //   $addFields: {
                              //     productQuantity: {
                              //       $ifNull: [
                              //         {
                              //           $toDouble:
                              //             "$inventories.productQuantity",
                              //         },
                              //         0,
                              //       ],
                              //     },
                              //     bookingQuantity: {
                              //       $ifNull: [
                              //         {
                              //           $toDouble:
                              //             "$inventories.bookingQuantity",
                              //         },
                              //         0,
                              //       ],
                              //     },
                              //     availableQuantity: {
                              //       $ifNull: [
                              //         {
                              //           $toDouble:
                              //             "$inventories.availableQuantity",
                              //         },
                              //         0,
                              //       ],
                              //     },
                              //     lostQuantity: {
                              //       $ifNull: [
                              //         {
                              //           $toDouble: "$inventories.lostQuantity",
                              //         },
                              //         0,
                              //       ],
                              //     },
                              //     returnQuantity: {
                              //       $ifNull: [
                              //         {
                              //           $toDouble:
                              //             "$inventories.returnQuantity",
                              //         },
                              //         0,
                              //       ],
                              //     },
                              //     inhouseQuantity: {
                              //       $ifNull: [
                              //         {
                              //           $toDouble:
                              //             "$inventories.inhouseQuantity",
                              //         },
                              //         0,
                              //       ],
                              //     },
                              //   },
                              // },
                              {
                                $addFields: {
                                  productQuantity: {
                                    $cond: {
                                      if: { $eq: ["$manageInventory", true] },
                                      then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                                      else: 1000,
                                    },
                                  },
                                  bookingQuantity: {
                                    $cond: {
                                      if: { $eq: ["$manageInventory", true] },
                                      then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                                      else: 0,
                                    },
                                  },
                                  // availableQuantity: {
                                  //   $cond: {
                                  //     if: { $eq: ["$manageInventory", true] },
                                  //     then: {
                                  //             $ifNull: [
                                  //               { $toDouble: "$inventories.availableQuantity" },
                                  //               0,
                                  //             ]},
                                  //     else: 1000,
                                  //   },
                                  // },
                                  availableQuantity: {
                                    $cond: {
                                      if: { $eq: ["$status", true] },
                                      then: {
                                        $cond: {
                                          if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                                          then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                                          else: 1000
                                        }
                                      },
                                      else: 0
                                    }
                                  },
                                  lostQuantity: {
                                    $cond: {
                                      if: { $eq: ["$manageInventory", true] },
                                      then: {
                                              $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                                            },
                                      else: 0,
                                    },
                                  },
                                  returnQuantity: {
                                    $cond: {
                                      if: { $eq: ["$manageInventory", true] },
                                      then:   {
                                              $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                                            },
                                      else: 0,
                                    },
                                  },
                                  inhouseQuantity: {
                                    $cond: {
                                      if: { $eq: ["$manageInventory", true] },
                                      then:  {
                                              $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                                            },
                                      else: 0,
                                    },
                                  },
                                },
                              },
                            ],

                            // For Populating nested keys inside nested array of objects
                            ...[
                              // inside simpleData array
                              ...[
                                {
                                  $unwind: {
                                    path: "$simpleData",
                                    preserveNullAndEmptyArrays: true,
                                  },
                                },
                                {
                                  $lookup: {
                                    from: "regions",
                                    foreignField: "_id",
                                    localField: "simpleData.region",
                                    as: "simpleData.region",
                                  },
                                },
                                {
                                  $unwind: {
                                    path: "$simpleData.region",
                                    preserveNullAndEmptyArrays: true,
                                  },
                                },
                                {
                                  $unset: [
                                    "simpleData.region.stateData",
                                    "simpleData.region.__v",
                                    "simpleData.region.created_at",
                                  ],
                                },
                                {
                                  $lookup: {
                                    from: "packages",
                                    foreignField: "_id",
                                    localField: "simpleData.package",
                                    as: "simpleData.package",
                                  },
                                },
                                {
                                  $addFields: {
                                    "simpleData.productQuantity":
                                      "$productQuantity",
                                    "simpleData.bookingQuantity":
                                      "$bookingQuantity",
                                    "simpleData.availableQuantity":
                                      "$availableQuantity",
                                    "simpleData.lostQuantity": "$lostQuantity",
                                    "simpleData.returnQuantity":
                                      "$returnQuantity",
                                    "simpleData.inhouseQuantity":
                                      "$inhouseQuantity",
                                  },
                                },
                                {
                                  $group: {
                                    _id: "$_id",
                                    product_name: { $first: "$product_name" },
                                    images: { $first: "$images" },
                                    simpleData: { $push: "$simpleData" },
                                    configurableData: {
                                      $first: "$configurableData",
                                    },
                                    groupData: { $first: "$groupData" },
                                    base_price: { $first: "$base_price" },
                                    slug: { $first: "$slug" },
                                    TypeOfProduct: { $first: "$TypeOfProduct" },
                                    outOfStock: { $first: "$outOfStock" },
                                    productQuantity: {
                                      $first: "$productQuantity",
                                    },
                                    bookingQuantity: {
                                      $first: "$bookingQuantity",
                                    },
                                    availableQuantity: {
                                      $first: "$availableQuantity",
                                    },
                                    lostQuantity: { $first: "$lostQuantity" },
                                    returnQuantity: {
                                      $first: "$returnQuantity",
                                    },
                                    inhouseQuantity: {
                                      $first: "$inhouseQuantity",
                                    },
                                    productSubscription: {
                                      $first: "$productSubscription",
                                    },
                                    preOrder: { $first: "$preOrder" },
                                    preOrderQty: { $first: "$preOrderQty" },
                                    preOrderBookQty: {
                                      $first: "$preOrderBookQty",
                                    },
                                    preOrderRemainQty: {
                                      $first: "$preOrderRemainQty",
                                    },
                                    preOrderStartDate: {
                                      $first: "$preOrderStartDate",
                                    },
                                    preOrderEndDate: {
                                      $first: "$preOrderEndDate",
                                    },
                                    sameDayDelivery: {
                                      $first: "$sameDayDelivery",
                                    },
                                    farmPickup: { $first: "$farmPickup" },
                                    priority: { $first: "$priority" },
                                    status: { $first: "$status" },
                                    showstatus: { $first: "$showstatus" },
                                    ratings: { $first: "$ratings" },
                                    ratingsCount: { $first: "$ratingsCount" },
                                    reviews: { $first: "$reviews" },
                                    reviewsCount: { $first: "$reviewsCount" },
                                    unitMeasurement: {
                                      $first: "$unitMeasurement",
                                    },
                                    salesTaxOutSide: {
                                      $first: "$salesTaxOutSide",
                                    },
                                    salesTaxWithIn: {
                                      $first: "$salesTaxWithIn",
                                    },
                                    purchaseTax: { $first: "$purchaseTax" },
                                    product_categories: {
                                      $first: "$product_categories",
                                    },
                                    // other keys
                                    barcode: { $first: "$barcode" },
                                    slug: { $first: "$slug" },
                                    longDesc: { $first: "$longDesc" },
                                    shortDesc: { $first: "$shortDesc" },
                                    attachment: { $first: "$attachment" },
                                    banner: { $first: "$banner" },
                                    productThreshold: {
                                      $first: "$productThreshold",
                                    },
                                    ProductRegion: { $first: "$ProductRegion" },
                                    hsnCode: { $first: "$hsnCode" },
                                    SKUCode: { $first: "$SKUCode" },
                                    unitQuantity: { $first: "$unitQuantity" },
                                    productExpiryDay: {
                                      $first: "$productExpiryDay",
                                    },
                                    attribute_group: {
                                      $first: "$attribute_group",
                                    },
                                    youtube_link: { $first: "$youtube_link" },
                                    created_at: { $first: "$created_at" },
                                  },
                                },
                              ],

                              // inside groupData array
                              ...[
                                {
                                  $unwind: {
                                    path: "$groupData",
                                    preserveNullAndEmptyArrays: true,
                                  },
                                },
                                {
                                  $unwind: {
                                    path: "$groupData.sets",
                                    preserveNullAndEmptyArrays: true,
                                  },
                                },
                                // { $sort: { "groupData.sets.priority": 1 } },
                                {
                                  $lookup: {
                                    from: "packages",
                                    foreignField: "_id",
                                    localField: "groupData.sets.package",
                                    as: "groupData.sets.package",
                                  },
                                },
                                {
                                  $unwind: {
                                    path: "$groupData.sets.package",
                                    preserveNullAndEmptyArrays: true,
                                  },
                                },
                                {
                                  $group: {
                                    _id: "$_id",
                                    product_name: { $first: "$product_name" },
                                    images: { $first: "$images" },
                                    simpleData: { $first: "$simpleData" },
                                    configurableData: {
                                      $first: "$configurableData",
                                    },
                                    groupData: { $push: "$groupData" },
                                    base_price: { $first: "$base_price" },
                                    slug: { $first: "$slug" },
                                    TypeOfProduct: { $first: "$TypeOfProduct" },
                                    outOfStock: { $first: "$outOfStock" },
                                    productQuantity: {
                                      $first: "$productQuantity",
                                    },
                                    bookingQuantity: {
                                      $first: "$bookingQuantity",
                                    },
                                    availableQuantity: {
                                      $first: "$availableQuantity",
                                    },
                                    lostQuantity: { $first: "$lostQuantity" },
                                    returnQuantity: {
                                      $first: "$returnQuantity",
                                    },
                                    inhouseQuantity: {
                                      $first: "$inhouseQuantity",
                                    },
                                    productSubscription: {
                                      $first: "$productSubscription",
                                    },
                                    preOrderQty: { $first: "$preOrderQty" },
                                    preOrderBookQty: {
                                      $first: "$preOrderBookQty",
                                    },
                                    preOrderRemainQty: {
                                      $first: "$preOrderRemainQty",
                                    },
                                    preOrder: { $first: "$preOrder" },
                                    preOrderStartDate: {
                                      $first: "$preOrderStartDate",
                                    },
                                    preOrderEndDate: {
                                      $first: "$preOrderEndDate",
                                    },
                                    sameDayDelivery: {
                                      $first: "$sameDayDelivery",
                                    },
                                    farmPickup: { $first: "$farmPickup" },
                                    priority: { $first: "$priority" },
                                    status: { $first: "$status" },
                                    showstatus: { $first: "$showstatus" },
                                    ratings: { $first: "$ratings" },
                                    ratingsCount: { $first: "$ratingsCount" },
                                    reviews: { $first: "$reviews" },
                                    reviewsCount: { $first: "$reviewsCount" },
                                    unitMeasurement: {
                                      $first: "$unitMeasurement",
                                    },
                                    salesTaxOutSide: {
                                      $first: "$salesTaxOutSide",
                                    },
                                    salesTaxWithIn: {
                                      $first: "$salesTaxWithIn",
                                    },
                                    purchaseTax: { $first: "$purchaseTax" },
                                    relatedProduct: {
                                      $first: "$relatedProduct",
                                    },
                                    product_categories: {
                                      $first: "$product_categories",
                                    },
                                    // other keys
                                    barcode: { $first: "$barcode" },
                                    slug: { $first: "$slug" },
                                    longDesc: { $first: "$longDesc" },
                                    shortDesc: { $first: "$shortDesc" },
                                    attachment: { $first: "$attachment" },
                                    banner: { $first: "$banner" },
                                    productThreshold: {
                                      $first: "$productThreshold",
                                    },
                                    ProductRegion: { $first: "$ProductRegion" },
                                    hsnCode: { $first: "$hsnCode" },
                                    SKUCode: { $first: "$SKUCode" },
                                    unitQuantity: { $first: "$unitQuantity" },
                                    productExpiryDay: {
                                      $first: "$productExpiryDay",
                                    },
                                    attribute_group: {
                                      $first: "$attribute_group",
                                    },
                                    youtube_link: { $first: "$youtube_link" },
                                    created_at: { $first: "$created_at" },
                                  },
                                },

                                // For grouping groupData.sets and
                                // For sorting inner products inside group products based on priorities
                                {
                                  $addFields: {
                                    groupData: {
                                      $function: {
                                        body: function (groupData) {
                                          let new_groupData = [];
                                          for (let gd of groupData) {
                                            if (gd.name) {
                                              let found = false;
                                              for (let new_gd of new_groupData) {
                                                if (
                                                  new_gd._id.toString() ===
                                                    gd._id.toString() &&
                                                  new_gd.name === gd.name
                                                ) {
                                                  found = new_gd;
                                                }
                                              }
                                              if (found) {
                                                found.sets.push(gd.sets);
                                              } else {
                                                gd.sets = [gd.sets];
                                                new_groupData.push(gd);
                                              }
                                            }
                                          }

                                          for (const gd of new_groupData) {
                                            for (const set of gd.sets) {
                                              if (set.priority === null) {
                                                set.priority = Infinity;
                                              }
                                            }
                                            gd.sets.sort(
                                              (a, b) => a.priority - b.priority
                                            );
                                          }

                                          return new_groupData;
                                        },
                                        args: ["$groupData"],
                                        lang: "js",
                                      },
                                    },
                                  },
                                },
                              ],
                            ],

                            // For populating other small keys
                            ...[
                              {
                                $lookup: {
                                  from: "unit_measurements",
                                  localField: "unitMeasurement",
                                  foreignField: "_id",
                                  as: "unitMeasurement",
                                },
                              },
                              {
                                $unwind: {
                                  path: "$unitMeasurement",
                                  preserveNullAndEmptyArrays: true,
                                },
                              },

                              {
                                $lookup: {
                                  from: "taxs",
                                  localField: "salesTaxOutSide",
                                  foreignField: "_id",
                                  as: "salesTaxOutSide",
                                },
                              },
                              {
                                $unwind: {
                                  path: "$salesTaxOutSide",
                                  preserveNullAndEmptyArrays: true,
                                },
                              },

                              {
                                $lookup: {
                                  from: "taxs",
                                  localField: "salesTaxWithIn",
                                  foreignField: "_id",
                                  as: "salesTaxWithIn",
                                },
                              },
                              {
                                $unwind: {
                                  path: "$salesTaxWithIn",
                                  preserveNullAndEmptyArrays: true,
                                },
                              },

                              {
                                $lookup: {
                                  from: "taxs",
                                  localField: "purchaseTax",
                                  foreignField: "_id",
                                  as: "purchaseTax",
                                },
                              },
                              {
                                $unwind: {
                                  path: "$purchaseTax",
                                  preserveNullAndEmptyArrays: true,
                                },
                              },
                            ],
                          ],
                          as: "CartDetail.product_id",
                        },
                      },
                      {
                        $unwind: {
                          path: "$CartDetail.product_id",
                          preserveNullAndEmptyArrays: true,
                        },
                      },
                      {
                        $group: {
                          _id: "$_id",
                          user_id: { $first: "$user_id" },
                          redeem_point: { $first: "$redeem_point" },
                          totalCartPrice: { $first: "$totalCartPrice" },
                          subscribe: { $first: "$subscribe" },
                          regionID: { $first: "$regionID" },
                          CartDetail: { $push: "$CartDetail" },
                          SubscribeDetail: { $first: "$SubscribeDetail" },
                          createDate: { $first: "$createDate" },
                        },
                      },
                      {
                        $addFields: {
                          CartDetail: {
                            $filter: {
                              input: "$CartDetail",
                              as: "cd",
                              cond: {
                                $gt: [{ $size: { $objectToArray: "$$cd" } }, 2],
                              },
                            },
                          },
                        },
                      },
                    ],
                    async (err, data) => {
                      if (err) {
                        console.log("errrrrr 2222", err);
                        errorLogger.error(err, "\n", "\n");
                        res.status(500).json(err);
                      } else {
                        data = data[0];
                        // console.log("-------::::::::::::::::--------- 1");
                        var CartDetailArray = [];
                        if (data.CartDetail != null) {
                          var CartDetail = data.CartDetail;
                          for (var i = 0; i < CartDetail.length; i++) {
                            // console.log("-------::::::::::::::::--------- 2");
                            var DataI = CartDetail[i];
                            var ConfigItemPush = {};
                            var SimpleItemPush = {};
                            var GroupItemPush = {};
                            if (
                              DataI.product_id === null ||
                              DataI.product_id === "null"
                            ) {
                              return res.status(400).json({
                                message: "error",
                                data: "product not found in database",
                                code: 1,
                              });
                              process.exit(1);
                            }
                            if (DataI.TypeOfProduct == "configurable") {
                              var varItem = DataI.product_id.configurableData;
                              //var varItem = DataI.configurableData;

                              for (let j = 0; j < varItem.length; j++) {
                                const variant = varItem[j];
                                if (
                                  variant.region._id == regionID &&
                                  variant.variant_name == DataI.variant_name
                                ) {
                                  ConfigItemPush = {
                                    region: variant.region,
                                    variant_name: variant.variant_name,
                                    attributes: variant.attributes,
                                    selling_price: variant.selling_price,
                                    B2B_price: variant.B2B_price,
                                    Retail_price: variant.Retail_price,
                                    mrp: variant.mrp,
                                    ExpirationDate: variant.ExpirationDate,
                                    variantSKUcode: variant.variantSKUcode,
                                    _id: variant._id,
                                  };
                                }
                              }
                            } else if (DataI.TypeOfProduct == "simple") {
                              var SimpleData = DataI.product_id.simpleData;
                              for (var j = 0; j < SimpleData.length; j++) {
                                var SimpleDataIPackage = SimpleData[j].package;
                                for (
                                  var k = 0;
                                  k < SimpleDataIPackage.length;
                                  k++
                                ) {
                                  var packageDataI = SimpleDataIPackage[k];
                                  if (
                                    JSON.stringify(DataI.productItemId) ==
                                    JSON.stringify(packageDataI._id)
                                  ) {
                                    SimpleItemPush = {
                                      packet_size: packageDataI.packet_size,
                                      packetLabel: packageDataI.packetLabel,
                                      selling_price: packageDataI.selling_price,
                                      B2B_price: packageDataI.B2B_price,
                                      Retail_price: packageDataI.Retail_price,
                                      packetmrp: packageDataI.packetmrp,
                                      _id: packageDataI._id,
                                    };
                                  }
                                }
                              }
                            } else if (DataI.TypeOfProduct == "group") {
                              GroupItemPush = DataI.groupData;
                              // console.log("-------::::::::::::::::--------- 3");
                            }
                            CartDetailArray.push({
                              _id: DataI._id,
                              product_id: DataI.product_id,
                              product_cat_id: DataI.product_cat_id,
                              product_subCat1_id: DataI.product_subCat1_id,
                              product_categories: DataI.product_categories,
                              productItemId: DataI.productItemId,
                              TypeOfProduct: DataI.TypeOfProduct,
                              variant_name: DataI.variant_name,
                              itemDiscountPercentage:
                                DataI.itemDiscountPercentage,
                              itemDiscountAmount: DataI.itemDiscountAmount,
                              price: DataI.price,
                              qty: DataI.qty,
                              unitQuantity: DataI.unitQuantity,
                              unitMeasurement: DataI.unitMeasurement,
                              without_package: DataI.without_package,
                              totalprice: DataI.totalprice,
                              createDate: DataI.createDate,
                              status: DataI.status,
                              simpleItem: SimpleItemPush,
                              ConfigItem: ConfigItemPush,
                              groupItem: GroupItemPush,
                              preOrder: DataI.preOrder,
                              subscribe: DataI.subscribe,
                              preOrderStartDate: DataI.preOrderStartDate,
                              preOrderEndDate: DataI.preOrderEndDate,
                            });
                            // console.log("-------::::::::::::::::--------- 4");
                          }
                        }

                        DataJson = {
                          AddToCartId: data._id,
                          user_id: data.user_id,
                          totalCartPrice: data.totalCartPrice,
                          redeem_point: data.redeem_point,
                          totalcartprice: data.totalcartprice,
                          cartDetail: CartDetailArray,
                          regionID: data.regionID,
                          subscribe: data.subscribe,
                          __v: data.__v,
                        };
                        // console.log("-------::::::::::::::::--------- 5");
                        res.status(200).json({
                          message: "ok",
                          data: DataJson,
                          alert: subpreBoth === true ? true : false,
                          code: 1,
                        });
                      }
                    }
                  )
                  .option({ serializeFunctions: true });

                // res
                // .status(200)
                // .json({ "message": 'ok', "data": data,"code": 1 });
              }
            });
          }
        })
        .catch((err) => console.log("eeeeerrrrrrrrrr :: ", err));
    }
  } catch (err) {
    errorLogger.error(err, "\n", "\n");
    console.log("errrr === ", err);
  }
};

module.exports.UpdateOne = function (req, res) {
  // var user_id = req.body.user_id;

  console.log("req.body from whatsapp :::: ", req.body);

  // CartDetail = {
  //     product_id: req.body.product_id,
  //     product_cat_id: req.body.product_cat_id,
  //     product_subCat1_id: req.body.product_subCat1_id,
  //     productItemId: req.body.productItemId,
  //     TypeOfProduct: req.body.TypeOfProduct,
  //     packet_size: req.body.packet_size,
  //     packetLabel: req.body.packetLabel,
  //     qty: req.body.qty,
  //     price: req.body.price,
  //     totalprice: req.body.totalprice,
  //     status: true,
  //     createDate: Date(),
  // };

  // var jsonData = {
  //     user_id: req.body.user_id,
  //     totalCartPrice: req.body.totalCartPrice,
  //     CartDetail: CartDetail,
  // };

  // table
  //     .findOne({ user_id: user_id })
  //     .exec()
  //     .then((getDetail) => {
  //         if (getDetail) {
  //             table.findOneAndUpdate({ user_id: user_id }, { $push: { CartDetail: CartDetail } }, function (err, data) {
  //                 if (err) {
  //                     res.status(500).json(err);
  //                 } else {
  //                     res.status(200).json({ message: "ok", data: data, code: 1 });
  //                 }
  //             });
  //         } else {
  //             table.create(jsonData, function (err, data) {
  //                 if (err) {
  //                     res.status(500).json(err);
  //                 } else {
  //                     res.status(200).json({ message: "ok", data: data, code: 1 });
  //                 }
  //             });
  //         }
  //     });
};

// module.exports.GetAll = function (req, res) {
//   var user_id = req.params.user_id;
//   var dates = req.body.subscription_dates ? req.body.subscription_dates : 1;

//   User.findOne({ _id: user_id }, async (err, user) => {
//     if (err) {
//       return res.status(401).json({ msg: "User not found" });
//     } else {
//       table.aggregate(
//         [
//           { $match: { user_id: mongoose.Types.ObjectId(user_id) } },
//           { $unwind: { path: "$CartDetail", preserveNullAndEmptyArrays: true } },
//           {
//             $lookup: {
//               from: "products",
//               let: { product_id: "$CartDetail.product_id", region_id: "$regionID" },
//               pipeline: [
//                 { $match: { $expr: { $eq: ["$$product_id", "$_id"] } } },

//                 // populate product categories
//                 {
//                   $lookup: {
//                     from: "categories",
//                     foreignField: "_id",
//                     localField: "product_categories",
//                     as: "product_categories",
//                   },
//                 },

//                 // For adding quantity keys
//                 ...[
//                   {
//                     $lookup: {
//                       from: "inventory_items",
//                       let: { product_id: "$_id" },
//                       pipeline: [
//                         {
//                           $match: {
//                             $expr: {
//                               $and: [
//                                 { $eq: ["$product_id", "$$product_id"] },
//                                 {
//                                   $eq: ["$region", "$$region_id"],
//                                 },
//                               ],
//                             },
//                           },
//                         },
//                         {
//                           $group: {
//                             _id: null,
//                             productQuantity: { $sum: "$productQuantity" },
//                             bookingQuantity: { $sum: "$bookingQuantity" },
//                             availableQuantity: { $sum: "$availableQuantity" },
//                             lostQuantity: { $sum: "$lostQuantity" },
//                             returnQuantity: { $sum: "$returnQuantity" },
//                             inhouseQuantity: { $sum: "$inhouseQuantity" },
//                           },
//                         },
//                         { $project: { _id: 0 } },
//                       ],
//                       as: "inventories",
//                     },
//                   },
//                   {
//                     $unwind: {
//                       path: "$inventories",
//                       preserveNullAndEmptyArrays: true,
//                     },
//                   },
//                   {
//                     $addFields: {
//                       productQuantity: {
//                         $ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0],
//                       },
//                       bookingQuantity: {
//                         $ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0],
//                       },
//                       availableQuantity: {
//                         $ifNull: [{ $toDouble: "$inventories.availableQuantity" }, 0],
//                       },
//                       lostQuantity: { $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0] },
//                       returnQuantity: {
//                         $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
//                       },
//                       inhouseQuantity: {
//                         $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
//                       },
//                     },
//                   },
//                 ],

//                 // inside simpleData array
//                 ...[
//                   { $unwind: { path: "$simpleData", preserveNullAndEmptyArrays: true } },
//                   {
//                     $lookup: {
//                       from: "regions",
//                       foreignField: "_id",
//                       localField: "simpleData.region",
//                       as: "simpleData.region",
//                     },
//                   },
//                   { $unwind: { path: "$simpleData.region", preserveNullAndEmptyArrays: true } },
//                   {
//                     $unset: ["simpleData.region.stateData", "simpleData.region.__v", "simpleData.region.created_at"],
//                   },
//                   {
//                     $lookup: {
//                       from: "packages",
//                       foreignField: "_id",
//                       localField: "simpleData.package",
//                       as: "simpleData.package",
//                     },
//                   },
//                   {
//                     $addFields: {
//                       "simpleData.productQuantity": "$productQuantity",
//                       "simpleData.bookingQuantity": "$bookingQuantity",
//                       "simpleData.availableQuantity": "$availableQuantity",
//                       "simpleData.lostQuantity": "$lostQuantity",
//                       "simpleData.returnQuantity": "$returnQuantity",
//                       "simpleData.inhouseQuantity": "$inhouseQuantity",
//                     },
//                   },
//                   {
//                     $group: {
//                       _id: "$_id",
//                       product_name: { $first: "$product_name" },
//                       images: { $first: "$images" },
//                       simpleData: { $push: "$simpleData" },
//                       configurableData: { $first: "$configurableData" },
//                       groupData: { $first: "$groupData" },
//                       base_price: { $first: "$base_price" },
//                       slug: { $first: "$slug" },
//                       TypeOfProduct: { $first: "$TypeOfProduct" },
//                       outOfStock: { $first: "$outOfStock" },
//                       productQuantity: { $first: "$productQuantity" },
//                       bookingQuantity: { $first: "$bookingQuantity" },
//                       availableQuantity: { $first: "$availableQuantity" },
//                       lostQuantity: { $first: "$lostQuantity" },
//                       returnQuantity: { $first: "$returnQuantity" },
//                       inhouseQuantity: { $first: "$inhouseQuantity" },
//                       productSubscription: { $first: "$productSubscription" },
//                       preOrder: { $first: "$preOrder" },
//                       preOrderQty: { $first: "$preOrderQty" },
//                       preOrderBookQty: { $first: "$preOrderBookQty" },
//                       preOrderRemainQty: { $first: "$preOrderRemainQty" },
//                       preOrderStartDate: { $first: "$preOrderStartDate" },
//                       preOrderEndDate: { $first: "$preOrderEndDate" },
//                       sameDayDelivery: { $first: "$sameDayDelivery" },
//                       farmPickup: { $first: "$farmPickup" },
//                       priority: { $first: "$priority" },
//                       status: { $first: "$status" },
//                       showstatus: { $first: "$showstatus" },
//                       ratings: { $first: "$ratings" },
//                       ratingsCount: { $first: "$ratingsCount" },
//                       reviews: { $first: "$reviews" },
//                       reviewsCount: { $first: "$reviewsCount" },
//                       unitMeasurement: { $first: "$unitMeasurement" },
//                       salesTaxOutSide: { $first: "$salesTaxOutSide" },
//                       salesTaxWithIn: { $first: "$salesTaxWithIn" },
//                       purchaseTax: { $first: "$purchaseTax" },
//                       product_categories: { $first: "$product_categories" },
//                       // other keys
//                       barcode: { $first: "$barcode" },
//                       slug: { $first: "$slug" },
//                       longDesc: { $first: "$longDesc" },
//                       shortDesc: { $first: "$shortDesc" },
//                       attachment: { $first: "$attachment" },
//                       banner: { $first: "$banner" },
//                       productThreshold: { $first: "$productThreshold" },
//                       ProductRegion: { $first: "$ProductRegion" },
//                       hsnCode: { $first: "$hsnCode" },
//                       SKUCode: { $first: "$SKUCode" },
//                       unitQuantity: { $first: "$unitQuantity" },
//                       productExpiryDay: { $first: "$productExpiryDay" },
//                       attribute_group: { $first: "$attribute_group" },
//                       youtube_link: { $first: "$youtube_link" },
//                       created_at: { $first: "$created_at" },
//                     },
//                   },
//                 ],

//                 // For populating other small keys
//                 ...[
//                   {
//                     $lookup: {
//                       from: "unit_measurements",
//                       localField: "unitMeasurement",
//                       foreignField: "_id",
//                       as: "unitMeasurement",
//                     },
//                   },
//                   { $unwind: { path: "$unitMeasurement", preserveNullAndEmptyArrays: true } },

//                   {
//                     $lookup: {
//                       from: "taxs",
//                       localField: "salesTaxOutSide",
//                       foreignField: "_id",
//                       as: "salesTaxOutSide",
//                     },
//                   },
//                   { $unwind: { path: "$salesTaxOutSide", preserveNullAndEmptyArrays: true } },

//                   {
//                     $lookup: {
//                       from: "taxs",
//                       localField: "salesTaxWithIn",
//                       foreignField: "_id",
//                       as: "salesTaxWithIn",
//                     },
//                   },
//                   { $unwind: { path: "$salesTaxWithIn", preserveNullAndEmptyArrays: true } },

//                   {
//                     $lookup: {
//                       from: "taxs",
//                       localField: "purchaseTax",
//                       foreignField: "_id",
//                       as: "purchaseTax",
//                     },
//                   },
//                   { $unwind: { path: "$purchaseTax", preserveNullAndEmptyArrays: true } },
//                 ],
//               ],
//               as: "CartDetail.product_id",
//             },
//           },
//           { $unwind: { path: "$CartDetail.product_id", preserveNullAndEmptyArrays: true } },
//           {
//             $group: {
//               _id: "$_id",
//               user_id: { $first: "$user_id" },
//               redeem_point: { $first: "$redeem_point" },
//               totalCartPrice: { $first: "$totalCartPrice" },
//               subscribe: { $first: "$subscribe" },
//               regionID: { $first: "$regionID" },
//               CartDetail: { $push: "$CartDetail" },
//               SubscribeDetail: { $first: "$SubscribeDetail" },
//               createDate: { $first: "$createDate" },
//             },
//           },
//           {
//             $addFields: {
//               CartDetail: {
//                 $filter: {
//                   input: "$CartDetail",
//                   as: "cd",
//                   cond: { $gt: [{ $size: { $objectToArray: "$$cd" } }, 2] },
//                 },
//               },
//             },
//           },
//         ],
//         async (err, cartData) => {
//           let AddToCartData = cartData[0];
//           if (err) {
//             errorLogger.error(err, "\n", "\n");
//             res.status(500).json(err);
//           } else if (AddToCartData == null) {
//             res.status(200).json({
//               message: "error",
//               data: "No data found in cart",
//               code: 1,
//             });
//           } else {
//             let bookingdetail = AddToCartData.CartDetail;
//             let regionId = AddToCartData.regionID;
//             let notAdded = [];
//             let outOfStock = [];

//             async.parallel(
//               bookingdetail.map((bookingItem) => {
//                 console.log("thisssssss ===>>>> ", bookingItem);
//                 return (callback) => {
//                   if (!bookingItem) {
//                     // notAdded.push(bookingItem.product_id.product_name || bookingItem.product_id);
//                     callback(null, 1);
//                     return;
//                   } else {
//                     ProductData.aggregate(
//                       [
//                         {
//                           $match: {
//                             _id: mongoose.Types.ObjectId(bookingItem.product_id._id || bookingItem.product_id),
//                           },
//                         },
//                         // populate product categories
//                         {
//                           $lookup: {
//                             from: "categories",
//                             foreignField: "_id",
//                             localField: "product_categories",
//                             as: "product_categories",
//                           },
//                         },
//                         // For adding quantity keys
//                         ...[
//                           {
//                             $lookup: {
//                               from: "inventory_items",
//                               let: { product_id: "$_id" },
//                               pipeline: [
//                                 {
//                                   $match: {
//                                     $expr: {
//                                       $and: [
//                                         { $eq: ["$product_id", "$$product_id"] },
//                                         {
//                                           $eq: ["$region", mongoose.Types.ObjectId(regionId)],
//                                         },
//                                       ],
//                                     },
//                                   },
//                                 },
//                                 {
//                                   $group: {
//                                     _id: null,
//                                     productQuantity: { $sum: "$productQuantity" },
//                                     bookingQuantity: { $sum: "$bookingQuantity" },
//                                     availableQuantity: { $sum: "$availableQuantity" },
//                                     lostQuantity: { $sum: "$lostQuantity" },
//                                     returnQuantity: { $sum: "$returnQuantity" },
//                                     inhouseQuantity: { $sum: "$inhouseQuantity" },
//                                   },
//                                 },
//                                 { $project: { _id: 0 } },
//                               ],
//                               as: "inventories",
//                             },
//                           },
//                           {
//                             $unwind: {
//                               path: "$inventories",
//                               preserveNullAndEmptyArrays: true,
//                             },
//                           },
//                           {
//                             $addFields: {
//                               productQuantity: {
//                                 $ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0],
//                               },
//                               bookingQuantity: {
//                                 $ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0],
//                               },
//                               availableQuantity: {
//                                 $ifNull: [{ $toDouble: "$inventories.availableQuantity" }, 0],
//                               },
//                               lostQuantity: {
//                                 $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
//                               },
//                               returnQuantity: {
//                                 $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
//                               },
//                               inhouseQuantity: {
//                                 $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
//                               },
//                             },
//                           },
//                         ],

//                         // For Populating nested keys inside nested array of objects
//                         ...[
//                           // inside simpleData array
//                           ...[
//                             { $unwind: { path: "$simpleData", preserveNullAndEmptyArrays: true } },
//                             {
//                               $lookup: {
//                                 from: "packages",
//                                 foreignField: "_id",
//                                 localField: "simpleData.package",
//                                 as: "simpleData.package",
//                               },
//                             },
//                             {
//                               $addFields: {
//                                 "simpleData.availableQuantity": "$availableQuantity",
//                               },
//                             },
//                             {
//                               $group: {
//                                 _id: "$_id",
//                                 product_name: { $first: "$product_name" },
//                                 images: { $first: "$images" },
//                                 simpleData: { $push: "$simpleData" },
//                                 configurableData: { $first: "$configurableData" },
//                                 groupData: { $first: "$groupData" },
//                                 base_price: { $first: "$base_price" },
//                                 slug: { $first: "$slug" },
//                                 TypeOfProduct: { $first: "$TypeOfProduct" },
//                                 outOfStock: { $first: "$outOfStock" },
//                                 availableQuantity: { $first: "$availableQuantity" },
//                                 productSubscription: { $first: "$productSubscription" },
//                                 preOrder: { $first: "$preOrder" },
//                                 preOrderQty: { $first: "$preOrderQty" },
//                                 preOrderBookQty: { $first: "$preOrderBookQty" },
//                                 preOrderRemainQty: { $first: "$preOrderRemainQty" },
//                                 preOrderStartDate: { $first: "$preOrderStartDate" },
//                                 preOrderEndDate: { $first: "$preOrderEndDate" },
//                                 sameDayDelivery: { $first: "$sameDayDelivery" },
//                                 farmPickup: { $first: "$farmPickup" },
//                                 priority: { $first: "$priority" },
//                                 status: { $first: "$status" },
//                                 showstatus: { $first: "$showstatus" },
//                                 ratings: { $first: "$ratings" },
//                                 ratingsCount: { $first: "$ratingsCount" },
//                                 reviews: { $first: "$reviews" },
//                                 reviewsCount: { $first: "$reviewsCount" },
//                                 unitMeasurement: { $first: "$unitMeasurement" },
//                                 salesTaxOutSide: { $first: "$salesTaxOutSide" },
//                                 salesTaxWithIn: { $first: "$salesTaxWithIn" },
//                                 purchaseTax: { $first: "$purchaseTax" },
//                                 product_categories: { $first: "$product_categories" },
//                               },
//                             },
//                           ],

//                           // inside groupData array
//                           ...[
//                             { $unwind: { path: "$groupData", preserveNullAndEmptyArrays: true } },
//                             {
//                               $unwind: {
//                                 path: "$groupData.sets",
//                                 preserveNullAndEmptyArrays: true,
//                               },
//                             },
//                             // { $sort: { "groupData.sets.priority": 1 } },
//                             {
//                               $lookup: {
//                                 from: "packages",
//                                 foreignField: "_id",
//                                 localField: "groupData.sets.package",
//                                 as: "groupData.sets.package",
//                               },
//                             },
//                             {
//                               $unwind: {
//                                 path: "$groupData.sets.package",
//                                 preserveNullAndEmptyArrays: true,
//                               },
//                             },
//                             {
//                               $group: {
//                                 _id: "$_id",
//                                 product_name: { $first: "$product_name" },
//                                 images: { $first: "$images" },
//                                 simpleData: { $first: "$simpleData" },
//                                 configurableData: { $first: "$configurableData" },
//                                 groupData: { $push: "$groupData" },
//                                 base_price: { $first: "$base_price" },
//                                 slug: { $first: "$slug" },
//                                 TypeOfProduct: { $first: "$TypeOfProduct" },
//                                 outOfStock: { $first: "$outOfStock" },
//                                 availableQuantity: { $first: "$availableQuantity" },
//                                 productSubscription: { $first: "$productSubscription" },
//                                 preOrder: { $first: "$preOrder" },
//                                 preOrderQty: { $first: "$preOrderQty" },
//                                 preOrderBookQty: { $first: "$preOrderBookQty" },
//                                 preOrderRemainQty: { $first: "$preOrderRemainQty" },
//                                 preOrderStartDate: { $first: "$preOrderStartDate" },
//                                 preOrderEndDate: { $first: "$preOrderEndDate" },
//                                 sameDayDelivery: { $first: "$sameDayDelivery" },
//                                 farmPickup: { $first: "$farmPickup" },
//                                 priority: { $first: "$priority" },
//                                 status: { $first: "$status" },
//                                 showstatus: { $first: "$showstatus" },
//                                 ratings: { $first: "$ratings" },
//                                 ratingsCount: { $first: "$ratingsCount" },
//                                 reviews: { $first: "$reviews" },
//                                 reviewsCount: { $first: "$reviewsCount" },
//                                 unitMeasurement: { $first: "$unitMeasurement" },
//                                 salesTaxOutSide: { $first: "$salesTaxOutSide" },
//                                 salesTaxWithIn: { $first: "$salesTaxWithIn" },
//                                 purchaseTax: { $first: "$purchaseTax" },
//                                 product_categories: { $first: "$product_categories" },
//                               },
//                             },

//                             // For grouping groupData.sets and
//                             // For sorting inner products inside group products based on priorities
//                             {
//                               $addFields: {
//                                 groupData: {
//                                   $function: {
//                                     body: function (groupData) {
//                                       let new_groupData = [];
//                                       for (let gd of groupData) {
//                                         if (gd.name) {
//                                           let found = false;
//                                           for (let new_gd of new_groupData) {
//                                             if (new_gd._id.toString() === gd._id.toString() && new_gd.name === gd.name) {
//                                               found = new_gd;
//                                             }
//                                           }
//                                           if (found) {
//                                             found.sets.push(gd.sets);
//                                           } else {
//                                             gd.sets = [gd.sets];
//                                             new_groupData.push(gd);
//                                           }
//                                         }
//                                       }

//                                       for (const gd of new_groupData) {
//                                         for (const set of gd.sets) {
//                                           if (set.priority === null) {
//                                             set.priority = Infinity;
//                                           }
//                                         }
//                                         gd.sets.sort((a, b) => a.priority - b.priority);
//                                       }

//                                       return new_groupData;
//                                     },
//                                     args: ["$groupData"],
//                                     lang: "js",
//                                   },
//                                 },
//                               },
//                             },
//                           ],
//                         ],
//                       ],
//                       async (err, product) => {
//                         product = product[0];
//                         if (err) {
//                           errorLogger.error(err, "\n", "\n");
//                           console.log("jsonDatajsonDatajsonDatajsonDatajsonData -1", err);
//                           notAdded.push(bookingItem.product_id.product_name || bookingItem.product_id);
//                           callback(null, 1);
//                           return;
//                         } else {
//                           if (!product.status || !product.showstatus) {
//                             outOfStock.push(product.product_name);
//                             callback(null, 2);
//                             return;
//                           }
//                           for (const cat of product.product_categories) {
//                             if (!cat.status) {
//                               outOfStock.push(product.product_name);
//                               callback(null, 2);
//                               return;
//                             }
//                           }

//                           // console.log("jsonDatajsonDatajsonDatajsonDatajsonData -1", product);
//                           if (product.TypeOfProduct == "configurable") {
//                             let variant = product.configurableData.filter(
//                               (data) => JSON.stringify(data.region) == JSON.stringify(regionId) && data.variant_name == bookingItem.variant_name
//                             );
//                             if (variant.length == 0) {
//                               outOfStock.push(bookingItem.product_id.product_name);
//                               callback(null, 2);
//                               return;
//                             }
//                             variant = variant[0];
//                             var availQty = variant.availQuantity;
//                             var totalQty = bookingItem.unitQuantity * bookingItem.qty;

//                             if (totalQty > availQty) {
//                               outOfStock.push(bookingItem.product_id.product_name);
//                               callback(null, 3);
//                               return;
//                             } else {
//                               let itemPrice;
//                               if (user.user_type === "b2b") {
//                                 itemPrice = variant.B2B_price || variant.mrp;
//                               } else if (user.user_type === "retail") {
//                                 itemPrice = variant.Retail_price || variant.mrp;
//                               } else if (user.user_type === "user" || user.user_type === null) {
//                                 itemPrice = variant.selling_price || variant.mrp;
//                               } else {
//                                 itemPrice = variant.mrp;
//                               }
//                               // console.log("ppppppppppppppp", user.user_type, itemPrice);
//                               let cartData = {
//                                 product_id: bookingItem.product_id._id,
//                                 //product_cat_id: bookingItem.product_id.product_cat_id._id,
//                                 // product_subCat1_id: product_subCat1_id,
//                                 TypeOfProduct: bookingItem.TypeOfProduct,
//                                 product_categories: bookingItem.product_categories,
//                                 itemDiscountPercentage: bookingItem.itemDiscountPercentage,
//                                 itemDiscountAmount: bookingItem.itemDiscountAmount,
//                                 qty: bookingItem.qty,
//                                 variant_name: bookingItem.variant_name,
//                                 price: itemPrice,
//                                 unitQuantity: bookingItem.unitQuantity,
//                                 unitMeasurement: bookingItem.unitMeasurement,
//                                 totalprice: bookingItem.qty * itemPrice,
//                                 preOrder: bookingItem.preOrder,
//                                 subscribe: bookingItem.subscribe,
//                                 status: true,
//                                 createDate: Date(),
//                               };
//                               // console.log("jsonDatajsonDatajsonDatajsonDatajsonData -3", cartData);
//                               callback(null, cartData);
//                               return;
//                             }
//                           } else if (product.TypeOfProduct == "simple") {
//                             // check if out of stock
//                             let simpleData = product.simpleData.filter((data) => JSON.stringify(data.region) == JSON.stringify(regionId));

//                             if (simpleData.length == 0) {
//                               outOfStock.push(bookingItem.product_id.product_name);
//                               callback(null, 2);
//                               return;
//                             }
//                             let bookingQuantity = bookingItem.without_package
//                               ? bookingItem.qty * bookingItem.unitQuantity * dates
//                               : bookingItem.qty * bookingItem.packet_size * dates;
//                             let availableQuantity = simpleData[0].availableQuantity;

//                             console.log("aaaa@ ", bookingQuantity, availableQuantity);

//                             if (bookingQuantity > availableQuantity && bookingItem.preOrder == false) {
//                               outOfStock.push(bookingItem.product_id.product_name);
//                               callback(null, 3);
//                               return;
//                             }
//                             // else if (bookingItem.preOrder == true && bookingQuantity > product.preOrderRemainQty) {
//                             //   outOfStock.push(bookingItem.product_id.product_name);
//                             //   callback(null, 3);
//                             // }
//                             else {
//                               // In stock

//                               let productItemId, unitMeasurement, itemPrice;

//                               if (bookingItem.without_package === true || bookingItem.without_package === "true") {
//                                 // *******setting price for items without packages********
//                                 if (user.user_type === "b2b") {
//                                   itemPrice = simpleData[0].RegionB2BPrice;
//                                 } else if (user.user_type === "retail") {
//                                   itemPrice = simpleData[0].RegionRetailPrice;
//                                 } else if (user.user_type === "user" || user.user_type === null) {
//                                   itemPrice = simpleData[0].RegionSellingPrice;
//                                 }
//                                 // ******************************************************

//                                 productItemId = null;
//                                 let typeOF = typeof bookingItem.unitMeasurement;

//                                 if (typeOF === "object") {
//                                   unitMeasurement = bookingItem.unitMeasurement.name;
//                                 } else {
//                                   unitMeasurement = bookingItem.unitMeasurement;
//                                 }
//                               } else {
//                                 productItemId = bookingItem.productItemId;
//                                 unitMeasurement = null;

//                                 let package = simpleData[0].package.filter((pack) => pack.packetLabel == bookingItem.packetLabel);
//                                 if (package.length > 0) {
//                                   productItemId = package[0]._id;
//                                   // *******setting price for items with packages********
//                                   if (user.user_type === "b2b") {
//                                     itemPrice = package[0].B2B_price ? package[0].B2B_price : package[0].packetmrp;
//                                   } else if (user.user_type === "retail") {
//                                     itemPrice = package[0].Retail_price ? package[0].Retail_price : package[0].packetmrp;
//                                   } else if (user.user_type === "user" || user.user_type === null) {
//                                     itemPrice = package[0].selling_price ? package[0].selling_price : package[0].packetmrp;
//                                   }
//                                 } else {
//                                   notAdded.push(bookingItem.product_id.product_name);
//                                   callback(null, 4);
//                                   return;
//                                 }
//                                 // ******************************************************
//                               }

//                               if (bookingItem.product_id.product_subCat1_id) {
//                                 var product_subCat1_id = bookingItem.product_id.product_subCat1_id._id;
//                               }
//                               let cartData = {
//                                 product_id: bookingItem.product_id._id,
//                                 //product_cat_id: bookingItem.product_id.product_cat_id._id,
//                                 // product_subCat1_id: product_subCat1_id,
//                                 productItemId: productItemId,
//                                 TypeOfProduct: bookingItem.TypeOfProduct,
//                                 product_categories: bookingItem.product_categories,
//                                 itemDiscountPercentage: bookingItem.itemDiscountPercentage,
//                                 itemDiscountAmount: bookingItem.itemDiscountAmount,
//                                 packet_size: bookingItem.packet_size,
//                                 packetLabel: bookingItem.packetLabel,
//                                 qty: bookingItem.qty,
//                                 price: itemPrice,
//                                 unitQuantity: bookingItem.unitQuantity,
//                                 variant_name: bookingItem.variant_name || null,
//                                 unitMeasurement: unitMeasurement,
//                                 without_package: bookingItem.without_package,
//                                 totalprice: bookingItem.qty * itemPrice,
//                                 preOrder: bookingItem.preOrder,
//                                 subscribe: bookingItem.subscribe,
//                                 status: true,
//                                 createDate: Date(),
//                               };
//                               callback(null, cartData);
//                               return;
//                             }
//                           } else if (product.TypeOfProduct == "group") {
//                             try {
//                               for (let j = 0; j < bookingItem.groupData.length; j++) {
//                                 let set = bookingItem.groupData[j];
//                                 let setQty = 0;
//                                 for (let k = 0; k < set.sets.length; k++) {
//                                   let product = set.sets[k].product;

//                                   let productData = await ProductData.aggregate([
//                                     {
//                                       $match: {
//                                         _id: mongoose.Types.ObjectId(product._id),
//                                         "simpleData.region": mongoose.Types.ObjectId(regionId),
//                                       },
//                                     },
//                                     // For adding quantity keys
//                                     ...[
//                                       {
//                                         $lookup: {
//                                           from: "inventory_items",
//                                           let: { product_id: "$_id" },
//                                           pipeline: [
//                                             {
//                                               $match: {
//                                                 $expr: {
//                                                   $and: [
//                                                     { $eq: ["$product_id", "$$product_id"] },
//                                                     {
//                                                       $eq: ["$region", mongoose.Types.ObjectId(regionId)],
//                                                     },
//                                                   ],
//                                                 },
//                                               },
//                                             },
//                                             {
//                                               $group: {
//                                                 _id: null,
//                                                 productQuantity: { $sum: "$productQuantity" },
//                                                 bookingQuantity: { $sum: "$bookingQuantity" },
//                                                 availableQuantity: { $sum: "$availableQuantity" },
//                                                 lostQuantity: { $sum: "$lostQuantity" },
//                                                 returnQuantity: { $sum: "$returnQuantity" },
//                                                 inhouseQuantity: { $sum: "$inhouseQuantity" },
//                                               },
//                                             },
//                                             { $project: { _id: 0 } },
//                                           ],
//                                           as: "inventories",
//                                         },
//                                       },
//                                       {
//                                         $unwind: {
//                                           path: "$inventories",
//                                           preserveNullAndEmptyArrays: true,
//                                         },
//                                       },
//                                       {
//                                         $addFields: {
//                                           productQuantity: {
//                                             $ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0],
//                                           },
//                                           bookingQuantity: {
//                                             $ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0],
//                                           },
//                                           availableQuantity: {
//                                             $ifNull: [{ $toDouble: "$inventories.availableQuantity" }, 0],
//                                           },
//                                           lostQuantity: {
//                                             $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
//                                           },
//                                           returnQuantity: {
//                                             $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
//                                           },
//                                           inhouseQuantity: {
//                                             $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
//                                           },
//                                         },
//                                       },
//                                     ],
//                                     {
//                                       $project: {
//                                         availableQuantity: 1,
//                                       },
//                                     },
//                                   ]);

//                                   var availQty = productData[0].availableQuantity;

//                                   var totalQty =
//                                     (set.sets[k].package ? set.sets[k].package.packet_size : set.sets[k].unitQuantity) *
//                                     set.sets[k].qty *
//                                     bookingItem.qty;

//                                   console.log("bbb @", totalQty, availQty);
//                                   if (totalQty > availQty) {
//                                     outOfStock.push(bookingItem.product_id.product_name);
//                                     callback(null, 3);
//                                     return;
//                                   }
//                                 }
//                               }
//                               // console.log("========================= 2");
//                             } catch (err) {
//                               errorLogger.error(err, "\n", "\n");
//                               console.log("err::::::", err);
//                             }

//                             let cartData = {
//                               product_id: bookingItem.product_id._id,
//                               //product_cat_id: bookingItem.product_id.product_cat_id._id,
//                               // product_subCat1_id: product_subCat1_id,
//                               productItemId: null,
//                               TypeOfProduct: bookingItem.TypeOfProduct || null,
//                               product_categories: bookingItem.product_categories,
//                               variant_name: bookingItem.variant_name || null,
//                               itemDiscountPercentage: bookingItem.itemDiscountPercentage || null,
//                               itemDiscountAmount: bookingItem.itemDiscountAmount || null,
//                               groupData: bookingItem.groupData || null,
//                               packet_size: bookingItem.packet_size || null,
//                               packetLabel: bookingItem.packetLabel || null,
//                               qty: bookingItem.qty || null,
//                               price: bookingItem.price || null,
//                               unitQuantity: bookingItem.unitQuantity || null,
//                               unitMeasurement: bookingItem.unitMeasurement || null,
//                               without_package: bookingItem.without_package || null,
//                               totalprice: bookingItem.totalprice || null,
//                               status: true,
//                               preOrder: bookingItem.preOrder,
//                               subscribe: bookingItem.subscribe,
//                               createDate: Date(),
//                             };
//                             callback(null, cartData);
//                             return;
//                           }
//                         }
//                       }
//                     );
//                   }
//                 };
//               }),
//               (err, results) => {
//                 if (err) {
//                   errorLogger.error(err, "\n", "\n");
//                   console.log("something went wrong with one of the products");
//                 }

//                 let CartDetail = results.filter((result) => typeof result == "object");

//                 console.log("ccc @ ", JSON.stringify(CartDetail));

//                 let jsonData = {
//                   user_id: user_id,
//                   totalCartPrice: AddToCartData.totalCartPrice,
//                   regionID: AddToCartData.regionID,
//                   subscribe: AddToCartData.subscribe,
//                   CartDetail,
//                 };

//                 table.findOneAndUpdate({ user_id: user_id }, { $set: jsonData }, { new: true }, function (err, data) {
//                   if (err) {
//                     errorLogger.error(err, "\n", "\n");
//                     // console.log("jsonDatajsonDatajsonDatajsonDatajsonData -2", err);
//                     return res.status(500).json(err);
//                   } else {
//                     //add to cart listing start

//                     table.aggregate(
//                       [
//                         { $match: { user_id: mongoose.Types.ObjectId(user_id) } },
//                         { $unwind: { path: "$CartDetail", preserveNullAndEmptyArrays: true } },
//                         {
//                           $lookup: {
//                             from: "products",
//                             let: { product_id: "$CartDetail.product_id", region_id: "$regionID" },
//                             pipeline: [
//                               { $match: { $expr: { $eq: ["$$product_id", "$_id"] } } },

//                               // populate product categories
//                               {
//                                 $lookup: {
//                                   from: "categories",
//                                   foreignField: "_id",
//                                   localField: "product_categories",
//                                   as: "product_categories",
//                                 },
//                               },

//                               // For adding quantity keys
//                               ...[
//                                 {
//                                   $lookup: {
//                                     from: "inventory_items",
//                                     let: { product_id: "$_id" },
//                                     pipeline: [
//                                       {
//                                         $match: {
//                                           $expr: {
//                                             $and: [
//                                               { $eq: ["$product_id", "$$product_id"] },
//                                               {
//                                                 $eq: ["$region", "$$region_id"],
//                                               },
//                                             ],
//                                           },
//                                         },
//                                       },
//                                       {
//                                         $group: {
//                                           _id: null,
//                                           productQuantity: { $sum: "$productQuantity" },
//                                           bookingQuantity: { $sum: "$bookingQuantity" },
//                                           availableQuantity: { $sum: "$availableQuantity" },
//                                           lostQuantity: { $sum: "$lostQuantity" },
//                                           returnQuantity: { $sum: "$returnQuantity" },
//                                           inhouseQuantity: { $sum: "$inhouseQuantity" },
//                                         },
//                                       },
//                                       { $project: { _id: 0 } },
//                                     ],
//                                     as: "inventories",
//                                   },
//                                 },
//                                 {
//                                   $unwind: {
//                                     path: "$inventories",
//                                     preserveNullAndEmptyArrays: true,
//                                   },
//                                 },
//                                 {
//                                   $addFields: {
//                                     productQuantity: {
//                                       $ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0],
//                                     },
//                                     bookingQuantity: {
//                                       $ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0],
//                                     },
//                                     availableQuantity: {
//                                       $ifNull: [{ $toDouble: "$inventories.availableQuantity" }, 0],
//                                     },
//                                     lostQuantity: {
//                                       $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
//                                     },
//                                     returnQuantity: {
//                                       $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
//                                     },
//                                     inhouseQuantity: {
//                                       $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
//                                     },
//                                   },
//                                 },
//                               ],

//                               // inside simpleData array
//                               ...[
//                                 {
//                                   $unwind: {
//                                     path: "$simpleData",
//                                     preserveNullAndEmptyArrays: true,
//                                   },
//                                 },
//                                 {
//                                   $lookup: {
//                                     from: "regions",
//                                     foreignField: "_id",
//                                     localField: "simpleData.region",
//                                     as: "simpleData.region",
//                                   },
//                                 },
//                                 {
//                                   $unwind: {
//                                     path: "$simpleData.region",
//                                     preserveNullAndEmptyArrays: true,
//                                   },
//                                 },
//                                 {
//                                   $unset: ["simpleData.region.stateData", "simpleData.region.__v", "simpleData.region.created_at"],
//                                 },
//                                 {
//                                   $lookup: {
//                                     from: "packages",
//                                     foreignField: "_id",
//                                     localField: "simpleData.package",
//                                     as: "simpleData.package",
//                                   },
//                                 },
//                                 {
//                                   $addFields: {
//                                     "simpleData.productQuantity": "$productQuantity",
//                                     "simpleData.bookingQuantity": "$bookingQuantity",
//                                     "simpleData.availableQuantity": "$availableQuantity",
//                                     "simpleData.lostQuantity": "$lostQuantity",
//                                     "simpleData.returnQuantity": "$returnQuantity",
//                                     "simpleData.inhouseQuantity": "$inhouseQuantity",
//                                   },
//                                 },
//                                 {
//                                   $group: {
//                                     _id: "$_id",
//                                     product_name: { $first: "$product_name" },
//                                     images: { $first: "$images" },
//                                     simpleData: { $push: "$simpleData" },
//                                     configurableData: { $first: "$configurableData" },
//                                     groupData: { $first: "$groupData" },
//                                     base_price: { $first: "$base_price" },
//                                     slug: { $first: "$slug" },
//                                     TypeOfProduct: { $first: "$TypeOfProduct" },
//                                     outOfStock: { $first: "$outOfStock" },
//                                     productQuantity: { $first: "$productQuantity" },
//                                     bookingQuantity: { $first: "$bookingQuantity" },
//                                     availableQuantity: { $first: "$availableQuantity" },
//                                     lostQuantity: { $first: "$lostQuantity" },
//                                     returnQuantity: { $first: "$returnQuantity" },
//                                     inhouseQuantity: { $first: "$inhouseQuantity" },
//                                     productSubscription: { $first: "$productSubscription" },
//                                     preOrder: { $first: "$preOrder" },
//                                     preOrderQty: { $first: "$preOrderQty" },
//                                     preOrderBookQty: { $first: "$preOrderBookQty" },
//                                     preOrderRemainQty: { $first: "$preOrderRemainQty" },
//                                     preOrderStartDate: { $first: "$preOrderStartDate" },
//                                     preOrderEndDate: { $first: "$preOrderEndDate" },
//                                     sameDayDelivery: { $first: "$sameDayDelivery" },
//                                     farmPickup: { $first: "$farmPickup" },
//                                     priority: { $first: "$priority" },
//                                     status: { $first: "$status" },
//                                     showstatus: { $first: "$showstatus" },
//                                     ratings: { $first: "$ratings" },
//                                     ratingsCount: { $first: "$ratingsCount" },
//                                     reviews: { $first: "$reviews" },
//                                     reviewsCount: { $first: "$reviewsCount" },
//                                     unitMeasurement: { $first: "$unitMeasurement" },
//                                     salesTaxOutSide: { $first: "$salesTaxOutSide" },
//                                     salesTaxWithIn: { $first: "$salesTaxWithIn" },
//                                     purchaseTax: { $first: "$purchaseTax" },
//                                     product_categories: { $first: "$product_categories" },
//                                     // other keys
//                                     barcode: { $first: "$barcode" },
//                                     slug: { $first: "$slug" },
//                                     longDesc: { $first: "$longDesc" },
//                                     shortDesc: { $first: "$shortDesc" },
//                                     attachment: { $first: "$attachment" },
//                                     banner: { $first: "$banner" },
//                                     productThreshold: { $first: "$productThreshold" },
//                                     ProductRegion: { $first: "$ProductRegion" },
//                                     hsnCode: { $first: "$hsnCode" },
//                                     SKUCode: { $first: "$SKUCode" },
//                                     unitQuantity: { $first: "$unitQuantity" },
//                                     productExpiryDay: { $first: "$productExpiryDay" },
//                                     attribute_group: { $first: "$attribute_group" },
//                                     youtube_link: { $first: "$youtube_link" },
//                                     created_at: { $first: "$created_at" },
//                                   },
//                                 },
//                               ],

//                               // For populating other small keys
//                               ...[
//                                 {
//                                   $lookup: {
//                                     from: "unit_measurements",
//                                     localField: "unitMeasurement",
//                                     foreignField: "_id",
//                                     as: "unitMeasurement",
//                                   },
//                                 },
//                                 {
//                                   $unwind: {
//                                     path: "$unitMeasurement",
//                                     preserveNullAndEmptyArrays: true,
//                                   },
//                                 },

//                                 {
//                                   $lookup: {
//                                     from: "taxs",
//                                     localField: "salesTaxOutSide",
//                                     foreignField: "_id",
//                                     as: "salesTaxOutSide",
//                                   },
//                                 },
//                                 {
//                                   $unwind: {
//                                     path: "$salesTaxOutSide",
//                                     preserveNullAndEmptyArrays: true,
//                                   },
//                                 },

//                                 {
//                                   $lookup: {
//                                     from: "taxs",
//                                     localField: "salesTaxWithIn",
//                                     foreignField: "_id",
//                                     as: "salesTaxWithIn",
//                                   },
//                                 },
//                                 {
//                                   $unwind: {
//                                     path: "$salesTaxWithIn",
//                                     preserveNullAndEmptyArrays: true,
//                                   },
//                                 },

//                                 {
//                                   $lookup: {
//                                     from: "taxs",
//                                     localField: "purchaseTax",
//                                     foreignField: "_id",
//                                     as: "purchaseTax",
//                                   },
//                                 },
//                                 {
//                                   $unwind: {
//                                     path: "$purchaseTax",
//                                     preserveNullAndEmptyArrays: true,
//                                   },
//                                 },
//                               ],
//                             ],
//                             as: "CartDetail.product_id",
//                           },
//                         },
//                         {
//                           $unwind: {
//                             path: "$CartDetail.product_id",
//                             preserveNullAndEmptyArrays: true,
//                           },
//                         },
//                         {
//                           $group: {
//                             _id: "$_id",
//                             user_id: { $first: "$user_id" },
//                             redeem_point: { $first: "$redeem_point" },
//                             totalCartPrice: { $first: "$totalCartPrice" },
//                             subscribe: { $first: "$subscribe" },
//                             regionID: { $first: "$regionID" },
//                             CartDetail: { $push: "$CartDetail" },
//                             SubscribeDetail: { $first: "$SubscribeDetail" },
//                             createDate: { $first: "$createDate" },
//                           },
//                         },
//                         {
//                           $addFields: {
//                             CartDetail: {
//                               $filter: {
//                                 input: "$CartDetail",
//                                 as: "cd",
//                                 cond: { $gt: [{ $size: { $objectToArray: "$$cd" } }, 2] },
//                               },
//                             },
//                           },
//                         },
//                       ],
//                       async (err, cartData1) => {
//                         let data = cartData1[0];
//                         if (err) {
//                           res.status(500).json(err);
//                         } else if (data == null) {
//                           res.status(200).json({
//                             message: "error",
//                             data: "No data found in cart",
//                             code: 1,
//                           });
//                         } else {
//                           var CartDetailArray = [];
//                           if (data.CartDetail != null) {
//                             var CartDetail = data.CartDetail;
//                             for (var i = 0; i < CartDetail.length; i++) {
//                               var DataI = CartDetail[i];
//                               var ConfigItemPush = {};
//                               var SimpleItemPush = {};
//                               var groupData = [];
//                               if (DataI.product_id === null || DataI.product_id === "null") {
//                                 return res.status(400).json({
//                                   message: "error",
//                                   data: "product not found in database",
//                                   code: 1,
//                                 });
//                                 process.exit(1);
//                               }
//                               if (DataI.TypeOfProduct == "configurable") {
//                                 var varItem = DataI.product_id.configurableData;

//                                 for (var j = 0; j < varItem.length; j++) {
//                                   if (
//                                     JSON.stringify(data.regionID) == JSON.stringify(varItem[j].region._id) &&
//                                     DataI.variant_name == varItem[j].variant_name
//                                   ) {
//                                     ConfigItemPush = varItem[j];
//                                   }
//                                 }
//                               } else if (DataI.TypeOfProduct == "simple") {
//                                 var SimpleData = DataI.product_id.simpleData;
//                                 if (SimpleData.length > 0) {
//                                   for (var j = 0; j < SimpleData.length; j++) {
//                                     var SimpleDataIPackage = SimpleData[j].package;
//                                     for (var k = 0; k < SimpleDataIPackage.length; k++) {
//                                       var packageDataI = SimpleDataIPackage[k];
//                                       if (JSON.stringify(DataI.productItemId) == JSON.stringify(packageDataI._id)) {
//                                         SimpleItemPush = packageDataI;
//                                       }
//                                     }
//                                   }
//                                 }

//                                 var simpleDatabyRegion = DataI.product_id.simpleData;
//                                 var simpleDatabyRegionArray = [];
//                                 for (var x = 0; x < simpleDatabyRegion.length; x++) {
//                                   if (JSON.stringify(data.regionID) === JSON.stringify(simpleDatabyRegion[x].region._id)) {
//                                     simpleDatabyRegionArray.push({
//                                       _id: simpleDatabyRegion[x]._id,
//                                       region: simpleDatabyRegion[x].region,
//                                       ExpirationDate: simpleDatabyRegion[x].ExpirationDate,

//                                       productQuantity: simpleDatabyRegion[x].productQuantity,
//                                       bookingQuantity: simpleDatabyRegion[x].bookingQuantity,
//                                       availableQuantity: simpleDatabyRegion[x].availableQuantity,
//                                       lostQuantity: simpleDatabyRegion[x].lostQuantity,
//                                       returnQuantity: simpleDatabyRegion[x].returnQuantity,
//                                       inhouseQuantity: simpleDatabyRegion[x].inhouseQuantity,

//                                       quantity: simpleDatabyRegion[x].quantity,
//                                       total_amount: simpleDatabyRegion[x].total_amount,
//                                       costPrice: simpleDatabyRegion[x].costPrice,
//                                       package: simpleDatabyRegion[x].package,
//                                       RegionSKUcode: simpleDatabyRegion[x].RegionSKUcode,
//                                       mrp: simpleDatabyRegion[x].mrp,
//                                       RegionRetailPrice: simpleDatabyRegion[x].RegionRetailPrice,
//                                       RegionB2BPrice: simpleDatabyRegion[x].RegionB2BPrice,
//                                       RegionSellingPrice: simpleDatabyRegion[x].RegionSellingPrice,
//                                     });
//                                   }
//                                 }
//                               } else if (DataI.TypeOfProduct == "group") {
//                                 groupData = DataI.groupData;
//                               }

//                               var productData = {
//                                 _id: DataI.product_id._id,
//                                 admin_id: DataI.product_id.admin_id,
//                                 product_name: DataI.product_id.product_name,
//                                 product_categories: DataI.product_id.product_categories,
//                                 slug: DataI.product_id.slug,
//                                 base_price: DataI.product_id.base_price || null,
//                                 longDesc: DataI.product_id.longDesc,
//                                 shortDesc: DataI.product_id.shortDesc,
//                                 attachment: DataI.product_id.attachment,
//                                 banner: DataI.product_id.banner,
//                                 productThreshold: DataI.product_id.productThreshold,
//                                 productSubscription: DataI.product_id.productSubscription,
//                                 salesTaxOutSide: DataI.product_id.salesTaxOutSide,
//                                 salesTaxWithIn: DataI.product_id.salesTaxWithIn,
//                                 purchaseTax: DataI.product_id.purchaseTax,
//                                 hsnCode: DataI.product_id.hsnCode,
//                                 unitMeasurement: DataI.product_id.unitMeasurement,
//                                 TypeOfProduct: DataI.product_id.TypeOfProduct,
//                                 SKUCode: DataI.product_id.SKUCode,
//                                 sameDayDelivery: DataI.product_id.sameDayDelivery,
//                                 farmPickup: DataI.product_id.farmPickup,
//                                 __v: 0,
//                                 created_at: DataI.product_id.created_at,
//                                 status: DataI.product_id.status,
//                                 configurableData: ConfigItemPush,
//                                 simpleData: simpleDatabyRegionArray,
//                                 groupData: groupData,

//                                 productQuantity: DataI.product_id.productQuantity,
//                                 bookingQuantity: DataI.product_id.bookingQuantity,
//                                 availableQuantity: DataI.product_id.availableQuantity,
//                                 lostQuantity: DataI.product_id.lostQuantity,
//                                 returnQuantity: DataI.product_id.returnQuantity,
//                                 inhouseQuantity: DataI.product_id.inhouseQuantity,

//                                 unitQuantity: DataI.product_id.unitQuantity,
//                                 ProductRegion: DataI.product_id.ProductRegion,
//                                 relatedRecipes: DataI.product_id.relatedRecipes,
//                                 relatedProduct: DataI.product_id.relatedProduct,
//                                 images: DataI.product_id.images,
//                                 product_subCat1_id: DataI.product_id.product_subCat1_id,
//                                 product_cat_id: DataI.product_id.product_cat_id,
//                                 preOrder: DataI.product_id.preOrder,
//                                 preOrderStartDate: DataI.product_id.preOrderStartDate,
//                                 preOrderEndDate: DataI.product_id.preOrderEndDate,
//                               };

//                               CartDetailArray.push({
//                                 _id: DataI._id,
//                                 product_id: productData,
//                                 slug: DataI.product_id.slug,
//                                 // "product_cat_id"       : DataI.product_cat_id,
//                                 // "product_subCat1_id"   : DataI.product_subCat1_id,
//                                 productItemId: DataI.productItemId,
//                                 salesTax: DataI.salesTax,
//                                 TypeOfProduct: DataI.TypeOfProduct,
//                                 product_categories: DataI.product_categories,
//                                 itemDiscountPercentage: DataI.itemDiscountPercentage,
//                                 itemDiscountAmount: DataI.itemDiscountAmount,
//                                 groupData: groupData,
//                                 price: DataI.price,
//                                 qty: DataI.qty,
//                                 preOrder: DataI.preOrder,
//                                 preOrderEndDate: DataI.product_id.preOrderEndDate,
//                                 base_price: DataI.product_id.base_price || null,
//                                 subscribe: DataI.subscribe,
//                                 unitQuantity: DataI.unitQuantity,
//                                 unitMeasurement: DataI.unitMeasurement,
//                                 without_package: DataI.without_package,
//                                 totalprice: DataI.totalprice,
//                                 createDate: DataI.createDate,
//                                 status: DataI.status,
//                                 simpleItem: SimpleItemPush,
//                                 configurableItem: ConfigItemPush,
//                                 variant_name: DataI.variant_name,
//                               });
//                             }
//                           }

//                           DataJson = {
//                             AddToCartId: data._id,
//                             user_id: data.user_id,
//                             totalCartPrice: data.totalCartPrice,
//                             redeem_point: data.redeem_point,
//                             totalcartprice: data.totalcartprice,
//                             cartDetail: CartDetailArray,
//                             regionID: data.regionID,
//                             subscribe: data.subscribe,
//                             notAdded,
//                             outOfStock,
//                             __v: data.__v,
//                           };
//                           res.status(200).json({ message: "ok", data: DataJson, code: 1 });
//                         }
//                       }
//                     );
//                     //add to cart listing end
//                   }
//                 });
//               }
//             );
//           }
//         }
//       );
//     }
//   });
// };

module.exports.GetAll = function (req, res) {
  var user_id = req.params.user_id;
  var dates = req.body.subscription_dates ? req.body.subscription_dates : 1;

  User.findOne({ _id: user_id }, async (err, user) => {
    if (err) {
      return res.status(401).json({ msg: "User not found" });
    } else {
      table
        .aggregate(
          [
            { $match: { user_id: mongoose.Types.ObjectId(user_id) } },
            {
              $unwind: {
                path: "$CartDetail",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $lookup: {
                from: "products",
                let: {
                  product_id: "$CartDetail.product_id",
                  region_id: "$regionID",
                  variant_name: "$CartDetail.variant_name",
                },
                pipeline: [
                  { $match: { $expr: { $eq: ["$$product_id", "$_id"] } } },

                  // populate product categories
                  {
                    $lookup: {
                      from: "categories",
                      foreignField: "_id",
                      localField: "product_categories",
                      as: "product_categories",
                    },
                  },

                  // For adding quantity keys
                  ...[
                    {
                      $lookup: {
                        from: "inventory_items",
                        let: { product_id: "$_id" },
                        pipeline: [
                          {
                            $match: {
                              $expr: {
                                $and: [
                                  { $eq: ["$product_id", "$$product_id"] },
                                  {
                                    $eq: ["$region", "$$region_id"],
                                  },
                                  { $eq: ["$variant_name", "$$variant_name"] },
                                ],
                              },
                            },
                          },
                          {
                            $group: {
                              _id: null,
                              productQuantity: { $sum: "$productQuantity" },
                              bookingQuantity: { $sum: "$bookingQuantity" },
                              availableQuantity: { $sum: "$availableQuantity" },
                              lostQuantity: { $sum: "$lostQuantity" },
                              returnQuantity: { $sum: "$returnQuantity" },
                              inhouseQuantity: { $sum: "$inhouseQuantity" },
                            },
                          },
                          { $project: { _id: 0 } },
                        ],
                        as: "inventories",
                      },
                    },
                    {
                      $unwind: {
                        path: "$inventories",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
          
                    {
                      $addFields: {
                        productQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                            else: 1000,
                          },
                        },
                        bookingQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                            else: 0,
                          },
                        },
                        availableQuantity: {
                          $cond: {
                            if: { $eq: ["$status", true] },
                            then: {
                              $cond: {
                                if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                                then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                                else: 1000
                              }
                            },
                            else: 0
                          }
                        },
                        lostQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then: {
                                    $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                        returnQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:   {
                                    $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                        inhouseQuantity: {
                          $cond: {
                            if: { $eq: ["$manageInventory", true] },
                            then:  {
                                    $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                                  },
                            else: 0,
                          },
                        },
                      },
                    },
                  ],

                  // For Populating nested keys inside nested array of objects
                  ...[
                    // inside simpleData array
                    ...[
                      {
                        $unwind: {
                          path: "$simpleData",
                          preserveNullAndEmptyArrays: true,
                        },
                      },
                      {
                        $lookup: {
                          from: "regions",
                          foreignField: "_id",
                          localField: "simpleData.region",
                          as: "simpleData.region",
                        },
                      },
                      {
                        $unwind: {
                          path: "$simpleData.region",
                          preserveNullAndEmptyArrays: true,
                        },
                      },
                      {
                        $unset: [
                          "simpleData.region.stateData",
                          "simpleData.region.__v",
                          "simpleData.region.created_at",
                        ],
                      },
                      // {
                      //   $lookup: {
                      //     from: "packages",
                      //     foreignField: "_id",
                      //     localField: "simpleData.package",
                      //     as: "simpleData.package",
                      //   },
                      // },
                      {
                        $addFields: {
                          "simpleData.productQuantity": "$productQuantity",
                          "simpleData.bookingQuantity": "$bookingQuantity",
                          "simpleData.availableQuantity": "$availableQuantity",
                          "simpleData.lostQuantity": "$lostQuantity",
                          "simpleData.returnQuantity": "$returnQuantity",
                          "simpleData.inhouseQuantity": "$inhouseQuantity",
                        },
                      },
                      {
                        $group: {
                          _id: "$_id",
                          product_name: { $first: "$product_name" },
                          images: { $first: "$images" },
                          simpleData: { $push: "$simpleData" },
                          configurableData: { $first: "$configurableData" },
                          groupData: { $first: "$groupData" },
                          base_price: { $first: "$base_price" },
                          slug: { $first: "$slug" },
                          TypeOfProduct: { $first: "$TypeOfProduct" },
                          outOfStock: { $first: "$outOfStock" },
                          productQuantity: { $first: "$productQuantity" },
                          bookingQuantity: { $first: "$bookingQuantity" },
                          availableQuantity: { $first: "$availableQuantity" },
                          lostQuantity: { $first: "$lostQuantity" },
                          returnQuantity: { $first: "$returnQuantity" },
                          inhouseQuantity: { $first: "$inhouseQuantity" },
                          productSubscription: {
                            $first: "$productSubscription",
                          },
                          preOrder: { $first: "$preOrder" },
                          preOrderQty: { $first: "$preOrderQty" },
                          preOrderBookQty: { $first: "$preOrderBookQty" },
                          preOrderRemainQty: { $first: "$preOrderRemainQty" },
                          preOrderStartDate: { $first: "$preOrderStartDate" },
                          preOrderEndDate: { $first: "$preOrderEndDate" },
                          sameDayDelivery: { $first: "$sameDayDelivery" },
                          farmPickup: { $first: "$farmPickup" },
                          priority: { $first: "$priority" },
                          status: { $first: "$status" },
                          showstatus: { $first: "$showstatus" },
                          ratings: { $first: "$ratings" },
                          ratingsCount: { $first: "$ratingsCount" },
                          reviews: { $first: "$reviews" },
                          reviewsCount: { $first: "$reviewsCount" },
                          unitMeasurement: { $first: "$unitMeasurement" },
                          salesTaxOutSide: { $first: "$salesTaxOutSide" },
                          salesTaxWithIn: { $first: "$salesTaxWithIn" },
                          purchaseTax: { $first: "$purchaseTax" },
                          product_categories: { $first: "$product_categories" },
                          // other keys
                          barcode: { $first: "$barcode" },
                          slug: { $first: "$slug" },
                          longDesc: { $first: "$longDesc" },
                          shortDesc: { $first: "$shortDesc" },
                          attachment: { $first: "$attachment" },
                          banner: { $first: "$banner" },
                          productThreshold: { $first: "$productThreshold" },
                          ProductRegion: { $first: "$ProductRegion" },
                          hsnCode: { $first: "$hsnCode" },
                          SKUCode: { $first: "$SKUCode" },
                          unitQuantity: { $first: "$unitQuantity" },
                          productExpiryDay: { $first: "$productExpiryDay" },
                          attribute_group: { $first: "$attribute_group" },
                          youtube_link: { $first: "$youtube_link" },
                          created_at: { $first: "$created_at" },
                          continueSellingEvenOutofStock: { $first: "$continueSellingEvenOutofStock" },
                        },
                      },
                    ],

                    // inside groupData array
                    ...[
                      {
                        $unwind: {
                          path: "$groupData",
                          preserveNullAndEmptyArrays: true,
                        },
                      },
                      {
                        $unwind: {
                          path: "$groupData.sets",
                          preserveNullAndEmptyArrays: true,
                        },
                      },
                      // {
                      //   $lookup: {
                      //     from: "packages",
                      //     foreignField: "_id",
                      //     localField: "groupData.sets.package",
                      //     as: "groupData.sets.package",
                      //   },
                      // },
                      // {
                      //   $unwind: {
                      //     path: "$groupData.sets.package",
                      //     preserveNullAndEmptyArrays: true,
                      //   },
                      // },
                      {
                        $group: {
                          _id: "$_id",
                          product_name: { $first: "$product_name" },
                          images: { $first: "$images" },
                          simpleData: { $first: "$simpleData" },
                          configurableData: { $first: "$configurableData" },
                          groupData: { $push: "$groupData" },
                          base_price: { $first: "$base_price" },
                          slug: { $first: "$slug" },
                          TypeOfProduct: { $first: "$TypeOfProduct" },
                          outOfStock: { $first: "$outOfStock" },
                          productQuantity: { $first: "$productQuantity" },
                          bookingQuantity: { $first: "$bookingQuantity" },
                          availableQuantity: { $first: "$availableQuantity" },
                          lostQuantity: { $first: "$lostQuantity" },
                          returnQuantity: { $first: "$returnQuantity" },
                          inhouseQuantity: { $first: "$inhouseQuantity" },
                          productSubscription: {
                            $first: "$productSubscription",
                          },
                          preOrderQty: { $first: "$preOrderQty" },
                          preOrderBookQty: { $first: "$preOrderBookQty" },
                          preOrderRemainQty: { $first: "$preOrderRemainQty" },
                          preOrder: { $first: "$preOrder" },
                          preOrderStartDate: { $first: "$preOrderStartDate" },
                          preOrderEndDate: { $first: "$preOrderEndDate" },
                          sameDayDelivery: { $first: "$sameDayDelivery" },
                          farmPickup: { $first: "$farmPickup" },
                          priority: { $first: "$priority" },
                          status: { $first: "$status" },
                          showstatus: { $first: "$showstatus" },
                          ratings: { $first: "$ratings" },
                          ratingsCount: { $first: "$ratingsCount" },
                          reviews: { $first: "$reviews" },
                          reviewsCount: { $first: "$reviewsCount" },
                          unitMeasurement: { $first: "$unitMeasurement" },
                          salesTaxOutSide: { $first: "$salesTaxOutSide" },
                          salesTaxWithIn: { $first: "$salesTaxWithIn" },
                          purchaseTax: { $first: "$purchaseTax" },
                          relatedProduct: { $first: "$relatedProduct" },
                          product_categories: { $first: "$product_categories" },
                          // other keys
                          barcode: { $first: "$barcode" },
                          slug: { $first: "$slug" },
                          longDesc: { $first: "$longDesc" },
                          shortDesc: { $first: "$shortDesc" },
                          attachment: { $first: "$attachment" },
                          banner: { $first: "$banner" },
                          productThreshold: { $first: "$productThreshold" },
                          ProductRegion: { $first: "$ProductRegion" },
                          hsnCode: { $first: "$hsnCode" },
                          SKUCode: { $first: "$SKUCode" },
                          unitQuantity: { $first: "$unitQuantity" },
                          productExpiryDay: { $first: "$productExpiryDay" },
                          attribute_group: { $first: "$attribute_group" },
                          youtube_link: { $first: "$youtube_link" },
                          created_at: { $first: "$created_at" },
                          continueSellingEvenOutofStock: { $first: "$continueSellingEvenOutofStock" },

                        },
                      },

                      // For grouping groupData.sets and
                      // For sorting inner products inside group products based on priorities
                      {
                        $addFields: {
                          groupData: {
                            $function: {
                              body: function (groupData) {
                                let new_groupData = [];
                                for (let gd of groupData) {
                                  if (gd.name) {
                                    let found = false;
                                    for (let new_gd of new_groupData) {
                                      if (
                                        new_gd._id.toString() ===
                                          gd._id.toString() &&
                                        new_gd.name === gd.name
                                      ) {
                                        found = new_gd;
                                      }
                                    }
                                    if (found) {
                                      found.sets.push(gd.sets);
                                    } else {
                                      gd.sets = [gd.sets];
                                      new_groupData.push(gd);
                                    }
                                  }
                                }

                                for (const gd of new_groupData) {
                                  for (const set of gd.sets) {
                                    if (set.priority === null) {
                                      set.priority = Infinity;
                                    }
                                  }
                                  gd.sets.sort(
                                    (a, b) => a.priority - b.priority
                                  );
                                }

                                return new_groupData;
                              },
                              args: ["$groupData"],
                              lang: "js",
                            },
                          },
                        },
                      },
                    ],
                  ],

                  // For populating other small keys
                  ...[
                    {
                      $lookup: {
                        from: "unit_measurements",
                        localField: "unitMeasurement",
                        foreignField: "_id",
                        as: "unitMeasurement",
                      },
                    },
                    {
                      $unwind: {
                        path: "$unitMeasurement",
                        preserveNullAndEmptyArrays: true,
                      },
                    },

                    {
                      $lookup: {
                        from: "taxs",
                        localField: "salesTaxOutSide",
                        foreignField: "_id",
                        as: "salesTaxOutSide",
                      },
                    },
                    {
                      $unwind: {
                        path: "$salesTaxOutSide",
                        preserveNullAndEmptyArrays: true,
                      },
                    },

                    {
                      $lookup: {
                        from: "taxs",
                        localField: "salesTaxWithIn",
                        foreignField: "_id",
                        as: "salesTaxWithIn",
                      },
                    },
                    {
                      $unwind: {
                        path: "$salesTaxWithIn",
                        preserveNullAndEmptyArrays: true,
                      },
                    },

                    {
                      $lookup: {
                        from: "taxs",
                        localField: "purchaseTax",
                        foreignField: "_id",
                        as: "purchaseTax",
                      },
                    },
                    {
                      $unwind: {
                        path: "$purchaseTax",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
                  ],
                ],
                as: "CartDetail.product_id",
              },
            },
            {
              $unwind: {
                path: "$CartDetail.product_id",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $group: {
                _id: "$_id",
                user_id: { $first: "$user_id" },
                // redeem_point: { $first: "$redeem_point" },
                totalCartPrice: { $first: "$totalCartPrice" },
                // subscribe: { $first: "$subscribe" },
                regionID: { $first: "$regionID" },
                CartDetail: { $push: "$CartDetail" },
                // SubscribeDetail: { $first: "$SubscribeDetail" },
                createDate: { $first: "$createDate" },
              },
            },
            {
              $addFields: {
                CartDetail: {
                  $filter: {
                    input: "$CartDetail",
                    as: "cd",
                    cond: { $gt: [{ $size: { $objectToArray: "$$cd" } }, 2] },
                  },
                },
              },
            },
          ],
          async (err, cartData1) => {
            if (err) {
              console.log(err);
              return res.status(500).json(err);
            }
            let data = cartData1?.[0];
            console.log(data)
            if (data == null) {
              return res.status(200).json({
                message: "error",
                data: "No data found in cart",
                code: 1,
              });
            } else {
              var CartDetailArray = [];
              if (data.CartDetail != null) {
                var regionID = data.regionID;
                var CartDetail = data.CartDetail;

                let simpleProductsQuantity = {};
                let configProductsQuantity = {};
                var priceChanged = false;

                for (var i = 0; i < CartDetail.length; i++) {
                  var DataI = CartDetail[i];
                  var ConfigItemPush = {};
                  var SimpleItemPush = {};
                  var groupData = [];
                  if (
                    DataI.product_id === null ||
                    DataI.product_id === "null"
                  ) {
                    return res.status(400).json({
                      message: "error",
                      data: "product not found in database",
                      code: 1,
                    });
                    process.exit(1);
                  }

                  let itemPrice;
                  if (DataI.TypeOfProduct == "configurable") {
                    var availQty = DataI.product_id.availableQuantity;
                    var totalQty = (DataI.unitQuantity) * DataI.qty;
                    console.log(
                      "totalQty = ",
                      totalQty,
                      " and availQty = ",
                      availQty
                    );

                    if (
                      !configProductsQuantity[
                        `${DataI.product_id._id}__${regionID}__${DataI.variant_name}`
                      ]
                    ) {
                      configProductsQuantity[
                        `${DataI.product_id._id}__${regionID}__${DataI.variant_name}`
                      ] = [
                        DataI.product_id.product_name,
                        regionID,
                        availQty,
                        totalQty,
                        DataI.product_id.unitMeasurement,
                      ];
                    } else {
                      configProductsQuantity[
                        `${DataI.product_id._id}__${regionID}__${DataI.variant_name}`
                      ][2] = availQty;
                      configProductsQuantity[
                        `${DataI.product_id._id}__${regionID}__${DataI.variant_name}`
                      ][3] += totalQty;
                    }

                    var varItem = DataI.product_id.configurableData;

                    for (var j = 0; j < varItem.length; j++) {
                      if (
                        JSON.stringify(data.regionID) ==
                          JSON.stringify(varItem[j].region._id) &&
                        DataI.variant_name == varItem[j].variant_name
                      ) {
                        ConfigItemPush = varItem[j];
                        if (user.user_type === "b2b") {
                          itemPrice =
                            ConfigItemPush.B2B_price || ConfigItemPush.mrp;
                        } else if (user.user_type === "retail") {
                          itemPrice =
                            ConfigItemPush.Retail_price || ConfigItemPush.mrp;
                        } else if (
                          user.user_type === "user" ||
                          user.user_type === null
                        ) {
                          itemPrice =
                            ConfigItemPush.selling_price || ConfigItemPush.mrp;
                        } else {
                          itemPrice = ConfigItemPush.mrp;
                        }
                      }
                    }
                  } else if (DataI.TypeOfProduct == "simple") {
                    var availQty = DataI.product_id.availableQuantity;
                    var totalQty =
                      DataI.without_package === true && DataI.preOrder == false
                        ? DataI.unitQuantity * DataI.qty
                        : DataI.packet_size * DataI.qty;
                    console.log(
                      "totalQty = ",
                      totalQty,
                      " and availQty = ",
                      availQty
                    );

                    if (
                      !simpleProductsQuantity[
                        `${DataI.product_id._id}__${regionID}`
                      ]
                    ) {
                      simpleProductsQuantity[
                        `${DataI.product_id._id}__${regionID}`
                      ] = [
                        DataI.product_id.product_name,
                        regionID,
                        availQty,
                        totalQty,
                        DataI.product_id.unitMeasurement,
                        DataI.product_id?.continueSellingEvenOutofStock,
                      ];
                    } else {
                      simpleProductsQuantity[
                        `${DataI.product_id._id}__${regionID}`
                      ][2] = availQty;
                      simpleProductsQuantity[
                        `${DataI.product_id._id}__${regionID}`
                      ][3] += totalQty;
                      simpleProductsQuantity[
                        `${DataI.product_id._id}__${regionID}`
                      ][5] = DataI.product_id?.continueSellingEvenOutofStock;
                    }

                    var SimpleData = DataI.product_id.simpleData;
                    if (SimpleData.length > 0) {
                      for (var j = 0; j < SimpleData.length; j++) {
                        var SimpleDataIPackage = SimpleData[j].package;
                        for (var k = 0; k < SimpleDataIPackage.length; k++) {
                          var packageDataI = SimpleDataIPackage[k];
                          if (
                            JSON.stringify(DataI.productItemId) ==
                            JSON.stringify(packageDataI._id)
                          ) {
                            SimpleItemPush = packageDataI;
                              itemPrice =
                                SimpleItemPush.selling_price ||
                                SimpleItemPush.packetmrp;
                            
                          }
                        }
                      }
                    }

                    var simpleDatabyRegion = DataI.product_id.simpleData;
                    var simpleDatabyRegionArray = [];
                    for (var x = 0; x < simpleDatabyRegion.length; x++) {
                      if (
                        JSON.stringify(data.regionID) ===
                        JSON.stringify(simpleDatabyRegion[x].region._id)
                      ) {
                        simpleDatabyRegionArray.push({
                          _id: simpleDatabyRegion[x]._id,
                          region: simpleDatabyRegion[x].region,
                          ExpirationDate: simpleDatabyRegion[x].ExpirationDate,

                          productQuantity:
                            simpleDatabyRegion[x].productQuantity,
                          bookingQuantity:
                            simpleDatabyRegion[x].bookingQuantity,
                          availableQuantity:
                            simpleDatabyRegion[x].availableQuantity,
                          lostQuantity: simpleDatabyRegion[x].lostQuantity,
                          returnQuantity: simpleDatabyRegion[x].returnQuantity,
                          inhouseQuantity:
                            simpleDatabyRegion[x].inhouseQuantity,

                          quantity: simpleDatabyRegion[x].quantity,
                          total_amount: simpleDatabyRegion[x].total_amount,
                          costPrice: simpleDatabyRegion[x].costPrice,
                          package: simpleDatabyRegion[x].package,
                          RegionSKUcode: simpleDatabyRegion[x].RegionSKUcode,
                          mrp: simpleDatabyRegion[x].mrp,
                          RegionRetailPrice:
                            simpleDatabyRegion[x].RegionRetailPrice,
                          RegionB2BPrice: simpleDatabyRegion[x].RegionB2BPrice,
                          RegionSellingPrice:
                            simpleDatabyRegion[x].RegionSellingPrice,
                        });
                      }
                    }
                  } else if (DataI.TypeOfProduct == "group") {
                    groupData = DataI.groupData;

                    let priceSum = 0;
                    for (let j = 0; j < DataI.groupData.length; j++) {
                      let set = DataI.groupData[j];
                      for (let k = 0; k < set.sets.length; k++) {
                        let product = set.sets[k].product;

                        let [productData1] = await ProductData.aggregate([
                          {
                            $match: {
                              _id: mongoose.Types.ObjectId(product._id),
                              "simpleData.region": mongoose.Types.ObjectId(
                                regionID
                              ),
                            },
                          },
                          {
                            $addFields: {
                              simpleData: {
                                $ifNull: ["$simpleData", []],
                              },
                              configurableData: {
                                $ifNull: ["$configurableData", []],
                              },
                              groupData: {
                                $ifNull: ["$groupData", []],
                              },
                            },
                          },
                          // For adding quantity keys
                          ...[
                            {
                              $lookup: {
                                from: "inventory_items",
                                let: { product_id: "$_id" },
                                pipeline: [
                                  {
                                    $match: {
                                      $expr: {
                                        $and: [
                                          {
                                            $eq: [
                                              "$product_id",
                                              "$$product_id",
                                            ],
                                          },
                                          {
                                            $eq: [
                                              "$region",
                                              mongoose.Types.ObjectId(regionID),
                                            ],
                                          },
                                        ],
                                      },
                                    },
                                  },
                                  {
                                    $group: {
                                      _id: null,
                                      productQuantity: {
                                        $sum: "$productQuantity",
                                      },
                                      bookingQuantity: {
                                        $sum: "$bookingQuantity",
                                      },
                                      availableQuantity: {
                                        $sum: "$availableQuantity",
                                      },
                                      lostQuantity: { $sum: "$lostQuantity" },
                                      returnQuantity: {
                                        $sum: "$returnQuantity",
                                      },
                                      inhouseQuantity: {
                                        $sum: "$inhouseQuantity",
                                      },
                                    },
                                  },
                                  { $project: { _id: 0 } },
                                ],
                                as: "inventories",
                              },
                            },
                            {
                              $unwind: {
                                path: "$inventories",
                                preserveNullAndEmptyArrays: true,
                              },
                            },
                            {
                              $addFields: {
                                productQuantity: {
                                  $cond: {
                                    if: { $eq: ["$manageInventory", true] },
                                    then:  {$ifNull: [{ $toDouble: "$inventories.productQuantity" }, 0]},
                                    else: 1000,
                                  },
                                },
                                bookingQuantity: {
                                  $cond: {
                                    if: { $eq: ["$manageInventory", true] },
                                    then: {$ifNull: [{ $toDouble: "$inventories.bookingQuantity" }, 0]},
                                    else: 0,
                                  },
                                },
                                availableQuantity: {
                                  $cond: {
                                    if: { $eq: ["$status", true] },
                                    then: {
                                      $cond: {
                                        if: { $and:[{$eq: ["$manageInventory", true]}, { $eq: ["$continueSellingEvenOutofStock", false] }] },
                                        then: { $ifNull: [ { $toDouble: "$inventories.availableQuantity" }, 0 ] },
                                        else: 1000
                                      }
                                    },
                                    else: 0
                                  }
                                },
                                lostQuantity: {
                                  $cond: {
                                    if: { $eq: ["$manageInventory", true] },
                                    then: {
                                            $ifNull: [{ $toDouble: "$inventories.lostQuantity" }, 0],
                                          },
                                    else: 0,
                                  },
                                },
                                returnQuantity: {
                                  $cond: {
                                    if: { $eq: ["$manageInventory", true] },
                                    then:   {
                                            $ifNull: [{ $toDouble: "$inventories.returnQuantity" }, 0],
                                          },
                                    else: 0,
                                  },
                                },
                                inhouseQuantity: {
                                  $cond: {
                                    if: { $eq: ["$manageInventory", true] },
                                    then:  {
                                            $ifNull: [{ $toDouble: "$inventories.inhouseQuantity" }, 0],
                                          },
                                    else: 0,
                                  },
                                },
                              },
                            },
                          ],
                          // For Populating other keys
                          ...[
                            {
                              $lookup: {
                                from: "unit_measurements",
                                localField: "unitMeasurement",
                                foreignField: "_id",
                                as: "unitMeasurement",
                              },
                            },
                            {
                              $unwind: {
                                path: "$unitMeasurement",
                                preserveNullAndEmptyArrays: true,
                              },
                            },
                          ],
                          {
                            $project: {
                              product_name: 1,
                              images,
                              unitMeasurement: 1,
                              preOrderRemainQty: 1,
                              preOrder: 1,
                              availableQuantity: 1,
                            },
                          },
                        ]);

                        set.sets[k].package = await PackagesModel.findOne({
                          _id: mongoose.Types.ObjectId(set.sets[k].package._id),
                        });
                        if (user.user_type === "b2b") {
                          set.sets[k].price =
                            (set.sets[k].package.B2B_price ||
                              set.sets[k].package.packetmrp) * set.sets[k].qty;
                        } else if (user.user_type === "retail") {
                          set.sets[k].price =
                            (set.sets[k].package.Retail_price ||
                              set.sets[k].package.packetmrp) * set.sets[k].qty;
                        } else if (
                          user.user_type === "user" ||
                          user.user_type === null
                        ) {
                          set.sets[k].price =
                            (set.sets[k].package.selling_price ||
                              set.sets[k].package.packetmrp) * set.sets[k].qty;
                        } else {
                          set.sets[k].price = set.sets[k].package.packetmrp;
                        }

                        priceSum += +set.sets[k].price;

                        var availQty = productData1.availableQuantity;
                        var totalQty =
                          (set.sets[k].package
                            ? set.sets[k].package.packet_size
                            : set.sets[k].unitQuantity) *
                          set.sets[k].qty *
                          DataI.qty;
                        console.log(
                          "totalQty = ",
                          totalQty,
                          " and availQty = ",
                          availQty
                        );

                        if (
                          !simpleProductsQuantity[
                            `${productData1._id}__${regionID}`
                          ]
                        ) {
                          simpleProductsQuantity[
                            `${productData1._id}__${regionID}`
                          ] = [
                            productData1.product_name,
                            regionID,
                            availQty,
                            totalQty,
                            productData1.unitMeasurement,
                          ];
                        } else {
                          simpleProductsQuantity[
                            `${productData1._id}__${regionID}`
                          ][2] = availQty;
                          simpleProductsQuantity[
                            `${productData1._id}__${regionID}`
                          ][3] += totalQty;
                        }
                      }
                    }

                    if (DataI.product_id.base_price) {
                      itemPrice = DataI.product_id.base_price;
                    } else {
                      itemPrice = priceSum;
                    }
                  }

                  if (itemPrice !== DataI.price) {
                    priceChanged = true;
                  }
                  console.log(DataI,"DataIDataIDataIDataI")

                  var productData = {
                    ...DataI.product_id,
                    configurableData: ConfigItemPush,
                    simpleData: simpleDatabyRegionArray,
                    groupData: groupData,
                  };

                  console.log("addToCart -- preorder -- ", DataI.preOrder);

                  CartDetailArray.push({
                    _id: DataI._id,
                    product_id: productData,
                    unique_id: DataI.unique_id,
                    slug: DataI.product_id.slug,
                    productItemId: DataI.productItemId,
                    salesTax: DataI.salesTax,
                    TypeOfProduct: DataI.TypeOfProduct,
                    product_categories: DataI.product_categories,
                    itemDiscountPercentage: DataI.itemDiscountPercentage,
                    itemDiscountAmount: DataI.itemDiscountAmount,
                    groupData: groupData,
                    price: itemPrice,
                    qty: DataI.qty,
                    totalprice: DataI.qty * itemPrice,
                    preOrder: DataI.preOrder,
                    preOrderEndDate: DataI.product_id.preOrderEndDate,
                    base_price: DataI.product_id.base_price || null,
                    subscribe: DataI.subscribe,
                    unitQuantity: DataI.unitQuantity,
                    unitMeasurement: DataI.unitMeasurement,
                    without_package: DataI.without_package,
                    createDate: DataI.createDate,
                    status: DataI.status,
                    simpleItem: SimpleItemPush,
                    configurableItem: ConfigItemPush,
                    variant_name: DataI.variant_name,
                  });
                }

                var allErrors = [];
                for (const key in simpleProductsQuantity) {
                  console.log(key,"keykeykeykeykey")
                  if (Object.hasOwnProperty.call(simpleProductsQuantity, key)) {
                    const element = simpleProductsQuantity[key];
                    if ((element[2] < element[3]) && !element[5]) {
                      allErrors.push(
                        ` ${element[0]} more than ${element[2]} ${element[4].name}`
                      );
                    }
                  }
                }

                for (const key in configProductsQuantity) {
                  if (Object.hasOwnProperty.call(configProductsQuantity, key)) {
                    const element = configProductsQuantity[key];
                    if (element[2] < element[3]) {
                      allErrors.push(
                        ` ${element[0]} more than ${element[2]} ${element[4].name}`
                      );
                    }
                  }
                }
              }

              DataJson = {
                AddToCartId: data._id,
                user_id: data.user_id,
                totalCartPrice: data.totalCartPrice,
                redeem_point: data.redeem_point,
                totalcartprice: data.totalcartprice,
                cartDetail: CartDetailArray,
                regionID: data.regionID,
                subscribe: data.subscribe,
                cartData1:cartData1,
                notAdded: [],
                outOfStock: [],
                priceChanged,
                __v: data.__v,
              };
              res
                .status(200)
                .json({ message: "ok", data: DataJson, allErrors, code: 1 });
            }
          }
        )
        .option({ serializeFunctions: true });
    }
  });
};

// var getWPPost = function (req, res) {
//   var headers, options;

//   // Set the headers
//   headers = {
//     "Content-Type": "application/x-www-form-urlencoded",
//   };

//   // Configure the request
//   options = {
//     url: "https://cms.fostersupport.org/wp-json/wp/v2/posts",
//     method: "GET",
//     headers: headers,
//   };

//   // Start the request
//   request(options, function (error, response, body) {
//     if (!error && response.statusCode == 200) {
//       res.send({
//         success: true,
//         message: "Successfully fetched a list of post",
//         posts: JSON.parse(body),
//       });
//     } else {
//     }
//   });
// };

module.exports.DeleteOne = function (req, res) {
  var Id = req.body._id;
  table.findByIdAndRemove(Id).exec(function (err, data) {
    if (err) {
      res.status(404).json({ message: "", data: err, code: 0 });
    } else {
      res.status(200).json({ message: "ok", data: "", code: 1 });
      return;
    }
  });
};

//this cron is running for preorder false
//at every 6 hour 0 */6 * * *
//at every second   * * * * *
var preOrderStatus = cron.schedule(
  "* * * * *",
  () => {
    try {
      // console.log("preorder cron run");
      // code here
      ProductData.find(
        {
          status: true,
          preOrder: true,
          $or: [{ preOrderEndDate: { $lte: new Date() } }],
          //preOrderEndDate:{"$lte":new Date()}
        },
        { _id: 1, preOrder: 1, preOrderEndDate: 1 }
      )
        .lean()
        .exec()
        .then(async (Productsdata) => {
          var productIDS = [];
          for (var i = 0; i < Productsdata.length; i++) {
            productIDS.push(Productsdata[i]._id);
            await ProductData.update(
              { _id: Productsdata[i]._id },
              { $set: { preOrder: false } },
              function (err, data) {}
            );
          }
          ProductData.update(
            { _id: { $in: productIDS } },
            { $set: { preOrder: false } },
            { multi: true }
          );
        });
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      //console.log("catch error ::::: ", err);
    }
  },
  {
    scheduled: false,
    timezone: "Asia/Kolkata",
  }
);
preOrderStatus.start();

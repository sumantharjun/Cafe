var mongoose = require("mongoose");
var bookingDataBase = mongoose.model("bookings");
var common = require("../../common.js");
var moment = require("moment-timezone");
var ticketsDataBase = mongoose.model('ticket');
var feedbackDatabase = mongoose.model("feedback");
var userDatabase = mongoose.model("Users");
var payoutDatabase = mongoose.model("payout");
var inventoryItemDatabase = mongoose.model("inventory_items");
var magentoBookingDataBase = mongoose.model("magento_bookings");






// Revenue (Value)							
// 	M-6	M-5	M-4	M-3	M-2	M-1	M
// Total							
// ARPU							
// New							
// Old							
// Corporate							
// Top 3 Countries							
// Top 3 States							
// Refund							
// Vendor Payment							
							
// Orders (Count, minus Cancelled/Pending)							


module.exports.Revenue = async function (req, res) {
  // let today = moment.utc(new Date());

  // let todayMonth = today.format("MM");
  // let todayYear = today.format("YYYY");
  // let monthStart = `${todayYear}-${todayMonth}-01`;
  // monthStart = new Date( monthStart + "T00:00:00.000+00:00");
  // const daysInMonth = moment.utc([todayYear, todayMonth-1]).daysInMonth();
  // let monthEnd = `${todayYear}-${todayMonth}-${daysInMonth}`;
  // monthEnd = new Date( monthEnd + "T00:00:00.000+00:00");

  let month6 = new Date(); 
  month6.setMonth(month6.getMonth() - 6);
  month6.setDate(1); // Set the day of the month to 1


  let month5 = new Date();
  month5.setMonth(month5.getMonth() - 5);
  month5.setDate(1); // Set the day of the month to 1

  let month4 = new Date();
  month4.setMonth(month4.getMonth() - 4);
  month4.setDate(1); // Set the day of the month to 1
  
  let month3 = new Date();
  month3.setMonth(month3.getMonth() - 3);
  month3.setDate(1); // Set the day of the month to 1

  let month2 = new Date();
  month2.setMonth(month2.getMonth() - 2);
  month2.setDate(1); // Set the day of the month to 1
  let month1 = new Date();
  month1.setMonth(month1.getMonth() - 1);
  month1.setDate(1); // Set the day of the month to 1

  
  let month = new Date();
  month.setMonth(month.getMonth());
  month.setDate(1); // Set the day of the month to 1


  try{
  
    const data = await bookingDataBase.aggregate([
    { $match: {payment:{$ne:'Failed'}, DeliveryDate: { $gte: month6 }}},

    // { $unwind: '$vendorData' },
    { $unwind: { path: "$vendorData", preserveNullAndEmptyArrays: true } },
    
    {
      $lookup: {
        from: 'users',
        localField: 'user_id',
        foreignField: '_id',
        as: 'userData',
      },
    },
     {$group:{
        _id:'$_id',
        user_id:{$first:'$userData'},
        total_payment: {$first:'$total_payment'},
        version: { $first: { $arrayElemAt: ['$userData.version', 0] } },
        user_type: { $first: { $arrayElemAt: ['$userData.user_type', 0] } },
        // version: { $first: '$user_id.version' },
        // user_type: { $first: '$user_id.user_type' },
        // country: { $first: '$billing_address.country' },
        country: {
          $first: {
            $cond: {
              if: { $eq: [{ $type: '$billing_address.country' }, 'string'] },
              then: { $toString: '$billing_address.country' },
              else: 'unknown'
            }
          }
        },
        // state: { $first:'$billing_address.state' },
        state: {
          $first: {
            $cond: {
              if: { $eq: [{ $type: '$billing_address.state' }, 'string'] },
              then: { $toString: '$billing_address.state' },
              else: 'unknown'
            }
          }
        },
        refund_amount: {$first:'$refund_amount'},
        vendor_payment: { $sum: '$vendorData.vendor_total_order_value' },
        DeliveryDate: {$first:'$DeliveryDate'},
        bookingdetail:{$first:'$bookingdetail'},
      }
    },
    { $unwind: '$bookingdetail' },
    {$group:{
      _id:'$_id',
      user_id:{$first:'$userData'},
      total_payment: {$first:'$total_payment'},
      version: { $first: '$version'},
      user_type: { $first: '$user_type' },
      country: { $first: '$country' },
      state: { $first: '$state' },
      refund_amount: {$first:'$refund_amount'},
      vendor_payment: { $first: '$vendor_payment' },
      DeliveryDate: {$first:'$DeliveryDate'},
      qty:{$sum:'$bookingdetail.qty'},
      booking:{$push:'$bookingdetail'},
    }
  },

    {$facet: 
    {
      Detail_month6: [
        {
          $match: {
            DeliveryDate: {
              $gte: month6,
              $lt: month5
            }
          }
        },
 

       { $group:{
      _id: null,
      total_payment: {$sum:'$total_payment'},
      // total_payment_of_new: {
      //   $sum: {
      //     $cond: {
      //       if: { $eq: ['$version', 'new'] },
      //       then: '$total_payment',
      //       else: 0,
      //     }
      //   }
      // },
      // total_payment_of_old: {
      //   $sum: {
      //     $cond: {
      //       if: { $eq: ['$version', 'old'] },
      //       then: '$total_payment',
      //       else: 0,
      //     }
      //   }
      // },
      total_payment_of_new: {
        $sum: {
          $cond: {
            if: { $eq: [{ $toLower: '$version' }, 'new'] },
            then: '$total_payment',
            else: 0,
          }
        }
      },
      total_payment_of_old: {
        $sum: {
          $cond: {
            if: { $eq: [{ $toLower: '$version' }, 'old'] },
            then: '$total_payment',
            else: 0,
          }
        }
      },
      total_payment_of_corporate: {
        $sum: {
          $cond: {
            if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
            then: '$total_payment',
            else: 0,
          }
        }
      },
      version: { $first: '$version'},
      userType: { $first: '$userType' },
      country: { $first: '$country' },
      state: { $first: '$state' },
      refund_amount: {$sum:'$refund_amount'},
      vendor_payment: { $sum: '$vendor_payment' },
      DeliveryDate: {$first:'$DeliveryDate'},
      qty:{$sum:'$qty'},



    }
  },
  {$addFields:{arpu: {
    $divide: ["$total_payment", "$qty"]
  },},
}

  ],
  Top3_country_month6: [
    {
      $match: {
        DeliveryDate: {
          $gte: month6,
          $lt: month5
        }
      }
    },

    {$group:{
      _id: '$country',
      total_payment: {$sum:'$total_payment'},
    }},
      {$sort:{total_payment:-1}},
      {$limit:3},
      {
        $addFields: {
          c: {
            $concat: [
              { $toString: '$total_payment' },
              ' (',
              '$_id',
              ')'
            ]
          },
      
        }
      }

     
  ],
  Top3_state_month6: [
    {
      $match: {
        DeliveryDate: {
          $gte: month6,
          $lt: month5
        }
      }
    },

    {$group:{
      _id:'$state',
      total_payment: {$sum:'$total_payment'},
    }},
      {$sort:{total_payment:-1}},
      {$limit:3},
      {
        $addFields: {
          s: {
            $concat: [
              { $toString: '$total_payment' },
              ' (',
              '$_id',
              ')'
            ]
          },
      
        }
      }

     
  ],

  Detail_month5: [
    {
      $match: {
        DeliveryDate: {
          $gte: month5,
          $lt: month4
        }
      }
    },


   { $group:{
  _id: null,
  total_payment: {$sum:'$total_payment'},

  total_payment_of_new: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'new'] },
        then: '$total_payment',
        else: 0,
      }
    }
  },
  total_payment_of_old: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'old'] },
        then: '$total_payment',
        else: 0,
      }
    }
  },
  total_payment_of_corporate: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
        then: '$total_payment',
        else: 0,
      }
    }
  },
  version: { $first: '$version'},
  userType: { $first: '$userType' },
  country: { $first: '$country' },
  state: { $first: '$state' },
  refund_amount: {$sum:'$refund_amount'},
  vendor_payment: { $sum: '$vendor_payment' },
  DeliveryDate: {$first:'$DeliveryDate'},
  qty:{$sum:'$qty'},



}
},
{$addFields:{arpu: {
$divide: ["$total_payment", "$qty"]
},},
}

],
Top3_country_month5: [
{
  $match: {
    DeliveryDate: {
      $gte: month5,
      $lt: month4
    }
  }
},

{$group:{
  _id:  '$country',
  total_payment: {$sum:'$total_payment'},
}},
  {$sort:{total_payment:-1}},
  {$limit:3},
  {
    $addFields: {
      c: {
        $concat: [
          { $toString: '$total_payment' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }

 
],
Top3_state_month5: [
{
  $match: {
    DeliveryDate: {
      $gte: month5,
      $lt: month4
    }
  }
},

{$group:{
  _id: '$state',
  total_payment: {$sum:'$total_payment'},
}},
  {$sort:{total_payment:-1}},
  {$limit:3},
  {
    $addFields: {
      s: {
        $concat: [
          { $toString: '$total_payment' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }

 
],

Detail_month4: [
  {
    $match: {
      DeliveryDate: {
        $gte: month4,
        $lt: month3
      }
    }
  },


 { $group:{
_id: null,
total_payment: {$sum:'$total_payment'},

total_payment_of_new: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'new'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_old: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'old'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_corporate: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
version: { $first: '$version'},
userType: { $first: '$userType' },
country: { $first: '$country' },
state: { $first: '$state' },
refund_amount: {$sum:'$refund_amount'},
vendor_payment: { $sum: '$vendor_payment' },
DeliveryDate: {$first:'$DeliveryDate'},
qty:{$sum:'$qty'},



}
},
{$addFields:{arpu: {
$divide: ["$total_payment", "$qty"]
},},
}

],
Top3_country_month4: [
{
$match: {
  DeliveryDate: {
    $gte: month4,
    $lt: month3
  }
}
},

{$group:{
_id:  '$country',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    c: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Top3_state_month4: [
{
$match: {
  DeliveryDate: {
    $gte: month4,
    $lt: month3
  }
}
},

{$group:{
_id: '$state',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    s: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],

Detail_month3: [
  {
    $match: {
      DeliveryDate: {
        $gte: month3,
        $lt: month2
      }
    }
  },


 { $group:{
_id: null,
total_payment: {$sum:'$total_payment'},

total_payment_of_new: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'new'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_old: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'old'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_corporate: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
version: { $first: '$version'},
userType: { $first: '$userType' },
country: { $first: '$country' },
state: { $first: '$state' },
refund_amount: {$sum:'$refund_amount'},
vendor_payment: { $sum: '$vendor_payment' },
DeliveryDate: {$first:'$DeliveryDate'},
qty:{$sum:'$qty'},



}
},
{$addFields:{arpu: {
$divide: ["$total_payment", "$qty"]
},},
}

],
Top3_country_month3: [
{
$match: {
  DeliveryDate: {
    $gte: month3,
    $lt: month2
  }
}
},

{$group:{
_id:  '$country',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    c: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Top3_state_month3: [
{
$match: {
  DeliveryDate: {
    $gte: month3,
    $lt: month2
  }
}
},

{$group:{
_id: '$state',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    s: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Detail_month2: [
  {
    $match: {
      DeliveryDate: {
        $gte: month2,
        $lt: month1
      }
    }
  },


 { $group:{
_id: null,
total_payment: {$sum:'$total_payment'},

total_payment_of_new: {
  $sum: {
    $cond: {
      if: { $ne: [{ $toLower: '$version' }, 'old'] },
      then: '$total_payment',
      else: 0,
    }
  }
},

total_payment_of_old: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'old'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_corporate: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
version: { $first: '$version'},
userType: { $first: '$userType' },
country: { $first: '$country' },
state: { $first: '$state' },
refund_amount: {$sum:'$refund_amount'},
vendor_payment: { $sum: '$vendor_payment' },
DeliveryDate: {$first:'$DeliveryDate'},
qty:{$sum:'$qty'},



}
},
{$addFields:{arpu: {
$divide: ["$total_payment", "$qty"]
},},
}

],
Top3_country_month2: [
{
$match: {
  DeliveryDate: {
    $gte: month2,
    $lt: month1
  }
}
},

{$group:{
_id:  '$country',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    c: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Top3_state_month2: [
{
$match: {
  DeliveryDate: {
    $gte: month2,
    $lt: month1
  }
}
},

{$group:{
_id:  '$state',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    s: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Detail_month1: [
  {
    $match: {
      DeliveryDate: {
        $gte: month1,
        $lt: month
      }
    }
  },


 { $group:{
_id: null,
total_payment: {$sum:'$total_payment'},

total_payment_of_new: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'new'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_old: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'old'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_corporate: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
version: { $first: '$version'},
userType: { $first: '$userType' },
country: { $first: '$country' },
state: { $first: '$state' },
refund_amount: {$sum:'$refund_amount'},
vendor_payment: { $sum: '$vendor_payment' },
DeliveryDate: {$first:'$DeliveryDate'},
qty:{$sum:'$qty'},



}
},
{$addFields:{arpu: {
$divide: ["$total_payment", "$qty"]
},},
}

],
Top3_country_month1: [
{
$match: {
  DeliveryDate: {
    $gte: month1,
    $lt: month
  }
}
},

{$group:{
_id: '$country',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
  {
    $addFields: {
      c: {
        $concat: [
          { $toString: '$total_payment' },
          ' (',
          '$_id',
          ')'
        ]
      },

    }
  }



],
Top3_state_month1: [
{
$match: {
  DeliveryDate: {
    $gte: month1,
    $lt: month
  }
}
},

{$group:{
_id:  '$state',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    s: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
  Detail_month: [
    {
      $match: {
        DeliveryDate: {
          $gte: month,
        }
      }
    },
     

    { $group:{
      _id: null,
      total_payment: {$sum:'$total_payment'},
      total_payment_of_new: {
        $sum: {
          $cond: {
            if: { $ne: [{ $toLower: '$version' }, 'old'] },
            then: '$total_payment',
            else: 0,
          }
        }
      },
      total_payment_of_old: {
        $sum: {
          $cond: {
            if: { $eq: [{ $toLower: '$version' }, 'old'] },
            then: '$total_payment',
            else: 0,
          }
        }
      },
      total_payment_of_corporate: {
        $sum: {
          $cond: {
            if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
            then: '$total_payment',
            else: 0,
          }
        }
      },
      version: { $first: '$version'},
      userType: { $first: '$userType' },
      country: { $first: '$country' },
      state: { $first: '$state' },
      refund_amount: {$sum:'$refund_amount'},
      vendor_payment: { $sum: '$vendor_payment' },
      DeliveryDate: {$first:'$DeliveryDate'},
      qty:{$sum:'$qty'},

          }
        },
        {$addFields:{arpu: {
          $divide: ["$total_payment", "$qty"]
        },},
      },

      ],
      Top3_country_month: [
        {
          $match: {
            DeliveryDate: {
              $gte: month,
            }
          }
        },
        {$group:{
          _id:  '$country',
        
          total_payment: {$sum:'$total_payment'},
        }},
          {$sort:{total_payment:-1}},
          {$limit:3},
          {
            $addFields: {
              c: {
                $concat: [
                  { $toString: '$total_payment' },
                  ' (',
                  '$_id',
                  ')'
                ]
              },

            }
          }

         
      ],
      Top3_state_month: [
        {
          $match: {
            DeliveryDate: {
              $gte: month,
            }
          }
        },
        {$group:{
          _id: '$state',
          total_payment: {$sum:'$total_payment'},
        }},
          {$sort:{total_payment:-1}},
          {$limit:3},
          {
            $addFields: {
              s: {
                $concat: [
                  { $toString: '$total_payment' },
                  ' (',
                  '$_id',
                  ')'
                ]
              },

            }
          }

         
      ],


  },

},
{
  $project:{
    revenue_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_payment", 0] }, 0] },
    revenue_from_new_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_payment_of_corporate", 0] }, 0] },
    refund_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.refund_amount", 0] }, 0] },
    vendor_payment_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.vendor_payment", 0] }, 0] },
    arpu_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.arpu", 0] }, 0] },
    top3_country_of_month:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month.c", 2] }, ''] },
    ]},
    top3_state_of_month:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month.s", 2] }, ''] },
    ]},
    //month1
    revenue_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_payment", 0] }, 0] },
    revenue_from_new_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_payment_of_corporate", 0] }, 0] },
    refund_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.refund_amount", 0] }, 0] },
    vendor_payment_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.vendor_payment", 0] }, 0] },
    arpu_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.arpu", 0] }, 0] },
    top3_country_of_month1:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month1.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month1.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month1.c", 2] }, ''] },
    ]},
    top3_state_of_month1:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month1.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month1.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month1.s", 2] }, ''] },
    ]},

    //month2
    revenue_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_payment", 0] }, 0] },
    revenue_from_new_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_payment_of_corporate", 0] }, 0] },
    refund_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.refund_amount", 0] }, 0] },
    vendor_payment_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.vendor_payment", 0] }, 0] },
    arpu_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.arpu", 0] }, 0] },
    top3_country_of_month2:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month2.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month2.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month2.c", 2] }, ''] },
    ]},
    top3_state_of_month2:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month2.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month2.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month2.s", 2] }, ''] },
    ]},

    //month3
    revenue_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_payment", 0] }, 0] },
    revenue_from_new_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_payment_of_corporate", 0] }, 0] },
    refund_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.refund_amount", 0] }, 0] },
    vendor_payment_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.vendor_payment", 0] }, 0] },
    arpu_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.arpu", 0] }, 0] },
    top3_country_of_month3:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month3.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month3.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month3.c", 2] }, ''] },
    ]},
    top3_state_of_month3:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month3.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month3.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month3.s", 2] }, ''] },
    ]},

    //month3
    revenue_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_payment", 0] }, 0] },
    revenue_from_new_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_payment_of_corporate", 0] }, 0] },
    refund_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.refund_amount", 0] }, 0] },
    vendor_payment_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.vendor_payment", 0] }, 0] },
    arpu_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.arpu", 0] }, 0] },
    top3_country_of_month4:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month4.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month4.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month4.c", 2] }, ''] },
    ]},
    top3_state_of_month4:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month4.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month4.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month4.s", 2] }, ''] },
    ]},

    //month5
    revenue_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_payment", 0] }, 0] },
    revenue_from_new_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_payment_of_corporate", 0] }, 0] },
    refund_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.refund_amount", 0] }, 0] },
    vendor_payment_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.vendor_payment", 0] }, 0] },
    arpu_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.arpu", 0] }, 0] },
    top3_country_of_month5:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month5.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month5.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month5.c", 2] }, ''] },
    ]},
    top3_state_of_month5:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month5.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month5.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month5.s", 2] }, ''] },
    ]},

    //month6
    revenue_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_payment", 0] }, 0] },
    revenue_from_new_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_payment_of_corporate", 0] }, 0] },
    refund_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.refund_amount", 0] }, 0] },
    vendor_payment_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.vendor_payment", 0] }, 0] },
    arpu_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.arpu", 0] }, 0] },
    top3_country_of_month6:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month6.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month6.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month6.c", 2] }, ''] },
    ]},
    top3_state_of_month6:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month6.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month6.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month6.s", 2] }, ''] },
    ]},
    

  }
}

  ],{ allowDiskUse: true });

    const magento_data = await magentoBookingDataBase.aggregate([
    { $match: {order_status:{$ne:'canceled'},deliverydate: {$gte: month6}}},

    
    {
      $lookup: {
        from: 'users',
        localField: 'customer_id',
        foreignField: 'magento_customer_id',
        as: 'userData',
      },
    },
    //  {$addFields:{
    //     _id:'$_id',
    //     // user_id:{$first:'$userData'},
    //     total_payment: {$first:'$total_paid'},
    //     // version: { $first: { $arrayElemAt: ['$userData.version', 0] } },
    //     // user_type: { $first: { $arrayElemAt: ['$userData.user_type', 0] } },
    //     version: { $first: '$magento_customer_id.version' },
    //     user_type: { $first: '$magento_customer_id.user_type'},
    //     // country: { $first: '$billing_address_id.country' },
    //     // state: { $first: '$billing_address_id.state' },
    //     country: {
    //       $first: {
    //         $cond: {
    //           if: { $eq: [{ $type: '$billing_address_id.country' }, 'string'] },
    //           then: { $toString: '$billing_address_id.country' },
    //           else: 'unknown'
    //         }
    //       }
    //     },
    //     // state: { $first:'$billing_address.state' },
    //     state: {
    //       $first: {
    //         $cond: {
    //           if: { $eq: [{ $type: '$billing_address_id.state' }, 'string'] },
    //           then: { $toString: '$billing_address_id.state' },
    //           else: 'unknown'
    //         }
    //       }
    //     },
    //     refund_amount: {$first:'$base_total_refunded'},
    //     vendor_payment: { $first: '$order_vendor_price' },
    //     DeliveryDate: {$first:'$deliverydate'},
    //     qty:{$first:'$total_qty_ordered'},
    //   }
    // },
  //   {$addFields:{
  //     _id:'$_id',
  //     // user_id:{$first:'$userData'},
  //     total_payment: '$base_total_paid',
  //     // version: { $first: { $arrayElemAt: ['$userData.version', 0] } },
  //     // user_type: { $first: { $arrayElemAt: ['$userData.user_type', 0] } },
  //     // version:  '$magento_customer_id.version',
  //     // user_type:'$magento_customer_id.user_type',
  //     version:  '$userData.version',
  //     user_type:'$userData.user_type',
  //     // country: { $first: '$billing_address_id.country' },
  //     // state: { $first: '$billing_address_id.state' },
  //     country: {
       
  //         $cond: {
  //           if: { $eq: [{ $type: '$billing_address_id.country' }, 'string'] },
  //           then: { $toString: '$billing_address_id.country' },
  //           else: 'unknown'
  //         }
  
  //     },
  //     // state: { $first:'$billing_address.state' },
  //     state: {
     
  //         $cond: {
  //           if: { $eq: [{ $type: '$billing_address_id.state' }, 'string'] },
  //           then: { $toString: '$billing_address_id.state' },
  //           else: 'unknown'
  //         }
      
  //     },
  //     refund_amount: '$base_total_refunded',
  //     vendor_payment:  '$order_vendor_price',
  //     DeliveryDate: '$deliverydate',
  //     qty:'$total_qty_ordered',
  //   }
  // },
  {$group:{
    _id:'$_id',
    // user_id:{$first:'$userData'},
    total_payment: {$first:'$base_total_paid'},
    version: { $first: { $arrayElemAt: ['$userData.version', 0] } },
    user_type: { $first: { $arrayElemAt: ['$userData.user_type', 0] } },
    // version:  '$magento_customer_id.version',
    // user_type:'$magento_customer_id.user_type',
    // version:  {$first:'$userData.version'},
    // user_type:{$first:'$userData.user_type'},
    // country: { $first: '$billing_address_id.country' },
    // state: { $first: '$billing_address_id.state' },
    country: {$first:{
     
        $cond: {
          if: { $eq: [{ $type: '$billing_address_id.country' }, 'string'] },
          then: { $toString: '$billing_address_id.country' },
          else: 'unknown'
        }

    }
  },
    // state: { $first:'$billing_address.state' },
    state: {
      $first:{
   
        $cond: {
          if: { $eq: [{ $type: '$billing_address_id.state' }, 'string'] },
          then: { $toString: '$billing_address_id.state' },
          else: 'unknown'
        }
      }
    
    },
    refund_amount: {$first:'$base_total_refunded'},
    vendor_payment:  {$first:'$order_vendor_price'},
    DeliveryDate: {$first:'$deliverydate'},
    qty:{$first:'$total_qty_ordered'},
  }
},


    {$facet: 
    {
      Detail_month6: [
        {
          $match: {
            DeliveryDate: {
              $gte: month6,
              $lt: month5
            }
          }
        },
 

       { $group:{
      _id: null,
      total_payment: {$sum:'$total_payment'},
      // total_payment_of_new: {
      //   $sum: {
      //     $cond: {
      //       if: { $eq: ['$version', 'new'] },
      //       then: '$total_payment',
      //       else: 0,
      //     }
      //   }
      // },
      // total_payment_of_old: {
      //   $sum: {
      //     $cond: {
      //       if: { $eq: ['$version', 'old'] },
      //       then: '$total_payment',
      //       else: 0,
      //     }
      //   }
      // },
      total_payment_of_new: {
        $sum: {
          $cond: {
            if: { $eq: [{ $toLower: '$version' }, 'new'] },
            then: '$total_payment',
            else: 0,
          }
        }
      },
      total_payment_of_old: {
        $sum: {
          $cond: {
            if: { $eq: [{ $toLower: '$version' }, 'old'] },
            then: '$total_payment',
            else: 0,
          }
        }
      },
      total_payment_of_corporate: {
        $sum: {
          $cond: {
            if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
            then: '$total_payment',
            else: 0,
          }
        }
      },
      version: { $first: '$version'},
      userType: { $first: '$userType' },
      country: { $first: '$country' },
      state: { $first: '$state' },
      refund_amount: {$sum:'$refund_amount'},
      vendor_payment: { $sum: '$vendor_payment' },
      DeliveryDate: {$first:'$DeliveryDate'},
      qty:{$sum:'$qty'},



    }
  },
  {$addFields:{arpu: {
    $divide: ["$total_payment", "$qty"]
  },},
}

  ],
  Top3_country_month6: [
    {
      $match: {
        DeliveryDate: {
          $gte: month6,
          $lt: month5
        }
      }
    },

    {$group:{
      _id: '$country',
      total_payment: {$sum:'$total_payment'},
    }},
      {$sort:{total_payment:-1}},
      {$limit:3},
      {
        $addFields: {
          c: {
            $concat: [
              { $toString: '$total_payment' },
              ' (',
              '$_id',
              ')'
            ]
          },
      
        }
      }

     
  ],
  Top3_state_month6: [
    {
      $match: {
        DeliveryDate: {
          $gte: month6,
          $lt: month5
        }
      }
    },

    {$group:{
      _id:'$state',
      total_payment: {$sum:'$total_payment'},
    }},
      {$sort:{total_payment:-1}},
      {$limit:3},
      {
        $addFields: {
          s: {
            $concat: [
              { $toString: '$total_payment' },
              ' (',
              '$_id',
              ')'
            ]
          },
      
        }
      }

     
  ],

  Detail_month5: [
    {
      $match: {
        DeliveryDate: {
          $gte: month5,
          $lt: month4
        }
      }
    },


   { $group:{
  _id: null,
  total_payment: {$sum:'$total_payment'},

  total_payment_of_new: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'new'] },
        then: '$total_payment',
        else: 0,
      }
    }
  },
  total_payment_of_old: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'old'] },
        then: '$total_payment',
        else: 0,
      }
    }
  },
  total_payment_of_corporate: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
        then: '$total_payment',
        else: 0,
      }
    }
  },
  version: { $first: '$version'},
  userType: { $first: '$userType' },
  country: { $first: '$country' },
  state: { $first: '$state' },
  refund_amount: {$sum:'$refund_amount'},
  vendor_payment: { $sum: '$vendor_payment' },
  DeliveryDate: {$first:'$DeliveryDate'},
  qty:{$sum:'$qty'},



}
},
{$addFields:{arpu: {
$divide: ["$total_payment", "$qty"]
},},
}

],
Top3_country_month5: [
{
  $match: {
    DeliveryDate: {
      $gte: month5,
      $lt: month4
    }
  }
},

{$group:{
  _id:  '$country',
  total_payment: {$sum:'$total_payment'},
}},
  {$sort:{total_payment:-1}},
  {$limit:3},
  {
    $addFields: {
      c: {
        $concat: [
          { $toString: '$total_payment' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }

 
],
Top3_state_month5: [
{
  $match: {
    DeliveryDate: {
      $gte: month5,
      $lt: month4
    }
  }
},

{$group:{
  _id: '$state',
  total_payment: {$sum:'$total_payment'},
}},
  {$sort:{total_payment:-1}},
  {$limit:3},
  {
    $addFields: {
      s: {
        $concat: [
          { $toString: '$total_payment' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }

 
],

Detail_month4: [
  {
    $match: {
      DeliveryDate: {
        $gte: month4,
        $lt: month3
      }
    }
  },


 { $group:{
_id: null,
total_payment: {$sum:'$total_payment'},

total_payment_of_new: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'new'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_old: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'old'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_corporate: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
version: { $first: '$version'},
userType: { $first: '$userType' },
country: { $first: '$country' },
state: { $first: '$state' },
refund_amount: {$sum:'$refund_amount'},
vendor_payment: { $sum: '$vendor_payment' },
DeliveryDate: {$first:'$DeliveryDate'},
qty:{$sum:'$qty'},



}
},
{$addFields:{arpu: {
$divide: ["$total_payment", "$qty"]
},},
}

],
Top3_country_month4: [
{
$match: {
  DeliveryDate: {
    $gte: month4,
    $lt: month3
  }
}
},

{$group:{
_id:  '$country',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    c: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Top3_state_month4: [
{
$match: {
  DeliveryDate: {
    $gte: month4,
    $lt: month3
  }
}
},

{$group:{
_id: '$state',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    s: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],

Detail_month3: [
  {
    $match: {
      DeliveryDate: {
        $gte: month3,
        $lt: month2
      }
    }
  },


 { $group:{
_id: null,
total_payment: {$sum:'$total_payment'},

total_payment_of_new: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'new'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_old: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'old'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_corporate: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
version: { $first: '$version'},
userType: { $first: '$userType' },
country: { $first: '$country' },
state: { $first: '$state' },
refund_amount: {$sum:'$refund_amount'},
vendor_payment: { $sum: '$vendor_payment' },
DeliveryDate: {$first:'$DeliveryDate'},
qty:{$sum:'$qty'},



}
},
{$addFields:{arpu: {
$divide: ["$total_payment", "$qty"]
},},
}

],
Top3_country_month3: [
{
$match: {
  DeliveryDate: {
    $gte: month3,
    $lt: month2
  }
}
},

{$group:{
_id:  '$country',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    c: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Top3_state_month3: [
{
$match: {
  DeliveryDate: {
    $gte: month3,
    $lt: month2
  }
}
},

{$group:{
_id: '$state',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    s: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Detail_month2: [
  {
    $match: {
      DeliveryDate: {
        $gte: month2,
        $lt: month1
      }
    }
  },


 { $group:{
_id: null,
total_payment: {$sum:'$total_payment'},

total_payment_of_new: {
  $sum: {
    $cond: {
      if: { $ne: [{ $toLower: '$version' }, 'old'] },
      then: '$total_payment',
      else: 0,
    }
  }
},

total_payment_of_old: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'old'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_corporate: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
version: { $first: '$version'},
userType: { $first: '$userType' },
country: { $first: '$country' },
state: { $first: '$state' },
refund_amount: {$sum:'$refund_amount'},
vendor_payment: { $sum: '$vendor_payment' },
DeliveryDate: {$first:'$DeliveryDate'},
qty:{$sum:'$qty'},



}
},
{$addFields:{arpu: {
$divide: ["$total_payment", "$qty"]
},},
}

],
Top3_country_month2: [
{
$match: {
  DeliveryDate: {
    $gte: month2,
    $lt: month1
  }
}
},

{$group:{
_id:  '$country',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    c: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Top3_state_month2: [
{
$match: {
  DeliveryDate: {
    $gte: month2,
    $lt: month1
  }
}
},

{$group:{
_id:  '$state',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    s: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Detail_month1: [
  {
    $match: {
      DeliveryDate: {
        $gte: month1,
        $lt: month
      }
    }
  },


 { $group:{
_id: null,
total_payment: {$sum:'$total_payment'},

total_payment_of_new: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'new'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_old: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'old'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
total_payment_of_corporate: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
      then: '$total_payment',
      else: 0,
    }
  }
},
version: { $first: '$version'},
userType: { $first: '$userType' },
country: { $first: '$country' },
state: { $first: '$state' },
refund_amount: {$sum:'$refund_amount'},
vendor_payment: { $sum: '$vendor_payment' },
DeliveryDate: {$first:'$DeliveryDate'},
qty:{$sum:'$qty'},



}
},
{$addFields:{arpu: {
$divide: ["$total_payment", "$qty"]
},},
}

],
Top3_country_month1: [
{
$match: {
  DeliveryDate: {
    $gte: month1,
    $lt: month
  }
}
},

{$group:{
_id: '$country',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
  {
    $addFields: {
      c: {
        $concat: [
          { $toString: '$total_payment' },
          ' (',
          '$_id',
          ')'
        ]
      },

    }
  }



],
Top3_state_month1: [
{
$match: {
  DeliveryDate: {
    $gte: month1,
    $lt: month
  }
}
},

{$group:{
_id:  '$state',
total_payment: {$sum:'$total_payment'},
}},
{$sort:{total_payment:-1}},
{$limit:3},
{
  $addFields: {
    s: {
      $concat: [
        { $toString: '$total_payment' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
  Detail_month: [
    {
      $match: {
        DeliveryDate: {
          $gte: month,
        }
      }
    },
     

    { $group:{
      _id: null,
      total_payment: {$sum:'$total_payment'},
      total_payment_of_new: {
        $sum: {
          $cond: {
            if: { $ne: [{ $toLower: '$version' }, 'old'] },
            then: '$total_payment',
            else: 0,
          }
        }
      },
      total_payment_of_old: {
        $sum: {
          $cond: {
            if: { $eq: [{ $toLower: '$version' }, 'old'] },
            then: '$total_payment',
            else: 0,
          }
        }
      },
      total_payment_of_corporate: {
        $sum: {
          $cond: {
            if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
            then: '$total_payment',
            else: 0,
          }
        }
      },
      version: { $first: '$version'},
      userType: { $first: '$userType' },
      country: { $first: '$country' },
      state: { $first: '$state' },
      refund_amount: {$sum:'$refund_amount'},
      vendor_payment: { $sum: '$vendor_payment' },
      DeliveryDate: {$first:'$DeliveryDate'},
      qty:{$sum:'$qty'},

          }
        },
        {$addFields:{arpu: {
          $divide: ["$total_payment", "$qty"]
        },},
      },

      ],
      Top3_country_month: [
        {
          $match: {
            DeliveryDate: {
              $gte: month,
            }
          }
        },
        {$group:{
          _id:  '$country',
        
          total_payment: {$sum:'$total_payment'},
        }},
          {$sort:{total_payment:-1}},
          {$limit:3},
          {
            $addFields: {
              c: {
                $concat: [
                  { $toString: '$total_payment' },
                  ' (',
                  '$_id',
                  ')'
                ]
              },

            }
          }

         
      ],
      Top3_state_month: [
        {
          $match: {
            DeliveryDate: {
              $gte: month,
            }
          }
        },
        {$group:{
          _id: '$state'
        ,
          total_payment: {$sum:'$total_payment'},
        }},
          {$sort:{total_payment:-1}},
          {$limit:3},
          {
            $addFields: {
              s: {
                $concat: [
                  { $toString: '$total_payment' },
                  ' (',
                  '$_id',
                  ')'
                ]
              },

            }
          }

         
      ],


  },

},
{
  $project:{
    revenue_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_payment", 0] }, 0] },
    revenue_from_new_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_payment_of_corporate", 0] }, 0] },
    refund_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.refund_amount", 0] }, 0] },
    vendor_payment_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.vendor_payment", 0] }, 0] },
    arpu_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.arpu", 0] }, 0] },
    top3_country_of_month:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month.c", 2] }, ''] },
    ]},
    top3_state_of_month:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month.s", 2] }, ''] },
    ]},
    //month1
    revenue_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_payment", 0] }, 0] },
    revenue_from_new_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_payment_of_corporate", 0] }, 0] },
    refund_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.refund_amount", 0] }, 0] },
    vendor_payment_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.vendor_payment", 0] }, 0] },
    arpu_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.arpu", 0] }, 0] },
    top3_country_of_month1:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month1.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month1.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month1.c", 2] }, ''] },
    ]},
    top3_state_of_month1:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month1.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month1.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month1.s", 2] }, ''] },
    ]},

    //month2
    revenue_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_payment", 0] }, 0] },
    revenue_from_new_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_payment_of_corporate", 0] }, 0] },
    refund_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.refund_amount", 0] }, 0] },
    vendor_payment_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.vendor_payment", 0] }, 0] },
    arpu_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.arpu", 0] }, 0] },
    top3_country_of_month2:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month2.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month2.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month2.c", 2] }, ''] },
    ]},
    top3_state_of_month2:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month2.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month2.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month2.s", 2] }, ''] },
    ]},

    //month3
    revenue_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_payment", 0] }, 0] },
    revenue_from_new_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_payment_of_corporate", 0] }, 0] },
    refund_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.refund_amount", 0] }, 0] },
    vendor_payment_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.vendor_payment", 0] }, 0] },
    arpu_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.arpu", 0] }, 0] },
    top3_country_of_month3:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month3.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month3.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month3.c", 2] }, ''] },
    ]},
    top3_state_of_month3:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month3.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month3.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month3.s", 2] }, ''] },
    ]},

    //month3
    revenue_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_payment", 0] }, 0] },
    revenue_from_new_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_payment_of_corporate", 0] }, 0] },
    refund_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.refund_amount", 0] }, 0] },
    vendor_payment_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.vendor_payment", 0] }, 0] },
    arpu_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.arpu", 0] }, 0] },
    top3_country_of_month4:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month4.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month4.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month4.c", 2] }, ''] },
    ]},
    top3_state_of_month4:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month4.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month4.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month4.s", 2] }, ''] },
    ]},

    //month5
    revenue_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_payment", 0] }, 0] },
    revenue_from_new_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_payment_of_corporate", 0] }, 0] },
    refund_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.refund_amount", 0] }, 0] },
    vendor_payment_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.vendor_payment", 0] }, 0] },
    arpu_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.arpu", 0] }, 0] },
    top3_country_of_month5:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month5.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month5.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month5.c", 2] }, ''] },
    ]},
    top3_state_of_month5:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month5.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month5.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month5.s", 2] }, ''] },
    ]},

    //month6
    revenue_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_payment", 0] }, 0] },
    revenue_from_new_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_payment_of_new", 0] }, 0] },
    revenue_from_old_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_payment_of_old", 0] }, 0] },
    revenue_from_corporate_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_payment_of_corporate", 0] }, 0] },
    refund_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.refund_amount", 0] }, 0] },
    vendor_payment_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.vendor_payment", 0] }, 0] },
    arpu_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.arpu", 0] }, 0] },
    top3_country_of_month6:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month6.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month6.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month6.c", 2] }, ''] },
    ]},
    top3_state_of_month6:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month6.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month6.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month6.s", 2] }, ''] },
    ]},
    

  }
}

  ],{ allowDiskUse: true });
  return res.status(200).json({data,magento_data});

  }catch(err){
    return res.status(500).json({message:err.message, error:'error'});
  }

// const vata = await bookingDataBase.find({}).populate('user_id')

 
};

module.exports.Orders = async function (req, res) {
  // let today = moment.utc(new Date());

  // let todayMonth = today.format("MM");
  // let todayYear = today.format("YYYY");
  // let monthStart = `${todayYear}-${todayMonth}-01`;
  // monthStart = new Date( monthStart + "T00:00:00.000+00:00");
  // const daysInMonth = moment.utc([todayYear, todayMonth-1]).daysInMonth();
  // let monthEnd = `${todayYear}-${todayMonth}-${daysInMonth}`;
  // monthEnd = new Date( monthEnd + "T00:00:00.000+00:00");

  let month6 = new Date(); 
  month6.setMonth(month6.getMonth() - 6);
  month6.setDate(1); // Set the day of the month to 1


  let month5 = new Date();
  month5.setMonth(month5.getMonth() - 5);
  month5.setDate(1); // Set the day of the month to 1

  let month4 = new Date();
  month4.setMonth(month4.getMonth() - 4);
  month4.setDate(1); // Set the day of the month to 1
  
  let month3 = new Date();
  month3.setMonth(month3.getMonth() - 3);
  month3.setDate(1); // Set the day of the month to 1

  let month2 = new Date();
  month2.setMonth(month2.getMonth() - 2);
  month2.setDate(1); // Set the day of the month to 1
  let month1 = new Date();
  month1.setMonth(month1.getMonth() - 1);
  month1.setDate(1); // Set the day of the month to 1

  console.log(month2,month1)
  
  let month = new Date();
  month.setMonth(month.getMonth());
  month.setDate(1); // Set the day of the month to 1


  try{
    const data = await bookingDataBase.aggregate([
      { $match: {payment:{$ne:'Failed'}, DeliveryDate: {$gte: month6}} },
  
      
      {
        $lookup: {
          from: 'users',
          localField: 'user_id',
          foreignField: '_id',
          as: 'userData',
        },
      },
       {$group:{
          _id:'$_id',
          user_id:{$first:'$userData'},
          version: { $first: { $arrayElemAt: ['$userData.version', 0] } },
          user_type: { $first: { $arrayElemAt: ['$userData.user_type', 0] } },
          // country: { $first: '$billing_address.country' },
          // state: { $first: '$billing_address.state' },
          country: {
            $first:{
            $cond: {
              if: { $eq: [{ $type: '$billing_address.country' }, 'string'] },
              then: { $toString: '$billing_address.country' },
              else: 'unknown'
            }
          }
    
        },
        // state: { $first:'$billing_address.state' },
        state: {
          $first:{
            $cond: {
              if: { $eq: [{ $type: '$billing_address.state' }, 'string'] },
              then: { $toString: '$billing_address.state' },
              else: 'unknown'
            }
          }
        },
          DeliveryDate: {$first:'$DeliveryDate'},
        }
  
    },
  
      {$facet: 
      {
        Detail_month6: [
          {
            $match: {
              DeliveryDate: {
                $gte: month6,
                $lt: month5
              }
            }
          },
   
  
         { $group:{
        _id: null,
        count: {$sum:1},
  
        total_order_of_new: {
          $sum: {
            $cond: {
              if: { $eq: [{ $toLower: '$version' }, 'new'] },
              then: 1,//'$count',
              else: 0,
            }
          }
        },
        total_order_of_old: {
          $sum: {
            $cond: {
              if: { $eq: [{ $toLower: '$version' }, 'old'] },
              then: 1,//'$count',
              else: 0,
            }
          }
        },
        total_order_of_corporate: {
          $sum: {
            $cond: {
              if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
              then: 1,//'$count',
              else: 0,
            }
          }
        },
        version: { $first: '$version'},
        userType: { $first: '$userType' },
        country: { $first: '$country' },
        state: { $first: '$state' },
        DeliveryDate: {$first:'$DeliveryDate'},
  
  
  
      }
    },
  
  
    ],
    Top3_country_month6: [
      {
        $match: {
          DeliveryDate: {
            $gte: month6,
            $lt: month5
          }
        }
      },
  
      {$group:{
        _id: '$country',
        count: {$sum:1},
      }},
        {$sort:{count:-1}},
        {$limit:3},
        {
          $addFields: {
            c: {
              $concat: [
                { $toString: '$count' },
                ' (',
                '$_id',
                ')'
              ]
            },
        
          }
        }
  
       
    ],
    Top3_state_month6: [
      {
        $match: {
          DeliveryDate: {
            $gte: month6,
            $lt: month5
          }
        }
      },
  
      {$group:{
        _id:'$state',
        count: {$sum:1},
      }},
        {$sort:{count:-1}},
        {$limit:3},
        {
          $addFields: {
            s: {
              $concat: [
                { $toString: '$count' },
                ' (',
                '$_id',
                ')'
              ]
            },
        
          }
        }
  
       
    ],
  
    Detail_month5: [
      {
        $match: {
          DeliveryDate: {
            $gte: month5,
            $lt: month4
          }
        }
      },
  
  
     { $group:{
    _id: null,
    count: {$sum:1},
  
    total_order_of_new: {
      $sum: {
        $cond: {
          if: { $eq: [{ $toLower: '$version' }, 'new'] },
          then: 1,//'$count',
          else: 0,
        }
      }
    },
    total_order_of_old: {
      $sum: {
        $cond: {
          if: { $eq: [{ $toLower: '$version' }, 'old'] },
          then: 1,//'$count',
          else: 0,
        }
      }
    },
    total_order_of_corporate: {
      $sum: {
        $cond: {
          if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
          then: 1,//'$count',
          else: 0,
        }
      }
    },
    version: { $first: '$version'},
    userType: { $first: '$userType' },
    country: { $first: '$country' },
    state: { $first: '$state' },
    DeliveryDate: {$first:'$DeliveryDate'},
  
  
  
  }
  },
  
  
  ],
  Top3_country_month5: [
  {
    $match: {
      DeliveryDate: {
        $gte: month5,
        $lt: month4
      }
    }
  },
  
  {$group:{
    _id: '$country',
    count: {$sum:1},
  }},
    {$sort:{count:-1}},
    {$limit:3},
    {
      $addFields: {
        c: {
          $concat: [
            { $toString: '$count' },
            ' (',
            '$_id',
            ')'
          ]
        },
    
      }
    }
  
   
  ],
  Top3_state_month5: [
  {
    $match: {
      DeliveryDate: {
        $gte: month5,
        $lt: month4
      }
    }
  },
  
  {$group:{
    _id:'$state',
    count: {$sum:1},
  }},
    {$sort:{count:-1}},
    {$limit:3},
    {
      $addFields: {
        s: {
          $concat: [
            { $toString: '$count' },
            ' (',
            '$_id',
            ')'
          ]
        },
    
      }
    }
  
   
  ],
  Detail_month4: [
    {
      $match: {
        DeliveryDate: {
          $gte: month4,
          $lt: month3
        }
      }
    },
  
  
   { $group:{
  _id: null,
  count: {$sum:1},
  
  total_order_of_new: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'new'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  total_order_of_old: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'old'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  total_order_of_corporate: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  version: { $first: '$version'},
  userType: { $first: '$userType' },
  country: { $first: '$country' },
  state: { $first: '$state' },
  DeliveryDate: {$first:'$DeliveryDate'},
  
  
  
  }
  },
  
  
  ],
  Top3_country_month4: [
  {
  $match: {
    DeliveryDate: {
      $gte: month4,
      $lt: month3
    }
  }
  },
  
  {$group:{
  _id: '$country',
  count: {$sum:1},
  }},
  {$sort:{count:-1}},
  {$limit:3},
  {
    $addFields: {
      c: {
        $concat: [
          { $toString: '$count' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }
  
  
  ],
  Top3_state_month4: [
  {
  $match: {
    DeliveryDate: {
      $gte: month4,
      $lt: month3
    }
  }
  },
  
  {$group:{
  _id:'$state',
  count: {$sum:1},
  }},
  {$sort:{count:-1}},
  {$limit:3},
  {
    $addFields: {
      s: {
        $concat: [
          { $toString: '$count' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }
  
  
  ],
  Detail_month3: [
    {
      $match: {
        DeliveryDate: {
          $gte: month3,
          $lt: month2
        }
      }
    },
  
  
   { $group:{
  _id: null,
  count: {$sum:1},
  
  total_order_of_new: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'new'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  total_order_of_old: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'old'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  total_order_of_corporate: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  version: { $first: '$version'},
  userType: { $first: '$userType' },
  country: { $first: '$country' },
  state: { $first: '$state' },
  DeliveryDate: {$first:'$DeliveryDate'},
  
  
  
  }
  },
  
  
  ],
  Top3_country_month3: [
  {
  $match: {
    DeliveryDate: {
      $gte: month3,
      $lt: month2
    }
  }
  },
  
  {$group:{
  _id: '$country',
  count: {$sum:1},
  }},
  {$sort:{count:-1}},
  {$limit:3},
  {
    $addFields: {
      c: {
        $concat: [
          { $toString: '$count' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }
  
  
  ],
  Top3_state_month3: [
  {
  $match: {
    DeliveryDate: {
      $gte: month3,
      $lt: month2
    }
  }
  },
  
  {$group:{
  _id:'$state',
  count: {$sum:1},
  }},
  {$sort:{count:-1}},
  {$limit:3},
  {
    $addFields: {
      s: {
        $concat: [
          { $toString: '$count' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }
  
  
  ],
  Detail_month2: [
    {
      $match: {
        DeliveryDate: {
          $gte: month2,
          $lt: month1
        }
      }
    },
  
  
   { $group:{
  _id: null,
  count: {$sum:1},
  
  total_order_of_new: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'new'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  total_order_of_old: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'old'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  total_order_of_corporate: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  version: { $first: '$version'},
  userType: { $first: '$userType' },
  country: { $first: '$country' },
  state: { $first: '$state' },
  DeliveryDate: {$first:'$DeliveryDate'},
  
  
  
  }
  },
  
  
  ],
  Top3_country_month2: [
  {
  $match: {
    DeliveryDate: {
      $gte: month2,
      $lt: month1
    }
  }
  },
  
  {$group:{
  _id: '$country',
  count: {$sum:1},
  }},
  {$sort:{count:-1}},
  {$limit:3},
  {
    $addFields: {
      c: {
        $concat: [
          { $toString: '$count' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }
  
  
  ],
  Top3_state_month2: [
  {
  $match: {
    DeliveryDate: {
      $gte: month2,
      $lt: month1
    }
  }
  },
  
  {$group:{
  _id:'$state',
  count: {$sum:1},
  }},
  {$sort:{count:-1}},
  {$limit:3},
  {
    $addFields: {
      s: {
        $concat: [
          { $toString: '$count' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }
  
  
  ],
  Detail_month1: [
    {
      $match: {
        DeliveryDate: {
          $gte: month1,
          $lt: month
        }
      }
    },
  
  
   { $group:{
  _id: null,
  count: {$sum:1},
  
  total_order_of_new: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'new'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  total_order_of_old: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'old'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  total_order_of_corporate: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  version: { $first: '$version'},
  userType: { $first: '$userType' },
  country: { $first: '$country' },
  state: { $first: '$state' },
  DeliveryDate: {$first:'$DeliveryDate'},
  
  
  
  }
  },
  
  
  ],
  Top3_country_month1: [
  {
  $match: {
    DeliveryDate: {
      $gte: month1,
      $lt: month
    }
  }
  },
  
  {$group:{
  _id: '$country',
  count: {$sum:1},
  }},
  {$sort:{count:-1}},
  {$limit:3},
  {
    $addFields: {
      c: {
        $concat: [
          { $toString: '$count' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }
  
  
  ],
  Top3_state_month1: [
  {
  $match: {
    DeliveryDate: {
      $gte: month1,
      $lt: month
    }
  }
  },
  
  {$group:{
  _id:'$state',
  count: {$sum:1},
  }},
  {$sort:{count:-1}},
  {$limit:3},
  {
    $addFields: {
      s: {
        $concat: [
          { $toString: '$count' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }
  
  
  ],
  
  Detail_month: [
    {
      $match: {
        DeliveryDate: {
          $gte: month
        }
      }
    },
  
  
   { $group:{
  _id: null,
  count: {$sum:1},
  
  total_order_of_new: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'new'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  total_order_of_old: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'old'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  total_order_of_corporate: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  version: { $first: '$version'},
  userType: { $first: '$userType' },
  country: { $first: '$country' },
  state: { $first: '$state' },
  DeliveryDate: {$first:'$DeliveryDate'},
  
  
  
  }
  },
  
  
  ],
  Top3_country_month: [
  {
  $match: {
    DeliveryDate: {
      $gte: month
    }
  }
  },
  
  {$group:{
  _id: '$country',
  count: {$sum:1},
  }},
  {$sort:{count:-1}},
  {$limit:3},
  {
    $addFields: {
      c: {
        $concat: [
          { $toString: '$count' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }
  
  
  ],
  Top3_state_month: [
  {
  $match: {
    DeliveryDate: {
      $gte: month
    }
  }
  },
  
  {$group:{
  _id:'$state',
  count: {$sum:1},
  }},
  {$sort:{count:-1}},
  {$limit:3},
  {
    $addFields: {
      s: {
        $concat: [
          { $toString: '$count' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }
  
  
  ],
  
  
    },
  
  },
  {
    $project:{
  
        //month
        orders_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.count", 0] }, 0] },
        orders_from_new_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_order_of_new", 0] }, 0] },
        orders_from_old_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_order_of_old", 0] }, 0] },
        orders_from_corporate_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_order_of_corporate", 0] }, 0] },
        top3_country_of_month:  {  $concat: [
          { $ifNull: [{ $arrayElemAt: ["$Top3_country_month.c", 0] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_country_month.c", 1] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_country_month.c", 2] }, ''] },
        ]},
        top3_state_of_month:  {  $concat: [
          { $ifNull: [{ $arrayElemAt: ["$Top3_state_month.s", 0] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_state_month.s", 1] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_state_month.s", 2] }, ''] },
        ]},
        //month1
        orders_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.count", 0] }, 0] },
        orders_from_new_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_order_of_new", 0] }, 0] },
        orders_from_old_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_order_of_old", 0] }, 0] },
        orders_from_corporate_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_order_of_corporate", 0] }, 0] },
        top3_country_of_month1:  {  $concat: [
          { $ifNull: [{ $arrayElemAt: ["$Top3_country_month1.c", 0] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_country_month1.c", 1] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_country_month1.c", 2] }, ''] },
        ]},
        top3_state_of_month1:  {  $concat: [
          { $ifNull: [{ $arrayElemAt: ["$Top3_state_month1.s", 0] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_state_month1.s", 1] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_state_month1.s", 2] }, ''] },
        ]},
  
        //month2
        orders_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.count", 0] }, 0] },
        orders_from_new_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_order_of_new", 0] }, 0] },
        orders_from_old_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_order_of_old", 0] }, 0] },
        orders_from_corporate_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_order_of_corporate", 0] }, 0] },
        top3_country_of_month2:  {  $concat: [
          { $ifNull: [{ $arrayElemAt: ["$Top3_country_month2.c", 0] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_country_month2.c", 1] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_country_month2.c", 2] }, ''] },
        ]},
        top3_state_of_month2:  {  $concat: [
          { $ifNull: [{ $arrayElemAt: ["$Top3_state_month2.s", 0] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_state_month2.s", 1] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_state_month2.s", 2] }, ''] },
        ]},
        //month3
        orders_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.count", 0] }, 0] },
        orders_from_new_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_order_of_new", 0] }, 0] },
        orders_from_old_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_order_of_old", 0] }, 0] },
        orders_from_corporate_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_order_of_corporate", 0] }, 0] },
        top3_country_of_month3:  {  $concat: [
          { $ifNull: [{ $arrayElemAt: ["$Top3_country_month3.c", 0] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_country_month3.c", 1] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_country_month3.c", 2] }, ''] },
        ]},
        top3_state_of_month3:  {  $concat: [
          { $ifNull: [{ $arrayElemAt: ["$Top3_state_month3.s", 0] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_state_month3.s", 1] }, ''] },
          ' ,',
          { $ifNull: [{ $arrayElemAt: ["$Top3_state_month3.s", 2] }, ''] },
        ]},
  
      //month4
      orders_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.count", 0] }, 0] },
      orders_from_new_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_order_of_new", 0] }, 0] },
      orders_from_old_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_order_of_old", 0] }, 0] },
      orders_from_corporate_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_order_of_corporate", 0] }, 0] },
      top3_country_of_month4:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month4.c", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month4.c", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month4.c", 2] }, ''] },
      ]},
      top3_state_of_month4:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month4.s", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month4.s", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month4.s", 2] }, ''] },
      ]},
  
      //month5
      orders_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.count", 0] }, 0] },
      orders_from_new_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_order_of_new", 0] }, 0] },
      orders_from_old_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_order_of_old", 0] }, 0] },
      orders_from_corporate_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_order_of_corporate", 0] }, 0] },
      top3_country_of_month5:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month5.c", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month5.c", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month5.c", 2] }, ''] },
      ]},
      top3_state_of_month5:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month5.s", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month5.s", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month5.s", 2] }, ''] },
      ]},
  
      //month6
      orders_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.count", 0] }, 0] },
      orders_from_new_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_order_of_new", 0] }, 0] },
      orders_from_old_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_order_of_old", 0] }, 0] },
      orders_from_corporate_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_order_of_corporate", 0] }, 0] },
      top3_country_of_month6:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month6.c", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month6.c", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month6.c", 2] }, ''] },
      ]},
      top3_state_of_month6:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month6.s", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month6.s", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month6.s", 2] }, ''] },
      ]},
      
  
    }
  }
  
    ]);


  const magento_data = await magentoBookingDataBase.aggregate([
    { $match: {order_status:{$ne:'canceled'},deliverydate: {$gte: month6}}},

    
    {
      $lookup: {
        from: 'users',
        localField: 'customer_id',
        foreignField: 'magento_customer_id',
        as: 'userData',
      },
    },
  //    {$addFields:{
  //       _id:'$_id',
  //       // user_id:{$first:'$userData'},
  //       version: { $arrayElemAt: ['$userData.version', 0] },
  //       user_type: { $arrayElemAt: ['$userData.user_type', 0] },
  //       // country: { $first: '$billing_address.country' },
  //       // state: { $first: '$billing_address.state' },
  //       country: {
       
  //         $cond: {
  //           if: { $eq: [{ $type: '$billing_address_id.country' }, 'string'] },
  //           then: { $toString: '$billing_address_id.country' },
  //           else: 'unknown'
  //         }
  
  //     },
  //     // state: { $first:'$billing_address.state' },
  //     state: {
     
  //         $cond: {
  //           if: { $eq: [{ $type: '$billing_address_id.state' }, 'string'] },
  //           then: { $toString: '$billing_address_id.state' },
  //           else: 'unknown'
  //         }
      
  //     },
  //       DeliveryDate: '$deliverydate',
  //     }

  // },
  {$group:{
    _id:'$_id',
    // user_id:{$first:'$userData'},
    version: {$first:{ $arrayElemAt: ['$userData.version', 0] }},
    user_type: {$first:{ $arrayElemAt: ['$userData.user_type', 0] }},
    // country: { $first: '$billing_address.country' },
    // state: { $first: '$billing_address.state' },
    country: {$first:{
   
      $cond: {
        if: { $eq: [{ $type: '$billing_address_id.country' }, 'string'] },
        then: { $toString: '$billing_address_id.country' },
        else: 'unknown'
      }
    }

  },
  // state: { $first:'$billing_address.state' },
  state: {$first:{
 
      $cond: {
        if: { $eq: [{ $type: '$billing_address_id.state' }, 'string'] },
        then: { $toString: '$billing_address_id.state' },
        else: 'unknown'
      }
    }
  
  },
    DeliveryDate: {$first:'$deliverydate'},
  }

},

    {$facet: 
    {
      Detail_month6: [
        {
          $match: {
            DeliveryDate: {
              $gte: month6,
              $lt: month5
            }
          }
        },
 

       { $group:{
      _id: null,
      count: {$sum:1},

      total_order_of_new: {
        $sum: {
          $cond: {
            if: { $eq: [{ $toLower: '$version' }, 'new'] },
            then: 1,//'$count',
            else: 0,
          }
        }
      },
      total_order_of_old: {
        $sum: {
          $cond: {
            if: { $eq: [{ $toLower: '$version' }, 'old'] },
            then: 1,//'$count',
            else: 0,
          }
        }
      },
      total_order_of_corporate: {
        $sum: {
          $cond: {
            if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
            then: 1,//'$count',
            else: 0,
          }
        }
      },
      version: { $first: '$version'},
      userType: { $first: '$userType' },
      country: { $first: '$country' },
      state: { $first: '$state' },
      DeliveryDate: {$first:'$DeliveryDate'},



    }
  },


  ],
  Top3_country_month6: [
    {
      $match: {
        DeliveryDate: {
          $gte: month6,
          $lt: month5
        }
      }
    },

    {$group:{
      _id: '$country',
      count: {$sum:1},
    }},
      {$sort:{count:-1}},
      {$limit:3},
      {
        $addFields: {
          c: {
            $concat: [
              { $toString: '$count' },
              ' (',
              '$_id',
              ')'
            ]
          },
      
        }
      }

     
  ],
  Top3_state_month6: [
    {
      $match: {
        DeliveryDate: {
          $gte: month6,
          $lt: month5
        }
      }
    },

    {$group:{
      _id:'$state',
      count: {$sum:1},
    }},
      {$sort:{count:-1}},
      {$limit:3},
      {
        $addFields: {
          s: {
            $concat: [
              { $toString: '$count' },
              ' (',
              '$_id',
              ')'
            ]
          },
      
        }
      }

     
  ],

  Detail_month5: [
    {
      $match: {
        DeliveryDate: {
          $gte: month5,
          $lt: month4
        }
      }
    },


   { $group:{
  _id: null,
  count: {$sum:1},

  total_order_of_new: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'new'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  total_order_of_old: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$version' }, 'old'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  total_order_of_corporate: {
    $sum: {
      $cond: {
        if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
        then: 1,//'$count',
        else: 0,
      }
    }
  },
  version: { $first: '$version'},
  userType: { $first: '$userType' },
  country: { $first: '$country' },
  state: { $first: '$state' },
  DeliveryDate: {$first:'$DeliveryDate'},



}
},


],
Top3_country_month5: [
{
  $match: {
    DeliveryDate: {
      $gte: month5,
      $lt: month4
    }
  }
},

{$group:{
  _id: '$country',
  count: {$sum:1},
}},
  {$sort:{count:-1}},
  {$limit:3},
  {
    $addFields: {
      c: {
        $concat: [
          { $toString: '$count' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }

 
],
Top3_state_month5: [
{
  $match: {
    DeliveryDate: {
      $gte: month5,
      $lt: month4
    }
  }
},

{$group:{
  _id:'$state',
  count: {$sum:1},
}},
  {$sort:{count:-1}},
  {$limit:3},
  {
    $addFields: {
      s: {
        $concat: [
          { $toString: '$count' },
          ' (',
          '$_id',
          ')'
        ]
      },
  
    }
  }

 
],
Detail_month4: [
  {
    $match: {
      DeliveryDate: {
        $gte: month4,
        $lt: month3
      }
    }
  },


 { $group:{
_id: null,
count: {$sum:1},

total_order_of_new: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'new'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
total_order_of_old: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'old'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
total_order_of_corporate: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
version: { $first: '$version'},
userType: { $first: '$userType' },
country: { $first: '$country' },
state: { $first: '$state' },
DeliveryDate: {$first:'$DeliveryDate'},



}
},


],
Top3_country_month4: [
{
$match: {
  DeliveryDate: {
    $gte: month4,
    $lt: month3
  }
}
},

{$group:{
_id: '$country',
count: {$sum:1},
}},
{$sort:{count:-1}},
{$limit:3},
{
  $addFields: {
    c: {
      $concat: [
        { $toString: '$count' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Top3_state_month4: [
{
$match: {
  DeliveryDate: {
    $gte: month4,
    $lt: month3
  }
}
},

{$group:{
_id:'$state',
count: {$sum:1},
}},
{$sort:{count:-1}},
{$limit:3},
{
  $addFields: {
    s: {
      $concat: [
        { $toString: '$count' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Detail_month3: [
  {
    $match: {
      DeliveryDate: {
        $gte: month3,
        $lt: month2
      }
    }
  },


 { $group:{
_id: null,
count: {$sum:1},

total_order_of_new: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'new'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
total_order_of_old: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'old'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
total_order_of_corporate: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
version: { $first: '$version'},
userType: { $first: '$userType' },
country: { $first: '$country' },
state: { $first: '$state' },
DeliveryDate: {$first:'$DeliveryDate'},



}
},


],
Top3_country_month3: [
{
$match: {
  DeliveryDate: {
    $gte: month3,
    $lt: month2
  }
}
},

{$group:{
_id: '$country',
count: {$sum:1},
}},
{$sort:{count:-1}},
{$limit:3},
{
  $addFields: {
    c: {
      $concat: [
        { $toString: '$count' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Top3_state_month3: [
{
$match: {
  DeliveryDate: {
    $gte: month3,
    $lt: month2
  }
}
},

{$group:{
_id:'$state',
count: {$sum:1},
}},
{$sort:{count:-1}},
{$limit:3},
{
  $addFields: {
    s: {
      $concat: [
        { $toString: '$count' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Detail_month2: [
  {
    $match: {
      DeliveryDate: {
        $gte: month2,
        $lt: month1
      }
    }
  },


 { $group:{
_id: null,
count: {$sum:1},

total_order_of_new: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'new'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
total_order_of_old: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'old'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
total_order_of_corporate: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
version: { $first: '$version'},
userType: { $first: '$userType' },
country: { $first: '$country' },
state: { $first: '$state' },
DeliveryDate: {$first:'$DeliveryDate'},



}
},


],
Top3_country_month2: [
{
$match: {
  DeliveryDate: {
    $gte: month2,
    $lt: month1
  }
}
},

{$group:{
_id: '$country',
count: {$sum:1},
}},
{$sort:{count:-1}},
{$limit:3},
{
  $addFields: {
    c: {
      $concat: [
        { $toString: '$count' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Top3_state_month2: [
{
$match: {
  DeliveryDate: {
    $gte: month2,
    $lt: month1
  }
}
},

{$group:{
_id:'$state',
count: {$sum:1},
}},
{$sort:{count:-1}},
{$limit:3},
{
  $addFields: {
    s: {
      $concat: [
        { $toString: '$count' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Detail_month1: [
  {
    $match: {
      DeliveryDate: {
        $gte: month1,
        $lt: month
      }
    }
  },


 { $group:{
_id: null,
count: {$sum:1},

total_order_of_new: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'new'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
total_order_of_old: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'old'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
total_order_of_corporate: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
version: { $first: '$version'},
userType: { $first: '$userType' },
country: { $first: '$country' },
state: { $first: '$state' },
DeliveryDate: {$first:'$DeliveryDate'},



}
},


],
Top3_country_month1: [
{
$match: {
  DeliveryDate: {
    $gte: month1,
    $lt: month
  }
}
},

{$group:{
_id: '$country',
count: {$sum:1},
}},
{$sort:{count:-1}},
{$limit:3},
{
  $addFields: {
    c: {
      $concat: [
        { $toString: '$count' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Top3_state_month1: [
{
$match: {
  DeliveryDate: {
    $gte: month1,
    $lt: month
  }
}
},

{$group:{
_id:'$state',
count: {$sum:1},
}},
{$sort:{count:-1}},
{$limit:3},
{
  $addFields: {
    s: {
      $concat: [
        { $toString: '$count' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],

Detail_month: [
  {
    $match: {
      DeliveryDate: {
        $gte: month
      }
    }
  },


 { $group:{
_id: null,
count: {$sum:1},

total_order_of_new: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'new'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
total_order_of_old: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$version' }, 'old'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
total_order_of_corporate: {
  $sum: {
    $cond: {
      if: { $eq: [{ $toLower: '$user_type' }, 'corporate'] },
      then: 1,//'$count',
      else: 0,
    }
  }
},
version: { $first: '$version'},
userType: { $first: '$userType' },
country: { $first: '$country' },
state: { $first: '$state' },
DeliveryDate: {$first:'$DeliveryDate'},



}
},


],
Top3_country_month: [
{
$match: {
  DeliveryDate: {
    $gte: month
  }
}
},

{$group:{
_id: '$country',
count: {$sum:1},
}},
{$sort:{count:-1}},
{$limit:3},
{
  $addFields: {
    c: {
      $concat: [
        { $toString: '$count' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],
Top3_state_month: [
{
$match: {
  DeliveryDate: {
    $gte: month
  }
}
},

{$group:{
_id:'$state',
count: {$sum:1},
}},
{$sort:{count:-1}},
{$limit:3},
{
  $addFields: {
    s: {
      $concat: [
        { $toString: '$count' },
        ' (',
        '$_id',
        ')'
      ]
    },

  }
}


],


  },

},
{
  $project:{

      //month
      orders_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.count", 0] }, 0] },
      orders_from_new_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_order_of_new", 0] }, 0] },
      orders_from_old_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_order_of_old", 0] }, 0] },
      orders_from_corporate_of_month: { $ifNull: [{ $arrayElemAt: ["$Detail_month.total_order_of_corporate", 0] }, 0] },
      top3_country_of_month:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month.c", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month.c", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month.c", 2] }, ''] },
      ]},
      top3_state_of_month:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month.s", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month.s", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month.s", 2] }, ''] },
      ]},
      //month1
      orders_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.count", 0] }, 0] },
      orders_from_new_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_order_of_new", 0] }, 0] },
      orders_from_old_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_order_of_old", 0] }, 0] },
      orders_from_corporate_of_month1: { $ifNull: [{ $arrayElemAt: ["$Detail_month1.total_order_of_corporate", 0] }, 0] },
      top3_country_of_month1:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month1.c", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month1.c", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month1.c", 2] }, ''] },
      ]},
      top3_state_of_month1:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month1.s", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month1.s", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month1.s", 2] }, ''] },
      ]},

      //month2
      orders_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.count", 0] }, 0] },
      orders_from_new_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_order_of_new", 0] }, 0] },
      orders_from_old_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_order_of_old", 0] }, 0] },
      orders_from_corporate_of_month2: { $ifNull: [{ $arrayElemAt: ["$Detail_month2.total_order_of_corporate", 0] }, 0] },
      top3_country_of_month2:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month2.c", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month2.c", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month2.c", 2] }, ''] },
      ]},
      top3_state_of_month2:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month2.s", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month2.s", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month2.s", 2] }, ''] },
      ]},
      //month3
      orders_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.count", 0] }, 0] },
      orders_from_new_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_order_of_new", 0] }, 0] },
      orders_from_old_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_order_of_old", 0] }, 0] },
      orders_from_corporate_of_month3: { $ifNull: [{ $arrayElemAt: ["$Detail_month3.total_order_of_corporate", 0] }, 0] },
      top3_country_of_month3:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month3.c", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month3.c", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_country_month3.c", 2] }, ''] },
      ]},
      top3_state_of_month3:  {  $concat: [
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month3.s", 0] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month3.s", 1] }, ''] },
        ' ,',
        { $ifNull: [{ $arrayElemAt: ["$Top3_state_month3.s", 2] }, ''] },
      ]},

    //month4
    orders_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.count", 0] }, 0] },
    orders_from_new_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_order_of_new", 0] }, 0] },
    orders_from_old_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_order_of_old", 0] }, 0] },
    orders_from_corporate_of_month4: { $ifNull: [{ $arrayElemAt: ["$Detail_month4.total_order_of_corporate", 0] }, 0] },
    top3_country_of_month4:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month4.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month4.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month4.c", 2] }, ''] },
    ]},
    top3_state_of_month4:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month4.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month4.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month4.s", 2] }, ''] },
    ]},

    //month5
    orders_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.count", 0] }, 0] },
    orders_from_new_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_order_of_new", 0] }, 0] },
    orders_from_old_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_order_of_old", 0] }, 0] },
    orders_from_corporate_of_month5: { $ifNull: [{ $arrayElemAt: ["$Detail_month5.total_order_of_corporate", 0] }, 0] },
    top3_country_of_month5:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month5.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month5.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month5.c", 2] }, ''] },
    ]},
    top3_state_of_month5:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month5.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month5.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month5.s", 2] }, ''] },
    ]},

    //month6
    orders_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.count", 0] }, 0] },
    orders_from_new_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_order_of_new", 0] }, 0] },
    orders_from_old_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_order_of_old", 0] }, 0] },
    orders_from_corporate_of_month6: { $ifNull: [{ $arrayElemAt: ["$Detail_month6.total_order_of_corporate", 0] }, 0] },
    top3_country_of_month6:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month6.c", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month6.c", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_country_month6.c", 2] }, ''] },
    ]},
    top3_state_of_month6:  {  $concat: [
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month6.s", 0] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month6.s", 1] }, ''] },
      ' ,',
      { $ifNull: [{ $arrayElemAt: ["$Top3_state_month6.s", 2] }, ''] },
    ]},
    

  }
}

  ]);

   
  return res.status(200).json({data,magento_data});
}catch(err){
  return res.status(500).json({message:err.message, data:'error'})
}
  // const vata = await bookingDataBase.find({}).populate('user_id')


};

module.exports.Tickets = async function(req, res){
  // Get the current date and time
const currentDate = new Date();
// Subtract 2 hours (2 * 60 minutes * 60 seconds * 1000 milliseconds)
const twoHoursAgo = new Date(currentDate.getTime() - 2 * 60 * 60 * 1000);
const fourHoursAgo = new Date(currentDate.getTime() - 4 * 60 * 60 * 1000);
const sixHoursAgo = new Date(currentDate.getTime() - 6 * 60 * 60 * 1000);
const yesterday = new Date(currentDate.getTime() - 24 * 60 * 60 * 1000);
// Set the time to 12:00:01 AM
yesterday.setHours(0, 0, 1, 0);

const today = new Date();
today.setHours(0, 0, 1, 0);

const data = await ticketsDataBase.aggregate([
  {$match:{created_at:{$gte:yesterday}}},
  {$facet:{
    lastTwoHours:[
      {$match:{created_at:{$gte:twoHoursAgo}}},
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          wip: {
            $sum: {
              $cond: [{ $eq: ["$status", "Wip"] }, 1, 0]
            }
          },
          check_now: {
            $sum: {
              $cond: [{ $eq: ["$status", "Check Now"] }, 1, 0]
            }
          },
          open: {
            $sum: {
              $cond: [{ $eq: ["$status", "Open"] }, 1, 0]
            }
          }
        }
      }

    
    ],
    TwoToFourHours:[
      {$match:{created_at:{$gte:fourHoursAgo,$lte:twoHoursAgo}}},
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          wip: {
            $sum: {
              $cond: [{ $eq: ["$status", "Wip"] }, 1, 0]
            }
          },
          check_now: {
            $sum: {
              $cond: [{ $eq: ["$status", "Check Now"] }, 1, 0]
            }
          },
          open: {
            $sum: {
              $cond: [{ $eq: ["$status", "Open"] }, 1, 0]
            }
          }
        }
      }

    ],
    FourToSixHours:[
      {$match:{created_at:{$gte:sixHoursAgo,$lte:fourHoursAgo}}},
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          wip: {
            $sum: {
              $cond: [{ $eq: ["$status", "Wip"] }, 1, 0]
            }
          },
          check_now: {
            $sum: {
              $cond: [{ $eq: ["$status", "Check Now"] }, 1, 0]
            }
          },
          open: {
            $sum: {
              $cond: [{ $eq: ["$status", "Open"] }, 1, 0]
            }
          }
        }
      }

    ],
    yesterday:[
      {$match:{created_at:{$gte:yesterday,$lte:today}}},
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          wip: {
            $sum: {
              $cond: [{ $eq: ["$status", "Wip"] }, 1, 0]
            }
          },
          check_now: {
            $sum: {
              $cond: [{ $eq: ["$status", "Check Now"] }, 1, 0]
            }
          },
          open: {
            $sum: {
              $cond: [{ $eq: ["$status", "Open"] }, 1, 0]
            }
          }
        }
      }

    ],

  }},
  {$project:{
    lastTwoHoursWip: { $ifNull: [{ $arrayElemAt: ["$lastTwoHours.wip", 0] }, 0] },
    lastTwoHoursCheckNow: { $ifNull: [{ $arrayElemAt: ["$lastTwoHours.check_now", 0] }, 0] },
    lastTwoHoursOpen: { $ifNull: [{ $arrayElemAt: ["$lastTwoHours.open", 0] }, 0] },

    TwoToFourHoursWip: { $ifNull: [{ $arrayElemAt: ["$TwoToFourHours.wip", 0] }, 0] },
    TwoToFourHoursCheckNow: { $ifNull: [{ $arrayElemAt: ["$TwoToFourHours.check_now", 0] }, 0] },
    TwoToFourHoursOpen: { $ifNull: [{ $arrayElemAt: ["$TwoToFourHours.open", 0] }, 0] },

    FourToSixHoursWip: { $ifNull: [{ $arrayElemAt: ["$FourToSixHours.wip", 0] }, 0] },
    FourToSixHoursCheckNow: { $ifNull: [{ $arrayElemAt: ["$FourToSixHours.check_now", 0] }, 0] },
    FourToSixHoursOpen: { $ifNull: [{ $arrayElemAt: ["$FourToSixHours.open", 0] }, 0] },

    yesterdayWip: { $ifNull: [{ $arrayElemAt: ["$yesterday.wip", 0] }, 0] },
    yesterdayCheckNow: { $ifNull: [{ $arrayElemAt: ["$yesterday.check_now", 0] }, 0] },
    yesterdayOpen: { $ifNull: [{ $arrayElemAt: ["$yesterday.open", 0] }, 0] },


  }}
]);
return res.status(200).json({
  data
})

}

module.exports.Complaints = async function(req, res){
  // Get the current date and time
const currentDate = new Date();
// Subtract 2 hours (2 * 60 minutes * 60 seconds * 1000 milliseconds)
const twoHoursAgo = new Date(currentDate.getTime() - 2 * 60 * 60 * 1000);
const fourHoursAgo = new Date(currentDate.getTime() - 4 * 60 * 60 * 1000);
const twelveHoursAgo = new Date(currentDate.getTime() - 12 * 60 * 60 * 1000);
const fourtyEightHoursAgo = new Date(currentDate.getTime() - 48 * 60 * 60 * 1000);

const dayThird = new Date(currentDate.getTime() - 72 * 60 * 60 * 1000);
// Set the time to 12:00:01 AM
dayThird.setHours(0, 0, 1, 0);

const daySecond = new Date(currentDate.getTime() - 48 * 60 * 60 * 1000);
daySecond.setHours(0, 0, 1, 0);

const data = await feedbackDatabase.aggregate([
  {$match:{created_at:{$gte:dayThird}}},
  {$facet:{
    lastTwoHours:[
      {$match:{created_at:{$gte:twoHoursAgo}}},
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          wip: {
            $sum: {
              $cond: [{ $eq: ["$status", "WIP"] }, 1, 0]
            }
          },
          open: {
            $sum: {
              $cond: [{ $eq: ["$status", "Open"] }, 1, 0]
            }
          },
          resolved: {
            $sum: {
              $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0]
            }
          },
          closed: {
            $sum: {
              $cond: [{ $eq: ["$status", "Closed"] }, 1, 0]
            }
          },
        }
      }

    
    ],
    fourToTwelveHours:[
      {$match:{created_at:{$gte:twelveHoursAgo,$lte:fourHoursAgo}}},
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          wip: {
            $sum: {
              $cond: [{ $eq: ["$status", "WIP"] }, 1, 0]
            }
          },
          open: {
            $sum: {
              $cond: [{ $eq: ["$status", "Open"] }, 1, 0]
            }
          },
          resolved: {
            $sum: {
              $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0]
            }
          },
          closed: {
            $sum: {
              $cond: [{ $eq: ["$status", "Closed"] }, 1, 0]
            }
          },
        }
      }

    ],
    twelveTo48Hours:[
      {$match:{created_at:{$gte:fourtyEightHoursAgo,$lte:twelveHoursAgo}}},
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          wip: {
            $sum: {
              $cond: [{ $eq: ["$status", "WIP"] }, 1, 0]
            }
          },
          open: {
            $sum: {
              $cond: [{ $eq: ["$status", "Open"] }, 1, 0]
            }
          },
          resolved: {
            $sum: {
              $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0]
            }
          },
          closed: {
            $sum: {
              $cond: [{ $eq: ["$status", "Closed"] }, 1, 0]
            }
          },
        }
      }

    ],
    DMinus2:[
      {$match:{created_at:{$gte:dayThird,$lte:daySecond}}},
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          wip: {
            $sum: {
              $cond: [{ $eq: ["$status", "WIP"] }, 1, 0]
            }
          },
          open: {
            $sum: {
              $cond: [{ $eq: ["$status", "Open"] }, 1, 0]
            }
          },
          resolved: {
            $sum: {
              $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0]
            }
          },
          closed: {
            $sum: {
              $cond: [{ $eq: ["$status", "Closed"] }, 1, 0]
            }
          },
        }
      }

    ],

  }},
  {$project:{
    lastTwoHoursWip: { $ifNull: [{ $arrayElemAt: ["$lastTwoHours.wip", 0] }, 0] },
    lastTwoHoursOpen: { $ifNull: [{ $arrayElemAt: ["$lastTwoHours.open", 0] }, 0] },
    lastTwoHoursResolved: { $ifNull: [{ $arrayElemAt: ["$lastTwoHours.resolved", 0] }, 0] },
    lastTwoHoursClosed: { $ifNull: [{ $arrayElemAt: ["$lastTwoHours.closed", 0] }, 0] },

    fourToTwelveHoursWip: { $ifNull: [{ $arrayElemAt: ["$fourToTwelveHours.wip", 0] }, 0] },
    fourToTwelveHoursOpen: { $ifNull: [{ $arrayElemAt: ["$fourToTwelveHours.open", 0] }, 0] },
    fourToTwelveHoursResolved: { $ifNull: [{ $arrayElemAt: ["$fourToTwelveHours.resolved", 0] }, 0] },
    fourToTwelveHoursClosed: { $ifNull: [{ $arrayElemAt: ["$fourToTwelveHours.closed", 0] }, 0] },

    twelveTo48HoursWip: { $ifNull: [{ $arrayElemAt: ["$twelveTo48Hours.wip", 0] }, 0] },
    twelveTo48HoursOpen: { $ifNull: [{ $arrayElemAt: ["$twelveTo48Hours.open", 0] }, 0] },
    twelveTo48HoursResolved: { $ifNull: [{ $arrayElemAt: ["$twelveTo48Hours.resolved", 0] }, 0] },
    twelveTo48HoursClosed: { $ifNull: [{ $arrayElemAt: ["$twelveTo48Hours.closed", 0] }, 0] },

    DMinus2Wip: { $ifNull: [{ $arrayElemAt: ["$DMinus2.wip", 0] }, 0] },
    DMinus2Open: { $ifNull: [{ $arrayElemAt: ["$DMinus2.open", 0] }, 0] },
    DMinus2Resolved: { $ifNull: [{ $arrayElemAt: ["$DMinus2.resolved", 0] }, 0] },
    DMinus2Closed: { $ifNull: [{ $arrayElemAt: ["$DMinus2.closed", 0] }, 0] },

   


  }}
]);
return res.status(200).json({
  data
})

}

module.exports.CustomerBase = async function(req, res){
  let month6 = new Date(); 
  month6.setMonth(month6.getMonth() - 6);
  month6.setDate(1); // Set the day of the month to 1


  let month5 = new Date();
  month5.setMonth(month5.getMonth() - 5);
  month5.setDate(1); // Set the day of the month to 1

  let month4 = new Date();
  month4.setMonth(month4.getMonth() - 4);
  month4.setDate(1); // Set the day of the month to 1
  
  let month3 = new Date();
  month3.setMonth(month3.getMonth() - 3);
  month3.setDate(1); // Set the day of the month to 1

  let month2 = new Date();
  month2.setMonth(month2.getMonth() - 2);
  month2.setDate(1); // Set the day of the month to 1
  let month1 = new Date();
  month1.setMonth(month1.getMonth() - 1);
  month1.setDate(1); // Set the day of the month to 1

  
  let month = new Date();
  month.setMonth(month.getMonth());
  month.setDate(1); // Set the day of the month to 1

  let currentTime = new Date();

  
  const data = await userDatabase.aggregate([
    {$facet:{
      newAddsMonth6:[
        {$match:{created_at:{$gte:month6,$lte:month5}}},
        {
          $group: {
            _id: null,
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
      month6:[
        {$match:{created_at:{$lte:month5}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
      newAddsMonth5:[
        {$match:{created_at:{$gte:month5,$lte:month4}}},
        {
          $group: {
            _id: null,
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
      month5:[
        {$match:{created_at:{$lte:month4}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
      newAddsMonth4:[
        {$match:{created_at:{$gte:month4,$lte:month3}}},
        {
          $group: {
            _id: null,
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
      month4:[
        {$match:{created_at:{$lte:month4}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
      newAddsMonth3:[
        {$match:{created_at:{$gte:month3,$lte:month2}}},
        {
          $group: {
            _id: null,
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
      month3:[
        {$match:{created_at:{$lte:month2}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
      newAddsMonth2:[
        {$match:{created_at:{$gte:month2,$lte:month1}}},
        {
          $group: {
            _id: null,
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
      month2:[
        {$match:{created_at:{$lte:month1}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
      newAddsMonth1:[
        {$match:{created_at:{$gte:month1,$lte:month}}},
        {
          $group: {
            _id: null,
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
      month1:[
        {$match:{created_at:{$lte:month}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
      newAddsMonth:[
        {$match:{created_at:{$gte:month}}},
        {
          $group: {
            _id: null,
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
      month:[
        {$match:{created_at:{$lte:currentTime}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            new: {
              $sum: {
                $cond: [{ $eq: ["$version", "new"] }, 1, 0]
              }
            },
            old: {
              $sum: {
                $cond: [{ $eq: ["$version", "old"] }, 1, 0]
              }
            },
            corporate: {
              $sum: {
                $cond: [{ $eq: ["$user_type", "corporate"] }, 1, 0]
              }
            },
          }
        }
      ],
    }},
    {
      $project:{
        newAddsMonthNew: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth.new", 0] }, 0] },
        newAddsMonthOld: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth.old", 0] }, 0] },
        newAddsMonthCorporate: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth.corporate", 0] }, 0] },
        monthTotal: { $ifNull: [{ $arrayElemAt: ["$month.total", 0] }, 0] },
        monthNew: { $ifNull: [{ $arrayElemAt: ["$month.new", 0] }, 0] },
        monthOld: { $ifNull: [{ $arrayElemAt: ["$month.old", 0] }, 0] },
        monthCorporate: { $ifNull: [{ $arrayElemAt: ["$month.corporate", 0] }, 0] },

        newAddsMonth1New: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth1.new", 0] }, 0] },
        newAddsMonth1Old: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth1.old", 0] }, 0] },
        newAddsMonth1Corporate: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth1.corporate", 0] }, 0] },
        month1Total: { $ifNull: [{ $arrayElemAt: ["$month1.total", 0] }, 0] },
        month1New: { $ifNull: [{ $arrayElemAt: ["$month1.new", 0] }, 0] },
        month1Old: { $ifNull: [{ $arrayElemAt: ["$month1.old", 0] }, 0] },
        month1Corporate: { $ifNull: [{ $arrayElemAt: ["$month1.corporate", 0] }, 0] },

        newAddsMonth2New: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth2.new", 0] }, 0] },
        newAddsMonth2Old: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth2.old", 0] }, 0] },
        newAddsMonth2Corporate: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth2.corporate", 0] }, 0] },
        month2Total: { $ifNull: [{ $arrayElemAt: ["$month2.total", 0] }, 0] },
        month2New: { $ifNull: [{ $arrayElemAt: ["$month2.new", 0] }, 0] },
        month2Old: { $ifNull: [{ $arrayElemAt: ["$month2.old", 0] }, 0] },
        month2Corporate: { $ifNull: [{ $arrayElemAt: ["$month2.corporate", 0] }, 0] },

        newAddsMonth3New: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth3.new", 0] }, 0] },
        newAddsMonth3Old: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth3.old", 0] }, 0] },
        newAddsMonth3Corporate: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth3.corporate", 0] }, 0] },
        month3Total: { $ifNull: [{ $arrayElemAt: ["$month3.total", 0] }, 0] },
        month3New: { $ifNull: [{ $arrayElemAt: ["$month3.new", 0] }, 0] },
        month3Old: { $ifNull: [{ $arrayElemAt: ["$month3.old", 0] }, 0] },
        month3Corporate: { $ifNull: [{ $arrayElemAt: ["$month.corporate", 0] }, 0] },

        newAddsMonth4New: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth4.new", 0] }, 0] },
        newAddsMonth4Old: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth4.old", 0] }, 0] },
        newAddsMonth4Corporate: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth4.corporate", 0] }, 0] },
        month4Total: { $ifNull: [{ $arrayElemAt: ["$month4.total", 0] }, 0] },
        month4New: { $ifNull: [{ $arrayElemAt: ["$month4.new", 0] }, 0] },
        month4Old: { $ifNull: [{ $arrayElemAt: ["$month4.old", 0] }, 0] },
        month4Corporate: { $ifNull: [{ $arrayElemAt: ["$month4.corporate", 0] }, 0] },

        newAddsMonth5New: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth5.new", 0] }, 0] },
        newAddsMonth5Old: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth5.old", 0] }, 0] },
        newAddsMonth5Corporate: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth5.corporate", 0] }, 0] },
        month5Total: { $ifNull: [{ $arrayElemAt: ["$month5.total", 0] }, 0] },
        month5New: { $ifNull: [{ $arrayElemAt: ["$month5.new", 0] }, 0] },
        month5Old: { $ifNull: [{ $arrayElemAt: ["$month5.old", 0] }, 0] },
        month5Corporate: { $ifNull: [{ $arrayElemAt: ["$month5.corporate", 0] }, 0] },

        newAddsMonth6New: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth6.new", 0] }, 0] },
        newAddsMonth6Old: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth6.old", 0] }, 0] },
        newAddsMonth6Corporate: { $ifNull: [{ $arrayElemAt: ["$newAddsMonth6.corporate", 0] }, 0] },
        month6Total: { $ifNull: [{ $arrayElemAt: ["$month6.total", 0] }, 0] },
        month6New: { $ifNull: [{ $arrayElemAt: ["$month6.new", 0] }, 0] },
        month6Old: { $ifNull: [{ $arrayElemAt: ["$month6.old", 0] }, 0] },
        month6Corporate: { $ifNull: [{ $arrayElemAt: ["$month6.corporate", 0] }, 0] },


      }
    }
    
  ]);
  return res.status(200).json({data});
}
module.exports.InactiveUsers = async function(req, res){

  let month6 = new Date(); 
  month6.setMonth(month6.getMonth() - 6);

  const users = await userDatabase.find({},{_id:1,magento_customer_id:1}).lean();
  const userIds = users.map(id=>{return id._id});

  const magentoCustomerIds = users.map(id=>{return id.magento_customer_id});

  try{

    const data = await bookingDataBase.count({payment:{$ne:'Failed'},
    createDate:{$lte:month6},
    $and:[{user_id:{$ne:null}},{user_id:{$nin:userIds}}]});
  
    const magento_data = await magentoBookingDataBase.count({order_status:{$ne:'canceled'},
    created_at:{$lte:month6},
    $and:[{customer_id:{$ne:null}},{customer_id:{$nin:magentoCustomerIds}}]});
  
  
    return res.status(200).json({data,magento_data})
  }catch(err){
    return res.status(500).json({message:err.message, data:'error'});
  }
 
}

module.exports.RepeatedUser = async function(req, res){

  const currentDate = new Date(); // Get the current date.
  const currentYear = currentDate.getFullYear(); // Get the current year.

// Create a new Date object for the first date of the current year.
  const firstDateOfYear = new Date(currentYear, 0, 1);
  try{

    const repeatedUser = await bookingDataBase.aggregate([
      {$match:{createDate:{$gte:firstDateOfYear},'payment':{$ne:'Failed'}}},
      {
        $group: {
          _id: "$user_id", // Group by user_id
          count: { $sum: 1 } // Count the number of occurrences of each user_id
        }
      },
      {
        $match: {
          count: { $gt: 1 } // Filter for user_ids with a count greater than 1 (i.e., repeated)
        }
      },
      {
        $count:'documentCount'
      },
      // {
      //   $group: {
      //     _id: "$user_id", // Group by user_id
      //     documentCount: { $sum: 1 } // Count the number of occurrences of each user_id
      //   }
      // },
    ]);
    const repeatedUsers = repeatedUser[0]?.documentCount

    const repeatedUserMagento = await magentoBookingDataBase.aggregate([
      {$match:{created_at:{$gte:firstDateOfYear},order_status:{$ne:'canceled'}}},
      {
        $group: {
          _id: "$customer_id", // Group by user_id
          count: { $sum: 1 } // Count the number of occurrences of each user_id
        }
      },
      {
        $match: {
          count: { $gt: 1 } // Filter for user_ids with a count greater than 1 (i.e., repeated)
        }
      },
      {
        $count:'documentCount'
      },
    ]);
    const repeatedUsersMagento = repeatedUserMagento[0]?.documentCount
 
    return res.status(200).json({repeatedUsers,repeatedUsersMagento});
  }catch(err){
    return res.status(500).json({message:err.message,data:'error'})
  }

}

module.exports.VendorPayment = async function(req, res){
  let month1 = new Date(); 
  month1.setMonth(month1.getMonth() - 1);

  let month2 = new Date(); 
  month2.setMonth(month2.getMonth() - 2);

  let month3 = new Date(); 
  month3.setMonth(month3.getMonth() - 3);

const data =  await payoutDatabase.aggregate([
{$facet:{
  lastMonth:[
    {$match:{'created_at':{$gte:month1}}},
    {$group:{
      _id:null,
      unpaidCount:{
        $sum:{
          $cond: [{ $eq: ["$status", "Pending"] }, 1, 0]
        }
      },
      unpaidAmount: {
        $sum:{
          $cond: [{ $eq: ["$status", "Pending"] },'$amount' , 0]
        }
      },
      paidCount:{
        $sum:{
          $cond: [{ $eq: ["$status", "Paid"] }, 1, 0]
        }
      },
      paidAmount: {
        $sum:{
          $cond: [{ $eq: ["$status", "Paid"] },'$amount' , 0]
        }
      },
    }}
  ],
  Month2to1:[
    {$match:{'created_at':{$gte:month2,$lt:month1}}},
    {$group:{
      _id:null,
      unpaidCount:{
        $sum:{
          $cond: [{ $eq: ["$status", "Pending"] }, 1, 0]
        }
      },
      unpaidAmount: {
        $sum:{
          $cond: [{ $eq: ["$status", "Pending"] },'$amount' , 0]
        }
      },
      paidCount:{
        $sum:{
          $cond: [{ $eq: ["$status", "Paid"] }, 1, 0]
        }
      },
      paidAmount: {
        $sum:{
          $cond: [{ $eq: ["$status", "Paid"] },'$amount' , 0]
        }
      },
    }}
  ],
  Month3to2:[
    {$match:{'created_at':{$gte:month3,$lt:month2}}},
    {$group:{
      _id:null,
      unpaidCount:{
        $sum:{
          $cond: [{ $eq: ["$status", "Pending"] }, 1, 0]
        }
      },
      unpaidAmount: {
        $sum:{
          $cond: [{ $eq: ["$status", "Pending"] },'$amount' , 0]
        }
      },
      paidCount:{
        $sum:{
          $cond: [{ $eq: ["$status", "Paid"] }, 1, 0]
        }
      },
      paidAmount: {
        $sum:{
          $cond: [{ $eq: ["$status", "Paid"] },'$amount' , 0]
        }
      },
    }}
  ],
  Month3to:[
    {$match:{'created_at':{$lt:month3}}},
    {$group:{
      _id:null,
      unpaidCount:{
        $sum:{
          $cond: [{ $eq: ["$status", "Pending"] }, 1, 0]
        }
      },
      unpaidAmount: {
        $sum:{
          $cond: [{ $eq: ["$status", "Pending"] },'$amount' , 0]
        }
      },
      paidCount:{
        $sum:{
          $cond: [{ $eq: ["$status", "Paid"] }, 1, 0]
        }
      },
      paidAmount: {
        $sum:{
          $cond: [{ $eq: ["$status", "Paid"] },'$amount' , 0]
        }
      },
    }}
  ]

}},
{
  $project:{
    
    unpaidCount30toNow: { $ifNull: [{ $arrayElemAt: ["$lastMonth.unpaidCount", 0] }, 0] },
    unpaidAmount30toNow: { $ifNull: [{ $arrayElemAt: ["$lastMonth.unpaidAmount", 0] }, 0] },
    paidCount30toNow: { $ifNull: [{ $arrayElemAt: ["$lastMonth.paidCount", 0] }, 0] },
    paidAmount30toNow: { $ifNull: [{ $arrayElemAt: ["$lastMonth.paidAmount", 0] }, 0] },

    unpaidCount30to60Days: { $ifNull: [{ $arrayElemAt: ["$Month2to1.unpaidCount", 0] }, 0] },
    unpaidAmount30to60Days: { $ifNull: [{ $arrayElemAt: ["$Month2to1.unpaidAmount", 0] }, 0] },
    paidCount30to60Days: { $ifNull: [{ $arrayElemAt: ["$Month2to1.paidCount", 0] }, 0] },
    paidAmount30to60Days: { $ifNull: [{ $arrayElemAt: ["$Month2to1.paidAmount", 0] }, 0] },

    unpaidCount60to90Days: { $ifNull: [{ $arrayElemAt: ["$Month3to2.unpaidCount", 0] }, 0] },
    unpaidAmount60to90Days: { $ifNull: [{ $arrayElemAt: ["$Month3to2.unpaidAmount", 0] }, 0] },
    paidCount60to90Days: { $ifNull: [{ $arrayElemAt: ["$Month3to2.paidCount", 0] }, 0] },
    paidAmount60to90Days: { $ifNull: [{ $arrayElemAt: ["$Month3to2.paidAmount", 0] }, 0] },

    unpaidCountOlderThan90Days: { $ifNull: [{ $arrayElemAt: ["$Month3to.unpaidCount", 0] }, 0] },
    unpaidAmountOlderThan90Days: { $ifNull: [{ $arrayElemAt: ["$Month3to.unpaidAmount", 0] }, 0] },
    paidCountOlderThan90Days: { $ifNull: [{ $arrayElemAt: ["$Month3to.paidCount", 0] }, 0] },
    paidAmountOlderThan90Days: { $ifNull: [{ $arrayElemAt: ["$Month3to.paidAmount", 0] }, 0] },

  },
},
]);
return res.status(200).json({
  data
})
}
module.exports.TopRevenueEarner = async function(req,res){
  let month1 = new Date();
  month1.setMonth(month1.getMonth() - 1);
  month1.setDate(1); // Set the day of the month to 1

  
  let month = new Date();
  month.setMonth(month.getMonth());
  month.setDate(1); // Set the day of the month to 
  const data = await bookingDataBase.aggregate([
    {$match:{'createDate':{$gte:month1,$lt:month},'payment':{$ne:'Failed'}}},
    {$unwind:'$bookingdetail'},
    {$group:{
      _id:'$bookingdetail.product_SKUCode',
      amount:{$sum:{ $multiply: ["$bookingdetail.price", "$bookingdetail.qty"] }},
      count:{$sum:"$bookingdetail.qty"}
    }},
    {$sort:{amount:-1}},
    {$limit:5}
  ]);
  return res.status(200).json({data});
}

module.exports.LeastRevenueEarner = async function(req,res){
  let month1 = new Date();
  month1.setMonth(month1.getMonth() - 1);
  month1.setDate(1); // Set the day of the month to 1

  
  let month = new Date();
  month.setMonth(month.getMonth());
  month.setDate(1); // Set the day of the month to 
  const data = await bookingDataBase.aggregate([
    {$match:{'createDate':{$gte:month1,$lt:month},'payment':{$ne:'Failed'}}},
    {$unwind:'$bookingdetail'},
    {$group:{
      _id:'$bookingdetail.product_SKUCode',
      amount:{$sum:{ $multiply: ["$bookingdetail.price", "$bookingdetail.qty"] }},
      count:{$sum:"$bookingdetail.qty"}
    }},
    {$sort:{amount:1}},
    {$limit:5}
  ]);
  return res.status(200).json({data});
}

module.exports.BalanceInventory = async function(req,res){
  let month1 = new Date();
  month1.setMonth(month1.getMonth() - 1);
  month1.setDate(1); // Set the day of the month to 1

  
  let month = new Date();
  month.setMonth(month.getMonth());
  month.setDate(1); // Set the day of the month to 
  const bookingData = await bookingDataBase.aggregate([
    {$match:{'createDate':{$gte:month1,$lt:month},'payment':{$ne:'Failed'}}},
    {$unwind:'$bookingdetail'},
    {$group:{
      _id:'$bookingdetail.product_id',
      product_SKUCode:{$first:'$bookingdetail.product_SKUCode'},
      qty:{$sum:"$bookingdetail.qty"}
    }},
 
        {
          $lookup: {
            from: 'inventory_items',
            localField: '_id',
            foreignField: 'product_id',
            as: 'inventoryData',
          },
        },
        {$match:  { $expr: { $lt: [{ $arrayElemAt: ["$inventoryData.created_at", 0] }, month] }}},

        {$group:{
          _id:{ $arrayElemAt: ["$inventoryData.product_id", 0] },
          availableQuantity: { $sum: { $toInt: { $arrayElemAt: ["$inventoryData.availableQuantity", 0] } } },
          product_SKUCode:{$first:'$product_SKUCode'},
          qty:{$sum:"$qty"}

        }},
        {$addFields:{
          count: {
            $divide: ["$availableQuantity", "$qty"] // Divide field1 by field2
          },
          code:'$product_SKUCode',

        }},
        {$sort:{count:-1}},
        {$limit:5},
        {
          $project: {
            count: 1,
            code:1,
          }
        }

  

  ]);
  return res.status(200).json({bookingData});
  // const bookingData = await bookingDataBase.aggregate([
  //   // {$match:{'createDate':{$gte:month1,$lt:month}}},
  //   {$unwind:'$bookingdetail'},
  //   {$group:{
  //     _id:'$bookingdetail.product_id',
  //     product_SKUCode:{$first:'$bookingdetail.product_SKUCode'},
  //     qty:{$sum:"$bookingdetail.qty"}
  //   }},
  // ])
  // var productIds = bookingData.map(data=>{return data._id})
  // let prodData = {}
  // bookingData.forEach(data=> {prodData[data._id.toString()] = {product_SKUCode:data.product_SKUCode,qty:data.qty}})

  // const inventoryData = await inventoryItemDatabase.aggregate([
  //   // {$match:{'created_at':{$lt:month},'product_id':{$in:productIds}}},
  //   {$match:{'product_id':{$in:productIds}}},

  //   {$group:{
  //     _id:'$product_id',
  //     availableQuantity: { $sum: { $toInt: '$availableQuantity' } }  }},

  // ]);

  // let inventData = {}
  // inventoryData.forEach(data=>{inventData[data._id.toString()] = data.availableQuantity})
  // const resultData = [];var code,count;

  // productIds = bookingData.map(data=>{return data._id.toString()})

  // for(var i of productIds){
  //   if(prodData[i] && inventData[i] ){
  //     code = prodData[i].product_SKUCode
  //     count = inventData[i]/prodData[i].qty
  //     resultData.push({code,count})
  //     }

  // }
  // var top5BalanceInventory=[]; 
  // if(resultData.length>0){
  //   resultData.sort((a,b)=>{b.count - a.count})
  //    top5BalanceInventory = resultData.slice(0, 5);

  // }

  // return res.status(200).json({top5BalanceInventory});
}
module.exports.ForthComingDeliveries = async function(req,res){
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1); // Add one day to the current date
  tomorrow.setHours(0, 0, 1, 0); // Set the time to 12:00:01 AM

  const day2 = new Date();
  day2.setDate(day2.getDate() + 2); // Add one day to the current date
  day2.setHours(0, 0, 1, 0); // Set the time to 12:00:01 AM

  const day3 = new Date();
  day3.setDate(day3.getDate() + 3); // Add one day to the current date
  day3.setHours(0, 0, 1, 0); // Set the time to 12:00:01 AM

  const day4 = new Date();
  day4.setDate(day4.getDate() + 4); // Add one day to the current date
  day4.setHours(0, 0, 1, 0); // Set the time to 12:00:01 AM

  const day5 = new Date();
  day5.setDate(day5.getDate() + 5); // Add one day to the current date
  day5.setHours(0, 0, 1, 0); // Set the time to 12:00:01 AM

  const day6 = new Date();
  day6.setDate(day6.getDate() + 6); // Add one day to the current date
  day6.setHours(0, 0, 1, 0); // Set the time to 12:00:01 AM

  const currentDate = new Date(); 
  currentDate.setHours(0, 0, 1, 0); // Set the time to 12:00:01 AM

  const cakeId = mongoose.Types.ObjectId("64cb39721c1b9780c182d0c8")
  const flowerId = mongoose.Types.ObjectId("64b50996adf2cfeca8712033")

  const data = await bookingDataBase.aggregate([
    {$match:{'DeliveryDate':{$gte:tomorrow},'payment':{$ne:'Failed'}}},
    {$facet:{
      D1:[
        {$match:{'DeliveryDate':{$gte:tomorrow,$lt:day2}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 }, // Count the documents
            // FC: 
            // {
            //   $sum:{
            //     $cond:[{'$bookingdetail.product_categories': {$in:["64b50996adf2cfeca8712033","64cb39721c1b9780c182d0c8"]}},1,0]
            //     }
            // }
    
          },
        },
      ],
      D1FC:[
        {$match:{'DeliveryDate':{$gte:tomorrow,$lt:day2},'bookingdetail.product_categories': {$in:[cakeId,flowerId]}}},
        {
          $group: {
            _id: null,
            FC: { $sum: 1 }, // Count the documents
          },
        },
      ],
      D2:[
        {$match:{'DeliveryDate':{$gte:day2,$lt:day3}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 }, // Count the documents
          },
        },

      ],
      D2FC:[
        {$match:{'DeliveryDate':{$gte:day2,$lt:day3},'bookingdetail.product_categories': {$in:[cakeId,flowerId]}}},
        {
          $group: {
            _id: null,
            FC: { $sum: 1 }, // Count the documents
          },
        },
      ],
      D3:[
        {$match:{'DeliveryDate':{$gte:day3,$lt:day4}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 }, // Count the documents
          },
        },
      ],
      D3FC:[
        {$match:{'DeliveryDate':{$gte:day3,$lt:day4},'bookingdetail.product_categories': {$in:[cakeId,flowerId]}}},
        {
          $group: {
            _id: null,
            FC: { $sum: 1 }, // Count the documents
          },
        },
      ],
      D4:[
        {$match:{'DeliveryDate':{$gte:day4,$lt:day5}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 }, // Count the documents
          },
        },
      ],
      D4FC:[
        {$match:{'DeliveryDate':{$gte:day4,$lt:day5},'bookingdetail.product_categories': {$in:[cakeId,flowerId]}}},
        {
          $group: {
            _id: null,
            FC: { $sum: 1 }, // Count the documents
          },
        },
      ],
      D5:[
        {$match:{'DeliveryDate':{$gte:day5,$lt:day6}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 }, // Count the documents
          },
        },      ],
        D5FC:[
          {$match:{'DeliveryDate':{$gte:day5,$lt:day6},'bookingdetail.product_categories': {$in:[cakeId,flowerId]}}},
          {
            $group: {
              _id: null,
              FC: { $sum: 1 }, // Count the documents
            },
          },
        ],
      Diwali:[
        {$match:{'occasion':'Diwali','DeliveryDate':{$gte:currentDate}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 }, // Count the documents
          },
        },      ],
        DiwaliFC:[
          {$match:{'occasion':'Diwali','DeliveryDate':{$gte:currentDate},'bookingdetail.product_categories': {$in:[cakeId,flowerId]}}},
          {
            $group: {
              _id: null,
              FC: { $sum: 1 }, // Count the documents
            },
          },
        ],
      Rakhi:[
        {$match:{'occasion':'Rakhi','DeliveryDate':{$gte:currentDate}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 }, // Count the documents
          },
        },      ],
        RakhiFC:[
          {$match:{'occasion':'Rakhi','DeliveryDate':{$gte:currentDate},'bookingdetail.product_categories': {$in:[cakeId,flowerId]}}},
          {
            $group: {
              _id: null,
              FC: { $sum: 1 }, // Count the documents
            },
          },
        ],
      Valentine:[
        {$match:{'occasion':"Valentine's day",'DeliveryDate':{$gte:currentDate}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 }, // Count the documents
          },
        },
      ],

      ValentineFC:[
        {$match:{'occasion':"Valentine's day",'DeliveryDate':{$gte:currentDate},'bookingdetail.product_categories': {$in:[cakeId,flowerId]}}},
        {
          $group: {
            _id: null,
            FC: { $sum: 1 }, // Count the documents
          },
        },
      ],
    MothersDay:[
        {$match:{'occasion':"Mother's day",'DeliveryDate':{$gte:currentDate}}},
        {
          $group: {
            _id: null,
            total: { $sum: 1 }, // Count the documents
          },
        },
      ],

      MothersDayFC:[
        {$match:{'occasion':"Mother's day",'DeliveryDate':{$gte:currentDate},'bookingdetail.product_categories': {$in:[cakeId,flowerId]}}},
        {
          $group: {
            _id: null,
            FC: { $sum: 1 }, // Count the documents
          },
        },
      ],
  }},
    {
      $project:{
    
          //fc -> flower/cake
          totalD1: { $ifNull: [{ $arrayElemAt: ["$D1.total", 0] }, 0] },
          fcD1: { $ifNull: [{ $arrayElemAt: ["$D1FC.FC", 0] }, 0] },
          otherD1: { $subtract: [{ $ifNull: [{ $arrayElemAt: ["$D1.total", 0] }, 0] }, { $ifNull: [{ $arrayElemAt: ["$D1FC.FC", 0] }, 0] }] },
          totalD2: { $ifNull: [{ $arrayElemAt: ["$D2.total", 0] }, 0] },
          fcD2: { $ifNull: [{ $arrayElemAt: ["$D2FC.FC", 0] }, 0] },
          otherD2: { $subtract: [{ $ifNull: [{ $arrayElemAt: ["$D2.total", 0] }, 0] }, { $ifNull: [{ $arrayElemAt: ["$D2FC.FC", 0] }, 0] }] },
          totalD3: { $ifNull: [{ $arrayElemAt: ["$D3.total", 0] }, 0] },
          fcD3: { $ifNull: [{ $arrayElemAt: ["$D3FC.FC", 0] }, 0] },
          otherD3: { $subtract: [{ $ifNull: [{ $arrayElemAt: ["$D3.total", 0] }, 0] },  { $ifNull: [{ $arrayElemAt: ["$D3FC.FC", 0] }, 0] }] },
          totalD4: { $ifNull: [{ $arrayElemAt: ["$D4.total", 0] }, 0] },
          fcD4: { $ifNull: [{ $arrayElemAt: ["$D4FC.FC", 0] }, 0] },
          otherD4: { $subtract: [{ $ifNull: [{ $arrayElemAt: ["$D4.total", 0] }, 0] }, { $ifNull: [{ $arrayElemAt: ["$D4FC.FC", 0] }, 0] }] },
          totalD5: { $ifNull: [{ $arrayElemAt: ["$D5.total", 0] }, 0] },
          fcD5: { $ifNull: [{ $arrayElemAt: ["$D5FC.FC", 0] }, 0] },
          otherD5: { $subtract: [{ $ifNull: [{ $arrayElemAt: ["$D5.total", 0] }, 0] }, { $ifNull: [{ $arrayElemAt: ["$D5FC.FC", 0] }, 0] }] },
          totalDiwali: { $ifNull: [{ $arrayElemAt: ["$Diwali.total", 0] }, 0] },
          fcDiwali: { $ifNull: [{ $arrayElemAt: ["$DiwaliFC.FC", 0] }, 0] },
          otherDiwali: { $subtract: [{ $ifNull: [{ $arrayElemAt: ["$Diwali.total", 0] }, 0] }, { $ifNull: [{ $arrayElemAt: ["$DiwaliFC.FC", 0] }, 0] }] },
          totalRakhi: { $ifNull: [{ $arrayElemAt: ["$Rakhi.total", 0] }, 0] },
          fcRakhi: { $ifNull: [{ $arrayElemAt: ["$RakhiFC.FC", 0] }, 0] },
          otherRakhi: { $subtract: [{ $ifNull: [{ $arrayElemAt: ["$Rakhi.total", 0] }, 0] }, { $ifNull: [{ $arrayElemAt: ["$RakhiFC.FC", 0] }, 0] }] },
          totalValentine: { $ifNull: [{ $arrayElemAt: ["$Valentine.total", 0] }, 0] },
          fcValentine: { $ifNull: [{ $arrayElemAt: ["$ValentineFC.FC", 0] }, 0] },
          otherValentine: { $subtract: [{ $ifNull: [{ $arrayElemAt: ["$Valentine.total", 0] }, 0] }, { $ifNull: [{ $arrayElemAt: ["$ValentineFC.FC", 0] }, 0] }] },
          totalMothersDay: { $ifNull: [{ $arrayElemAt: ["$MothersDay.total", 0] }, 0] },
          fcMothersDay: { $ifNull: [{ $arrayElemAt: ["$MothersDayFC.FC", 0] }, 0] },
          otherMothersDay: { $subtract: [{ $ifNull: [{ $arrayElemAt: ["$MothersDay.total", 0] }, 0] }, { $ifNull: [{ $arrayElemAt: ["$MothersDayFC.FC", 0] }, 0] }] },





      }
    }

  ]);
  return res.status(200).json({data});
  // const currentDate = new Date(); 

  // //valentine's day
  // var Date14Feb = new Date(); // Get the current date
  // Date14Feb.setMonth(1); // Set the month to February (JavaScript months are 0-based, so 1 represents February)
  // Date14Feb.setDate(14); 
  
  // if(currentDate > Date14Feb ){
  //   Date14Feb = new Date(); // Get the current date
  //   Date14Feb.setFullYear(Date14Feb.getFullYear() + 1); // Set the year to the next year
  //   Date14Feb.setMonth(1); // Set the month to February (JavaScript months are 0-based, so 1 represents February)
  //   Date14Feb.setDate(14); // Set the day to 14
  // }

  // //mothers' day

  // var Date12May = new Date(); // Get the current date
  // Date12May.setMonth(4); // Set the month to May (JavaScript months are 0-based, so 4 represents May)
  // Date12May.setDate(12); 
  
  // if(currentDate > Date12May ){
  //   Date12May = new Date(); // Get the current date
  //   Date12May.setFullYear(Date12May.getFullYear() + 1); // Set the year to the next year
  //   Date12May.setMonth(4); // Set the month to May (JavaScript months are 0-based, so 4 represents May)
  //   Date12May.setDate(12); // Set the day to 12
  // }

  //rakhi
  //19 Aug 2024,  9 Aug 2025, 28 Aug 2026, 17 Aug 2027, 


}

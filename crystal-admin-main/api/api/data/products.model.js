var mongoose = require("mongoose");
var subReferencesPopulate = require("mongoose-sub-references-populate");
// const DateOnly = require('mongoose-dateonly')(mongoose);

// const Decimal = require("Decimal.js");
// const Number = require("mongoose-Decimal");

var VariantSchema = new mongoose.Schema(
  {
    _id: false,

    // region: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "regions",
    //   required: true,
    // },
    // vendors: [
    //   {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: "vendors",
    //   },
    // ],

    variant_name: {
      type: String,
      required: true,
    },
    occations: [
      {
        _id: false,
        name: {type: String, default:null},
        start_date: {type: Date, default:null},
        end_date: {type: Date, default:null},
        price: {type:Number, default:null}
      }
    ],
    attributes: [
      {
        _id: false,
        attributeId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "attributes",
          required: false,
        },
        attributeName: {
          type: String,
          required: false,
        },
        attributeValue: {
          type: String,
          required: false,
        },
      },
    ],

    vendor_price: {
      type: Number,
      required: false,
      default: 0,
    },
    selling_price: {
      type: Number,
      required: false,
      default: 0,
    },
    B2B_price: {
      type: Number,
      required: false,
      default: 0,
    },
    Retail_price: {
      type: Number,
      required: false,
      default: 0,
    },
    mrp: {
      type: Number,
      required: false,
      default: 0,
    },

    variantSKUcode: {
      type: String,
      required: false,
    },
    images: {
      type: Array,
      required: false,
    },
    titles: {
      type: Array,
      required: false,
    },
    altTags: {
      type: Array,
      required: false,
    },
    ExpirationDate: {
      type: Date,
      required: false,
      default: null,
    },
    status: {
      type: Boolean,
      default: true,
    },
  },
  { strictPopulate: false }
);

var simpleSchema = new mongoose.Schema(
  { _id: false,
    
    // vendors: [
    //   {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: "vendors",
    //   },
    // ],
    images: {
      type: Array,
      required: false,
    },
    titles: {
      type: Array,
      required: false,
    },
    altTags: {
      type: Array,
      required: false,
    },
    occations: [
      {
         _id: false,
        name: {type: String, default:null},
        start_date: {type: Date, default:null},
        end_date: {type: Date, default:null},
        price: {type:Number, default:null}
      }
    ],
    
    vendor_price: {
      type: Number,
      required: false,
      default: 0,
    },
    selling_price: {
      type: Number,
      required: false,
      default: 0,
    },
    B2B_price: {
      type: Number,
      required: false,
      default: 0,
    },
    Retail_price: {
      type: Number,
      required: false,
      default: 0,
    },
    mrp: {
      type: Number,
      required: false,
      default: 0,
    },
    ExpirationDate: {
      type: Date,
      required: false,
      default: null,
    },
  },
  { strictPopulate: false }
);

var groupSchema = new mongoose.Schema(
  {
    _id: false,
    name: String,
    // minqty: Number,
    // maxqty: Number,
    sets: [
      {
        _id: false,
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "products",
        },
        // setminqty: Number,
        // setmaxqty: Number,
        // package: {
        //   type: mongoose.Schema.Types.ObjectId,
        //   ref: "packages",
        // },
        preset: Number,
        priority: {
          type: Number,
          default: Infinity,
        },
      },
    ],
    
    vendor_price: {
      type: Number,
      required: false,
      default: 0,
    },
    occations: [
      { 
        _id: false,
        name: {type: String, default:null},
        start_date: {type: Date, default:null},
        end_date: {type: Date, default:null},
        price: {type:Number, default:null}
      }
    ],
    selling_price: {
      type: Number,
      required: false,
      default: 0,
    },
    B2B_price: {
      type: Number,
      required: false,
      default: 0,
    },
    Retail_price: {
      type: Number,
      required: false,
      default: 0,
    },
    mrp: {
      type: Number,
      required: false,
      default: 0,
    },
    images: {
      type: Array,
      required: false,
    },
    ExpirationDate: {
      type: Date,
      required: false,
      default: null,
    },
  },
  { strictPopulate: false }
);

var productSchema = new mongoose.Schema(
  {
    barcode: {
      type: [String],
      default: [],
    },
    admin_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "admin",
      required: false,
    },
    product_vendors: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "vendors",
      },
    ],
    product_categories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "categories",
      },
    ],
    // product_subCat1_id: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "subCategory1",
    //   required: false,
    //   default: null,
    // },
    // product_cat_id: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "product_categories",
    //   required: false,
    //   default: null,
    // },
 
    base_price: {
      type: Number,
      required: false,
      default: 0,
    },
    group_mrp: {
      type: Number,
      required: false,
      default: 0,
    },
    product_name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
    },
    longDesc: {
      type: String,
      required: false,
    },
    shortDesc: {
      type: String,
      required: false,
    },
    productSpecification: {
      type: String,
      required: false,
    },
    // images: {
    //   type: Array,
    //   required: false,
    // },
    attachment: {
      type: String,
      required: false,
    },
    manageInventory: {
      type: Boolean,
      default:true
    },
    continueSellingEvenOutofStock: {
      type: Boolean,
      default:true
    },

    vendor_desc: {
      type: String,
      default:null
    },

    // label: {
    //   type:String,
    //   enum:[
    //     'New',
    //     'BestSeller',
    //     'Sale'
    //   ],
    //   default:null
    // },
    label: {
      type:String,
      default:null
    },
    newFrom: {
      type: Date,
      default:null
    },
    newTo: {
      type: Date,
      default:null
    },
    banner: {
      type: String,
      required: false,
    },
    searchKeywords: [{
      type: String,
    }],
    // relatedProduct: [
    //   {
    //     product_id: {
    //       type: mongoose.Schema.Types.ObjectId,
    //       ref: "products",
    //       required: false,
    //     },
    //   },
    // ],
    relatedProduct: [
      {
        
        type: mongoose.Schema.Types.ObjectId,
        ref: "products",
        required: false,
       
      },
    ],
    upSellProduct: [
      {
        
        type: mongoose.Schema.Types.ObjectId,
        ref: "products",
        required: false,
       
      },
    ],
    crossSellProduct: [
      {
        
        type: mongoose.Schema.Types.ObjectId,
        ref: "products",
        required: false,
       
      },
    ],
    priority_obj: [
      {
        category: {
          type: String,
        },
        priority: {
          type: String,
        },
      },
    ],
    relatedBlogs: [
      {
        blog_id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "blogs",
          required: false,
        },
      },
    ],
    productThreshold: {
      type: Number,
      required: false,
    },
    // productSubscription: {
    //   type: String,
    //   required: false,
    // },

    // ProductRegion: [
    //   {
    //     region_id: {
    //       type: mongoose.Schema.Types.ObjectId,
    //       ref: "regions",
    //       required: false,
    //     },
    //   },
    // ],
    salesTaxOutSide: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "taxs",
      required: false,
    },
    salesTaxWithIn: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "taxs",
      required: false,
    },
    purchaseTax: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "taxs",
      required: false,
    },
    hsnCode: {
      type: String,
      required: false,
    },
    SKUCode: {
      type: String,
      required: false,
    },
    unitMeasurement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "unit_measurements",
      required: false,
    },
    unitQuantity: {
      type: Number,
      required: false,
      default: 1,
    },
    TypeOfProduct: {
      type: String,
      required: false,
    },
    productExpiryDay: {
      type: Number,
      default: 0,
    },
    // batchID: {
    //   type: Number,
    //   required: false,
    //   default: 0,
    // },
    attribute_group: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    configurableData: {type:[VariantSchema],default:null},
    simpleData: {type:simpleSchema,default:null},
    groupData: {type:groupSchema,default:null},
    // groupRegions: [{ type: mongoose.Schema.Types.ObjectId, ref: "regions" }],

    fixedTimeDelivery: {
      type: Boolean,
      default: true,
    },
    standardDelivery: {
      type: Boolean,
      default: true,
    },
    midNightDelivery: {
      type: Boolean,
      default: true,
    },

    youtube_link: {
      type: String,
      default: null,
    },

    priority: {
      type: Number,
      default: Infinity,
    },
    maxqtyInAnOrder: {
      type: Number,
      default: 0,
    },
    status: {
      type: Boolean,
      default: true,
    },
    showstatus: {
      type: Boolean,
      default: true,
    },
    meta_title: {
      type: String,
      default: null,
    },
    meta_keyword: {
      type: String,
      default: null,
    },
    meta_description: {
      type: String,
      default: null,
    },
    disclaimer: {
      type: String,
      default: null,
    },
    ogContent:{
      type: String,
      required: false,
     },
     slaLowerLimit: { 
      type: Number, 
      required: false, 
      },
      
      slaUpperLimit: {
      type: Number,
      required: false, 
      },
      willBeDeliveredBy: {
      type: String,
      required: false,
      },
    created_at: {
      type: Date,
      required: false,
      default: Date.now,
      timezone: "Asia/Kolkata",
    },
  },
  { strictPopulate: false }
);

productSchema.plugin(subReferencesPopulate);
// mongoose.model("productsfi", productSchema);
mongoose.model("products", productSchema);

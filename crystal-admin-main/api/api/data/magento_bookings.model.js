var mongoose = require('mongoose');

const UserAddressSchema = new mongoose.Schema({
    user_id : {
        type : mongoose.Schema.Types.ObjectId,
        ref:'Users',
        required : false,
        default:null
    },
    houseNo : {
        type:String,
        default:null
    },
    name : {
        type:String,
        default:null
    },
    telephone : {
        type:String,
        default:null
    },
    alternateMobile : {
        type:String,
        default:null
    },
    email : {
        type:String,
        default:null
    },
    street : {
        type:String,
        default:null
    },
    locality : {
        type:String,
        default:null
    },
    city : {
        type:String,
        default:null
    },
    pincode : {
        type :String,
        default : null
    },
    district : {
        type:String,
        default:null
    },
    state : {
        type:String,
        default:null
    },
    country : {
        type:String,
        default:null
    },
    locationTag: {
        type: String,
        default: null,
    },
    address_type : {
        type:String,
        default:null
      },
    type:{

        type : String,
        enum : ['billing', 'shipping'],
        default:"shipping"
    },
    latitude:{
        type : Number,
        default : null
    },
    longitude:{
        type : Number,
        default : null
    },
    magento_customer_id : {
        type:String,
        default:null
      },
    magento_address_id : {
        type:String,
        default:null
      },
    created_at : {
        type : Date,
        required : false,
        "default" : Date.now,
    timezone: "Asia/Kolkata"
    }

});
// order_increment_id	order_id	order_date	order_status	customer_email	customer_name	order_coupon_code	order_shipping_description	order_is_virtual	store_name	customer_id	osc_order_comment	base_discount_amount	grand_total	base_grand_total	base_currency_code	base_shipping_amount	order_currency_code	base_shipping_tax_amount	base_subtotal	base_tax_amount	base_to_global_rate	base_to_order_rate	base_total_paid	base_total_refunded	base_total_qty_ordered	discount_amount	shipping_amount	shipping_tax_amount	store_to_base_rate	store_to_order_rate	subtotal	tax_amount	total_paid	total_qty_ordered	customer_is_guest	billing_address_id	quote_address_id	quote_id	shipping_address_id	base_shipping_discount_amount	base_subtotal_incl_tax	payment_authorization_amount	shipping_discount_amount	subtotal_incl_tax	total_due	weight	original_increment_id	remote_ip	shipping_method	store_currency_code	customer_note	created_at	total_item_count	shipping_incl_tax	base_shipping_incl_tax	coupon_rule_name	gift_message_id	paypal_ipn_customer_notified	mp_delivery_information	vendor_description	delivery_time	deliverydate	vendor_id	vendor_name	vendor_price	vendor_payment	time_slot	occasion	delivery_charge	product_names	product_skus	product_prices	order_vendor_price	product_qty_ordered	product_url_keys	product_image_urls	payment_method_code
// 1000162962	310277	1/17/23 10:04	complete	romitaghosh89@gmail.com	Romita Ghosh	CR15	Free Shipping - Standard Delivery	0	Default Store View	569854		-246	1394	1394	INR	0	INR	0	1640	0	1	1	1394			-246	0	0	0	0	1640	0	1394	1	0	940562		418356	940561	0	1640		0	1640	0	0	1000162962		freeshipping_freeshipping	INR		1/17/23 10:04	1	0	0	CR15		0					121	Gardenia( Jamshedpur)	700				0	Rainbow Roses with Chocolate Cake	FISC160	1640	700	1	rainbow-roses-with-chocolate-cake	https://www.seacatchindia.com/media/catalog/product//w/e/webp.net-resizeimage_85__1.jpg	razorpay
//78 fields

var Schema = new mongoose.Schema({
    // admin_id : {
    //     type : mongoose.Schema.Types.ObjectId,
    //     ref:'admin',
    //     required : false,
    // }, 
    order_increment_id:{
        type:String,
        default:null

    }, 
    order_id:{
        type:String,
        default:null

    }, 
    order_date : {
        type : Date,
        required : false,
    },
    order_status:{
        type:String,
        default:null

    }, 
    customer_email:{
        type:String,
        default:null

    }, 
    customer_name:{
        type:String,
        default:null

    }, 
    order_coupon_code:{
        type:String,
        default:null

    }, 
    order_shipping_description:{
        type:String,
        default:null

    }, 
    order_is_virtual:{
        type:Number,
        default:0

    }, 
    store_name:{
        type:String,
        default:null

    }, 
    customer_id:{
        type:String,
        default:null

    }, 
    osc_order_comment:{
        type:String,
        default:null
    },
    base_discount_amount:{
        type:Number,
        default:0
    }, 
    grand_total:{
        type:Number,
        default:0
    },
    base_grand_total:{
        type:Number,
        default:0
    }, 
    base_currency_code:{
        type:String,
        default:null
    },
    base_shipping_amount:{
        type:Number,
        default:0
    },
    order_currency_code:{
        type:String,
        default:null
    },
    base_shipping_tax_amount:{
        type:Number,
        default:0
    },
    base_subtotal:{
        type:Number,
        default:0
    },
    base_tax_amount:{
        type:Number,
        default:0
    },
    base_to_global_rate:{
        type:Number,
        default:0
    },
    base_to_order_rate:{
        type:Number,
        default:0
    },
    base_total_paid:{
        type:Number,
        default:0
    },
    base_total_refunded:{
        type:Number,
        default:0
    },
    base_total_qty_ordered:{
        type:Number,
        default:0
    },
    discount_amount:{
        type:Number,
        default:0
    },
    shipping_amount:{
        type:Number,
        default:0
    },
    shipping_tax_amount:{
        type:Number,
        default:0
    },
    store_to_base_rate:{
        type:Number,
        default:0
    },
    store_to_order_rate:{
        type:Number,
        default:0
    },
    subtotal:{
        type:Number,
        default:0
    },
    tax_amount:{
        type:Number,
        default:0
    },
    total_paid:{
        type:Number,
        default:0
    },
    total_qty_ordered:{
        type:Number,
        default:0
    },
    customer_is_guest:{
        type:Number,
        default:0
    },
    billing_address_id:{
        type:UserAddressSchema,
        default:null
    },
    quote_address_id:{
        type:String,
        default:null
    },
    quote_id:{
        type:Number,
        default:0
    },
    shipping_address_id:{
        type:UserAddressSchema,
        default:null
    },
    base_shipping_discount_amount:{
        type:Number,
        default:0
    },
    base_subtotal_incl_tax:{
        type:Number,
        default:0
    },
    payment_authorization_amount:{
        type:Number,
    },
    shipping_discount_amount:{
        type:Number,
        default:0
    },
    subtotal_incl_tax:{
        type:Number,
        default:0
    },
    total_due:{
        type:Number,
        default:0
    },
    weight:{
        type:Number,
        default:0 
    },
    original_increment_id:{
        type:String,
        default:null 
    },
    remote_ip:{
        type:String,
        default:null 
    },
    shipping_method:{
        type:String,
        default:null 
    },
    store_currency_code:{
        type:String,
        default:null 
    },
    customer_note:{
        type:String,
        default:null 
    },

    created_at : {
        type : Date,
        required : false,
        "default" : Date.now,
        timezone: "Asia/Kolkata",
    },
    total_item_count:{
        type:Number,
        default:0 
    },
    shipping_incl_tax:{
        type:Number,
        default:0 
    },
    base_shipping_incl_tax:{
        type:Number,
        default:0 
    },
    coupon_rule_name:{
        type:String,
        default:null 
    },
    gift_message_id:{
        type:String,
        default:null   
    },
    paypal_ipn_customer_notified:{
        type:Number,
        default:0 
    },
    mp_delivery_information:{
        type:String,
        default:null   
    },
    vendor_description:{
        type:String,
        default:null   
    },
    delivery_time:{
        type:String,
        default:null 
    },
    deliverydate:{
        type:Date,
        default:null 
    },
    vendor_id:{
        type:String,
        default:null 
    },
    vendor_name:{
        type:String,
        default:null   
    },
    vendor_price:{
        type:String,
        default:null  
    },
    vendor_payment:{
        type:String,
        default:null 
    },
    time_slot:{
        type:String,
        default:null 
    },
    occasion:{
        type:String,
        default:null 
    },
    delivery_charge:{
        type:String,
        default:null 
    },
    product_data:{
        type:String,
        default:null 
    },
    // product_names:{
    //     type:String,
    //     default:null 
    // },
    // product_skus:{
    //     type:String,
    //     default:null  
    // },
    // product_prices:{
    //     type:String,
    //     default:null 
    // },
    // order_vendor_price:{
    //     type:String,
    //     default:null 
    // },
    // product_qty_ordered:{
    //     type:String,
    //     default:null 
    // },
    // product_url_keys:{
    //     type:String,
    //     default:null 
    // },
    // product_image_urls:{
    //     type:String,
    //     default:null 
    // },   
    payment_method_code:{
        type:String,
        default:null 
    }

});
mongoose.model('magento_bookings',Schema);

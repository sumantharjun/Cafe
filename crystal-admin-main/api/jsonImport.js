module.exports  = {
    permissions: {
        loyalty_program: true,
        wallet: true,
        addloyalitypoints: true,
        viewinventory: true,
        inhouseusage: true,
        returndamage: true,
        lostdamage: true,
        addinventory: true,
        variantcat: true,
        supplier: true,
        coupon: true,
        variant: true,
        feedback: true,
        stock: true,
        region: true, 
    },
    adminLoginCredentials: {
        email: 'saif@gmail.com',
        password: 'XYZ',
        mobile:'1234567891'

    },
    databaseName: "cheroney",
    // databaseName: "t9l-saas",
    companyDetails: {
            name: 'Crystal Sea',
            address:{
                address: 'SCO-5, near RB',
                country: 'india',
                state: 'Delhi (NCT)',
                state_code: 1234,
                city: 'Central Delhi',
                pincode:'110004',
                locality: 'Delhi',
                latitude: '28.60741',
                longitude: '77.19116',
            },
           
            isDefault: true,
            FSSAI_NO: 'FSSAI',
            GSTIN_UIN: 'GSTIN',
            email: 'saif@gmail.com.',
            GSTIN_Suffix:"FB/23-24//",
            // logo: 'xyz',
            consumer_number: '+919667066462 or +917217675253',
            hospitality_number: '1234567891',
       },
    deliveryDetails: {
        ApplyShippingbelow : 750,
        COD: "yes",
        MOQ: "yes",     //minimum order price
        MOQ_Charges: 499,   //minimum order price value
        ShippingPrice: "yes",
        ShippingPriceValue: 50,
        MultipleArray: [
        {slot_level: "1PM-5PM", cutofTime: "07:00", nooforder: "", status: false},

        {slot_level: "5PM-8PM", cutofTime: "13:00", nooforder: "", status: false},

        {slot_level: "12-6PM", cutofTime: "12:00", nooforder: "", status: true},
        ],

        // Pincode: "yes",
        // Region_ID: "yes",
        // Next_day_delivery_2pm_8pm: "yes",
        // Next_day_delivery_8am_2pm: "yes",
        // Next_day_delivery_Standard_9am_9pm: "yes",
        // Same_day_delivery_till_2pm: "yes",
        // Slot1String: "10 am -02 pm",
        // Slot2String: "10 am -02 pm",
        // Slot3String: "10 am -02 pm",
        // Slot4String: "10 am -02 pm",
        // Slot5String: "10 am -02 pm",
        // Standard_delivery: "yes",
        // farm_pick_up_time: "14:00",
        // same_day_delivery_time: "14:00",
        // Free_Shipping: "yes",


       },
    baseUrl: "http://localhost:1235",
    brandName:'Crystal Sea',
    orderSlogan:'Happly Cooking!',
    setting_image: "", //jpeg
    invoice_code_initial: "FI",
    invoice_Year: `23-24`, 

}

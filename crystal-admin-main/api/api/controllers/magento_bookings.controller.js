var mongoose = require("mongoose");
var moment = require("moment");
var multer = require("multer");
var vendorDataJson = require("../../jsons/vendorData.json");
const { Readable } = require('stream');
const csvjson = require("csvjson");
var User = mongoose.model("Users");

var table = mongoose.model("magento_bookings");

var UserAddress = mongoose.model("UserAddress");
const csv = require('csv-parser');
var path = require("path");

var OrderAddress = mongoose.model("OrderAddress");

var common = require("../../common");


const readXlsxFile = require('read-excel-file/node');

module.exports.UploadBookingsData = async function (req, res) {
  try {
    const files = req.files;

    if (!files || Object.keys(files).length === 0) {
      return res.status(400).send('No files were uploaded.');
    }

    const results = {};

    //excel
    // Process each uploaded file
    // for (const key in files) {
    //   if (key) {
    //     const file = files[key][0]; // Assuming you expect only one file for each field

    //     // Use readXlsxFile instead of read
    //     const rows = await readXlsxFile(file.buffer);

    //     // Assuming the first row contains column names
    //     const columnNames = rows[0];

    //     // Process data and map rows using column names
    //     const mappedData = rows.slice(1).map((row) => {
    //       const rowData = {};
    //       columnNames.forEach((columnName, index) => {
    //         rowData[columnName] = row[index];
    //       });
    //       return rowData;
    //     });

    //     results[key] = mappedData;
    //   }
    // }

    //csv
   
    async function parseCSV(file) {
      // var results = [];
    
      try {

        return new Promise((resolve, reject) => {
          const results = [];
          const stream = Readable.from([file.toString()]); // Convert buffer to readable stream
      
          stream
            .pipe(csv())
            .on('data', (data) => {
              results.push(data);
            })
            .on('end', () => {
              resolve(results);
            })
            .on('error', (error) => {
              reject(error);
            });
        });
      } catch (error) {
        console.error('Error parsing CSV:', error.message);
        throw error;
      }
    
      // return results;
    }
    
    const promises = [];
    for (const key in files) {
      if (key) {
        console.log('key1')
        // const file = files[key][0];
        let file = files[key][0]
        // results[key] = await Promise.all(parseCSV(file.buffer));

        promises.push(parseCSV(file.buffer));
        console.log('key1')

      }
    }

    const parsedResults = await Promise.all(promises);
    // console.log(parsedResults);
      // results['bookingData'] = parsedResults



    var bookingData = {}
 
      var bookingArray = []
      var order_date, deliverydate, created_at, parts, containsSlash, deliveryDateMp, deliveryTime;
      let count = 0;
      // for(let i of results['bookingData']){
        // for(let i of parsedResults){
      for (const records of parsedResults) {
        for (const i of records) {

        count++;
        console.log(count);
        // console.log(JSON.stringify(i));

        bookingData = {};
        // bookingData['shipping_address_id'] = await UserAddress.findOne({magento_address_id:i.shipping_address_id}).lean()
        // bookingData['billing_address_id'] = await UserAddress.findOne({magento_address_id:i.shipping_address_id}).lean()
        bookingData['shipping_address_id'] =  await OrderAddress.findOne({magento_address_id:i.shipping_address_id}).lean()
        bookingData['billing_address_id'] = await OrderAddress.findOne({magento_address_id:i.billing_address_id}).lean()

        
        parts = ''
        order_date = ''
        if(i.order_date){
          order_date = i.order_date; // Your date string
          // containsSlash = /\//.test(order_date);

          // if (containsSlash) {
          //   parts = order_date.split('/'); // Split the string by '-'
          // }else{
          //   parts = order_date.split('-'); // Split the string by '-'
          // }
          // // parts = order_date.split('-'); // Split the string by '-'
  
          // // Reformat the date string to 'MM/DD/YYYY' or 'YYYY-MM-DD' format
          // order_date = `${parts[2]}-${parts[1]}-${parts[0]}`; // Assuming 'YYYY-MM-DD' format
  
          order_date = new Date(order_date); 
        }
   
        
        deliverydate = ''
        if(i.deliverydate){
          deliverydate = i.deliverydate; // Your date string
          // containsSlash = /\//.test(deliverydate);

          // if (containsSlash) {
          //   parts = deliverydate.split('/'); // Split the string by '-'
          // }else{

            // parts = deliverydate.split('-'); // Split the string by '-'
          // }
  
          // // Reformat the date string to 'MM/DD/YYYY' or 'YYYY-MM-DD' format
          // deliverydate = `${parts[2]}-${parts[1]}-${parts[0]}`; // Assuming 'YYYY-MM-DD' format
  
          deliverydate = new Date(deliverydate); 
        }
        deliveryDateMp = ''
      if(i.mp_delivery_information){
      deliveryDateMp = JSON.parse(i.mp_delivery_information)?.deliveryDate 
          
      if(deliveryDateMp){
        parts = deliveryDateMp.split('-'); // Split the string by '-'
                // Reformat the date string to 'MM/DD/YYYY' or 'YYYY-MM-DD' format
        if(parts[2].length == 4){
        deliveryDateMp = `${parts[2]}-${parts[1]}-${parts[0]}`; // Assuming 'YYYY-MM-DD' format
        }
        else{
        deliveryDateMp = `${parts[0]}-${parts[1]}-${parts[2]}`; // Assuming 'YYYY-MM-DD' format
        }
        deliveryDateMp = new Date(deliveryDateMp); 
      }



      }

        created_at = ''
        if(i.created_at){
          created_at = i.created_at; // Your date string
          // containsSlash = /\//.test(created_at);

          // if (containsSlash) {
          //   parts = created_at.split('/'); // Split the string by '-'
          // }else{
          //   parts = created_at.split('-'); // Split the string by '-'
          // }
          // // parts = created_at.split('-'); // Split the string by '-'
  
          // // Reformat the date string to 'MM/DD/YYYY' or 'YYYY-MM-DD' format
          // created_at = `${parts[2]}-${parts[1]}-${parts[0]}`; // Assuming 'YYYY-MM-DD' format
  
          created_at = new Date(created_at); 

        }
        deliveryTime = ''
        if(i.mp_delivery_information && !i.delivery_time){
          deliveryTime = JSON.parse(i.mp_delivery_information)?.deliveryTime
        }
// console.log(Object.values(i)[0]); // Accessing 'order_increment_id' with single quotes

        // if(count == 10){
        //   return res.json({doc:"toc"});
        // }
        bookingData['product_data'] = Object.values(i)[0];
        bookingData['order_increment_id'] = i.order_increment_id;
        bookingData['order_id'] = i.order_id;
        // bookingData['order_date'] = i.order_date;
        bookingData['order_date'] = order_date;
        bookingData['order_status'] = i.order_status;
        bookingData['customer_email'] = i.customer_email;
        bookingData['customer_name'] = i.customer_first_name + ' ' + i.customer_last_name; //i.customer_name;
        bookingData['order_coupon_code'] = i.order_coupon_code;
        bookingData['order_shipping_description'] = i.order_shipping_description;
        bookingData['order_is_virtual'] = i.order_is_virtual;
        bookingData['store_name'] = i.store_name;
        bookingData['customer_id'] = i.customer_id;
        bookingData['osc_order_comment'] = i.osc_order_comment;
        bookingData['base_discount_amount'] = i.base_discount_amount;
        bookingData['grand_total'] = i.grand_total;
        bookingData['base_grand_total'] = i.base_grand_total;
        bookingData['base_currency_code'] = i.base_currency_code;
        bookingData['base_shipping_amount'] = i.base_shipping_amount;
        bookingData['order_currency_code'] = i.order_currency_code;
        bookingData['base_shipping_tax_amount'] = i.base_shipping_tax_amount;
        bookingData['base_subtotal'] = i.base_subtotal;
        bookingData['base_tax_amount'] = i.base_tax_amount;
        bookingData['base_to_global_rate'] = i.base_to_global_rate;
        bookingData['base_to_order_rate'] = i.base_to_order_rate;
        bookingData['base_total_paid'] = i.base_total_paid;
        bookingData['base_total_refunded'] = i.base_total_refunded;
        bookingData['base_total_qty_ordered'] = i.base_total_qty_ordered;
        bookingData['discount_amount'] = i.discount_amount;
        bookingData['shipping_amount'] = i.shipping_amount;
        bookingData['shipping_tax_amount'] = i.shipping_tax_amount;
        bookingData['store_to_base_rate'] = i.store_to_base_rate;
        bookingData['store_to_order_rate'] = i.store_to_order_rate;
        bookingData['subtotal'] = i.subtotal;
        bookingData['base_subtotal'] = i.base_subtotal;
        bookingData['tax_amount'] = i.tax_amount;
        bookingData['total_paid'] = i.total_paid;
        bookingData['total_qty_ordered'] = i.total_qty_ordered;
        bookingData['customer_is_guest'] = i.customer_is_guest;
        // bookingData['billing_address_id'] = i.billing_address_id;
        bookingData['quote_address_id'] = i.quote_address_id;
        bookingData['quote_id'] = i.quote_id;
        // bookingData['shipping_address_id'] = i.shipping_address_id;
        bookingData['base_shipping_discount_amount'] = i.base_shipping_discount_amount;
        bookingData['base_subtotal_incl_tax'] = i.base_subtotal_incl_tax;
        bookingData['payment_authorization_amount'] = i.payment_authorization_amount;
        bookingData['shipping_discount_amount'] = i.shipping_discount_amount;
        bookingData['subtotal_incl_tax'] = i.subtotal_incl_tax;
        bookingData['total_due'] = i.total_due;
        bookingData['weight'] = i.weight;
        bookingData['original_increment_id'] = i.original_increment_id;
        bookingData['remote_ip'] = i.remote_ip;
        bookingData['shipping_method'] = i.shipping_method;
        bookingData['store_currency_code'] = i.store_currency_code;
        bookingData['customer_note'] = i.customer_note;
        bookingData['created_at'] = created_at;
        bookingData['total_item_count'] = i.total_item_count;
        bookingData['shipping_incl_tax'] = i.shipping_incl_tax;
        bookingData['base_shipping_incl_tax'] = i.base_shipping_incl_tax;
        bookingData['coupon_rule_name'] = i.coupon_rule_name;
        bookingData['gift_message_id'] = i.gift_message_id;
        bookingData['paypal_ipn_customer_notified'] = i.paypal_ipn_customer_notified;
        bookingData['mp_delivery_information'] = i.mp_delivery_information;
        bookingData['vendor_description'] = i.vendor_description;
        bookingData['delivery_time'] = i.delivery_time || deliveryTime ;
        bookingData['deliverydate'] = deliverydate  ||  deliveryDateMp;//i.mp_delivery_information ? console.log(JSON.parse(i.mp_delivery_information)) : '';
        // bookingData['deliverydate'] = i.deliverydate ? i.deliverydate : '' || i.mp_delivery_information ? JSON.parse(i.mp_delivery_information)?.deliveryDate : null;//i.mp_delivery_information ? console.log(JSON.parse(i.mp_delivery_information)) : '';
        bookingData['vendor_id'] = i.vendor_id;        

        bookingData['vendor_name'] = i.vendor_name;
        bookingData['vendor_price'] = i.vendor_price;
        bookingData['vendor_payment'] = i.vendor_payment;
        bookingData['time_slot'] = i.time_slot;
        bookingData['occasion'] = i.occasion;
        bookingData['delivery_charge'] = i.delivery_charge;
        // bookingData['product_names'] = i.product_names;
        // bookingData['product_skus'] = i.product_skus;
        // bookingData['product_prices'] = i.product_prices;
        // bookingData['order_vendor_price'] = i.order_vendor_price;
        // bookingData['product_qty_ordered'] = i.product_qty_ordered;
        // bookingData['product_url_keys'] = i.product_url_keys;
        // bookingData['product_image_urls'] = i.product_image_urls;
        bookingData['payment_method_code'] = i.payment_method_code;
 
        // console.log(bookingData['delivery_time'],'arr',i.delivery_time);
        // bookingArray.push(bookingData)
        // console.log(bookingData['deliverydate'],bookingData['delivery_time'])

        await table.create(bookingData);
        console.log(i.order_increment_id);
      }
    }
      // return res.json({bookingArray})
      // await table.insertMany(bookingArray);

      //exception if need different shipping
      // addressArray = []
      // for(i of results['shippingData']){
      //   // customer_id	customer_email	address_id	customer_name	phone_number	street_address	city	region	postcode	country_name	is_default_billing															          customerData = {};
      //   // customer_id	customer_email	address_id	customer_name	phone_number	street_address	city	region	postcode	country_id	is_default_shipping															
      //   customerData = {};
      //   if(!checkDuplicate.includes(i.address_id)){

        
      //     checkDuplicate.push(i.address_id)
      //     phone = i.phone_number.trim().split(',');
      //     customerData['magento_customer_id'] = i.customer_id;
      //     customerData['email'] = i.customer_email;
      //     customerData['magento_address_id'] = i.address_id;
      //     customerData['user_id'] = customerIds[customerData['magento_customer_id']];
      //     customerData['name'] = i.customer_name;
      //     customerData['telephone'] = phone[0];
      //     customerData['alternateMobile'] = phone[1];
          
      //     customerData['street'] = i.street_address;
      //     customerData['city'] = i.city;
      //     customerData['state'] = i.region;
      //     customerData['pincode'] = i.postcode;
      //     customerData['country'] = i.country_name;
      //     customerData['type'] = 'shipping';

      //     addressArray.push(customerData)
          
      //   }

      // }
      // await UserAddress.insertMany(addressArray);


    return res.json({ msg: "file uploaded", status:true, code:1 });
  } catch (error) {
    // console.error('Error reading Excel files:', error.message);
    console.error('Error reading CSV files:', error.message);
    res.status(500).json({ error: error.message, msg:'Internal Server Error' });
  }
};

module.exports.UploadBookingsFixedTimeData = async function (req, res) {
  try {
    const files = req.files;

    if (!files || Object.keys(files).length === 0) {
      return res.status(400).send('No files were uploaded.');
    }

    const results = {};

    //excel
    // Process each uploaded file
    // for (const key in files) {
    //   if (key) {
    //     const file = files[key][0]; // Assuming you expect only one file for each field

    //     // Use readXlsxFile instead of read
    //     const rows = await readXlsxFile(file.buffer);

    //     // Assuming the first row contains column names
    //     const columnNames = rows[0];

    //     // Process data and map rows using column names
    //     const mappedData = rows.slice(1).map((row) => {
    //       const rowData = {};
    //       columnNames.forEach((columnName, index) => {
    //         rowData[columnName] = row[index];
    //       });
    //       return rowData;
    //     });

    //     results[key] = mappedData;
    //   }
    // }

    //csv
   
    async function parseCSV(file) {
      // var results = [];
    
      try {

        return new Promise((resolve, reject) => {
          const results = [];
          const stream = Readable.from([file.toString()]); // Convert buffer to readable stream
      
          stream
            .pipe(csv())
            .on('data', (data) => {
              results.push(data);
            })
            .on('end', () => {
              resolve(results);
            })
            .on('error', (error) => {
              reject(error);
            });
        });
      } catch (error) {
        console.error('Error parsing CSV:', error.message);
        throw error;
      }
    
      // return results;
    }
    
    const promises = [];
    for (const key in files) {
      if (key) {
        console.log('key1')
        // const file = files[key][0];
        let file = files[key][0]
        // results[key] = await Promise.all(parseCSV(file.buffer));

        promises.push(parseCSV(file.buffer));
        console.log('key1')

      }
    }

    const parsedResults = await Promise.all(promises);
    // console.log(parsedResults);
      // results['bookingData'] = parsedResults



    var bookingData = {}
 
      var bookingArray = []
      var order_date, deliverydate, created_at, parts, containsSlash, deliveryDateMp, deliveryTime;
      let count = 0;
      // for(let i of results['bookingData']){
        // for(let i of parsedResults){
      for (const records of parsedResults) {
        for (const i of records) {

        count++;
        console.log(count);
        // console.log(JSON.stringify(i));

        bookingData = {};
        
        // parts = ''
  
   
        
      //   deliverydate = ''
      //   if(i.deliverydate){
      //     deliverydate = i.deliverydate; // Your date string
      //     containsSlash = /\//.test(deliverydate);

      //     if (containsSlash) {
      //       parts = deliverydate.split('/'); // Split the string by '-'
      //     }else{
      //       parts = deliverydate.split('-'); // Split the string by '-'
      //     }
  
      //     // Reformat the date string to 'MM/DD/YYYY' or 'YYYY-MM-DD' format
      //     deliverydate = `${parts[2]}-${parts[1]}-${parts[0]}`; // Assuming 'YYYY-MM-DD' format
  
      //     deliverydate = new Date(deliverydate); 
      //   }
      //   deliveryDateMp = ''
      // if(i.mp_delivery_information?.trim() && !i.deliverydate){
      // deliveryDateMp = JSON.parse(i.mp_delivery_information)?.deliveryDate 
          
      // if(deliveryDateMp){
      //   parts = deliveryDateMp.split('-'); // Split the string by '-'
      //           // Reformat the date string to 'MM/DD/YYYY' or 'YYYY-MM-DD' format
      //   if(parts[2].length == 4){
      //   deliveryDateMp = `${parts[2]}-${parts[1]}-${parts[0]}`; // Assuming 'YYYY-MM-DD' format
      //   }
      //   else{
      //   deliveryDateMp = `${parts[0]}-${parts[1]}-${parts[2]}`; // Assuming 'YYYY-MM-DD' format
      //   }
      //   deliveryDateMp = new Date(deliveryDateMp); 
      // }



      // }

   
        deliveryTime = ''
        if(i.mp_delivery_information && !i.delivery_time){
          deliveryTime = JSON.parse(i.mp_delivery_information)?.deliveryTime
        }
// console.log(Object.values(i)[0]); // Accessing 'order_increment_id' with single quotes

        // if(count == 10){
        //   return res.json({doc:"toc"});
        // }

        // bookingData['order_increment_id'] = Object.values(i)[0];
        // bookingData['order_id'] = i.order_id;
        // bookingData['order_date'] = i.order_date;

        bookingData['delivery_time'] = i.delivery_time || deliveryTime ;
        // bookingData['deliverydate'] = i.deliverydate  ||  deliveryDateMp;//i.mp_delivery_information ? console.log(JSON.parse(i.mp_delivery_information)) : '';
      
 
        // console.log(bookingData['delivery_time'],'arr',i.delivery_time);
        // bookingArray.push(bookingData)
        await table.findOneAndUpdate({order_increment_id:Object.values(i)[0]},{$set:bookingData});
        console.log(Object.values(i)[0]);
      }
    }
      // return res.json({bookingArray})
      // await table.insertMany(bookingArray);

      //exception if need different shipping
      // addressArray = []
      // for(i of results['shippingData']){
      //   // customer_id	customer_email	address_id	customer_name	phone_number	street_address	city	region	postcode	country_name	is_default_billing															          customerData = {};
      //   // customer_id	customer_email	address_id	customer_name	phone_number	street_address	city	region	postcode	country_id	is_default_shipping															
      //   customerData = {};
      //   if(!checkDuplicate.includes(i.address_id)){

        
      //     checkDuplicate.push(i.address_id)
      //     phone = i.phone_number.trim().split(',');
      //     customerData['magento_customer_id'] = i.customer_id;
      //     customerData['email'] = i.customer_email;
      //     customerData['magento_address_id'] = i.address_id;
      //     customerData['user_id'] = customerIds[customerData['magento_customer_id']];
      //     customerData['name'] = i.customer_name;
      //     customerData['telephone'] = phone[0];
      //     customerData['alternateMobile'] = phone[1];
          
      //     customerData['street'] = i.street_address;
      //     customerData['city'] = i.city;
      //     customerData['state'] = i.region;
      //     customerData['pincode'] = i.postcode;
      //     customerData['country'] = i.country_name;
      //     customerData['type'] = 'shipping';

      //     addressArray.push(customerData)
          
      //   }

      // }
      // await UserAddress.insertMany(addressArray);


    return res.json({ msg: "file uploaded", status:true, code:1 });
  } catch (error) {
    // console.error('Error reading Excel files:', error.message);
    console.error('Error reading CSV files:', error.message);
    res.status(500).json({ error: error.message, msg:'Internal Server Error' });
  }
};

// module.exports.UploadBookingsData = async function (req, res) {
//   try {
//     const files = req.files;

//     if (!files || Object.keys(files).length === 0) {
//       return res.status(400).send('No files were uploaded.');
//     }

//     const results = {};

//     //excel
//     // Process each uploaded file
//     // for (const key in files) {
//     //   if (key) {
//     //     const file = files[key][0]; // Assuming you expect only one file for each field

//     //     // Use readXlsxFile instead of read
//     //     const rows = await readXlsxFile(file.buffer);

//     //     // Assuming the first row contains column names
//     //     const columnNames = rows[0];

//     //     // Process data and map rows using column names
//     //     const mappedData = rows.slice(1).map((row) => {
//     //       const rowData = {};
//     //       columnNames.forEach((columnName, index) => {
//     //         rowData[columnName] = row[index];
//     //       });
//     //       return rowData;
//     //     });

//     //     results[key] = mappedData;
//     //   }
//     // }

//     //csv
//     for (const key in files) {
//       if (key) {
//         const file = files[key][0]; // Assuming you expect only one file for each field

//         // const csvData = file.buffer.toString(); // Convert buffer to string
//         // const parsedData = csvjson.toObject(csvData); // Parse CSV to JSON

//         // results[key] = parsedData;
//         const csvData = file.buffer.toString(); // Convert buffer to string


//         // Split the CSV data by new lines and process multiline fields
//         const processedData = csvData.split('\n').map((line, index, arr) => {
//           // Check if the line ends with an odd number of double quotes
//           while (line.match(/"/g) && line.match(/"/g).length % 2 !== 0 && index < arr.length - 1) {
//             // Join the current line with the next line to form a complete multiline record
//             line = line.slice(0, -1) + arr[index + 1].trim();
//             arr.splice(index + 1, 1); // Remove the next line from the array
//           }
//           return line;
//         }).join('\n');

//         // Convert the processed CSV data to JSON using csvjson
//         const jsonData = csvjson.toObject(processedData, { quote: '"' });
//         results[key] = jsonData;
//               }
//     }
//         // return res.json({results});

//     var bookingData = {}
 
//       var bookingArray = []
//       var order_date, deliverydate, created_at, parts;
//       for(i of results['bookingData']){

//         bookingData = {};
//         bookingData['shipping_address_id'] = await UserAddress.findOne({magento_address_id:i.shipping_address_id}).lean()
//         bookingData['billing_address_id'] = await UserAddress.findOne({magento_address_id:i.shipping_address_id}).lean()

//         order_date = i.order_date; // Your date string
//         parts = order_date.split('-'); // Split the string by '-'

//         // Reformat the date string to 'MM/DD/YYYY' or 'YYYY-MM-DD' format
//         order_date = `${parts[2]}-${parts[1]}-${parts[0]}`; // Assuming 'YYYY-MM-DD' format

//         order_date = new Date(order_date); 

//         if(i.deliverydate){
//           deliverydate = i.deliverydate; // Your date string
//           parts = deliverydate.split('-'); // Split the string by '-'
  
//           // Reformat the date string to 'MM/DD/YYYY' or 'YYYY-MM-DD' format
//           deliverydate = `${parts[2]}-${parts[1]}-${parts[0]}`; // Assuming 'YYYY-MM-DD' format
  
//           deliverydate = new Date(deliverydate); 
//         }


//         created_at = i.created_at; // Your date string
//         parts = created_at.split('-'); // Split the string by '-'

//         // Reformat the date string to 'MM/DD/YYYY' or 'YYYY-MM-DD' format
//         created_at = `${parts[2]}-${parts[1]}-${parts[0]}`; // Assuming 'YYYY-MM-DD' format

//         created_at = new Date(created_at); 


//         bookingData['order_increment_id'] = i.order_increment_id;
//         bookingData['order_id'] = i.order_id;
//         // bookingData['order_date'] = i.order_date;
//         bookingData['order_date'] = order_date;
//         bookingData['order_status'] = i.order_status;
//         bookingData['customer_email'] = i.customer_email;
//         bookingData['customer_name'] = i.customer_first_name + ' ' + i.customer_last_name; //i.customer_name;
//         bookingData['order_coupon_code'] = i.order_coupon_code;
//         bookingData['order_shipping_description'] = i.order_shipping_description;
//         bookingData['order_is_virtual'] = i.order_is_virtual;
//         bookingData['store_name'] = i.store_name;
//         bookingData['customer_id'] = i.customer_id;
//         bookingData['osc_order_comment'] = i.osc_order_comment;
//         bookingData['base_discount_amount'] = i.base_discount_amount;
//         bookingData['grand_total'] = i.grand_total;
//         bookingData['base_grand_total'] = i.base_grand_total;
//         bookingData['base_currency_code'] = i.base_currency_code;
//         bookingData['base_shipping_amount'] = i.base_shipping_amount;
//         bookingData['order_currency_code'] = i.order_currency_code;
//         bookingData['base_shipping_tax_amount'] = i.base_shipping_tax_amount;
//         bookingData['base_subtotal'] = i.base_subtotal;
//         bookingData['base_tax_amount'] = i.base_tax_amount;
//         bookingData['base_to_global_rate'] = i.base_to_global_rate;
//         bookingData['base_to_order_rate'] = i.base_to_order_rate;
//         bookingData['base_total_paid'] = i.base_total_paid;
//         bookingData['base_total_refunded'] = i.base_total_refunded;
//         bookingData['base_total_qty_ordered'] = i.base_total_qty_ordered;
//         bookingData['discount_amount'] = i.discount_amount;
//         bookingData['shipping_amount'] = i.shipping_amount;
//         bookingData['shipping_tax_amount'] = i.shipping_tax_amount;
//         bookingData['store_to_base_rate'] = i.store_to_base_rate;
//         bookingData['store_to_order_rate'] = i.store_to_order_rate;
//         bookingData['subtotal'] = i.subtotal;
//         bookingData['base_subtotal'] = i.base_subtotal;
//         bookingData['tax_amount'] = i.tax_amount;
//         bookingData['total_paid'] = i.total_paid;
//         bookingData['total_qty_ordered'] = i.total_qty_ordered;
//         bookingData['customer_is_guest'] = i.customer_is_guest;
//         // bookingData['billing_address_id'] = i.billing_address_id;
//         bookingData['quote_address_id'] = i.quote_address_id;
//         bookingData['quote_id'] = i.quote_id;
//         // bookingData['shipping_address_id'] = i.shipping_address_id;
//         bookingData['base_shipping_discount_amount'] = i.base_shipping_discount_amount;
//         bookingData['base_subtotal_incl_tax'] = i.base_subtotal_incl_tax;
//         bookingData['payment_authorization_amount'] = i.payment_authorization_amount;
//         bookingData['shipping_discount_amount'] = i.shipping_discount_amount;
//         bookingData['subtotal_incl_tax'] = i.subtotal_incl_tax;
//         bookingData['total_due'] = i.total_due;
//         bookingData['weight'] = i.weight;
//         bookingData['original_increment_id'] = i.original_increment_id;
//         bookingData['remote_ip'] = i.remote_ip;
//         bookingData['shipping_method'] = i.shipping_method;
//         bookingData['store_currency_code'] = i.store_currency_code;
//         bookingData['customer_note'] = i.customer_note;
//         bookingData['created_at'] = created_at;
//         bookingData['total_item_count'] = i.total_item_count;
//         bookingData['shipping_incl_tax'] = i.shipping_incl_tax;
//         bookingData['base_shipping_incl_tax'] = i.base_shipping_incl_tax;
//         bookingData['coupon_rule_name'] = i.coupon_rule_name;
//         bookingData['gift_message_id'] = i.gift_message_id;
//         bookingData['paypal_ipn_customer_notified'] = i.paypal_ipn_customer_notified;
//         bookingData['mp_delivery_information'] = i.mp_delivery_information;
//         bookingData['vendor_description'] = i.vendor_description;
//         bookingData['delivery_time'] = i.delivery_time || i.mp_delivery_information ? JSON.parse(i.mp_delivery_information)?.deliveryTime : i.delivery_time ;
//         bookingData['deliverydate'] = i.deliverydate ? deliverydate : '' || i.mp_delivery_information ? JSON.parse(i.mp_delivery_information)?.deliveryDate : null;//i.mp_delivery_information ? console.log(JSON.parse(i.mp_delivery_information)) : '';
//         // bookingData['deliverydate'] = i.deliverydate ? i.deliverydate : '' || i.mp_delivery_information ? JSON.parse(i.mp_delivery_information)?.deliveryDate : null;//i.mp_delivery_information ? console.log(JSON.parse(i.mp_delivery_information)) : '';
//         bookingData['vendor_id'] = i.vendor_id;
//         bookingData['vendor_name'] = i.vendor_name;
//         bookingData['vendor_price'] = i.vendor_price;
//         bookingData['vendor_payment'] = i.vendor_payment;
//         bookingData['time_slot'] = i.time_slot;
//         bookingData['occasion'] = i.occasion;
//         bookingData['delivery_charge'] = i.delivery_charge;
//         bookingData['product_names'] = i.product_names;
//         bookingData['product_skus'] = i.product_skus;
//         bookingData['product_prices'] = i.product_prices;
//         bookingData['order_vendor_price'] = i.order_vendor_price;
//         bookingData['product_qty_ordered'] = i.product_qty_ordered;
//         bookingData['product_url_keys'] = i.product_url_keys;
//         bookingData['product_image_urls'] = i.product_image_urls;
//         bookingData['payment_method_code'] = i.payment_method_code;
 
        


//         bookingArray.push(bookingData)
          

//       }
//       // return res.json({bookingArray})
//       await table.insertMany(bookingArray);

//       //exception if need different shipping
//       // addressArray = []
//       // for(i of results['shippingData']){
//       //   // customer_id	customer_email	address_id	customer_name	phone_number	street_address	city	region	postcode	country_name	is_default_billing															          customerData = {};
//       //   // customer_id	customer_email	address_id	customer_name	phone_number	street_address	city	region	postcode	country_id	is_default_shipping															
//       //   customerData = {};
//       //   if(!checkDuplicate.includes(i.address_id)){

        
//       //     checkDuplicate.push(i.address_id)
//       //     phone = i.phone_number.trim().split(',');
//       //     customerData['magento_customer_id'] = i.customer_id;
//       //     customerData['email'] = i.customer_email;
//       //     customerData['magento_address_id'] = i.address_id;
//       //     customerData['user_id'] = customerIds[customerData['magento_customer_id']];
//       //     customerData['name'] = i.customer_name;
//       //     customerData['telephone'] = phone[0];
//       //     customerData['alternateMobile'] = phone[1];
          
//       //     customerData['street'] = i.street_address;
//       //     customerData['city'] = i.city;
//       //     customerData['state'] = i.region;
//       //     customerData['pincode'] = i.postcode;
//       //     customerData['country'] = i.country_name;
//       //     customerData['type'] = 'shipping';

//       //     addressArray.push(customerData)
          
//       //   }

//       // }
//       // await UserAddress.insertMany(addressArray);


//     return res.json({ msg: "file uploaded", status:true, code:1 });
//   } catch (error) {
//     // console.error('Error reading Excel files:', error.message);
//     console.error('Error reading CSV files:', error.message);
//     res.status(500).json({ error: error.message, msg:'Internal Server Error' });
//   }
// };

module.exports.getAll = async function (req, res) {
  try {
    var skip = 0;
    var limit = 132;
  
    if (req.body && req.body.skip) {
      skip = +req.body.skip;
    }
  
    if (req.body && req.body.limit) {
      limit = +req.body.limit;
    }
  
    var DataFilter = {}
    if(req.body.customer_id){
      DataFilter['customer_id'] =   req.body.customer_id;
    }
    if(req.body.customer_name){
      DataFilter['customer_name'] =  { $regex: req.body.customer_name, $options: 'i'};
    }
    if(req.body.customer_email){
      DataFilter['customer_email'] =  { $regex: req.body.customer_email, $options: 'i'};
    }
    if(req.body.order_id){
      DataFilter['order_id'] =  { $regex: req.body.order_id, $options: 'i'};
    }
    if(req.body.order_increment_id){
      DataFilter['order_increment_id'] =  { $regex: req.body.order_increment_id, $options: 'i'};
    }
    if(req.body.vendor_name){
      DataFilter['vendor_name'] =  { $regex: req.body.vendor_name, $options: 'i'};
    }
    // if(req.body.delivery_date){
    //   DataFilter['mp_delivery_information'] =  { $regex: req.body.delivery_date, $options: 'i'};
    // }
    if(req.body.delivery_date){
      DataFilter['deliverydate'] =  new Date(req.body.delivery_date);
    }
    if(req.body.delivery_time){
      DataFilter['delivery_time'] =  { $regex: req.body.delivery_time, $options: 'i'};
    }
    if(req.body.payment_method_code){
      DataFilter['payment_method_code'] =  { $regex: req.body.payment_method_code, $options: 'i'};
    }
    if(req.body.dateFrom && !req.body.dateTo){
      let dateFrom = new Date(req.body.dateFrom);  
      DataFilter['created_at'] = {$gte:dateFrom};
    }
    else if(req.body.dateTo && !req.body.dateFrom){
      let dateTo = new Date(req.body.dateTo);
        DataFilter['created_at'] = {$lte :dateTo};
    }
    else if (req.body.dateTo && req.body.dateFrom){
      let dateFrom = new Date(req.body.dateFrom);
      let dateTo = new Date(req.body.dateTo);
        DataFilter['created_at'] = {$gte:dateFrom,$lte :dateTo};
    }
  
    
    if(req.body.shipping_method){
      DataFilter['shipping_method'] =  { $regex: req.body.shipping_method, $options: 'i'};
    }
    if(req.body.order_status){
      DataFilter['order_status'] =  { $regex: req.body.order_status, $options: 'i'};
    }
    if(req.body.city){
      DataFilter['shipping_address_id.city'] =  { $regex: req.body.city, $options: 'i'};
    }
    if(req.body.state){
      DataFilter['shipping_address_id.state'] =  { $regex: req.body.state, $options: 'i'};
    }
    if(req.body.receiver_name){
      DataFilter['shipping_address_id.name'] =  { $regex: req.body.receiver_name, $options: 'i'};
    }
    if(req.body.receiver_phone){
      DataFilter =  { ...DataFilter, $or:[{'shipping_address_id.telephone':{ $regex: req.body.receiver_phone, $options: 'i'}},{'shipping_address_id.alternateMobile':{ $regex: req.body.receiver_phone, $options: 'i'}} ]};
    }
    
    const count  = await table.count(DataFilter);

    const data = await table.aggregate([
      {$match:DataFilter},


      {
        $lookup: {
          from: "users",
          let: { customerId: "$customer_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$magento_customer_id", "$$customerId"] } } },
            {
              $project: {
                _id: 1,
                user_type: 1, // Include only the user_type field
                version: 1
              }
            }
          ],
          as: "userData",
        },
      },
      // {
      //   $lookup: {
      //     from: "useraddresses",
      //     let: { billingId: "$billing_address_id" },
      //     pipeline: [
      //       { $match: { $expr: { $eq: ["$magento_address_id", "$$billingId"] } } },
      //     ],
      //     as: "billing_address",
      //   },
      // },
      {$sort:{order_date:-1}},
      {$skip:skip},
      {$limit:limit},

    ])
 
    
    
    return res.status(200).json({data,code:1,status:true, count })

  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: error.message, msg:'Internal Server Error' });
  }
}

module.exports.getbyUser = async function (req, res) {
  try {

  
    var DataFilter = {}
    let _id = req.decoded.ID
    let customer = await User.findById(_id);
    let customer_id = customer.magento_customer_id;
    if(!customer_id){
      return res.status(200).json({count:0,data:[],code:1,status:true});
    }
    DataFilter['customer_id'] =   customer_id
   
    
    const count  = await table.count(DataFilter);

    const data = await table.aggregate([
      {$match:DataFilter},


      {$sort:{order_date:-1}},
      // {$skip:skip},
      // {$limit:limit},

    ])
 
    
    
    return res.status(200).json({data,code:1,status:true, count })

  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: error.message, msg:'Internal Server Error' });
  }
}
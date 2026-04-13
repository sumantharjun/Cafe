var mongoose = require("mongoose");
var moment = require("moment");
var multer = require("multer");
var vendorDataJson = require("../../jsons/vendorData.json");
const { Readable } = require('stream');
var User = mongoose.model("Users");
var UserAddress = mongoose.model("UserAddress");
var OrderAddress = mongoose.model("OrderAddress");
const csvjson = require("csvjson");
const fs = require('fs');
// const readline = require('readline');
var bookingDataBase = mongoose.model("bookings");

var common = require("../../common");
const csv = require('csv-parser');
var path = require("path");

const readXlsxFile = require('read-excel-file/node');

var cartDatabase= mongoose.model("addtocarts");






// module.exports.UploadUserData = async function (req, res) {
//   console.log('aaaaaaaaa');
//   try {
//     const files = req.files;

//     if (!files || Object.keys(files).length === 0) {
//       return res.status(400).send('No files were uploaded.');
//     }
//     const results = {};
//     // excel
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

//     // csv
//     for (const key in files) {
//       if (key) {
//         const file = files[key][0]; // Assuming you expect only one file for each field

//         const csvData = file.buffer.toString(); // Convert buffer to string
//         const parsedData = csvjson.toObject(csvData); // Parse CSV to JSON

//         results[key] = parsedData;
//         // const csvData = file.buffer.toString(); // Convert buffer to string


//         // Split the CSV data by new lines and process multiline fields
//         // const processedData = csvData.split('\n').map((line, index, arr) => {
//         //   // Check if the line ends with an odd number of double quotes
//         //   while (line.match(/"/g) && line.match(/"/g).length % 2 !== 0 && index < arr.length - 1) {
//         //     // Join the current line with the next line to form a complete multiline record
//         //     line = line.slice(0, -1) + arr[index + 1].trim();
//         //     arr.splice(index + 1, 1); // Remove the next line from the array
//         //   }
//         //   return line;
//         // }).join('\n');

//         // Merge multiline records
// //         console.log('bbbbb');
// // const processedData = csvData.replace(/([^,\r\n"]"(?:(?:"[^"]*")*[^"]*"[^,\r\n]*[\r\n]+)+[^,\r\n"]*(?:"[^"]*")*[^"]*"[^,\r\n]*)+/g, (match) => {
// //   return match.replace(/\r?\n/g, ', '); // Merge multiline records by replacing newlines with a comma and space
// // });
// // console.log('cccc');
// // // Convert the processed CSV data to JSON using csvjson
// //         const jsonData = csvjson.toObject(processedData, { quote: '"' });
// //         results[key] = jsonData;
// // console.log('dddd');
// //         console.log(jsonData, key)
//               }
//     }

//     return res.json({results});
//     var customerData = {}
//     var customerIds = {};
//     for(i of results['customerData']){
//       // customer_id	customer_email	customer_name	phone_number	customer_group	created_at/customer_since	updated_at	is_active	last_login_at	last_logout_at	customer_status															      if(i == 'customerData'){
//         customerData = {};
//         customerData['magento_customer_id'] = i.customer_id;
//         customerData['email'] = i.customer_email;
//         customerData['name'] = i.customer_firstname + ' ' + i.customer_lastname; //i.customer_name;
//         customerData['contactNumber'] = i.phone_number;
//         customerData['user_type'] = i.customer_group.toLowerCase();
//         customerData['created_at'] = i.created_at,//i['created_at/customer_since'];
//         customerData['updated_at'] = i.updated_at;
//         customerData['status'] = Boolean(i.is_active);
//         customerData['last_login_at'] = i.last_login_at;
//         customerData['last_logout_at'] = i.last_logout_at;
//         customerData['version'] = i.customer_status.toLowerCase();

        
//         var cartId = await cartDatabase.create({})
//         var cartID = mongoose.Types.ObjectId(cartId._id)
//         customerData['cartID'] = cartID;
//         let Userrr = await User.create(customerData);
//         customerIds[customerData['magento_customer_id']] = Userrr._id;
//         await cartDatabase.findByIdAndUpdate(cartId._id,({user_id:Userrr._id}))
//       }
//       var phone;
//       var checkDuplicate = [];
//       var addressArray = []
//       for(i of results['billingData']){
//         // customer_id	customer_email	address_id	customer_name	phone_number	street_address	city	region	postcode	country_name	is_default_billing															          customerData = {};
//         customerData = {};
//         if(!checkDuplicate.includes(i.address_id)){

        
//           checkDuplicate.push(i.address_id)
//           if (typeof i.phone_number === 'string') {
//             phone = i.phone_number.trim().split(',');
//           } else {
//             phone[0] = i.phone_number;
//           }
//           customerData['magento_customer_id'] = i.customer_id;
//           customerData['email'] = i.customer_email;
//           customerData['magento_address_id'] = i.address_id;
//           customerData['user_id'] = customerIds[customerData['magento_customer_id']];
//           customerData['name'] = i.customer_firstname +' '+ i.customer_lastname;//i.customer_name;
//           customerData['telephone'] = phone[0];
//           customerData['alternateMobile'] = phone[1];
          
//           customerData['street'] = i.street_address.replace(/\n/g, '');
//           customerData['city'] = i.city;
//           customerData['state'] = i.region;
//           customerData['pincode'] = i.postcode;
//           customerData['country'] = i.country_name;
//           customerData['type'] = i.is_default_billing == 'TRUE' ? 'billing' : 'shipping';

//           addressArray.push(customerData)
          
//         }

//       }
//       await UserAddress.insertMany(addressArray);

//     // return res.json({ files: addressArray });
//     return res.json({ msg: "file uploaded", status:true, code:1 });

//   } catch (error) {
//     // console.error('Error reading Excel files:', error.message);
//     console.error('Error reading Csv files:', error.message);
//     res.status(500).json({ error: error.message, msg:'Internal Server Error' });
//   }
// };

// module.exports.UploadUserData = async function (req, res) {
//   console.log('aaaaaaaaa');
//   try {
//     const files = req.files;

//     if (!files || Object.keys(files).length === 0) {
//       return res.status(400).send('No files were uploaded.');
//     }
//     const results = {};
//     // excel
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

//     // csv
//     for (const key in files) {
//       if (key) {
//         const file = files[key][0]; // Assuming you expect only one file for each field

//         const csvData = file.buffer.toString(); // Convert buffer to string
//         const parsedData = csvjson.toObject(csvData); // Parse CSV to JSON

//         results[key] = parsedData;
      
//               }
//     }

//     return res.json({results});
//     var customerData = {}
//     var customerIds = {};
//     for(i of results['customerData']){
//       // customer_id	customer_email	customer_name	phone_number	customer_group	created_at/customer_since	updated_at	is_active	last_login_at	last_logout_at	customer_status															      if(i == 'customerData'){
//         customerData = {};
//         customerData['magento_customer_id'] = i.customer_id;
//         customerData['email'] = i.customer_email;
//         customerData['name'] = i.customer_firstname + ' ' + i.customer_lastname; //i.customer_name;
//         customerData['contactNumber'] = i.phone_number;
//         customerData['user_type'] = i.customer_group.toLowerCase();
//         customerData['created_at'] = i.created_at,//i['created_at/customer_since'];
//         customerData['updated_at'] = i.updated_at;
//         customerData['status'] = Boolean(i.is_active);
//         customerData['last_login_at'] = i.last_login_at;
//         customerData['last_logout_at'] = i.last_logout_at;
//         customerData['version'] = i.customer_status.toLowerCase();

        
//         var cartId = await cartDatabase.create({})
//         var cartID = mongoose.Types.ObjectId(cartId._id)
//         customerData['cartID'] = cartID;
//         let Userrr = await User.create(customerData);
//         customerIds[customerData['magento_customer_id']] = Userrr._id;
//         await cartDatabase.findByIdAndUpdate(cartId._id,({user_id:Userrr._id}))
//       }
//       var phone;
//       var checkDuplicate = [];
//       var addressArray = []
//       for(i of results['billingData']){
//         // customer_id	customer_email	address_id	customer_name	phone_number	street_address	city	region	postcode	country_name	is_default_billing															          customerData = {};
//         customerData = {};
//         if(!checkDuplicate.includes(i.address_id)){

        
//           checkDuplicate.push(i.address_id)
//           if (typeof i.phone_number === 'string') {
//             phone = i.phone_number.trim().split(',');
//           } else {
//             phone[0] = i.phone_number;
//           }
//           customerData['magento_customer_id'] = i.customer_id;
//           customerData['email'] = i.customer_email;
//           customerData['magento_address_id'] = i.address_id;
//           customerData['user_id'] = customerIds[customerData['magento_customer_id']];
//           customerData['name'] = i.customer_firstname +' '+ i.customer_lastname;//i.customer_name;
//           customerData['telephone'] = phone[0];
//           customerData['alternateMobile'] = phone[1];
          
//           customerData['street'] = i.street_address.replace(/\n/g, '');
//           customerData['city'] = i.city;
//           customerData['state'] = i.region;
//           customerData['pincode'] = i.postcode;
//           customerData['country'] = i.country_name;
//           customerData['type'] = i.is_default_billing == 'TRUE' ? 'billing' : 'shipping';

//           addressArray.push(customerData)
          
//         }

//       }
//       await UserAddress.insertMany(addressArray);

//     // return res.json({ files: addressArray });
//     return res.json({ msg: "file uploaded", status:true, code:1 });

//   } catch (error) {
//     // console.error('Error reading Excel files:', error.message);
//     console.error('Error reading Csv files:', error.message);
//     res.status(500).json({ error: error.message, msg:'Internal Server Error' });
//   }
// };

// module.exports.UploadUserData =  async function (req, res) {
//   console.log('aaaaaaaaa');
//   try {
//     const files = req.files;

//     if (!files || Object.keys(files).length === 0) {
//       return res.status(400).send('No files were uploaded.');
//     }
//     const results = {};
   
//     async function parseCSV(file) {
//       // const multilineFields = ['street_address', 'other_multiline_field']; // Add other field names containing multiline content
//       const results = [];
    
//       await new Promise((resolve, reject) => {
//         fs.createReadStream(file.buffer)
//           .pipe(csv())
//           .on('data', (row) => {
//             // for (const field of multilineFields) {
//             //   if (row[field] && row[field].includes('\n')) {
//             //     row[field] = row[field].replace(/\r?\n/g, ', '); // Replace newline with comma and space
//             //   }
//             // }
//             results.push(row);
//           })
//           .on('end', () => {
//             resolve();
//           })
//           .on('error', (error) => {
//             reject(error);
//           });
//       });
    
//       // console.log(results); // Parsed JSON data
//       // Now you can proceed with uploading this data to your database
    
//       return results; // Return the parsed data if needed
//     }
    
//     // Call the async function
//     const promises = [];

//     for (const key in files) {
//       if (key) {
//         const file = files[key][0];
//         promises.push(parseCSV(file));
//       }
//     }

//     const parsedResults = await Promise.all(promises);
//     // console.log(parsedResults);
//     console.log('done');
//     return res.json({ parsedResults });

   
//     // var customerData = {}
//     // var customerIds = {};
//     // for(i of results['customerData']){
//     //   // customer_id	customer_email	customer_name	phone_number	customer_group	created_at/customer_since	updated_at	is_active	last_login_at	last_logout_at	customer_status															      if(i == 'customerData'){
//     //     customerData = {};
//     //     customerData['magento_customer_id'] = i.customer_id;
//     //     customerData['email'] = i.customer_email;
//     //     customerData['name'] = i.customer_firstname + ' ' + i.customer_lastname; //i.customer_name;
//     //     customerData['contactNumber'] = i.phone_number;
//     //     customerData['user_type'] = i.customer_group.toLowerCase();
//     //     customerData['created_at'] = i.created_at,//i['created_at/customer_since'];
//     //     customerData['updated_at'] = i.updated_at;
//     //     customerData['status'] = Boolean(i.is_active);
//     //     customerData['last_login_at'] = i.last_login_at;
//     //     customerData['last_logout_at'] = i.last_logout_at;
//     //     customerData['version'] = i.customer_status.toLowerCase();

        
//     //     var cartId = await cartDatabase.create({})
//     //     var cartID = mongoose.Types.ObjectId(cartId._id)
//     //     customerData['cartID'] = cartID;
//     //     let Userrr = await User.create(customerData);
//     //     customerIds[customerData['magento_customer_id']] = Userrr._id;
//     //     await cartDatabase.findByIdAndUpdate(cartId._id,({user_id:Userrr._id}))
//     //   }
//     //   var phone;
//     //   var checkDuplicate = [];
//     //   var addressArray = []
//     //   for(i of results['billingData']){
//     //     // customer_id	customer_email	address_id	customer_name	phone_number	street_address	city	region	postcode	country_name	is_default_billing															          customerData = {};
//     //     customerData = {};
//     //     if(!checkDuplicate.includes(i.address_id)){

        
//     //       checkDuplicate.push(i.address_id)
//     //       if (typeof i.phone_number === 'string') {
//     //         phone = i.phone_number.trim().split(',');
//     //       } else {
//     //         phone[0] = i.phone_number;
//     //       }
//     //       customerData['magento_customer_id'] = i.customer_id;
//     //       customerData['email'] = i.customer_email;
//     //       customerData['magento_address_id'] = i.address_id;
//     //       customerData['user_id'] = customerIds[customerData['magento_customer_id']];
//     //       customerData['name'] = i.customer_firstname +' '+ i.customer_lastname;//i.customer_name;
//     //       customerData['telephone'] = phone[0];
//     //       customerData['alternateMobile'] = phone[1];
          
//     //       customerData['street'] = i.street_address.replace(/\n/g, '');
//     //       customerData['city'] = i.city;
//     //       customerData['state'] = i.region;
//     //       customerData['pincode'] = i.postcode;
//     //       customerData['country'] = i.country_name;
//     //       customerData['type'] = i.is_default_billing == 'TRUE' ? 'billing' : 'shipping';

//     //       addressArray.push(customerData)
          
//     //     }

//     //   }
//     //   await UserAddress.insertMany(addressArray);

//     // return res.json({ files: addressArray });
//     // return res.json({ msg: "file uploaded", status:true, code:1 });

//   } catch (error) {
//     // console.error('Error reading Excel files:', error.message);
//     console.error('Error reading Csv files:', error.message);
//     res.status(500).json({ error: error.message, msg:'Internal Server Error' });
//   }
// };

module.exports.UploadUserData =  async function (req, res) {
  console.log('aaaaaaaaa');
  try {
    const files = req.files;

    if (!files || Object.keys(files).length === 0) {
      return res.status(400).send('No files were uploaded.');
    }
    const results = {};
   
    async function parseCSV(file) {
      var results = [];
    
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

        promises.push(key,parseCSV(file.buffer));
        console.log('key1')

      }
    }

    const parsedResults = await Promise.all(promises);
      results[parsedResults[0]] = parsedResults[1]
      results[parsedResults[2]] = parsedResults[3]

    // const result = await Promise.all(results);


    // const filePath = path.resolve(__dirname, '../../public/migration/customer_migration.js');
    // fs.writeFile(filePath, JSON.stringify(parsedResults), (err) => {
    //   if (err) {
    //     console.error(err);
    //     // res.send('Error writing to CSS file');
    //     return res.status(500).json({data:'Error writing to CSS file',err:err.message, code:0})
  
    //   } else {
    //     console.log('CSS file updated successfully');
    //     // res.send('CSS file updated successfully');
    //     return res.status(200).json({data:'CSS file updated successfully',code:1})
    //   }
    // });    
    console.log('done');

    var customerData = {}
    var customerIds = {};
    for(i of results['customerData']){
      // customer_id	customer_email	customer_name	phone_number	customer_group	created_at/customer_since	updated_at	is_active	last_login_at	last_logout_at	customer_status															      if(i == 'customerData'){
  
      customerData = {};
        customerData['magento_customer_id'] = Object.values(i)[0];
        customerData['email'] = i.customer_email;
        customerData['name'] = i.customer_firstname + ' ' + i.customer_lastname; //i.customer_name;
        customerData['contactNumber'] = i.phone_number;
        customerData['user_type'] = i.customer_group.toLowerCase();
        customerData['created_at'] = i.created_at,//i['created_at/customer_since'];
        customerData['updated_at'] = i.updated_at;
        customerData['status'] = Boolean(i.is_active);
        customerData['last_login_at'] = i.last_login_at;
        customerData['last_logout_at'] = i.last_logout_at;
        customerData['version'] = i.customer_status.toLowerCase();

        
        var cartId = await cartDatabase.create({})
        var cartID = mongoose.Types.ObjectId(cartId._id)
        customerData['cartID'] = cartID;
        let Userrr = await User.create(customerData);
        customerIds[customerData['magento_customer_id']] = Userrr._id;
        await cartDatabase.findByIdAndUpdate(cartId._id,({user_id:Userrr._id}))
      }
      var phone;
      var checkDuplicate = [];
      var addressArray = []; let count = 0;
      for(i of results['billingData']){
        count++;
        // customer_id	customer_email	address_id	customer_name	phone_number	street_address	city	region	postcode	country_name	is_default_billing															          customerData = {};
        customerData = {};console.log(count);
        if(!checkDuplicate.includes(i.address_id)){

        
          checkDuplicate.push(i.address_id)
          if (typeof i.phone_number === 'string') {
            phone = i.phone_number.trim().split(',');
          } else {
            phone[0] = i.phone_number;
          }
          customerData['magento_customer_id'] = i.customer_id;
          customerData['email'] = i.customer_email;
          customerData['magento_address_id'] = i.address_id;
          customerData['user_id'] = customerIds[customerData['magento_customer_id']];
          customerData['name'] = i.customer_firstname +' '+ i.customer_lastname;//i.customer_name;
          customerData['telephone'] = phone[0];
          customerData['alternateMobile'] = phone[1];
          
          customerData['street'] = i.street_address.replace(/\n/g, '');
          customerData['city'] = i.city;
          customerData['state'] = i.region;
          customerData['pincode'] = i.postcode;
          customerData['country'] = i.country_name;
          customerData['type'] = i.is_default_billing == 'true' ? 'billing' : 'shipping';

          await UserAddress.create(customerData);

    
          // addressArray.push(customerData)
          
        }

      }
      // await UserAddress.insertMany(addressArray);

    // return res.json({ files: addressArray });
    return res.json({ msg: "file uploaded", status:true, code:1 });

   
    // var customerData = {}
    // var customerIds = {};
    // for(i of results['customerData']){
    //   // customer_id	customer_email	customer_name	phone_number	customer_group	created_at/customer_since	updated_at	is_active	last_login_at	last_logout_at	customer_status															      if(i == 'customerData'){
    //     customerData = {};
    //     customerData['magento_customer_id'] = i.customer_id;
    //     customerData['email'] = i.customer_email;
    //     customerData['name'] = i.customer_firstname + ' ' + i.customer_lastname; //i.customer_name;
    //     customerData['contactNumber'] = i.phone_number;
    //     customerData['user_type'] = i.customer_group.toLowerCase();
    //     customerData['created_at'] = i.created_at,//i['created_at/customer_since'];
    //     customerData['updated_at'] = i.updated_at;
    //     customerData['status'] = Boolean(i.is_active);
    //     customerData['last_login_at'] = i.last_login_at;
    //     customerData['last_logout_at'] = i.last_logout_at;
    //     customerData['version'] = i.customer_status.toLowerCase();

        
    //     var cartId = await cartDatabase.create({})
    //     var cartID = mongoose.Types.ObjectId(cartId._id)
    //     customerData['cartID'] = cartID;
    //     let Userrr = await User.create(customerData);
    //     customerIds[customerData['magento_customer_id']] = Userrr._id;
    //     await cartDatabase.findByIdAndUpdate(cartId._id,({user_id:Userrr._id}))
    //   }
    //   var phone;
    //   var checkDuplicate = [];
    //   var addressArray = []
    //   for(i of results['billingData']){
    //     // customer_id	customer_email	address_id	customer_name	phone_number	street_address	city	region	postcode	country_name	is_default_billing															          customerData = {};
    //     customerData = {};
    //     if(!checkDuplicate.includes(i.address_id)){

        
    //       checkDuplicate.push(i.address_id)
    //       if (typeof i.phone_number === 'string') {
    //         phone = i.phone_number.trim().split(',');
    //       } else {
    //         phone[0] = i.phone_number;
    //       }
    //       customerData['magento_customer_id'] = i.customer_id;
    //       customerData['email'] = i.customer_email;
    //       customerData['magento_address_id'] = i.address_id;
    //       customerData['user_id'] = customerIds[customerData['magento_customer_id']];
    //       customerData['name'] = i.customer_firstname +' '+ i.customer_lastname;//i.customer_name;
    //       customerData['telephone'] = phone[0];
    //       customerData['alternateMobile'] = phone[1];
          
    //       customerData['street'] = i.street_address.replace(/\n/g, '');
    //       customerData['city'] = i.city;
    //       customerData['state'] = i.region;
    //       customerData['pincode'] = i.postcode;
    //       customerData['country'] = i.country_name;
    //       customerData['type'] = i.is_default_billing == 'TRUE' ? 'billing' : 'shipping';

    //       addressArray.push(customerData)
          
    //     }

    //   }
    //   await UserAddress.insertMany(addressArray);

    // return res.json({ files: addressArray });
    // return res.json({ msg: "file uploaded", status:true, code:1 });

  } catch (error) {
    // console.error('Error reading Excel files:', error.message);
    console.error('Error reading Csv files:', error.message);
    res.status(500).json({ error: error.message, msg:'Internal Server Error' });
  }
};

module.exports.UploadOnlyUserData =  async function (req, res) {
  console.log('aaaaaaaaa');
  try {
    const files = req.files;

    if (!files || Object.keys(files).length === 0) {
      return res.status(400).send('No files were uploaded.');
    }
    const results = {};
   
    async function parseCSV(file) {
      var results = [];
    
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

        promises.push(key,parseCSV(file.buffer));
        console.log('key1')

      }
    }

    const parsedResults = await Promise.all(promises);
      results[parsedResults[0]] = parsedResults[1]

 
    console.log('done');

    var customerData = {}
    var customerIds = {};
    for(i of results['customerData']){
      // customer_id	customer_email	customer_name	phone_number	customer_group	created_at/customer_since	updated_at	is_active	last_login_at	last_logout_at	customer_status															      if(i == 'customerData'){
  
      customerData = {};
        customerData['magento_customer_id'] = Object.values(i)[0];
        customerData['email'] = i.customer_email;
        customerData['name'] = i.customer_firstname + ' ' + i.customer_lastname; //i.customer_name;
        customerData['contactNumber'] = i.phone_number;
        customerData['user_type'] = i.customer_group.toLowerCase();
        customerData['created_at'] = i.created_at,//i['created_at/customer_since'];
        customerData['updated_at'] = i.updated_at;
        customerData['status'] = Boolean(i.is_active);
        customerData['last_login_at'] = i.last_login_at;
        customerData['last_logout_at'] = i.last_logout_at;
        customerData['version'] = i.customer_status.toLowerCase();
        customerData['magento_password'] = i.password_hash;
        

        
        var cartId = await cartDatabase.create({})
        var cartID = mongoose.Types.ObjectId(cartId._id)
        customerData['cartID'] = cartID;
        let Userrr = await User.create(customerData);
        await cartDatabase.findByIdAndUpdate(cartId._id,({user_id:Userrr._id}))

        // customerIds[customerData['magento_customer_id']] = Userrr._id;
        await UserAddress.updateMany({ magento_customer_id: Object.values(i)[0] }, { $set: { user_id: Userrr._id } });

      }
    
    return res.json({ msg: "file uploaded", status:true, code:1 });

   
  

  } catch (error) {
    // console.error('Error reading Excel files:', error.message);
    console.error('Error reading Csv files:', error.message);
    res.status(500).json({ error: error.message, msg:'Internal Server Error' });
  }
};

module.exports.UploadOderAddresses =  async function (req, res) {
  console.log('aaaaaaaaa');
  try {
    const files = req.files;

    if (!files || Object.keys(files).length === 0) {
      return res.status(400).send('No files were uploaded.');
    }
    const results = {};
   
    async function parseCSV(file) {
      var results = [];
    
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

        promises.push(key,parseCSV(file.buffer));
        console.log('key1')

      }
    }

    const parsedResults = await Promise.all(promises);
      // results[parsedResults[0]] = parsedResults[1]

   
    console.log('done');

    var customerData = {}
    var customerIds = {};

      var phone;
      var checkDuplicate = [];
      var addressArray = []; let count = 0;
      for (const i of parsedResults[1]) {
        // for (const i of records) {
        count++;
        // customer_id	customer_email	address_id	customer_name	phone_number	street_address	city	region	postcode	country_name	is_default_billing															          customerData = {};
        customerData = {};console.log(count);
        if(!checkDuplicate.includes(Object.values(i)[0])){
    

        
          checkDuplicate.push(i.address_id)
          if (typeof i.phone_number === 'string') {
            phone = i.phone_number.trim().split(',');
          } else {
            phone[0] = i.phone_number;
          }
          customerData['magento_customer_id'] = i.customer_id;
          customerData['email'] = i.customer_email;
          customerData['magento_address_id'] = Object.values(i)[0];
          // customerData['user_id'] = customerIds[customerData['magento_customer_id']];
          customerData['name'] = i.customer_firstname +' '+ i.customer_lastname;//i.customer_name;
          customerData['telephone'] = phone[0];
          customerData['alternateMobile'] = phone[1];
          
          customerData['street'] = i.street_address.replace(/\n/g, '');
          customerData['city'] = i.city;
          customerData['state'] = i.region;
          customerData['pincode'] = i.postcode;
          customerData['country'] = i.country_name;
          customerData['type'] = i.is_default_billing == 'true' ? 'billing' : 'shipping';

          await OrderAddress.create(customerData);

    
          // addressArray.push(customerData)
          
        }

      // }
    }
      // await UserAddress.insertMany(addressArray);

    // return res.json({ files: addressArray });
    return res.json({ msg: "file uploaded", status:true, code:1 });

   


  } catch (error) {
    // console.error('Error reading Excel files:', error.message);
    console.error('Error reading Csv files:', error.message);
    res.status(500).json({ error: error.message, msg:'Internal Server Error' });
  }
};

module.exports.UploadOnlyUserAddresses =  async function (req, res) {
  console.log('aaaaaaaaa');
  try {
    const files = req.files;

    if (!files || Object.keys(files).length === 0) {
      return res.status(400).send('No files were uploaded.');
    }
    const results = {};
   
    async function parseCSV(file) {
      var results = [];
    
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

        promises.push(key,parseCSV(file.buffer));
        console.log('key1')

      }
    }

    const parsedResults = await Promise.all(promises);
      results[parsedResults[0]] = parsedResults[1]

 
    console.log('done');

    var customerData = {}
    // var customerIds = {};
    // for(i of results['customerData']){
    //   // customer_id	customer_email	customer_name	phone_number	customer_group	created_at/customer_since	updated_at	is_active	last_login_at	last_logout_at	customer_status															      if(i == 'customerData'){
  
    //   customerData = {};
    //     customerData['magento_customer_id'] = Object.values(i)[0];
    //     customerData['email'] = i.customer_email;
    //     customerData['name'] = i.customer_firstname + ' ' + i.customer_lastname; //i.customer_name;
    //     customerData['contactNumber'] = i.phone_number;
    //     customerData['user_type'] = i.customer_group.toLowerCase();
    //     customerData['created_at'] = i.created_at,//i['created_at/customer_since'];
    //     customerData['updated_at'] = i.updated_at;
    //     customerData['status'] = Boolean(i.is_active);
    //     customerData['last_login_at'] = i.last_login_at;
    //     customerData['last_logout_at'] = i.last_logout_at;
    //     customerData['version'] = i.customer_status.toLowerCase();

        
    //     var cartId = await cartDatabase.create({})
    //     var cartID = mongoose.Types.ObjectId(cartId._id)
    //     customerData['cartID'] = cartID;
    //     let Userrr = await User.create(customerData);
    //     customerIds[customerData['magento_customer_id']] = Userrr._id;
    //     await cartDatabase.findByIdAndUpdate(cartId._id,({user_id:Userrr._id}))
    //   }
      var phone;
      var checkDuplicate = [];
      var addressArray = []; let count = 0;
      for(i of results['billingData']){
        count++;
        let Userrr = await User.findOne({magento_customer_id:Object.values(i)[0]},{_id:1});
        let user_id = Userrr?._id || '';

        // customer_id	customer_email	address_id	customer_name	phone_number	street_address	city	region	postcode	country_name	is_default_billing															          customerData = {};
        customerData = {};console.log(count);
        if(!checkDuplicate.includes(i.address_id)){

        
          checkDuplicate.push(i.address_id)
          if (typeof i.phone_number === 'string') {
            phone = i.phone_number.trim().split(',');
          } else {
            phone[0] = i.phone_number;
          }
          customerData['magento_customer_id'] = Object.values(i)[0];
          customerData['email'] = i.customer_email;
          customerData['magento_address_id'] = i.address_id;
          // customerData['user_id'] = customerIds[customerData['magento_customer_id']];
          customerData['user_id'] = user_id || null;

          customerData['name'] = i.customer_firstname +' '+ i.customer_lastname;//i.customer_name;
          customerData['telephone'] = phone[0];
          customerData['alternateMobile'] = phone[1];
          
          customerData['street'] = i.street_address.replace(/\n/g, '');
          customerData['city'] = i.city;
          customerData['state'] = i.region;
          customerData['pincode'] = i.postcode;
          customerData['country'] = i.country_name;
          customerData['type'] = i.is_default_billing == 'true' ? 'billing' : 'shipping';

          // console.log(customerData);
          await UserAddress.create(customerData);

          // addressArray.push(customerData)
          
        }

      }
      // await UserAddress.insertMany(addressArray);

    // return res.json({ files: addressArray });
    return res.json({ msg: "file uploaded", status:true, code:1 });

   

  } catch (error) {
    // console.error('Error reading Excel files:', error.message);
    console.error('Error reading Csv files:', error.message);
    res.status(500).json({ error: error.message, msg:'Internal Server Error' });
  }
};
import React, { useEffect, useState } from 'react';
import cookie from 'js-cookie';
import axiosInstance from '@/axiosConfig';
import Select from 'react-select';
import { Button, Card } from 'react-bootstrap';
import { useRouter } from 'next/router';
import { modularizeImports } from '@/next.config';
import Modal from "react-bootstrap/Modal";
import Form from 'react-bootstrap/Form';
import Switch from "react-switch";
import swal from "sweetalert";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Address } from '@/address';
import Loader from "@/components/loader";
// const moment = require('moment-timezone');
function AddOrder(props) {
  const [customersData, setCustomersData] = useState([]);
  const[fullPageLoading, setFullPageLoading]=useState(false);
  const [customer, setCustomer] = useState('');
  const[addNewBillingAddress, setAddNewBillingAddress]= useState(false)
  const [customerAddress, setCustomerAddress] = useState([]);
  const[cakeMsg, setCakeMsg]= useState('');
  const [selectedAddress, setSelectedAddress] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const[edit, setEdit] = useState('')
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [products, setProducts] = useState([]);
  const [productDropdownList, setProductDropdownList] = useState([]);
 const[orderMsg, setOrderMsg] = useState('')
 
  const[variantList, setVariantList]= useState([])
  const [userId, setUserId] = useState('');
  const[active, setActive] = useState(' ')

  const [paymentMethod, setPaymentMethod] = useState('');
  const [deliverySlot, setDeliverySlot] = useState('');
  const[stdDel, setStdDel] =useState('Standard')
  const[deliveryInfo, setDeliveryInfo] = useState('');
  const[fixedTimeDeliverySlot, setFixedTimeDeliverySlot]= useState('');

  const[adminDiscountType, setAdminDiscountType]= useState('')
  const[adminDiscountAmount, setAdminDiscountAmount] = useState(0)
  const[adminDiscountReason, setAdminDiscountReason]= useState('')
  const [additonalChargesAmount, setAdditionalChargesAmount] = useState('')
  const[ pinMatch, setPinMatch]= useState(false);
  const [pdtPrice, setPdtPrice] = useState('');
  const[subTotal, setSubTotal] = useState('');
  const[total, setTotal] = useState('');
  const[ orderDiscount, setOrderDiscount]= useState('');
  const[orderDeliveryCharges, setOrderDeliveryCharges] = useState('');
  const[showwadd, setShowadd]=useState(false)
  const router = useRouter();
  const [deliveryCharges, setDeliveryCharges] = useState(0);
  const[addType, setAddType] = useState('');
  const[addId, setAddId] = useState('')
  const[paymentInfo, setPaymentInfo]= useState('')
  const[from, setFrom] = useState('')
  const[extraDeliveryCharges, setExtraDeliveryCharges] = useState('')
  const[deliveryDate, setDeliveryDate]= useState('')
  const [Errors , setErrors] = useState({})
  const[updatedShipping, setUpdatedShipping]=useState({})
  const[newCustomer, setNewCustomer]=useState({
    adminID:cookie.get("adminID"),
    user_type:"",
    name:"",
    email:"",
    status:"",
    contactNumber:"",
    SendWelcomeEmail:"",
    gst_number:""
  })
  let sum=0;
  const Countries = [
    'Afghanistan',
    'Albania',
    'Algeria',
    'Andorra',
    'Angola',
    'Antigua & Deps',
    'Argentina',
    'Armenia',
    'Australia',
    'Austria',
    'Azerbaijan',
    'Bahamas',
    'Bahrain',
    'Bangladesh',
    'Barbados',
    'Belarus',
    'Belgium',
    'Belize',
    'Benin',
    'Bhutan',
    'Bolivia',
    'Bosnia Herzegovina',
    'Botswana',
    'Brazil',
    'Brunei',
    'Bulgaria',
    'Burkina',
    'Burundi',
    'Cambodia',
    'Cameroon',
    'Canada',
    'Cape Verde',
    'Central African Rep',
    'Chad',
    'Chile',
    'China',
    'Colombia',
    'Comoros',
    'Congo',
    'Congo {Democratic Rep}',
    'Costa Rica',
    'Croatia',
    'Cuba',
    'Cyprus',
    'Czech Republic',
    'Denmark',
    'Djibouti',
    'Dominica',
    'Dominican Republic',
    'East Timor',
    'Ecuador',
    'Egypt',
    'El Salvador',
    'Equatorial Guinea',
    'Eritrea',
    'Estonia',
    'Ethiopia',
    'Fiji',
    'Finland',
    'France',
    'Gabon',
    'Gambia',
    'Georgia',
    'Germany',
    'Ghana',
    'Greece',
    'Grenada',
    'Guatemala',
    'Guinea',
    'Guinea-Bissau',
    'Guyana',
    'Haiti',
    'Honduras',
    'Hungary',
    'Iceland',
    'India',
    'Indonesia',
    'Iran',
    'Iraq',
    'Ireland {Republic}',
    'Israel',
    'Italy',
    'Ivory Coast',
    'Jamaica',
    'Japan',
    'Jordan',
    'Kazakhstan',
    'Kenya',
    'Kiribati',
    'Korea North',
    'Korea South',
    'Kosovo',
    'Kuwait',
    'Kyrgyzstan',
    'Laos',
    'Latvia',
    'Lebanon',
    'Lesotho',
    'Liberia',
    'Libya',
    'Liechtenstein',
    'Lithuania',
    'Luxembourg',
    'Macedonia',
    'Madagascar',
    'Malawi',
    'Malaysia',
    'Maldives',
    'Mali',
    'Malta',
    'Marshall Islands',
    'Mauritania',
    'Mauritius',
    'Mexico',
    'Micronesia',
    'Moldova',
    'Monaco',
    'Mongolia',
    'Montenegro',
    'Morocco',
    'Mozambique',
    'Myanmar, {Burma}',
    'Namibia',
    'Nauru',
    'Nepal',
    'Netherlands',
    'New Zealand',
    'Nicaragua',
    'Niger',
    'Nigeria',
    'Norway',
    'Oman',
    'Pakistan',
    'Palau',
    'Panama',
    'Papua New Guinea',
    'Paraguay',
    'Peru',
    'Philippines',
    'Poland',
    'Portugal',
    'Qatar',
    'Romania',
    'Russian Federation',
    'Rwanda',
    'St Kitts & Nevis',
    'St Lucia',
    'Saint Vincent & the Grenadines',
    'Samoa',
    'San Marino',
    'Sao Tome & Principe',
    'Saudi Arabia',
    'Senegal',
    'Serbia',
    'Seychelles',
    'Sierra Leone',
    'Singapore',
    'Slovakia',
    'Slovenia',
    'Solomon Islands',
    'Somalia',
    'South Africa',
    'South Sudan',
    'Spain',
    'Sri Lanka',
    'Sudan',
    'Suriname',
    'Swaziland',
    'Sweden',
    'Switzerland',
    'Syria',
    'Taiwan',
    'Tajikistan',
    'Tanzania',
    'Thailand',
    'Togo',
    'Tonga',
    'Trinidad & Tobago',
    'Tunisia',
    'Turkey',
    'Turkmenistan',
    'Tuvalu',
    'Uganda',
    'Ukraine',
    'United Arab Emirates',
    'United Kingdom',
    'United States',
    'Uruguay',
    'Uzbekistan',
    'Vanuatu',
    'Vatican City',
    'Venezuela',
    'Vietnam',
    'Yemen',
    'Zambia',
    'Zimbabwe',
  ];
  const[orderDetails, setOrderDetails] = useState([])
  const[docId, setDocId] = useState('')
  const[final,setFinal]= useState(0)
  const[productList, setProductList]= useState(null)
  const[addLoading, setAddLoading]=useState(false)
  const [addressObj, setAddressObj]= useState({})
  const [showAddAddress, setShowAddAddress]= useState(false)
  const[additionalChargesReason, setAdditionalChargesReason]= useState('')
  const [indianStates, setIndianStates] = useState([
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jammu & Kashmir",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
    "Andaman and Nicobar Islands",
    "Chandigarh",
    "Dadra and Nagar Haveli",
    "Daman and Diu",
    "Lakshadweep",
    "Delhi",
    "Puducherry"
  ]);
const[reorder, setReorder]=useState(false)
const[reorderShip,setReorderShip]= useState(false)
  const [err, setErr] = useState('')
  const[permissions, setPermissions] = useState('')
  const[bookingCode, setBookingCode]=useState(router.query.bookingCode?router.query.bookingCode :'')
  useEffect(()=>{
    if(cookie.get('permissions') && cookie.get('adminToken')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      
    
      if(!JSON.parse(per).includes('createOrderFromBackend')){
        // router.push('/404')
         getDeliveryRelatedInfo()
        getAllProducts();
        if(!reorder){

          getAllCustomers();
      
      }else{
        getDeliveryRelatedInfo()
        getAllProducts();
        if(!reorder){

          getAllCustomers();
      
        }
   
      }
    }else if(!cookie.get('adminToken') || !cookie.get('permissions') ){
      router.push('/admin-login')
    }
 }},[])
 



  useEffect(()=>
  {
    calculateSubtotal()
  },[productList,adminDiscountAmount,additonalChargesAmount,deliveryCharges,selectedAddress, adminDiscountType, orderDiscount, orderMsg, deliveryInstructions])

  useEffect(() => {
    if(!reorder){

      getAddressesOfACustomer();
    }
  }, [userId]);

      useEffect(() => {
        if (router.query.bookingCode) {
            getOrderDetails(router.query.bookingCode);
            setReorder(true);
        }
    }, [router.query.bookingCode]);

    useEffect(() => {
      if (orderDetails && orderDetails.length > 0) {
        setCustomer({
          firstname:orderDetails[0]?.userName.split(" ")[0],
          lastname:orderDetails[0]?.userName.split(" ")[1],
          phone:orderDetails[0]?.userMobile,
          email:orderDetails[0]?.userEmail
        })
        
    
        setSelectedAddress(orderDetails[0]?.shipping_address)
                                    if(deliveryInfo?.extraDeliveryCharges?.filter((obj) =>obj.pincode == orderDetails[0]?.shipping_address.pincode).length > 0){
                                   
                                     setPinMatch(true)
                                      setDeliverySlot('Standard Delivery')
                                      deliveryInfo.extraDeliveryCharges.map((obj) => {
                                        if (obj.pincode == orderDetails[0]?.shipping_address.pincode) {
                                     
                                          setDeliveryCharges(obj.amount)
                                        }})
                                     
                                    } else {
                                      setPinMatch(false)
                                 
                                      setDeliveryCharges( deliverySlot=='Midnight Delivery' ? deliveryInfo.MidNightDelivery_price: deliverySlot=='Standard Delivery' ? deliveryInfo.Standard_delivery_price : deliverySlot=='Fixed Time Delivery' ? deliveryInfo.FixedTimeDelivery_price:0 )
                                    }
                                    
                                   
        setBillingAddress(orderDetails[0]?.billing_address)        
        setOrderMsg(orderDetails[0]?.message_on_letter)
        setDeliveryInstructions(orderDetails[0]?.delivery_instructions)
        setFrom(orderDetails[0]?.senderName)
        setUserId(orderDetails[0]?.user_id?._id)
        setPaymentMethod(orderDetails[0]?.paymentmethod)

        console.log("8888", orderDetails[0]?.bookingdetail)
        const productData = orderDetails[0]?.bookingdetail;
    
        setProducts(productData);
    
        const productDropdownData = orderDetails[0]?.bookingdetail.map((cur) => {
          console.log("6666666", cur)
          const variantDD = async (arr)=>{
            const tempArr= arr.map((i)=>{
            
              // setVariantList(cur.configurableData)
              return{
                label:i.variant_name,
                value:i.variant_name
              }
             
             })
             setVariantList(tempArr)
    }
          variantDD(cur.configurableData)
          return {
            value: cur.product_id,
            label: `${cur.product_name} (${cur.product_SKUCode})`,
            price:cur.price,
            // price:cur.TypeOfProduct === 'simple' ?   cur.simpleData[0]?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? cur?.simpleData[0].occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price : cur?.simpleData[0]?.selling_price
    
            // : cur.TypeOfProduct === 'group'
            // ? cur.groupData[0]?.selling_price
            // : cur.configurableData[0]?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? cur.configurableData[0]?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price : cur.configurableData[0]?.selling_price,
            qty:1,
            TypeOfProduct:cur?.TypeOfProduct, 
            variant_name:cur?.TypeOfProduct == 'configurable' ? cur?.configurableData[0]?.variant_name : "",
            configurableData : cur?.TypeOfProduct == 'configurable' ? cur?.configurableData : [],
          };
        });
    
        setProductList([...productDropdownData]);
      }
  }, [orderDetails]);

  //Function to get the details of all the customers which are then used in the dropdown
  const getAllCustomers = async (email) => {
    try {
      if(!reorder){

        let emaill = email ? email: ""
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        
        const customerData = await axiosInstance.post('/admin/AdminUsersGetAll',{email:emaill,limit:10, skip:0});
        // console.log("2222222", customerData)
        setCustomersData(
          customerData.data.data.map((cur) => {
            return {
              value: cur?.user._id,
              label: `${cur?.user.name} (${cur?.user.email})`,
              phone: cur?.user.contactNumber,
              email:cur?.user.email
            };
          })
        );
      }else if(reorder){
        setCustomer({
          firstname:orderDetails[0]?.userName.split(" ")[0],
          lastname:orderDetails[0]?.userName.split(" ")[1],
          phone:orderDetails[0]?.userMobile,
          email:orderDetails[0]?.userEmail
        })
        
      }
    } catch (error) {
      console.log(error)
    }
 
  };

  // Fetch initial customers to populate dropdown without typing
  useEffect(() => {
    getAllCustomers("");
  }, []);
// Function to get the addresses of a customer which are later displayed in cards
  const getAddressesOfACustomer = async () => {
    try{

      const address = await axiosInstance.post('admin/getUserAddress', { user_id: userId });
  
      setCustomerAddress(address.data.data);
      
      let arr=address.data.data.filter((a)=>a.type=='billing')
      if(arr.length > 0 ){
  
        setBillingAddress(arr[0])
        setAddNewBillingAddress(false)
  
      }
      else{
        setAddNewBillingAddress(true)
      }
      // console.log('AVAILABLE ADDRESSES OF THIS CUSTOMER ', address.data.data);
    }
    catch(err){
      console.error(err);
    }
  };
  const getPincodeInfo = async(pin)=>{
    const Response = await axiosInstance.post(`/zipinfo`,{pincode:pin})
    if(Response.status == 200 && Response.data.data.PostOffice?.length > 0){
        let pininfo = Response.data.data.PostOffice[0]
            setAddressObj({
                ...addressObj,
                pincode:pin,
                city:pininfo.Taluk,
                district:pininfo.District,
                state:pininfo.State,
                country:pininfo.Country
            })
            setSelectedAddress({
              ...selectedAddress,
              pincode:pin,
              city:pininfo.Taluk,
              district:pininfo.District,
              state:pininfo.State,
              country:pininfo.Country
            })
        
    }
    
    }


    //function to get order details in case of re-order
    const getOrderDetails = async (id) =>{
      setFullPageLoading(true)
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      let Order=  await axiosInstance.post('/getAllBookingByAdminFi',{ booking_code :id});
       console.log("1111111111 ", Order.data.data)
       setDocId(Order.data.data[0]._id)
     setOrderDetails(Order.data.data)
     setFullPageLoading(false)
    }

//function to check if occasion price is applicable
    function isDateInRange(targetDate, startDate, endDate) {
      const targetTimestamp = targetDate.getTime();
      const startTimestamp = startDate.getTime();
      const endTimestamp = endDate.getTime();
      
      return targetTimestamp >= startTimestamp && targetTimestamp <= endTimestamp;
      }
  const getAllProducts = async () => {
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const productsResponse = await axiosInstance.post('/productfi/getAll', {limit:2500});

    const productData = productsResponse.data.data;

    setProducts(productData);

    const productDropdownData = productData.map((cur) => {
      // console.log("6666666", cur)
      const variantDD = async (arr)=>{
        const tempArr= arr.map((i)=>{
        
          // setVariantList(cur.configurableData)
          return{
            label:i.variant_name,
            value:i.variant_name
          }
         
         })
         setVariantList(tempArr)
}
      variantDD(cur.configurableData)
      return {
        value: cur._id,
        label: `${cur.product_name} (${cur.SKUCode})`,
        price:cur.TypeOfProduct === 'simple' ?   cur.simpleData[0]?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? cur?.simpleData[0].occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price : cur?.simpleData[0]?.selling_price

        : cur.TypeOfProduct === 'group'
        ? cur.groupData[0]?.selling_price
        : cur.configurableData[0]?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? cur.configurableData[0]?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price : cur.configurableData[0]?.selling_price,
        qty:1,
        TypeOfProduct:cur?.TypeOfProduct, 
        variant_name:cur?.TypeOfProduct == 'configurable' ? cur?.configurableData[0]?.variant_name : "",
        configurableData : cur?.TypeOfProduct == 'configurable' ? cur?.configurableData : [],
      };
    });

    setProductDropdownList(productDropdownData);
    
  };
   

 


  
  
  //Function to add a new customer instead of selecting from the list of existing customers
  const handleNewCustomerAddition = async () =>{
    try{
      setAddLoading(true)
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
     let newCust= await axiosInstance.post('/admin/userCreateByAdmin',newCustomer);
     if(newCust.status==200){
      setShowadd(false)
      setNewCustomer({
        adminID:cookie.get("adminID"),
        user_type:"",
        name:"",
        email:"",
        status:"",
        contactNumber:"",
        SendWelcomeEmail:"",
        gst_number:""
      })
      swal({
        title: 'Customer added, successfully',
        text: "Use the dropdown to find the new customer",
        icon: "success",
        
      })
      // swal(``)
      getAllCustomers();
     
      setAddLoading(false)
     }
     else{
      setShowadd(false)
      swal("Something went wrong, please try again")
     }
    }catch(err){
      // console.log(err)
      setAddLoading(false)
      swal({
        title: 'Error Occurred!',
        text: 'Email already registered',
        icon: "warning",
        timer:3000
      })
    }
  }

  //Function to open the the modal which contains form to add a new address
  const handleView = async (userId,add_type)=>{
    setShowAddAddress(add_type)
   
   
     
  }
  // Function to add a new address
  const addOneAddress = async () => {
    try {
     console.log("4444444", addressObj)
      const contactNumberPattern = /^\d{10}$/;
      if (!contactNumberPattern.test(addressObj.telephone)) {
        console.log("555")
        throw new Error('Contact number must be 10 digits long.');
      }
      setAddLoading(true);
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      let response = await axiosInstance.post("admin/addUserAddress", { ...addressObj,type:showAddAddress, user_id: userId });
  
      // console.log("1111111111111111", response.data.data);
      if (response.status === 201) {
        // console.log("Address added successfully");
        setAddLoading(false);
        setAddressObj({})
        setShowAddAddress(false); 
        getAddressesOfACustomer()
      }
    } catch (err) {
      console.log("ERROR OCCURRED ", err.message);
      swal( err.message? err.message:
        'Address could not be added'
      );
      setAddLoading(false); 
    }
  };

//Function to edit an address
const editAddress = async () =>{
  // console.log("Entered edit address function");
  try {
    setAddLoading(true);

    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    let response = await axiosInstance.post("admin/updateUserAddress", { ...addressObj, user_id: router.query.customerId, _id:addId});

    // console.log("1111111111111111", response.data.data);
    if(response.status == 200){
        setShowAddAddress(false)
       
        swal("Address Updated Successfully")
        setEdit("")
        setAddLoading(false)
        // setAddressObj({})
        
    } else {
      setShowAddAddress(false)
      
      swal("Something went wrong, please try again")
      setEdit("")
    }
    
    
  } catch (err) {
    // console.log("ERROR OCCURRED ", err);
    swal('Address could not be updated');
    setAddLoading(false); 
  }


 }
  //Function to get the pincode settings and the related delivery information
  const getDeliveryRelatedInfo= async ()=>{
   let res= await axiosInstance.get('/admin/pincodeSetting/one')
    setDeliveryInfo(res.data.data)
  }
  
//Function to create a booking by sending data to the backend route via a post request
  const handleBookingCreation = async () => {
    let res;
    await swal({
      text:'Do you want to notify the user?',
      buttons:['No', 'Yes']
    }).then((result)=>{
if(result){
  res=true;
}
else{
res=false;
}})
    try{
      // let convertedDeliveryDate = moment(deliveryDate).tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss');
    //   console.log("DELLLL in indian tz ", convertedDeliveryDate )
    //   console.log("DELLLL NOT in indian tz ", deliveryDate )
    //  console.log( "BBBTTT  ", new Date(deliveryDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))
      // let testDate= new Date(deliveryDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })
      let deliveryDateInRequiredForm = new Date(deliveryDate).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', })
      let bookingRequestdata = {
        backendOrder:true,
        user_id: userId,
        cartDetail: productList ? productList.map((p)=>{return{
          product_id:p.value,
          qty:parseInt(p.qty),
          variant_name:p.variant_name?p.variant_name:null,
          TypeOfProduct:p.TypeOfProduct

        }})
        :[]
        ,
        shipping_address:{
          houseNo : selectedAddress.houseNo ,
          name : selectedAddress.name,
          telephone :selectedAddress.telephone,
          street : selectedAddress.street,
          locality :selectedAddress.locality,
          city : selectedAddress.city,
          address_type : selectedAddress.address_type,
          pincode : selectedAddress.pincode,
          district :selectedAddress.district,
          state : selectedAddress.state,
          type:'shipping',
          country : 'India',
          
        },
        billing_address:{
          houseNo : billingAddress.houseNo ,
          name : billingAddress.name,
          telephone :billingAddress.telephone,
          street : billingAddress.street,
          locality :billingAddress.locality,
          city : billingAddress.city,
          address_type : billingAddress.address_type,
          pincode : billingAddress.pincode,
          district :billingAddress.district,
          state : billingAddress.state,
          type:'billing',
          country : billingAddress.country,
          
        },
     
        additionalChargesReason:`${additionalChargesReason}`,
          pincode: `${selectedAddress.pincode}`,
          message_on_cake:`${cakeMsg}`,
          deliveryCharges:parseInt(deliveryCharges),
          deliverySlot:`${deliverySlot}`,
          delivery_instructions:`${deliveryInstructions}`,
          paymentmethod:`${paymentMethod}`,
          paymentInfo:`${paymentInfo}`,
          additionalCharges:`${additonalChargesAmount}`,
          adminDiscountType:`${adminDiscountType}`,
          adminDiscount:parseInt(adminDiscountAmount),
          adminDiscountReason:`${adminDiscountReason}`,
          message_on_letter: `${orderMsg}`,
          senderName:`${from}`,
          selectedDeliverySlot:{
            date:deliveryDateInRequiredForm, deliveryTime:fixedTimeDeliverySlot
          },
          device_name: "web",
          notifyUser:res,
      };
    
      setErrors({})
      let obj = {}
      if(bookingRequestdata.cartDetail.length ==0){
          obj = {...obj, cartDetail: "No product has been selected"}
      }
      if(!bookingRequestdata.shipping_address.pincode){
        
        obj = {...obj, shipping_address: "Shipping address has not been selected"}
    }
    if(!bookingRequestdata.billing_address.pincode){
      obj = {...obj, billing_address: "Billing address has not been selected"}
  }
  if(!bookingRequestdata.selectedDeliverySlot.date){
    obj = {...obj, selectedDeliverySlot: "Delivery Date has not been selected"}
}


let obj2 = {
  cartDetail : "Product",
  
  shipping_address: "Shipping Address", 
  billing_address: "Billing Address", 
 
  selectedDeliverySlot:"Delivery Date or Delivery Slot",
  // deliverySlot: "Shipping Method", 
 
}
      
      if(Object.keys(obj).length > 0){
        setErrors(obj)
        console.log("444444", obj)
        swal({
            title:"Error",
            text:`You have missed (${Object.keys(obj).map((cc)=>obj2[cc]).join(", ")}) which ${Object.keys(obj).length == 1 ? "is" : 'are'} mandatory field(s)`,
            icon:'error',
            button:'Ok'
        })
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
          });
        return
    }
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      // console.log('Booking Request Data', bookingRequestdata);
  
      // Make your POST request to create a booking 
       const bookingData = await axiosInstance.post('/createBookingByAdminFi', bookingRequestdata);
       if(bookingData.status==200){

         swal({
           title: 'Your order has been created, successfully.',
           text: "",
           icon: "success",
           timer:2000
         })
       }
       
       window.location='/orders'
       
    }catch(error){
      // swal('Oops! Any of the product is not available with the vendor')
      // console.log("4343434", error)

        swal({
          title: "Order creation failed",
          text: error?.response?.data?.data ? error?.response?.data?.data :'oops',
         
          icon: "warning",
           dangerMode: true,
        });
      
    }
     
  };

  //Function to calculate subtotal
  const calculateSubtotal = async()=>{
    let totalPrice=0;
    // console.log("44444444", productList?.length)
    if(productList?.length>0){

      for (let i = 0; i < productList?.length ; i++) {
        for(let j of productList){
          // console.log("GGGGGGGG", j)
          totalPrice+=j.price*j.qty
         
        }
      }

    }
    if(adminDiscountType=='percentage'){
    setFinal(sum-Number( orderDiscount)+Number(additonalChargesAmount)+Number(deliveryCharges))
    }
    else if(adminDiscountType=='amount'){
      setFinal(sum-Number( adminDiscountAmount)+Number(additonalChargesAmount)+Number(deliveryCharges))

    }
    else {
      setFinal(sum+Number(additonalChargesAmount)+Number(deliveryCharges))

    }
    // setFinal(sum-Number( orderDiscount? orderDiscount:adminDiscountAmount? adminDiscountAmount:0)+Number(additonalChargesAmount)+Number(deliveryCharges))

  }


  //Function to calculate discount
  const handleDiscount = async (e)=>{
    // console.log("9999999", e.target.value)
    if(adminDiscountType=='percentage'){
      setAdminDiscountAmount(e.target.value)
      

      setOrderDiscount(Number(sum*(e.target.value/100)))
      
    }
    else{
      setAdminDiscountAmount(e.target.value)
      
    }
  }

  return (
    <div className="page-content flora-addorder-page">
        <div className="header-row flora-row-common">
      <div className="heading-left-content">
          <h1>Add Order</h1>
      </div>
      <div className="heading-right-content">
        <button className="fill-button" onClick={()=>{
          window.location='/orders'}} >Back</button>
      </div>
    </div>
    <div className="grey-form-wrp grey-heading-box flora-row-common addorder-section">
      {
        reorder ? fullPageLoading? <Loader/> :<div> {orderDetails[0]?.userName} ({orderDetails[0]?.userEmail})</div> :
        <div className='flora-row-common addorder-customer-row'>
          <div className='flora-half-col'>
            <div className="form-group">
              <label className="bold-text-color">Select Customer</label>
              <Select
                defaultValue={null}
                name="Select Customer"
                options={customersData}
                className="basic-multi-select"
                classNamePrefix="select"
                placeholder="Select..."
                onChange={(cur)=>{
                  setUserId(cur.value)
                  setCustomer({
                    firstname:cur.label.split(" ")[0],
                    lastname:cur.label.split(" ")[1] || '',
                    phone:cur.phone,
                    email:cur.email
                  })
                }}
                onInputChange={(e)=>{
                  if(e.length>2){
                    getAllCustomers(e)
                  }
                }}
              />
            </div>
          </div>
          <div className='flora-half-col add-new-customer-actions'>
            <div className="form-group" style={{display:'flex', justifyContent:'flex-end', alignItems:'flex-end'}}>
              <button onClick={()=>setShowadd(true)} className="fill-button small-btn-single-flora">Add New Customer</button>
            </div>
          </div>
        </div>
      }
                  <Modal show={reorderShip} className="pincode-popup-bx address-modal" onHide={()=>{
  setReorderShip(false)

}}>
<Modal.Dialog>
  <Modal.Header closeButton>
    <Modal.Title>Edit Shipping Address</Modal.Title>
  </Modal.Header>
  <Modal.Body>
 
  <Form onSubmit={(e)=>{
    e.preventDefault();
    const updatedOrderDetails = [...orderDetails]; 
    updatedOrderDetails[0].shipping_address = { ...selectedAddress }; 
    setOrderDetails(updatedOrderDetails); 
  
   setReorderShip(false)
  }}>

    

     <Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Name" value={selectedAddress.name} required onChange={(e)=>{
          setSelectedAddress({
            ...selectedAddress,
            name :e.target.value
          })
      }}/>
</Form.Group>
<Form.Group className="form-group " controlId="formBasicPassword">
<p className="product-small-heading">Address Type</p>
<Form.Select name="addressType" value={selectedAddress.address_type} onChange={(e)=>{
 setSelectedAddress({
  ...selectedAddress,
  address_type :e.target.value
})
}} required>
        <option value=""> Address Type</option>
        <option value='Home'>Home</option>
        <option value='Office'> Office</option>
        <option value='Other'> Other</option>
        
        </Form.Select>	
</Form.Group>

<Form.Group className="form-group " controlId="formBasicEmail">
  <p className="product-small-heading">Phone Number</p>
  <Form.Control
    type="tel"  
    required
    value={selectedAddress.telephone}
    onChange={(e) => {
      const phoneNumber = e.target.value;
      if (/^\d{10,13}$/.test(phoneNumber)) {
        // Valid phone number length is 10 to 13 digits to allow then to add + and country code
        setSelectedAddress({
          ...selectedAddress,
          telephone: phoneNumber
        });
      } else {
      
        setSelectedAddress({
          ...selectedAddress,
          telephone: phoneNumber
        });
      }
    }}
  />
  {selectedAddress?.telephone?.length > 0 && (selectedAddress?.telephone?.length < 10 || selectedAddress?.telephone?.length > 13) && (
    <p className="error-message">Invalid Mobile Number</p>
  )}
</Form.Group>

      <Form.Group className="form-group" controlId="formBasicEmail">
      <p className="product-small-heading">House No</p>
<Form.Control type="text" placeholder="House No." value={selectedAddress.houseNo} required onChange={(e)=>{
          setSelectedAddress({
            ...selectedAddress,
            houseNo :e.target.value
          })
      }}/>
</Form.Group>
<Form.Group className="form-group " controlId="formBasicEmail">
  <p className="product-small-heading">Street</p>
<Form.Control type="text"  required  value={selectedAddress.street} onChange={(e)=>{
         setSelectedAddress({
          ...selectedAddress,
          street :e.target.value
        })
      }}/>
</Form.Group>
<Form.Group className="form-group " controlId="formBasicPassword">
<p className="product-small-heading">Pincode</p>
  <Form.Control type="text"  required  value={selectedAddress.pincode} onChange={(e)=>{
    if(String(e.target.value).length == 6){
        getPincodeInfo(e.target.value)
    }
 setSelectedAddress({
  ...selectedAddress,
  pincode :e.target.value
})
}}/>
</Form.Group>
<Form.Group className="form-group " controlId="formBasicPassword">
<p className="product-small-heading">City</p>
  <Form.Control type="text"   required  value={selectedAddress.city} onChange={(e)=>{
         setSelectedAddress({
          ...selectedAddress,
          city :e.target.value
        })
      }}/>
</Form.Group>
  <Form.Group className="form-group " controlId="formBasicPassword">
  <p className="product-small-heading">District</p>
  <Form.Control type="text"   required value={selectedAddress.district} onChange={(e)=>{
         setSelectedAddress({
          ...selectedAddress,
          district :e.target.value
        })
      }}/>
</Form.Group>



 <Form.Group className="form-group " controlId="formBasicPassword">
<p className="product-small-heading">State</p>
<Form.Select name="state" required  value={selectedAddress.state} onChange={(e)=>{
 setSelectedAddress({
  ...selectedAddress,
  state :e.target.value
})
}}>
        <option value=""> State</option>
        {indianStates.map((sta)=><option value={sta}>{sta}</option>)}
        </Form.Select>	
</Form.Group> 


<Form.Group className="form-group" controlId="formBasicEmail">
<p className="product-small-heading">Landmark</p>
<Form.Control type='text' value={selectedAddress?.locality} onChange={(e)=>{
 setSelectedAddress({
  ...selectedAddress,
  locality :e.target.value
})
}}  />
</Form.Group>
  <Form.Group className="form-group" controlId="form-submit">
<Button variant="primary" type='submit'  className="fill-button" disabled={addLoading} style={{width:"100%"}} >
{addLoading ? "Submitting" : "Submit"}

</Button>
  </Form.Group>
</Form>
  </Modal.Body>
</Modal.Dialog>
</Modal> 
        { /* Removed duplicate Add New Customer button; unified to top-right action */ }
            <Modal show={showwadd} className="pincode-popup-bx expert_assistance_modal" onHide={()=>{
            setShowadd(false)
           setNewCustomer({
            adminID:cookie.get("adminID"), 
            user_type:"",
            name:"",
            email:"",
            status:"",
            contactNumber:"",
            SendWelcomeEmail:"",
            gst_number:""
           })
          }}>
          <Modal.Dialog>
            <Modal.Header closeButton>
              <Modal.Title> Add Customer</Modal.Title>
            </Modal.Header>
            <Modal.Body>
            <Form onSubmit={(e)=>{
              e.preventDefault()
                handleNewCustomerAddition()
            }}>
                <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Name*" value={newCustomer.name} required onChange={(e)=>{
                    setNewCustomer({
                        ...newCustomer,name:e.target.value
                    })
                }}/>
			</Form.Group>
            <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="email" placeholder="Email*" value={newCustomer.email} required onChange={(e)=>{
                    setNewCustomer({
                        ...newCustomer,email:e.target.value
                    })
                }}/>
			</Form.Group>
            <Form.Group className="form-group" controlId="formBasicPassword">
				<Form.Control type="number" 
                 inputMode="numeric"
                  pattern="[0-9]{10}"
                 placeholder="Phone*"
                required
                 onChange={(e) => {
            setNewCustomer({
                ...newCustomer,contactNumber:e.target.value
            })
        }}
        onInput={(e) => {const value = e.target.value;
          if (!/^\d{10}$/.test(value)) {
            e.target.setCustomValidity("Please enter a 10-digit mobile number.");
          } else {
            e.target.setCustomValidity("");
          }
         }}
         value={newCustomer.contactNumber} 
        />
			</Form.Group>
      <Form.Group className="form-group" controlId="formBasicPassword">
      <Form.Select name="userType" value={newCustomer.user_type} onChange={(e)=>{
        setNewCustomer({
            ...newCustomer,user_type:e.target.value
        })
      }} required>
                  <option value=""> User Type(Group)</option>
                  <option value="General"> General</option>
                  <option value="Wholesale">Wholesale</option>
                  <option value="Corporate"> Corporate</option>
                  <option value="Retail">Retail</option>
                  </Form.Select>	
          </Form.Group>
          <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="GST Number" value={newCustomer.gst_number}  onChange={(e)=>{
                    setNewCustomer({
                        ...newCustomer,gst_number:e.target.value
                    })
                }}/>
			</Form.Group>
            <Switch checked={newCustomer.status} onChange = {(e)=>{setNewCustomer({
                        ...newCustomer,status:e
                    })}} disabled={false} height={30}
                              width={60}
                              id="normal-switch"
                            />
            <Form.Group className="form-group" controlId="form-submit">
			<Button variant="primary" type='submit' disabled={addLoading} className="fill-button" style={{width:"100%"}}>
        {addLoading ? "Submitting" : "Submit"}
			</Button>
            </Form.Group>
			</Form>
            </Modal.Body>
          </Modal.Dialog>
        </Modal>
        </div>
        {
            customer && 
            <div >        
              
              
                          <div className="grey-heading-box">
                            <div className='address-section'>    
                            {
                              reorder ?
                              <div className="grey-heading-box">
                              <div className='billing-information-inner'>
                                                    <h5 className="bottom-gap bold-text-color"> Shipping Address</h5>
                                                    <div className='flora-row-common order-select'>  
                                                          
                                        <div className='flora-third-col bottom-gap add-billing-card-box' >
                            <Card 
                            
                              className='billing-active-card'
                             
                              >
        <Card.Body>
       
        
          <Card.Text>
           
            <Address address={orderDetails[0]?.shipping_address}/>
          </Card.Text>
        
          </Card.Body>
          <p className='customer-edit-icon'>
                <span ><i class="fa-solid fa-pencil" onClick={()=>setReorderShip(true)} ></i></span></p>
          </Card>
         
          </div>
          </div>
          </div> 
          </div>
          :
            <div className='address-heading-row flora-row-common '>
              <div className="heading-left-content"><h5 className="bold-text-color">Select Shipping Address</h5></div>
            
            <div className="heading-right-content text-content-right">
              <button onClick={()=>{handleView(userId, 'shipping')}} className="fill-button">Add New Address</button>
            </div> 
            </div>
                            }
            {
              (addNewBillingAddress && !reorder) &&
             <div> <button onClick={()=>{handleView(userId, 'billing')}} className="fill-button">Add Billing Address</button></div>
            }
            <Modal show={showAddAddress} className="pincode-popup-bx address-modal" onHide={()=>{
              setEdit('')
              setAddressObj({})
  setShowAddAddress(false)

}}>
<Modal.Dialog>
  <Modal.Header closeButton>
    <Modal.Title>{edit=='shipping'? 'Edit Shipping Address' : edit=='billing'? 'Edit Billing Address':'Add Address'}</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    {/* Form for adding a new address */}
  <Form onSubmit={(e)=>{
    e.preventDefault() 
      
      if(edit){
     editAddress();

      }
      else if(!edit){

        addOneAddress();
      }
      getAddressesOfACustomer()
      setAddressObj({})
   
  }}>

     {/*form fields for address details */}


     <Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Name" value={addressObj.name} required onChange={(e)=>{
          setAddressObj({
            ...addressObj,
            name :e.target.value
          })
      }}/>
</Form.Group>


<Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="number" placeholder="Contact Number" value={addressObj.telephone} required onChange={(e)=>{
          setAddressObj({
            ...addressObj,
            telephone :e.target.value
          })
      }}/>
</Form.Group>

     <Form.Group className="form-group" controlId="formBasicPassword">
<Form.Select name="addressType" value={addressObj.address_type} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  address_type :e.target.value
})
}} required>
        <option value=""> Address Type</option>
        <option value='Home'>Home</option>
        <option value='Office'> Office</option>
        <option value='Other'> Other</option>
        
        </Form.Select>	
</Form.Group>
      <Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="House No." value={addressObj.houseNo} required onChange={(e)=>{
          setAddressObj({
            ...addressObj,
            houseNo :e.target.value
          })
      }}/>
</Form.Group>
  <Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Street" value={addressObj.street} required onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          street :e.target.value
        })
      }}/>
</Form.Group>
<Form.Group className="form-group" controlId="formBasicPassword">
  <Form.Control type="text" placeholder="Pincode" value={addressObj.pincode} required onChange={(e)=>{
    if(String(e.target.value).length == 6){
      getPincodeInfo(e.target.value)
  }
         setAddressObj({
          ...addressObj,
          pincode :e.target.value
        })
      }}/>
</Form.Group>
<Form.Group className="form-group" controlId="formBasicPassword">
  <Form.Control type="text" placeholder="City" value={addressObj.city} required onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          city :e.target.value
        })
      }}/>
</Form.Group>
  <Form.Group className="form-group" controlId="formBasicPassword">
  <Form.Control type="text" placeholder="District" value={addressObj.district} required onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          district :e.target.value
        })
      }}/>
</Form.Group>

{/* 
<Form.Group className="form-group" controlId="formBasicPassword">
<Form.Select name="state" value={addressObj.state} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  state :e.target.value
})
}} required>
        <option value=""> State</option>
        {indianStates.map((sta)=><option value={sta}>{sta}</option>)}
        </Form.Select>	
</Form.Group>


<Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Landmark" value={addressObj.locality}  onChange={(e)=>{
          setAddressObj({
            ...addressObj,
            locality :e.target.value
          })
      }}/>
</Form.Group> */}

{(showAddAddress == 'billing' || edit=='billing') && <Form.Group className="form-group" controlId="formBasicPassword">
<label className="product-small-heading">Country</label>
<Form.Select name="state" required  value={addressObj.country} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  country :e.target.value
})
}}>
        <option value="">Select Country</option>
        {Countries.sort().map((sta)=><option value={sta}>{sta}</option>)}
        </Form.Select>	
</Form.Group>
}

{(addressObj.country == 'India' ) ?  <Form.Group className="form-group " controlId="formBasicPassword">
<label className="product-small-heading">State</label>
<Form.Select name="state" required  value={addressObj.state} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  state :e.target.value
})
}}>
        <option value=""> State</option>
        {indianStates.map((sta)=><option value={sta}>{sta}</option>)}
        </Form.Select>	
</Form.Group> : <Form.Group className="form-group " controlId="formBasicPassword">
{/* <label className="product-small-heading">State</label> */}
<Form.Control type="text" placeholder='State' value={addressObj.state} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  state :e.target.value
})
}}  />	
</Form.Group>}

<Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Landmark" value={addressObj.locality}  onChange={(e)=>{
          setAddressObj({
            ...addressObj,
            locality :e.target.value
          })
      }}/>
</Form.Group>
  <Form.Group className="form-group" controlId="form-submit">
<Button variant="primary" type='submit'  className="fill-button" disabled={addLoading} style={{width:"100%"}} >
{addLoading ? "Submitting" : "Submit"}

</Button>
  </Form.Group>
</Form>
  </Modal.Body>
</Modal.Dialog>
</Modal>                        
<div className='flora-row-common order-select add-order-row'>                
            {                  
                              customerAddress &&  customerAddress.length > 0 &&   customerAddress.map((cur,index)=>{
                                if(cur.type=='shipping' ){

                                  return(
                                 <div className={active===index ?'flora-third-col bottom-gap whit-bg-box add-shipping  active-card' : 'flora-third-col bottom-gap whit-bg-box add-shipping'} key={index}>
                            
                                   <Card 
                                     
                                     onClick={()=>{
                                       setActive(index)
                                
                                     setSelectedAddress(cur)
                                    //  console.log("(((((", cur.pincode)
                                     if(deliveryInfo.extraDeliveryCharges.filter((obj) =>obj.pincode == cur.pincode).length > 0){
                                    
                                      setPinMatch(true)
                                       setDeliverySlot('Standard Delivery')
                                       deliveryInfo.extraDeliveryCharges.map((obj) => {
                                         if (obj.pincode == cur.pincode) {
                                      
                                           setDeliveryCharges(obj.amount)
                                         }})
                                      
                                     } else {
                                       setPinMatch(false)
                                  
                                       setDeliveryCharges( deliverySlot=='Midnight Delivery' ? deliveryInfo.MidNightDelivery_price: deliverySlot=='Standard Delivery' ? deliveryInfo.Standard_delivery_price : deliverySlot=='Fixed Time Delivery' ? deliveryInfo.FixedTimeDelivery_price:0 )
                                     }
                                     
                                    
                                     }}>
               <Card.Body>
               
                 <Card.Text>
                  
                   <Address address={cur}/>
                 </Card.Text>
                 <span className='address-editing-icon' onClick={()=>{
                   setAddId(cur._id)
                   setEdit('shipping')
                   setShowAddAddress(true)
                   setAddressObj(cur)
                   }} >Edit<i class="fa-solid fa-pencil" ></i></span>
                 </Card.Body>
                 </Card>
                
                 </div>
     
                                  )
                                }
                                else{
                                  return <></>
                                }
                                 })
           
                            }
                 </div>
                         
                              </div>
                      </div>
                     

{
  reorder 
?<div className="grey-heading-box">
<div className='billing-information-inner'>
                      <h5 className="bottom-gap bold-text-color"> Billing Information</h5>
                      <div className='flora-row-common order-select'>  
                            
          <div className='flora-third-col bottom-gap add-billing-card-box' >
          <Card 
                                         className= 'billing-active-card'
                                        >
<Card.Body>

<Card.Text>

  <Address address={orderDetails[0]?.billing_address}/>
</Card.Text>

</Card.Body>
</Card></div>
</div>
</div>

</div>:
  customerAddress.filter((ad)=>ad.type=='billing').length >0 &&     <div className="grey-heading-box">
   
 
  <div className='billing-information-inner'>
                      <h5 className="bottom-gap bold-text-color"> Billing Information</h5>
                      <div className='flora-row-common order-select'>  
                            
          <div className='flora-third-col bottom-gap add-billing-card-box' >
          <Card 
                                         className= 'billing-active-card'
                                        >
<Card.Body>

<Card.Text>
{/* <b>{billingAddress.address_type && billingAddress.address_type} Address</b><br/>
{billingAddress.name +", "}{billingAddress.telephone}<br/>
{billingAddress.houseNo} {billingAddress.street},{billingAddress.city && billingAddress.city + " "}
{billingAddress.district && billingAddress.district + " "}
{billingAddress.state && billingAddress.state + " "}
{billingAddress.pincode} <br />
{billingAddress.locality && <span>Landmark: {billingAddress.locality}</span>} */}
  <Address address={billingAddress}/>
</Card.Text>
<span className='address-editing-icon' onClick={()=>{
setAddId(billingAddress._id)
setEdit('billing')
setAddressObj(billingAddress)
setShowAddAddress(true)
}}>Edit<i class="fa-solid fa-pencil" ></i></span>
</Card.Body>
</Card></div>
</div>
</div>
</div>
}

       

   
 <div className='grey-heading-box order-prodect-section'>
  {
//     reorder ?<div className='product-dropdown'>
//     <h5  className="bottom-gap bold-text-color">Selected Products</h5>
//     <Select
// className='form-control'
// defaultValue={[productList]}
// name='Select Products'
// isMulti
// options={productDropdownList}
// onChange={setProductList}
// />
// <table className="common-table inner-table-flora select-product" cellPadding="0" cellSpacing="0" align="left" width="100%">
//         <thead>
         
//           <tr>
//             <th scope="col">Product Name</th>
//             <th scope="col">Product Variant</th>
//             <th scope="col">Quantity</th>
//             <th scope="col">Price</th>
//             <th scope="col">Total</th>
            
//           </tr>
//         </thead>  
//         <tbody>
//      {
     

//       productList && productList.map((pdt, indd)=>{
//   console.log("66666",pdt)
//       sum+=  pdt.qty*pdt.price
//        return(
//         <tr key={pdt.value}>
//       <td>{pdt.label}</td>
//       <td>
//         {pdt.TypeOfProduct == 'configurable' ? 
//         <select value={pdt.variant_name} onChange={(e)=>{
//           let arr = [...productList]
//           let obj = {...pdt}
//           let variant = pdt.configurableData.filter((ccc)=>ccc.variant_name == e.target.value)[0]
//           obj['variant_name'] = variant.variant_name
//           // obj['price'] = variant.selling_price
//           obj['price'] = variant?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? variant?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price : variant?.selling_price
        
//           arr[indd] = obj
//           setProductList(arr)
//         }}>
//           {pdt.configurableData.map((cc)=><option value={cc.variant_name}>{cc.variant_name}</option>)}
        
//         </select> : ""}
     
//       </td>
//       <td>
//         <input 
//             type='number'
//             value={pdt.qty}
//             placeholder='Enter Quantity'
            
//             onChange={(e)=>{ 
//               let arr = [...productList]
//               let obj = {...pdt}
//               obj['qty'] = e.target.value
//               arr[indd] = obj
//               setProductList(arr)
//             }}
//             />
            
//         </td>
//         <td>{pdt.price}</td>
// {/* <td>{pdt?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? pdt?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price : pdt?.selling_price
// }</td> */}
//         <td>{pdt.qty*pdt.price}</td>
//         </tr>
//        )
//       })
//      }
//      </tbody>
//      </table>
//     </div> :
   
   
   selectedAddress &&
            <div className='product-dropdown'>
            <h5  className="bottom-gap bold-text-color">Select Products*</h5>
         
 
<Select
className='form-control'
value={productList}
name='Select Products'
isMulti
options={productDropdownList}
onChange={setProductList}
/>
<table className="common-table inner-table-flora select-product" cellPadding="0" cellSpacing="0" align="left" width="100%">
        <thead>
         
          <tr>
            <th scope="col">Product Name</th>
            <th scope="col">Product Variant</th>
            <th scope="col">Quantity</th>
            <th scope="col">Price</th>
            <th scope="col">Total</th>
            
          </tr>
        </thead>  
        <tbody>
     {
     

      productList && productList.map((pdt, indd)=>{
  
      sum+=  pdt.qty*pdt.price
       return(
        <tr key={pdt.value}>
      <td>{pdt.label}</td>
      <td>
        {pdt.TypeOfProduct == 'configurable' ? 
        <select value={pdt.variant_name} onChange={(e)=>{
          let arr = [...productList]
          let obj = {...pdt}
          let variant = pdt.configurableData.filter((ccc)=>ccc.variant_name == e.target.value)[0]
          obj['variant_name'] = variant.variant_name
          // obj['price'] = variant.selling_price
          obj['price'] = variant?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? variant?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price : variant?.selling_price
        
          arr[indd] = obj
          setProductList(arr)
        }}>
          {pdt.configurableData.map((cc)=><option value={cc.variant_name}>{cc.variant_name}</option>)}
        
        </select> : ""}
     
      </td>
      <td>
        <input 
            type='number'
            value={pdt.qty}
            placeholder='Enter Quantity'
            
            onChange={(e)=>{ 
              let arr = [...productList]
              let obj = {...pdt}
              obj['qty'] = e.target.value
              arr[indd] = obj
              setProductList(arr)
            }}
            />
            
        </td>
        <td>{pdt.price}</td>
{/* <td>{pdt?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? pdt?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price : pdt?.selling_price
}</td> */}
        <td>{pdt.qty*pdt.price}</td>
        </tr>
       )
      })
     }
     </tbody>
     </table>
                 </div>
  }
</div>


{
  productList &&
<div className='grey-heading-box'>
            <h5 className="bottom-gap bold-text-color">Cake Message</h5>
            <div className='flora-row-common orderpayment-method'>
             
                                  <div className='orderpayment-col cake-mesaage-product'>
                                  <label for="COD">Message on Cake</label>
                                    <input
                                    type="text"
                                    name="cake_message"
                                    value={cakeMsg}
                                   
                                   onChange={(e)=>setCakeMsg(e.target.value)}
                                    />
                                   
                                     
                                    </div>
                                   
                </div>
                </div>
}



            <div className='grey-heading-box'>
  <div className='delivery-section order-delivery-wrpbox'>
    <h5 className="bottom-gap bold-text-color">Product Delivery</h5>  

    {!pinMatch ? (
      <div className="flora-row-common product-delivery-content-data">
      <div className="flora-third-col bottom-gap">
        <label className="bold-text-color ">Delivery Type*</label>
        
        <select  value={deliverySlot} onChange={(e)=>{
       
       setDeliverySlot(e.target.value)
       setDeliveryCharges(e.target.value=='Midnight Delivery' ? deliveryInfo.MidNightDelivery_price:e.target.value=='Standard Delivery' ? deliveryInfo.Standard_delivery_price :  e.target.value=='fixedTimeDelivery'? deliveryInfo.FixedTimeDelivery_price:0)
       }} >
     <option value=''>Select Delivery Type</option>
     {
      deliveryInfo.MidNightDelivery &&
       <option value='Midnight Delivery'>Midnight Delivery</option>
     }
     
     {
      deliveryInfo.FixedTimeDelivery &&  <option value='fixedTimeDelivery' >Fixed Time Delivery</option> 
     }
     {
      deliveryInfo.Standard_delivery &&
     <option value='Standard Delivery'  >Standard Delivery</option>
     }
     
     </select>
     <span className="err err_delivery_charges"></span>
      </div>
     
       
        {
          deliverySlot &&
      <div className="flora-third-col bottom-gap">
        <label className="bold-text-color ">Delivery Charges*</label>
        <input
          type="number"
          name="deliveryCharges"
          className="form-control"
          placeholder="Enter Delivery Charges"
          // value={ deliverySlot=='Midnight Delivery' ? deliveryInfo.MidNightDelivery_price:deliverySlot=='Standard Delivery' ? deliveryInfo.Standard_delivery_price :  deliverySlot=='Fixed Time Delivery'? deliveryInfo.FixedTimeDelivery_price:0 }
         value={deliveryCharges}
          // onChange={(e)=>setDeliveryCharges(e.target.value)}
        />
        <span className="err err_delivery_charges"></span>
      </div>
        }
     
     <div className="flora-third-col bottom-gap">
      <label class="product-small-heading">Delivery Date*</label>
     
      <DatePicker  
      selected={deliveryDate }
      onChange={(date)=>{
       
        setDeliveryDate(date)}}
      minDate={new Date()} 
      dateFormat="dd-MM-yyyy"
      
       />
  </div>
      <div className="flora-third-col bottom-gap">
        <label className="bold-text-color ">Delivery Instructions</label>
        <input
          type="text"
          name="delivery_instructions"
          value={deliveryInstructions}
          className="form-control"
          placeholder="Enter Delivery Instructions"
          onChange={(e)=>setDeliveryInstructions(e.target.value)}
          
        />
        <span className="err err_delivery_instructions"></span>
      </div>

      {
        deliverySlot=='fixedTimeDelivery' &&
        <div className="flora-third-col bottom-gap">
        <label className="bold-text-color ">Fixed Time Delivery Slots</label>
        <select value={fixedTimeDeliverySlot} onChange={(e)=>setFixedTimeDeliverySlot(e.target.value)}>
        <option value=''>Delivery Slot*</option>
        {
          deliveryInfo.FixedTimeDeliverySlots.map((obj)=>{
           
                 return(
                  // <div className='orderpayment-col'>

<option value={obj.slot_level}>{obj.slot_level}</option>

                 
                  // </div>
                 )
                })
              }
              </select>
        
         
      </div>
      }
    </div>
    ) : 
      
        
          deliveryInfo.extraDeliveryCharges.map((obj) => {
            
            if (obj.pincode == selectedAddress.pincode) {
              // console.log("6666666", obj)
              return (
                <div className="flora-row-common">
                <div className='flora-third-col bottom-gap'>
          <label className='bold-text-color'> Delivery Slot*</label>
          <input
           type="text"
           name="admin_discount"
           value={stdDel} 
           className="form-control"
           placeholder="Enter Extra Delivery Charges for the pincode"
           
          />
         </div>
                <div className='flora-third-col bottom-gap'>
          <label className='bold-text-color'> Delivery Charges</label>
          <input
           type="text"
           name="admin_discount"
           value={obj.amount}
           className="form-control"
           placeholder="Enter Extra Delivery Charges for the pincode"
           onChange={(e)=>{
            setDeliveryCharges(e.target.value)
            setExtraDeliveryCharges(e.target.value)}}
          />
         </div>
         <div className="flora-third-col bottom-gap">
          <label class="product-small-heading">Delivery Date*</label>
          <DatePicker  
          selected={deliveryDate }
          onChange={(date)=>{
            // console.log("444444", date)
            setDeliveryDate(date)}}
          minDate={new Date()} 
          dateFormat="dd-MM-yyyy"
          // excludeDates={blockedDates} 
           />
      </div>
          <div className="flora-third-col bottom-gap">
            <label className="bold-text-color ">Delivery Instructions</label>
            <input
              type="text"
              name="delivery_instructions"
              value={deliveryInstructions}
              className="form-control"
              placeholder="Enter Delivery Instructions"
              onChange={(e)=>setDeliveryInstructions(e.target.value)}
              
            />
            <span className="err err_delivery_instructions"></span>
</div>
         </div>
              );
            }
          })
      
    }
  </div>
</div>

<div className='grey-heading-box'>
              {/* <h5 className="bottom-gap bold-text-color ">Message</h5> */}
            <div className='flora-row-common'>
             
                
                
            <div className='flora-third-col'>
                  <label className='bold-text-color'>Order Message</label>
                  <input
                   type="text"
                   name="orderMsg"
                   value={orderMsg}
                   className="form-control"
                   placeholder="Enter Order Message"
                   onChange={(e)=>setOrderMsg(e.target.value)}/>
                 </div>


                 <div className='flora-third-col'>
                  <label className='bold-text-color'>From</label>
                  <input
                   type="text"
                   name="from"
                   value={from}
                   className="form-control"
                   placeholder="From"
                   onChange={(e)=>setFrom(e.target.value)}/>
                 </div>

                 
                 </div>
                
                 </div>

                 <div className='grey-heading-box'>
            <h5 className="bottom-gap bold-text-color">Payment Method</h5>
            <div className='flora-row-common orderpayment-method bottom-gap'>
            
                                  <div className='orderpayment-col input-flora-radio'>
                                    <input
                                    type="radio"
                                    checked={paymentMethod=='Credit'?true:false}
                                    name="payment_method"
                                    value="Credit"
                                   onChange={(e)=>setPaymentMethod(e.target.value)}
                                    />
                                    <span className='flora-radio-custom'></span>
                                       <label for="Credit">Credit</label>
                                    </div>
                                    <div className='orderpayment-col input-flora-radio'>
                                  <input
                                    type="radio"
                                    name="payment_method"
                                    checked={paymentMethod=="Paid(Razorpay)"?true:false}
                                    value="Paid(Razorpay)"
                                    onChange={(e)=>setPaymentMethod(e.target.value)}
                                    />
                                      <span className='flora-radio-custom'></span>
                                  <label for="Paid(Razorpay)">Paid(Razorpay)</label>
                                  </div>

                                  <div className='orderpayment-col input-flora-radio'>
                                    <input
                                    type="radio"
                                    name="payment_method"
                                    checked={paymentMethod=="Paid(Paypal)"?true:false}
                                    value="Paid(Paypal)"
                                   onChange={(e)=>setPaymentMethod(e.target.value)}
                                    />
                                    <span className='flora-radio-custom'></span>
                                       <label for="Paid (Paypal)"> Paid(Paypal)</label>
                                    </div>

                                     <div className='orderpayment-col input-flora-radio'>
                                    <input
                                    type="radio"
                                    name="payment_method"
                                    checked={paymentMethod=='Paid(Ccavenue)'?true:false}
                                    value="Paid(Ccavenue)"
                                   onChange={(e)=>setPaymentMethod(e.target.value)}
                                    />
                                    <span className='flora-radio-custom'></span>
                                       <label for="Paid(Ccavenue)">Paid(Ccavenue)</label>
                                    </div>

                                    <div className='orderpayment-col input-flora-radio'>
                                    <input
                                    type="radio"
                                    name="payment_method"
                                    checked={paymentMethod=='Paid(Bank Transfer)'?true:false}
                                    value="Paid(Bank Transfer)"
                                   onChange={(e)=>setPaymentMethod(e.target.value)}
                                    />
                                    <span className='flora-radio-custom'></span>
                                       <label for="Paid(Bank Transfer)"> Paid(Bank Transfer)</label>
                                    </div>

                                    <div className='orderpayment-col input-flora-radio'>
                                    <input
                                    type="radio"
                                    name="payment_method"
                                    checked={paymentMethod=='Paid(Wallet)'?true:false}
                                    value="Paid(Wallet)"
                                   onChange={(e)=>setPaymentMethod(e.target.value)}
                                    />
                                    <span className='flora-radio-custom'></span>
                                       <label for="Paid(Wallet)">Paid(Wallet)</label>
                                    </div>
                                    

                                  
                </div>
                <label className='bold-text-color'> Payment Information</label>
                  <input
                   type="text"
                   name="payment_id"
                   
                   value={paymentInfo}
                   className="form-control"
                   placeholder="Enter Payment Id"
                   onChange={(e)=>setPaymentInfo(e.target.value)}/>
                </div>
           
                <div className='grey-heading-box'>
              <h5 className="bottom-gap bold-text-color ">Apply Discount</h5>
            <div className='flora-row-common'>
              <div className='flora-third-col'>
              <label className='bold-text-color '>Select Discount Type</label>
              <select value={adminDiscountType} onChange={(e)=>setAdminDiscountType(e.target.value)}>
                <option value=''>Discount Type</option>
                <option value='percentage'>Percentage</option>
                <option value='amount'>Amount</option>
              </select>
                </div>
                
                 <div className='flora-third-col'>
                  <label className='bold-text-color'>{adminDiscountType=='percentage'? 'Discount Percent':'Discount Amount'}</label>
                  <input
                   type="text"
                   name="admin_discount"
                   value={adminDiscountAmount}
                   className="form-control"
                   placeholder="Enter Discount Amount"
                   onChange={(e)=>handleDiscount(e)}/>
                 </div>
                


                 <div className='flora-third-col'>
                  <label className='bold-text-color'>Reason</label>
                  <input
                   type="text"
                   name="admin_discount_reason"
                   value={adminDiscountReason}
                   className="form-control"
                   placeholder="Enter Reason for the discount"
                   onChange={(e)=>setAdminDiscountReason(e.target.value)}/>
                 </div>
                 </div>
                
                 </div>

                 <div className='grey-heading-box'>
              <h5 className="bottom-gap bold-text-color">Additional Charges</h5>
            <div className='flora-row-common additional-box'>
             
                
                 <div className='flora-third-col bottom-gap'>
                  <label className='bold-text-color'> Amount</label>
                  <input
                   type="text"
                   name="additional_charges"
                   value={additonalChargesAmount}
                   className="form-control"
                   placeholder="Enter Additonal Order Price"
                   onChange={(e)=>setAdditionalChargesAmount(e.target.value)}/>
                 </div>
                
                 <div className='flora-third-col bottom-gap'>
                  <label className='bold-text-color'> Reason</label>
                  <input
                   type="text"
                   name="aditional_charges_reason"
                   value={additionalChargesReason}
                   className="form-control"
                   placeholder="Reason "
                   onChange={(e)=>setAdditionalChargesReason(e.target.value)}/>
                 </div>
             

                
                 </div>
                
                 </div>
                 <div className='grey-heading-box order-summary-admin'>
              <h5 className="bottom-gap bold-text-color">Summary</h5>
            <div className='flora-row-common'>
             
                
                 <div className='flora-third-col bottom-gap'>
                  <label className='bold-text-color'> Sub Total</label>
                  <input
                   type="text"
                   name="admin_discount"
                
                  value={sum}
                   className="form-control"
                   placeholder="Order Sub total"
               
                   />
                 </div>
                
                 <div className='flora-third-col bottom-gap'>
                  <label className='bold-text-color'> Delivery Charges</label>
                  <input
                   type="text"
                   name="order_delivery_charges"
                   value={deliveryCharges}
                   className="form-control"
                   placeholder="Total Delivery Charges"
                
                   />
                 </div>

                 <div className='flora-third-col bottom-gap'>
                  <label className='bold-text-color'> Discount</label>
                  <input
                   type="text"
                   name="admin_discount"
                   value={adminDiscountType=='amount'?adminDiscountAmount:orderDiscount}
                   className="form-control"
                   placeholder="Total Discount"
                   />
                 </div>

                 <div className='flora-third-col bottom-gap'>
                  <label className='bold-text-color'> Total</label>
                  <input
                   type="text"
                   name="admin_discount"
                   value={final}
                   className="form-control"
                   placeholder="Total "
                   />
                 </div>

                 </div>
                
                 </div>
                <button class="fill-button" onClick={handleBookingCreation}>Create Order</button>
              </div>

           
        }
    </div>
  );
}

export default AddOrder;


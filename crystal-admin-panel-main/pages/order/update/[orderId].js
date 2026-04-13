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
import Loader from "../../../components/loader"
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import swal from "sweetalert";
import moment from 'moment';
import ApiBaseUrl from "../../../config";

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

function EditOrder() {
  const router= useRouter();
  const[orderDetails, setOrderDetails] = useState([])
  const[deliveryDate, setDeliveryDate]= useState(new Date())
  const [customerAddress, setCustomerAddress] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [products, setProducts] = useState([]);
  const [productDropdownList, setProductDropdownList] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const[productList, setProductList]= useState(null)
  const [userId, setUserId] = useState('');
  const[active, setActive] = useState(' ')
  const[dataLoading, setDataLoading]=useState(false);
  const[houseNo, setHouseNo]= useState("");
  const[street, setStreet]= useState("");
  const[city, setCity]=useState("");
  const[state, setState]= useState("");
  const[district, setDistrict]= useState("");
  const[landmark, setLandmark]= useState("");
  const [pincode, setPincode]=useState("");
  const[addressType, setAddressType]= useState('');
  const[changeShippingAddress, setChangeShippingAddress] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('');
  const [deliverySlot, setDeliverySlot] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const[adminDiscountType, setAdminDiscountType]= useState('')
  const[adminDiscountAmount, setAdminDiscountAmount] = useState('')
  const[adminDiscountReason, setAdminDiscountReason]= useState('')
  const[orderItems, setOrderItems] = useState([])
  const[edit, setEdit] = useState('')
  const [deliveryCharges, setDeliveryCharges] = useState(0);
  const[cakeMessage, setCakeMessage]= useState('')
  const[senderName, setSenderName] = useState('')
  const[fixedTimeDeliverySlot, setFixedTimeDeliverySlot]= useState('');
  const[addLoading, setAddLoading]=useState(false)
  const [addressObj, setAddressObj]= useState({});
  const[bookingCode, setBookingCode] = useState('')
  const[permissions, setPermissions] = useState('');
  const [showAddAddress, setShowAddAddress]= useState(false);
const[updatedShipping, setUpdatedShipping]=useState({})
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

 const[msgOnLetter, setMsgOnLetter] = useState('');
const[updateBilling,setUpdatedBilling]=useState({})
   const[editShip,setEditShip]=useState(false)
     
      useEffect(()=>{
        if(router.query.orderId){
        
          if (orderDetails.length > 0) {
            const apiDeliveryDate = orderDetails[0]?.DeliveryDate;
            if (apiDeliveryDate) {
              // Parse the API delivery date string into a JavaScript Date object
              const parsedDeliveryDate = new Date(apiDeliveryDate);
              setDeliveryDate(parsedDeliveryDate);
            }
          }
          getOrderDetails(router.query.orderId)
        }
          },[router.query])
    
      // useEffect(() => {
      //   if(orderDetails[0]?.user_id){

      //     getAddressesOfACustomer(orderDetails[0]?.user_id);
      //   }
      // }, [orderDetails[0]?.user_id, changeShippingAddress]);
     
    
    
      const getOrderDetails = async (id) =>{
        // try{
          setDataLoading(true);
          axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
          let Order=  await axiosInstance.post('/getAllBookingByAdminFi',{ booking_code :id});
        //  console.log("1111111111 ", Order?.data?.data[0]?.shipping_address)
        //  console.log("22222222222", Order?.data?.data[0]?.deliverySlot)
        //  console.log("444444444", Order?.data?.data[0]?.shipping_address)
         setBookingCode(Order?.data?.data[0]?._id)
         setOrderDetails(Order.data.data)
         setUserId(orderDetails[0]?.user_id)
         setPaymentMethod(Order.data.data[0]?.paymentmethod)
         setDeliveryCharges(Order.data.data[0]?.deliveryCharges)
         setDeliverySlot(Order?.data?.data[0]?.deliverySlot)
         setDeliveryInstructions(Order.data.data[0]?.delivery_instructions)
        //  setDeliveryDate(moment(Order.data.data[0]?.DeliveryDate),'mm/dd/yyyy')
         setAdminDiscountType(Order.data.data[0]?.adminDiscountType && Order.data.data[0]?.adminDiscountType)
         setAdminDiscountAmount(Order.data.data[0]?.adminDiscount ? Order.data.data[0]?.adminDiscount : Order.data.data[0]?.discountAmount && Order.data.data[0]?.discountAmount)
         setAdminDiscountReason(Order.data.data[0]?.adminDiscountReason)
         setCakeMessage(Order.data.data[0]?.message_on_cake !='null' ? Order.data.data[0]?.message_on_cake :'')
         setSenderName(Order.data.data[0]?.senderName && Order.data.data[0]?.senderName)
         setMsgOnLetter(Order.data.data[0]?.message_on_letter !='null' ? Order.data.data[0]?.message_on_letter:'' )
         setSelectedAddress(Order?.data?.data[0]?.shipping_address)
         setBillingAddress(Order?.data?.data[0]?.billing_address)
         setDeliveryDate(new Date(Order.data.data[0]?.DeliveryDate))
        // }
        // catch(err){
        //   swal("An error occured")
        // }   
        // finally{
          let tempArr=orderDetails[0]?.bookingdetail.length > 0  && orderDetails[0]?.bookingdetail.map((item,index)=>{
             return({
              label:item.product_name,
              value:item.product_id
             })
          })
          setOrderItems(tempArr)
          setDataLoading(false)
        // }  
      }
     
// Function to get the addresses of a customer which are later displayed in cards
  const getAddressesOfACustomer = async (id) => {
    const address = await axiosInstance.post('admin/getUserAddress', { user_id: id});

    setCustomerAddress(address.data.data);
    // setBillingAddress(address.data.data.filter((a) => a.type === 'billing')[0]);
    // console.log('AVAILABLE ADDRESSES OF THIS CUSTOMER ', address.data.data);
  };

  const getAllProducts = async () => {
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const productsResponse = await axiosInstance.post('/productfi/getAll');

    const productData = productsResponse.data.data;

    setProducts(productData);

    const productDropdownData = productData.map((cur) => {
      return {
        value: cur._id,
        label: cur.product_name,
        qty:cur.qty,
        price:cur.price,
        variant_name:cur.variant_name?cur.variant_name:null,
         TypeOfProduct:cur.TypeOfProduct,
      };
    });

    setProductDropdownList(productDropdownData);
  };

    


  //Function to open the the modal which contains form to add a new address
  const handleView = async (userId)=>{
    setShowAddAddress(true)   
  }
  const getPincodeInfo = async(pin)=>{
    const Response = await axiosInstance.post(`/zipinfo`,{pincode:pin})
    if(Response.status == 200 && Response.data.data.PostOffice?.length > 0){
        let pininfo = Response.data.data.PostOffice[0]
        if(editShip){

          setSelectedAddress({
            ...selectedAddress,
            pincode:pin,
              city:pininfo.Taluk,
              district:pininfo.District,
              state:pininfo.State,
              country:pininfo.Country
          })
        }
        if(edit){
        setBillingAddress({
                ...billingAddress,
                pincode:pin,
                city:pininfo.Taluk,
                district:pininfo.District,
                state:pininfo.State,
                country:pininfo.Country
            })
            
          }
    }
    
    }
  // Function to add a new address
  const addOneAddress = async () => {
    try {
      setAddLoading(true);
  
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      let response = await axiosInstance.post("admin/addUserAddress", { ...addressObj, user_id: userId });
  
      // console.log("1111111111111111", response.data.data);
      if (response.status === 201) {
        setAddressObj(response.data.data);
        // console.log("Address added successfully");
        setAddLoading(false);
        setShowAddAddress(false); 
        swal({
          title: 'Address added successfully',
          text: "",
          icon: "success",
          timer:2000
        })

      }
    } catch (err) {
      // console.log("ERROR OCCURRED ", err);
      swal({
                title: "Address could not be added",
                text: '',
                timer: 3000,
                icon: "warning",
                 dangerMode: true,
              });
      setAddLoading(false); 
    }
  };
  

  const handleBookingUpdate= async () =>{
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
}
    })
    try{

      let bookingRequestdata = {
        
        shipping_address:{...selectedAddress,type:'shipping'},
        billing_address:{...billingAddress, type:'billing'},
       
        notifyUser:res,
       
          delivery_instructions:`${deliveryInstructions}`,
         from:`${senderName}`,
          message_on_letter:`${msgOnLetter}`,
          DeliveryDate:`${deliveryDate}`,
          message_on_cake:`${cakeMessage}`,
          id:bookingCode
      };
  
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      // console.log('Booking Request Data', bookingRequestdata);
  
      // Make your POST request to create a booking 
      await axiosInstance.post('/updateBookingByAdminNew', bookingRequestdata);
       
        
        swal({
          title: 'Success',
          text: 'The order has been updated',
          icon: "success",
          timer:2000
        })
        if(router.query.redirect){
          window.location = router.query.redirect
        }else {
          router.push('/orders')

        }
       
    }catch(err){
      
      swal({
        title: "Order could not be updated",
        // text: err.response.data.message,
        timer: 3000,
        icon: "warning",
         dangerMode: true,
      });
    }
  }
 

  // Function to edit an existing address
  const editAddress = async () =>{
    setUpdatedBilling({...billingAddress})
    setEdit(false)
    swal("Address Updated Successfully")
    setShowAddAddress(false)
    // try {
    //   setAddLoading(true);
  
    //   axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    //   let response = await axiosInstance.post("admin/updateUserAddress", { ...addressObj, user_id: userId, _id:edit });
  
   
    //   if(response.status == 200){
    //       setShowAddAddress(false)
         
         
    //       setHouseNo("");
    //       setStreet("");
    //       setCity("");
    //       setState("");
    //       setDistrict("");
    //       setLandmark("");
    //       setPincode("");
    //        setChangeShippingAddress(true)
    //       setEdit(false)
    //       swal("Address Updated Successfully")
    //       setAddressObj({})
    //       setAddLoading(false)
          
    //   } else {
    //     setShowAddAddress(false)
    //     setHouseNo("");
    //     setStreet("");
    //     setCity("");
    //     setState("");
    //     setDistrict("");
    //     setLandmark("");
    //     setPincode("");
    //     setAddressObj({})
    //     swal("Something went wrong, please try again")
    //     setEdit(false)
    //   }
      
      
    // } catch (err) {
    
    //   swal('Address could not be updated');
    //   setAddressObj({})
    //   setAddLoading(false); 
    // }


   }


   

 return (
  
    dataLoading ? <Loader/> :
    <div className="page-content flora-addorder-page">
        <div class="header-row flora-row-common">
      <div class="heading-left-content">
          <h1>Edit Order</h1>
      </div>
      <div class="heading-right-content">
        <button class="fill-button" onClick={()=>router.back()}>Back</button>
      </div>
    </div>
   
       
            <div >        
              
              
                          <div className="grey-heading-box">
                            <div className='address-section'>    
                           
            <div className='address-heading-row flora-row-common order-select'>

              
                <div className='flora-one-col bottom-gap' >
                    <div className="address-heading-row flora-row-common single-shipping-card-add">
                     <div className="heading-left-content">
                        <h5 className="bold-text-color"> Shipping Address</h5>
                      </div>
                      {/* <div className="heading-right-content edi-shipping-rightbtn">
                      <button className='fill-button' onClick={()=>{setChangeShippingAddress(true)}}>Change shipping address</button>
                      </div> */}
                    </div>
                    <div className="flora-row-common">
                        <div className="flora-third-col">
                        <Card className='active-card' >
              <Card.Body>
               
                <Card.Text>
                {selectedAddress?.address_type}<br/>
                {selectedAddress?.name}<br/>
                {selectedAddress?.telephone}<br/>
                {selectedAddress?.houseNo} {selectedAddress?.street},{selectedAddress?.city && selectedAddress?.city + " "}
                        {selectedAddress?.district && selectedAddress?.district + " "}
                        {selectedAddress?.state && selectedAddress?.state + " "}
                        {selectedAddress?.pincode} <br />
                        {selectedAddress?.locality && <span>Landmark: {selectedAddress?.locality}</span>}
                
                  
                </Card.Text>
                
              
                </Card.Body>
                <p className='customer-edit-icon'>
                <span onClick={()=>{
                        setEditShip(true)
                       
                        setSelectedAddress({
                          name:orderDetails[0]?.shipping_address?.name,
                          telephone:orderDetails[0]?.shipping_address?.telephone,
                          address_type:orderDetails[0]?.shipping_address?.address_type,
                          houseNo:orderDetails[0]?.shipping_address?.houseNo,
                          street:orderDetails[0]?.shipping_address?.street,
                          city:orderDetails[0]?.shipping_address?.city,
                          district:orderDetails[0]?.shipping_address?.district,
                          state:orderDetails[0]?.shipping_address?.state,
                          pincode:orderDetails[0]?.shipping_address?.pincode,
                          locality:orderDetails[0]?.shipping_address?.locality,
                          country:'India',
                          type:'shipping'
            
                        })
                        }}><i class="fa-solid fa-pencil" ></i></span></p>
                </Card>
                        </div>
                    </div>
                
                  

                  
                

                </div>

               
              
            </div>
           
                             
                              </div>
                      </div>
                      <Modal show={editShip} className="pincode-popup-bx address-modal" onHide={()=>{
  setEditShip(false)

}}>
<Modal.Dialog>
  <Modal.Header closeButton>
    <Modal.Title>Edit Shipping Address</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    {/* Form for adding a new address */}
  <Form onSubmit={(e)=>{
    e.preventDefault();
   console.log("000")
   setUpdatedShipping({...selectedAddress, country:'India'})
   setEditShip(false)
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

                      
                      <Modal show={showAddAddress} className="pincode-popup-bx address-modal" onHide={()=>{
  setShowAddAddress(false)

}}>
<Modal.Dialog>
  <Modal.Header closeButton>
    <Modal.Title>Edit Billing Address</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    {/* Form for adding a new address */}
  <Form onSubmit={(e)=>{
    e.preventDefault();
    // if(edit=='editBilling'){
      editAddress()
      
      // getAddressesOfACustomer(orderDetails[0]?.user_id)
    // }
    // else{

    //   addOneAddress();
    //   getAddressesOfACustomer(userId)
    // }
   
  }}>

     {/* ... (form fields for address details) */}

     <Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Name" value={billingAddress.name} required onChange={(e)=>{
          setBillingAddress({
            ...billingAddress,
            name :e.target.value
          })
      }}/>
</Form.Group>
<Form.Group className="form-group " controlId="formBasicPassword">
<p className="product-small-heading">Address Type</p>
<Form.Select name="addressType" value={billingAddress.address_type} onChange={(e)=>{
 setBillingAddress({
  ...billingAddress,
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
    value={billingAddress.telephone}
    onChange={(e) => {
      const phoneNumber = e.target.value;
      if (/^\d{10,13}$/.test(phoneNumber)) {
        // Valid phone number length is 10 to 13 digits to allow then to add + and country code
        setBillingAddress({
          ...billingAddress,
          telephone: phoneNumber
        });
      } else {
      
        setBillingAddress({
          ...billingAddress,
          telephone: phoneNumber
        });
      }
    }}
  />
  {billingAddress?.telephone?.length > 0 && (billingAddress?.telephone?.length < 10 || billingAddress?.telephone?.length > 13) && (
    <p className="error-message">Invalid Mobile Number</p>
  )}
</Form.Group>

      <Form.Group className="form-group" controlId="formBasicEmail">
      <p className="product-small-heading">House No</p>
<Form.Control type="text" placeholder="House No." value={billingAddress.houseNo} required onChange={(e)=>{
          setBillingAddress({
            ...billingAddress,
            houseNo :e.target.value
          })
      }}/>
</Form.Group>

<Form.Group className="form-group" controlId="formBasicEmail">
      <p className="product-small-heading">Street</p>
<Form.Control type="text" placeholder="Street" value={billingAddress.street} required onChange={(e)=>{
          setBillingAddress({
            ...billingAddress,
            street :e.target.value
          })
      }}/>
</Form.Group>

<Form.Group className="form-group " controlId="formBasicPassword">
<p className="product-small-heading">Pincode</p>
  <Form.Control type="text"  required  value={billingAddress.pincode} onChange={(e)=>{
    if(String(e.target.value).length == 6){
        getPincodeInfo(e.target.value)
    }
 setBillingAddress({
  ...billingAddress,
  pincode :e.target.value
})
}}/>
</Form.Group>
<Form.Group className="form-group " controlId="formBasicPassword">
<p className="product-small-heading">City</p>
  <Form.Control type="text"   required  value={billingAddress.city} onChange={(e)=>{
         setBillingAddress({
          ...billingAddress,
          city :e.target.value
        })
      }}/>
</Form.Group>
  <Form.Group className="form-group " controlId="formBasicPassword">
  <p className="product-small-heading">District</p>
  <Form.Control type="text"   required value={billingAddress.district} onChange={(e)=>{
         setBillingAddress({
          ...billingAddress,
          district :e.target.value
        })
      }}/>
</Form.Group>

{ billingAddress.type == 'billing' && <Form.Group className="form-group " controlId="formBasicPassword">
<p className="product-small-heading">Country</p>
<Form.Select name="state" required  value={billingAddress.country} onChange={(e)=>{
 setBillingAddress({
  ...billingAddress,
  country :e.target.value
})
}}>
        <option value="">Select Country</option>
        {Countries.sort().map((sta)=><option value={sta}>{sta}</option>)}
        </Form.Select>	
</Form.Group>}
{(billingAddress.country == 'India' || !billingAddress.country) ?  <Form.Group className="form-group " controlId="formBasicPassword">
<p className="product-small-heading">State</p>
<Form.Select name="state" required  value={billingAddress.state} onChange={(e)=>{
 setBillingAddress({
  ...billingAddress,
  state :e.target.value
})
}}>
        <option value=""> State</option>
        {indianStates.map((sta)=><option value={sta}>{sta}</option>)}
        </Form.Select>	
</Form.Group> : <Form.Group className="form-group " controlId="formBasicPassword">
<p className="product-small-heading">State</p>
<Form.Control type="text"  value={billingAddress.state} onChange={(e)=>{
 setBillingAddress({
  ...billingAddress,
  state :e.target.value
})
}}  />	
</Form.Group>}


<Form.Group className="form-group full-width" controlId="formBasicEmail">
<p className="product-small-heading">Landmark</p>
<Form.Control type="text"  value={billingAddress.locality} onChange={(e)=>{
 setBillingAddress({
  ...billingAddress,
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

                      <div className='grey-heading-box'>
            <div className='delivery-section delivery-section-edit'>
                      <h5 className="bottom-gap bold-text-color">Billing Address</h5>

           
                              <div className="flora-row-common">
                               
                                <div className="flora-half-col">
                                <Card className='active-card' >
              <Card.Body>
               
                <Card.Text>
                {billingAddress?.address_type}<br/>
                {billingAddress?.name}<br/>
                {billingAddress?.telephone}<br/>
                {billingAddress?.houseNo} {billingAddress?.street},{billingAddress?.city && billingAddress?.city + " "}
                        {billingAddress?.district && billingAddress?.district + " "}
                        {billingAddress?.state && billingAddress?.state + " "}
                        {billingAddress?.pincode} <br />
                        {billingAddress?.locality && <span>Landmark: {billingAddress?.locality}</span>}
                        <br/>
                        
                        {billingAddress?.country && billingAddress.country}
                
                  
                </Card.Text>
                
                {/* <span onClick={()=>console.log("888")}><i class="fa-solid fa-pencil" ></i>Edit</span> */}
                </Card.Body>
                <p className='customer-edit-icon' >
                      <span onClick={()=>{
                        
                        setEdit('editbilling')
                        setShowAddAddress(true)
                        setBillingAddress({
                          name:billingAddress.name,
                          telephone:billingAddress.telephone,
                          address_type:billingAddress.address_type,
                          houseNo:billingAddress.houseNo,
                          street:billingAddress.street,
                          city:billingAddress.city,
                          district:billingAddress.district,
                          state:billingAddress.state,
                          pincode:billingAddress.pincode,
                          locality:billingAddress.locality,
                          country:billingAddress.country,
                          type:'billing'
            
                        })
                        }}><i class="fa-solid fa-pencil" ></i></span></p>
                </Card>
                                </div>
        
                              </div>
                             
                                
                             

            </div>
            </div>



<div className='grey-heading-box'>
            <div className='delivery-section delivery-section-edit'>
                      <h5 className="bottom-gap bold-text-color">Product Delivery</h5>

           
                              <div className="flora-row-common">
                               
                                <div className="flora-half-col">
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
                                <div className="flora-half-col">
      <label class="bold-text-color ">Delivery Date</label>
      <DatePicker  
      selected={deliveryDate}
      
      onChange={(date)=>{
        // console.log("444444", date)
        setDeliveryDate(date)}}
      minDate={new Date()} 
      dateFormat="dd-MM-yyyy"
     
       />
  </div>
                              </div>
                             
                                
                             

            </div>
            </div>


            <div className='grey-heading-box'>
            <h5 className="bottom-gap bold-text-color">Messages</h5>
            <div className='flora-row-common orderpayment-method orderpayment-view'>
             
                                  <div className='flora-half-col orderpayment-col'>
                                  <label for="COD">Message on Cake</label>
                                    <input
                                    type="text"
                                    name="cake_message"
                                    value={cakeMessage}
                                    placeholder='Enter cake message'
                                   onChange={(e)=>setCakeMessage(e.target.value)}
                                    />
                                   
                                     
                                    </div>
                                    <div className='flora-half-col orderpayment-col'>
                                  <label for="COD">Order Message</label>
                                    <input
                                    type="text"
                                    name="message_on_letter"
                                    value={msgOnLetter}
                                   placeholder='Enter order message'
                                   onChange={(e)=>setMsgOnLetter(e.target.value)}
                                    />
                                   
                                     
                                    </div>

                                    <div className='flora-half-col orderpayment-col'>
                                  <label for="COD">From</label>
                                    <input
                                    type="text"
                                    name="from"
                                    value={senderName}
                                   placeholder='From'
                                   onChange={(e)=>setSenderName(e.target.value)}
                                    />
                                   
                                     
                                    </div>
                                   
                </div>
                </div>

                <button class="fill-button" onClick={handleBookingUpdate}>Update Order</button>
              </div>
       

           
        
    </div>
      
  )
}

export default EditOrder;


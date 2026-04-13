import axiosInstance from '@/axiosConfig';
import React, { useEffect, useState } from 'react'
import cookie from 'js-cookie';
import { useRouter } from 'next/router';
import swal from "sweetalert";
import { Button, Form, Modal } from 'react-bootstrap';
import Card from 'react-bootstrap/Card';
import Moment from "react-moment";
import Pagination from "react-js-pagination";
import Loader from "@/components/loader";
import { Address } from '@/address';




// Define the main functional component called ViewCustomer
function ViewCustomer() {
  const[ activeTab, setActiveTab]=useState('customer-info')
    const[customerData, setCustomerData]= useState([]);
    const[customerAddresses, setCustomerAddresses]= useState([]);
    const[fullPageLoading, setFullPageLoading]=useState(false);
    const[activePage, setActivePage]=useState(1);
    const[addNewBillingAddress, setAddNewBillingAddress]= useState(false)
    const[totalItemsCount, setTotalItemsCount]=useState(0);;
    const [showAddAddress, setShowAddAddress]= useState(false)
    const[showBillingAddress,setShowBillingAddress] = useState(false);
    const[showBillingAddBtn, setShowBillingAddBtn] = useState(true);
    const[addLoading, setAddLoading]=useState(false)
    const[houseNo, setHouseNo]= useState("");
    const[street, setStreet]= useState("");
    const[city, setCity]=useState("");
    const[state, setState]= useState("");
    const[district, setDistrict]= useState("");
    const[billingAddDetails,setBillingAddDetails]= useState('');
    const[landmark, setLandmark]= useState("");
    const [pincode, setPincode]=useState("");
    const[addressType, setAddressType]= useState('');
    const[country,setCountry]=useState('')
    const[type,setType]=useState('')
    const[billingAddress, setBillingAddress] = useState('');
    const[billingAddObj, setBillingAddObj]= useState({});
    const[userOrders, setUserOrders] = useState([]);
    const[Orders, setOrders]=useState([])
  const[SingleOrders, setSingleOrders]=useState('')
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
  
      const[search, setSearch] = useState({
        vendors:"",
        receiverName:"",
        shippingCity:"",
        vendorStatus:"",
        shippingMethod:"",
        DeliveryDateFrom:"",
        DeliveryDateTo:"",
        startDate:"",
        endDate:"",
        paymentmethod:"",
        total_payment:"" ,
        booking_code:"",
        status:null,
        
        
      })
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
    
      const [addressObj, setAddressObj]= useState({})
      const[edit, setEdit]= useState(false)
    const router= useRouter();
    // Use useEffect to fetch data when the customerId parameter changes
    useEffect(() => {
      // Check if the customerId parameter is available and valid
      const customerId = router.query.customerId;
      if (customerId) {
        getCustomerInfo(customerId);
      
      }
    }, [router.query.customerId]);
    
    useEffect(() =>{
      handlePageChange(1)
     
    },[])

    useEffect(()=>{
      if(router.query.customerId){
        getUserOrderDetails(router.query.customerId)
      }
        },[router.query.customerId])

    // Function to fetch customer information and addresses
    const getCustomerInfo = async (customerId) => {
      try {
        setFullPageLoading(true);
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    
        // Fetch customer information and addresses for the specified customerId
        const [customerResponse, addressResponse] = await Promise.all([
          axiosInstance.post('/admin/AdminUsersGetAll', {  customer_id: customerId }),
          axiosInstance.post('admin/getUserAddress', {  user_id: customerId }),
        ]);
    
        console.log("Customer Info", customerResponse.data.data[0]);
        console.log("Addresses", addressResponse.data);
        if(customerResponse.data.data[0].user.magento_customer_id){
          userOldOrders(customerResponse.data.data[0].user.magento_customer_id)
        }
        
        let arr=addressResponse.data.data.filter((a)=>a.type=='billing')
        if(arr.length > 0 ){

          setBillingAddress(arr[0])
          setAddNewBillingAddress(false)
    
        }
        else{
          setAddNewBillingAddress(true)
        }
        // Set fetched data in state variables
        setCustomerData(customerResponse.data.data);
        setCustomerAddresses(addressResponse.data.data);
        setFullPageLoading(false);
        setShowAddAddress(false);
        setShowBillingAddBtn(false)
      } catch (err) {
        console.log("Error Occurred", err);
        swal('An error occurred');
        setShowAddAddress(false);
        setFullPageLoading(false);
      }
    };
    

    const getUserOrderDetails= async (id)=>{
      try{

        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        let response = await axiosInstance.post("/getbookingOfUserByAdminFi", {id: id });
  
        // console.log("xxxxxxxx ", response.data.data)
        setUserOrders(response.data.data)
      }catch(err){
        
      }
     }

const handleDelete = async (id)=>{
try{
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  let response = await axiosInstance.post("admin/deleteUserAddress", {_id:id});
  if(response.status==200){
    swal({
      title:'Success',
      title:'Address deleted',
      button:'Ok',
      icon:'success'
    })
    getCustomerInfo(router.query.customerId)
  }

}catch(err){
swal({
  title:"Error",
text:`${err.message}`,
button:'Ok',
icon:'error'

})
}
}

     const getPincodeInfo = async(pin)=>{

      const Response = await axiosInstance.post(`/zipinfo`,{pincode:pin})
      if(Response.status == 200 && Response.data.data.PostOffice?.length > 0){
          let pininfo = Response.data.data.PostOffice[0]
          if(billingAddDetails){
            console.log('bill')
            setBillingAddObj({
              ...billingAddObj,
              pincode:pin,
              city:pininfo.Taluk,
                  district:pininfo.District,
                  state:pininfo.State,
                  country:pininfo.Country
            })
          }
          else if(!billingAddDetails){
            console.log('ship')
            setAddressObj({
                ...addressObj,
                pincode:pin,
                city:pininfo.Taluk,
                district:pininfo.District,
                state:pininfo.State,
                country:pininfo.Country
            })
          }
          
      }
      
      }   // Function to add a new address
    const addOneAddress = async () => {
      try {
        setAddLoading(true);
    
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        let response = await axiosInstance.post("admin/addUserAddress", { ...addressObj,type:'shipping', user_id: router.query.customerId });
    
        console.log("1111111111111111", response.data.data);
        if (response.status === 201) {
          setAddressObj(response.data.data);
          axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;

          axiosInstance.post('admin/getUserAddress', {  user_id: router.query.customerId })
          console.log("Address added successfully");
          setAddLoading(false);
          setShowAddAddress(false); 
          
        }
      } catch (err) {
        console.log("ERROR OCCURRED ", err);
        swal('Address could not be added');
        setAddLoading(false); 
      }

    };
    
//Function to add billing address
const addBillingAddress= async ()=>{
  try {
    setAddLoading(true);

    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    let response = await axiosInstance.post("admin/addUserAddress", { ...billingAddObj, type:'billing', user_id: router.query.customerId });

    console.log("1111111111111111", response.data.data);
    if (response.status === 201) {
      setAddressObj(response.data.data);
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;

      axiosInstance.post('admin/getUserAddress', {  user_id: router.query.customerId })
      console.log("Address added successfully");
      setAddLoading(false);
      setShowBillingAddress(false); 
      
    }
  } catch (err) {
    console.log("ERROR OCCURRED ", err);
    swal('Address could not be added');
    setAddLoading(false); 
  }
}
     // Function to edit an existing address
     const editAddress = async () =>{
      console.log("Entered edit address function");
      try {
        setAddLoading(true);
    
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        let response = await axiosInstance.post("admin/updateUserAddress", { ...addressObj, user_id: router.query.customerId, _id:edit });
    
        console.log("1111111111111111", response.data.data);
        if(response.status == 200){
            setShowAddAddress(false)
            setHouseNo("");
            setStreet("");
            setCity("");
            setState("");
            setDistrict("");
            setLandmark("");
            setPincode("");
            setCountry('')
            setType('')
            swal("Address Updated Successfully")
            setEdit(false)
            setAddLoading(false)
            
        } else {
          setShowAddAddress(false)
          setHouseNo("");
          setStreet("");
          setCity("");
          setState("");
          setDistrict("");
          setLandmark("");
          setPincode("");
          setCountry('')
            setType('')
          swal("Something went wrong, please try again")
          setEdit(false)
        }
        
        
      } catch (err) {
        console.log("ERROR OCCURRED ", err);
        swal('Address could not be updated');
        setAddLoading(false); 
      }
  

     }

   

     //Function to handle pagination i.e, it sets the pagination as well as the API to get a user's order details is called inside it too.
     const handlePageChange = async (page)=>{
      try{

        setActivePage(page)
        setFullPageLoading(true)
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        let response = await axiosInstance.post("/getbookingOfUserByAdminFi", {id: router.query.customerId ,limit:200});
  
        console.log("xxxxxxxx ", response.data.data)
        setUserOrders(response.data.data)
       
        setTotalItemsCount(response.data.count)
        setFullPageLoading(false)
      }catch(err){
        console.log("fffff", err.response.data)
        setTotalItemsCount(1)
        setFullPageLoading(false)
      }
    }
    const userOldOrders = async (id)=>{
      try{
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      const Orders = await axiosInstance.post('/oldBoookingData/getAll',{customer_id:id})
        setOrders(Orders.data.data)
      }
      catch(err){
        console.log("error in fetching data", err)
      }
    }


    //Function to edit an order
    const handleEdit= async (id)=>{
      console.log("Redirected to edit page with vendor id ", id);
      // axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      
     
      router.push(`/order/update/${id}?redirect=${router.asPath}`)
        }
    

  return (

   <>
  
   
    <div className="page-content">
      <div className="header-row flora-row-common">
        <div className="heading-left-content">
          <h1>Customer</h1>
        </div>
       
        <div className="heading-right-content">
          <button className="fill-button" onClick={() => router.back()}>Back</button>
        </div>
      </div>
      <div className="top-navhead inner-page-navigation">
  <ul>
              <li className={activeTab == "customer-info" ? "top-navhead-active" :""}>
                  <a onClick={(e)=>{
                    e.preventDefault()
                    setActiveTab("customer-info")
                  }}>
                    <span>Account Information</span>
                    </a>
              </li>
              <li className={activeTab == "addresses" ? "top-navhead-active" :""}>
                  <a onClick={(e)=>{
                    e.preventDefault()
                    setActiveTab("addresses")
                  }}>
                    
                    <span>Addresses</span>
                    </a>
              </li>
              {/* {Orders.length > 0 && <li className={activeTab == "Archive" ? "top-navhead-active" :""}>
                  <a onClick={(e)=>{
                    e.preventDefault()
                    setActiveTab("Archive")
                  }}>
                    
                    <span>Archive Orders</span>
                    </a>
              </li>} */}
              <li  className={activeTab == "orders" ? "top-navhead-active" :""} >
                  <a onClick={(e)=>{
                    e.preventDefault()
                    setActiveTab("orders")
                  }}>
                    <span>Orders</span>
                    </a>
              </li>
             
            
          </ul>

      </div>
      <div className="grey-form-wrp">
        {/* {activeTab == 'Archive' && 
        <div>
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Old Orders</h1>
            </div>
            
            {SingleOrders && <div className="heading-right-content">
              <button onClick={()=>setSingleOrders('')} className="fill-button">View Orders</button>

                </div>}
          </div>
          {SingleOrders ? <>
            <div className="view-page-content">
    
            <div className="flora-view grey-heading-box edit-veiw-order">
                <h5 class="bottom-gap bold-text-color">Order Details <span>({SingleOrders.order_increment_id})</span></h5>
                <div className="flora-row-common bottom-gap">
                    <div className="flora-row-common flora-third-col view-txt-list">
                        <div class="view-heading-bold ">Order Date & Time</div>
                        <div class="view-heading-light">< Moment format="DD/MM/YYYY hh:mm:ss a" tz="Asia/Kolkata">
    {new Date(SingleOrders?.order_date).getTime() + (5 * 60 + 30) * 60000}
  </Moment></div>
                    </div>
                <div className="flora-row-common flora-third-col view-txt-list">
                         <div class="view-heading-bold">Purchased From</div>
                        <div class="view-heading-light">{SingleOrders.store_name}</div>
                      
                    </div>
                    <div className="flora-row-common flora-third-col view-txt-list">
                         <div class="view-heading-bold">Placed From IP</div>
                        <div class="view-heading-light">{SingleOrders.remote_ip}</div>
                    
                    </div>
                    <div className="flora-row-common flora-third-col  view-txt-list">
                        <div class="view-heading-bold">Order Status</div>
                        <div class="view-heading-light">{SingleOrders.order_status =='complete'? 'Delivered' : SingleOrders.order_status =='holded'?'On Hold' : SingleOrders.order_status =='closed'?'Refunded':SingleOrders.order_status == 'processing' ? 'To be Forwarded' : SingleOrders.order_status}</div>
                       
                    </div>
                    
                    <div className="flora-row-common flora-third-col view-txt-list">
                        <div class="view-heading-bold">Delivery Instruction</div>
                        <div class="view-heading-light">{SingleOrders.mp_delivery_information && JSON.parse(SingleOrders.mp_delivery_information)?.deliveryComment}</div>
                       
                    </div>
                    <div className="flora-row-common flora-third-col view-txt-list">
                        <div class="view-heading-bold">Order Comment/Special instructions</div>
                        <div class="view-heading-light">{SingleOrders.osc_order_comment} </div>
                       
                    </div>
                    
                </div>

                <div class="view-order-table view-order-layout view-vendor-data-table vender-view-table">
                                      <table cellPadding="0" cellSpacing="0" width="100%">
                                          <thead>
                                          <tr>
                                              <th scope="col">Product Name </th>
                                              <th scope="col">Product SKU </th>
                                              <th scope="col">Quantity </th>                                          
                                              <th scope="col">Price </th>
                                              <th scope="col">Total </th>
                                          </tr>
                                          </thead>
                                          <tbody>
                                          {
                                         
                                         SingleOrders.product_data.split(',').length >0 &&  SingleOrders.product_data.split(',').map((i)=>{
                                                      
                                               return(
                                                 <tr>
                                                 <td data-label="Product Name" >  {i.split('|')[0]} </td>
                                                 <td data-label="Product SKU">{i.split('|')[1]}</td>
                                                 <td data-label="Quantity"> {parseFloat(i.split('|')[4]).toFixed(2)}</td>
                                                 <td data-label="Price">{SingleOrders.order_currency_code && SingleOrders.order_currency_code}{parseFloat(i.split('|')[2]).toFixed(2)}</td>
                                                 <td data-label="Total">
                                                 {SingleOrders.order_currency_code && SingleOrders.order_currency_code}{(parseFloat(i.split('|')[4]) * parseFloat(i.split('|')[2])).toFixed(2)} </td>
                                               
                                             </tr>
                                               )
                                             })
                                            }
                                         
                                          
                                        
                                          
                                          </tbody>
                                      </table>
                                  </div>
               
                <div className="flora-view">
                <div class="flora-row-common">
                    <div className="flora-third-col">
                        <h5 class="bottom-gap bold-text-color">Payment Details</h5>
                       <div className="view-payment">
                         <p>{SingleOrders.payment_method_code}</p>
                        
                        
                         <div className="flora-one-col"> <p className="view-heading-bold">Order was placed using  <span>{SingleOrders.order_currency_code}</span></p></div>
                     
                       </div>
                       
                    </div>
                    
                    <div className="flora-third-col">
                        <h5 class="bottom-gap bold-text-color">Delivery Details</h5>
                        <div className="view-payment">
                    
                        <p><strong>Delivery Type</strong> {SingleOrders.order_shipping_description.includes('Delivery Type -') ? SingleOrders.order_shipping_description.replace('Delivery Type - ', '') : SingleOrders.order_shipping_description == 'Fixed Time - Fixed Time' ? "Fixed Time" : SingleOrders.order_shipping_description}</p>
                        
                        <p><strong>Delivery Date : </strong>{ SingleOrders.deliverydate?  <Moment format="DD/MM/YYYY">{SingleOrders.deliverydate}</Moment>: 'N/A'}</p>
                        {SingleOrders.delivery_time &&   <p><strong>Delivery Time : </strong> {SingleOrders.delivery_time}</p>}

                       </div>
                    </div>
                    <div className="flora-third-col view-table-data-grand">
                   
                    <h5 className="bottom-gap bold-text-color">Order Charges</h5>
                    <div className="flora-one-col"><p className="view-heading-bold">Subtotal <span>₹ {SingleOrders.base_subtotal}</span></p></div>
                    {SingleOrders.tax_amount ?<div className="flora-one-col"><p className="view-heading-bold">Tax <span>₹ {SingleOrders.tax_amount} </span></p></div> :<p className="view-heading-bold">Tax <span>₹ 0 </span></p>}
                   <div className="flora-one-col"><p className="view-heading-bold">Discount <span>₹ {SingleOrders.base_discount_amount}</span></p></div>

                    <div className="flora-one-col"><p className="view-heading-bold">Delivery Charges <span>₹ {SingleOrders.shipping_amount}</span></p></div> */}

                    {/* <div className="flora-one-col"><p>Grand Total ₹ {cur.total_payment}</p></div> */}
                    {/* <div className="flora-one-col"><p className="view-heading-bold">Grand Total <span>₹ {SingleOrders.base_grand_total}</span></p></div>                
                    </div>

                </div>
             </div>
            </div>
    

            <div className="flora-view grey-heading-box edit-veiw-order">
                <h5 class="bottom-gap bold-text-color">Account Information</h5>
                <div className="flora-row-common large-bottom-gap">
                    <div className="flora-row-common flora-half-col view-txt-list">
                        <div class="view-heading-bold ">Customer Name</div>
                        <div class="view-heading-light">{SingleOrders.customer_name}</div>
                    </div>
                    <div className="flora-row-common flora-half-col view-txt-list">
                        <div class="view-heading-bold">Email</div>
                        <div class="view-heading-light"><a href={`mailto:${SingleOrders.customer_email}`}>{SingleOrders.customer_email}</a></div>
                    </div> */}

                    {/* <div className="flora-row-common flora-half-col view-txt-list"Order<table>
                        <div class="view-heading-bold">Customer Group</div>
                        <div class="view-heading-light">General</div>
                       
                    </div> */}
                    {/* <div className="flora-row-common flora-half-col view-txt-list">
                         <div class="view-heading-bold">Customer Type</div>
                        <div class="view-heading-light">Old</div>
                      
                    </div> */}
                   
                {/* </div>
               
                <div class="flora-row-common">
                    <div className="flora-half-col">
                        <h5 class="bottom-gap bold-text-color">Billing Address</h5>
                        <Address address={SingleOrders.billing_address_id}/> */}
                        {/* <address>
                             {SingleOrders.billing_address_id?.name && SingleOrders.billing_address_id?.name}<br/> {SingleOrders.billing_address_id?.telephone && SingleOrders.billing_address_id?.telephone}<br/> {SingleOrders.billing_address_id?.houseNo && SingleOrders.billing_address_id?.houseNo}<br/>{SingleOrders.billing_address_id?.street && SingleOrders.billing_address_id?.street}<br/> {SingleOrders.billing_address_id?.city && SingleOrders.billing_address_id?.city}<br/>
                             {SingleOrders.billing_address_id?.state && SingleOrders.billing_address_id?.state}<br/>{SingleOrders.billing_address_id?.pincode && SingleOrders.billing_address_id?.pincode}<br/> {SingleOrders.billing_address_id?.country && SingleOrders.billing_address_id?.country}
                        </address> */}
                    {/* </div>
                    <div className="flora-half-col">
                        <h5 class="bottom-gap bold-text-color">Shipping Address</h5> */}
                        {/* <Address address={SingleOrders.shipping_address_id}/> */}
                        {/* <address> 
                        {SingleOrders.shipping_address_id?.name && SingleOrders.shipping_address_id?.name}<br/> {SingleOrders.shipping_address_id?.telephone && SingleOrders.shipping_address_id?.telephone}<br/> {SingleOrders.shipping_address_id?.houseNo && SingleOrders.shipping_address_id?.houseNo}<br/> {SingleOrders.shipping_address_id?.street && SingleOrders.shipping_address_id?.street}<br/> {SingleOrders.shipping_address_id?.city && SingleOrders.shipping_address_id?.city}<br/>
                        {SingleOrders.billing_address_id?.state && SingleOrders.billing_address_id?.state}<br/>{SingleOrders.shipping_address_id?.pincode && SingleOrders.shipping_address_id?.pincode}<br/>India
                        </address> */}
                    {/* </div>

                </div>
             
            </div>
    
            </div>
          </> : <>
          <div className="table-data scroll-x-common-desktop-view">
            {fullPageLoading ? 
            <Loader/> :
            <>
              <table className="common-table filter-top-first-row" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Order ID</th>
                  <th scope="col">Purchased on</th>
                  <th scope="col">Delivery Date</th>
                  <th scope="col">Delivery Time</th>
                  <th scope="col">Customer Email</th>
                  <th scope="col">Customer Name</th>
                  <th scope="col">Billing Name</th>
                  <th scope="col">Shipping City</th>
                  <th scope="col">Shipping State</th>
                  <th scope="col">Receiver name</th>
                  <th scope="col">Receiver phone</th>
                  <th scope="col">Grand Total</th>
                  <th scope="col">Vendor Price</th>
                  <th scope="col">Vendor</th>
                  <th scope="col">Payment Method</th>
                  <th scope="col">Shipping Method</th>
                  <th scope="col">Status</th>
                  <th scope="col">View</th>




                  </tr>
                </thead>
                <tbody>
                  
                {Orders?.length > 0 && Orders.map((cur)=>{
                  let updatedDate = new Date(new Date(cur?.order_date).getTime() + (5 * 60 + 30) * 60000);

                  return (
                <tr>
                  <td data-label="Order ID">{cur.order_increment_id}</td>
                  <td data-label="Purchased on"><Moment format="DD/MM/YYYY hh:mm:ss a">{updatedDate}</Moment></td> 
                  <td  data-label="Delivery Date">{cur?.deliverydate? <Moment format="DD/MM/YYYY">{cur?.deliverydate}</Moment>:'N/A'}
                       </td>
                  <td  data-label="Delivery Time">{cur?.delivery_time}  </td>
                  <td  data-label="Customer Email">{cur.customer_email}  </td>
                  <td  data-label="Customer Name">{cur.customer_name}  </td>
                  <td  data-label="Billing Name">{cur.billing_address_id?.name}  </td>
                  <td  data-label="Shipping City">{cur.shipping_address_id?.city}  </td>
                  <td  data-label="Shipping State">{cur.shipping_address_id?.state}  </td>
                  <td  data-label="Receiver name">{cur.shipping_address_id?.name}  </td>
                  <td  data-label="Receiver Phone">{cur.shipping_address_id?.telephone}  </td>
                  <td  data-label="Grand Total">₹ {cur.base_grand_total}  </td>
                  <td  data-label="Vendor Total">₹ {Number(cur.vendor_price)}  </td>
                  <td  data-label="Vendor">{cur.vendor_name}  </td>
                  <td  data-label="Payment Method">{cur.payment_method_code}  </td>
                  <td  data-label="Shipping Method">{cur.shipping_method == 'flatrateone_flatrate' || (cur.shipping_method == 'matrixrate_matrixrate_108' ||cur.shipping_method == 'matrixrate_matrixrate_5' || cur.shipping_method == 'matrixrate_matrixrate_11') ? "Fixed time delivery" : cur.shipping_method == 'freeshipping_freeshipping' ? "Free Shipping" : cur.shipping_method == "matrixrate_matrixrate_free" ? "Standard Delivery" : cur.shipping_method =='flatratetwo_flatrate'?'Midnight Delivery': cur.shipping_method}  </td>
                  <td  data-label="Status">{cur.order_status =='complete'? 'Delivered' : cur.order_status =='closed'?'Refunded':cur.order_status == 'processing' ? 'To be Forwarded' :  cur.order_status =='holded'?'On Hold':cur.order_status}  </td>
                  <td  data-label="View"> <button  className="text-underline" onClick={()=>setSingleOrders(cur)}>View</button> </td>




                
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              {Orders?.length == 0 && <h2 className="no-data-table">No Review found</h2>}
              </>
              }
              </div>
              </>} */}
            {/* </div>
          </div>
          } */}
        {/* Conditional rendering based on the activeTab */}
{
   activeTab == "customer-info" && customerData.length > 0 && customerData.map((obj)=>{
           return(

          <div className="grey-heading-box account-information-section ">
            <h5 className="bottom-gap bold-text-color">Account Information</h5>
            <div className="flora-row-common">
              
          {/* Render customer's information */}
              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> Customer Name</label>
                  <input type="text" className="form-control" value={obj.user.name}  />
                 
                </div>
              </div>

              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> Customer Email</label>
                  <input type="text" className="form-control" value={obj.user.email}  />
                 
                </div>
              </div>

              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> GSTIN</label>
                  <input type="text" className="form-control" value={obj.user.gst_no}  />
                 
                </div>
              </div>

              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> Contact Number</label>
                  <input type="text" className="form-control" value={obj.user.contactNumber}  />
                 
                </div>
              </div>
             
             

              

             
            </div>
          </div>
           )
    })
}

{
  activeTab=='addresses' &&  
  <div className='grey-heading-box'>
 <div className='add-Tab'>
    <div className="header-row flora-row-common customer-view-large-btn">
    <div className="heading-left-content">
          <h5 class="bold-text-color">Shipping Addresses</h5>
        </div>
    <div className="heading-right-content">
    <button onClick={()=>{
      console.log("77774444", router.query.customerId)
      setShowAddAddress(true)
    }}
    
    className="fill-button">Add Shipping Address</button>
     </div>
     
     </div>
     <div className='header-row flora-row-common '>
     <div className="heading-left-content">
      </div>
      <div className="heading-right-content">
      {
      addNewBillingAddress  &&
     
    <button  onClick={()=>{
      console.log("77774444", router.query.customerId)
      setShowBillingAddress(true)
    }}
    
    className="fill-button billing-shipping-btn">Add Billing Address</button>
     
     }
     </div>
     </div>
      

        {/* Modal for adding a new address */}
<Modal show={showAddAddress} className="pincode-popup-bx address-modal" onHide={()=>{
  setEdit(false)
  setShowAddAddress(false)

}}>
<Modal.Dialog>
  <Modal.Header closeButton>
    <Modal.Title>{edit ? "Edit Address" : "Add Shipping Address"}</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    {/* Form for adding a new address */}
  <Form onSubmit={(e)=>{
    e.preventDefault()
    if(edit){
      editAddress()
      getCustomerInfo(router.query.customerId)
    }
    else{
      addOneAddress();
      getCustomerInfo(router.query.customerId)
    }
  }}>

     {/* form fields for address details */}

     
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
      setBillingAddDetails(false)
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


{addressObj.type === 'billing' &&
 <Form.Group className="form-group" controlId="formBasicPassword">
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

{addressObj.country == 'India'  ?  <Form.Group className="form-group " controlId="formBasicPassword">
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
<label className="product-small-heading">State</label>
<Form.Control type="text"  value={addressObj.state} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  state :e.target.value
})
}}  />	
</Form.Group>}


{/* <Form.Group className="form-group" controlId="formBasicPassword">
<Form.Select name="state" value={addressObj.state} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  state :e.target.value
})
}} required>
        <option value=""> State</option>
        {indianStates.map((sta)=><option value={sta}>{sta}</option>)}
        </Form.Select>	
</Form.Group> */}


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

 {/* Modal for adding a new address */}
 <Modal show={showBillingAddress} className="pincode-popup-bx address-modal" onHide={()=>{
   setEdit(false)
  setShowBillingAddress(false)
}}>
<Modal.Dialog>
  <Modal.Header closeButton>
    <Modal.Title>{edit ? "Edit Address" : "Add Billing Address"}</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    {/* Form for adding a new address */}
  <Form onSubmit={(e)=>{
    e.preventDefault()
    if(edit){
      editAddress()
    }
    else{
     addBillingAddress()
    }
  }}>

     {/* form fields for billing address details */}

     
     <Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Name" value={billingAddObj.name} required onChange={(e)=>{
          setBillingAddObj({
            ...billingAddObj,
            name :e.target.value
          })
      }}/>
</Form.Group>


<Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="number" placeholder="Contact Number" value={billingAddObj.telephone} required onChange={(e)=>{
          setBillingAddObj({
            ...billingAddObj,
            telephone :e.target.value
          })
      }}/>
</Form.Group>
     <Form.Group className="form-group" controlId="formBasicPassword">
<Form.Select name="addressType" value={billingAddObj.address_type} onChange={(e)=>{
 setBillingAddObj({
  ...billingAddObj,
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
<Form.Control type="text" placeholder="House No." value={billingAddObj.houseNo} required onChange={(e)=>{
          setBillingAddObj({
            ...billingAddObj,
            houseNo :e.target.value
          })
      }}/>
</Form.Group>
  <Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Street" value={billingAddObj.street} required onChange={(e)=>{
         setBillingAddObj({
          ...billingAddObj,
          street :e.target.value
        })
      }}/>
</Form.Group>
<Form.Group className="form-group" controlId="formBasicPassword">
  <Form.Control type="text" placeholder="Pincode" value={billingAddObj.pincode} required onChange={(e)=>{
    if(String(e.target.value).length == 6){
      // console.log("%%%%%%%", e.target.value)
      setBillingAddDetails(true)
      getPincodeInfo(e.target.value)
  }
  setBillingAddObj({
    ...billingAddObj,
          pincode :e.target.value
        })
      }}/>
</Form.Group>

<Form.Group className="form-group" controlId="formBasicPassword">
  <Form.Control type="text" placeholder="City" value={billingAddObj.city} required onChange={(e)=>{
         setBillingAddObj({
          ...billingAddObj,
          city :e.target.value
        })
      }}/>
</Form.Group>
  <Form.Group className="form-group" controlId="formBasicPassword">
  <Form.Control type="text" placeholder="District" value={billingAddObj.district} required onChange={(e)=>{
         setBillingAddObj({
          ...billingAddObj,
          district :e.target.value
        })
      }}/>
</Form.Group>

{(showBillingAddress == true || billingAddObj.type == 'billing') && <Form.Group className="form-group" controlId="formBasicPassword">
<label className="product-small-heading">Country</label>
<Form.Select name="state" required  value={billingAddObj.country} onChange={(e)=>{
 setBillingAddObj({
  ...billingAddObj,
  country :e.target.value
})
}}>
        <option value="">Select Country</option>
        {Countries.sort().map((sta)=><option value={sta}>{sta}</option>)}
        </Form.Select>	
</Form.Group>
}

{(billingAddObj.country == 'India' || !billingAddObj.country) ?  <Form.Group className="form-group " controlId="formBasicPassword">
<label className="product-small-heading">State</label>
<Form.Select name="state" required  value={billingAddObj.state} onChange={(e)=>{
 setBillingAddObj({
  ...billingAddObj,
  state :e.target.value
})
}}>
        <option value=""> State</option>
        {indianStates.map((sta)=><option value={sta}>{sta}</option>)}
        </Form.Select>	
</Form.Group> : <Form.Group className="form-group " controlId="formBasicPassword">
<label className="product-small-heading">State</label>
<Form.Control type="text"  value={billingAddObj.state} onChange={(e)=>{
 setBillingAddObj({
  ...billingAddObj,
  state :e.target.value
})
}}  />	
</Form.Group>}


<Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Landmark" value={billingAddObj.locality}  onChange={(e)=>{
          setBillingAddObj({
            ...billingAddObj,
            locality :e.target.value
          })
      }}/>
</Form.Group>
  <Form.Group className="form-group" controlId="form-submit">
<Button variant="primary"   className="fill-button"  type='submit' disabled={addLoading} style={{width:"100%"}} >
{addLoading ? "Submitting" : "Submit"}

</Button>
  </Form.Group>
</Form>
  </Modal.Body>
</Modal.Dialog>
</Modal>

<div className='customer_address_card flora-row-common order-select customer-edit-page'>

{ customerAddresses?.length > 0 && customerAddresses.filter((a)=>a.type=='shipping').map((cur, idx) =>{return(
  <div className='flora-third-col bottom-gap'>
        <Card>
        <Card.Body>
          {/* <h5 class="bold-text-color bottom-gap">Address {idx+1}</h5> */}
          <Card.Text>
          <Address address={cur}/>
          </Card.Text>
         
              <p className='customer-edit-icon'  onClick={()=>{
            setShowAddAddress(true)
            setEdit(cur._id)
            setAddressObj({
              name:cur.name,
              telephone:cur.telephone,
              address_type:cur.address_type,
              houseNo:cur.houseNo,
              street:cur.street,
              city:cur.city,
              district:cur.district,
              state:cur.state,
              pincode:cur.pincode,
              landmark:cur.locality,
              country:cur.country,
              type:cur.type

            })
            

            }}><i class="fa-solid fa-pencil"></i> </p>
            <i class="fa-solid fa-trash delete-right-icon" onClick={()=>handleDelete(cur._id)}></i>
        </Card.Body>
      </Card>
      </div> 
)})}

</div> 
<div>
{
  customerAddresses.filter((a)=>a.type=='billing').map((cur,idx)=>{
    return(
      <div className="flora-row-common customer-billing-add-section">
         <div className="header-row flora-row-common">
      <div className='heading-left-content'>
      <h5 class="bold-text-color bottom-gap">Billing Address</h5>
      </div>
  </div>
  <div className="flora-row-common customer-edit-page">
<div className='flora-third-col bottom-gap'>
 
        <Card>
        <Card.Body>
         
          <Card.Text>
          <Address address={cur}/>
          </Card.Text>
        
            <p className='customer-edit-icon' onClick={()=>{
            setShowAddAddress(true)
            setEdit(cur._id)
            setAddressObj({
              name:cur.name,
              telephone:cur.telephone,
              address_type:cur.address_type,
              houseNo:cur.houseNo,
              street:cur.street,
              city:cur.city,
              district:cur.district,
              state:cur.state,
              pincode:cur.pincode,
              landmark:cur.locality,
              country:cur.country,
              type:cur.type

            })
            

            }}><i class="fa-solid fa-pencil"></i></p>
        </Card.Body>
      </Card>
      </div> 
      </div>
      </div>
    )
  })
}
</div>

      {customerAddresses?.length == 0 && <h2 className="no-data-table">No address added</h2>}

</div>
</div>
}

{
  activeTab=='orders' && 
  <div>
    {
      userOrders.length > 0 ? 
      <div className="common-table-wrap">
         <div className="heading-left-content">
              <h1>Latest Orders</h1>
            </div>
        <div className="header-row flora-row-common">
          {/* <div className="heading-left-content">
            <h1>Orders</h1>
          </div>
          <div className="heading-right-content">
            <button onClick={()=>router.push('/add-order')} className="fill-button">Add Order</button>
          </div>  */}
          
          <div className="table-data scroll-x-common-desktop-view">
          {fullPageLoading ? 
          <Loader/> :
         

          <>
          
          <table className="common-table  first-row-view-data" cellPadding="0" cellSpacing="0" align="left" width="100%">
          <thead>
                <tr>
                 <th scope="col">Order Id</th>
                <th scope="col">Purchased on</th>
                <th scope="col">Delivery Date</th>
                <th scope="col">Shipping City</th>
                <th scope="col">Customer Email</th>
                 <th scope="col">Bill To Name</th>
                 <th scope="col">Receiver Name</th>
                 <th scope="col">Phone Number</th>
                 <th scope="col">Vendors</th>
                 <th scope="col">Vendor Status</th>
                 <th scope="col">Payment Method</th>
                 <th scope="col">Shipping Method</th>
                 <th scope="col">Status</th>
                 <th scope="col">Action</th>
                 </tr>
               </thead>
               <tbody>
                {
                  userOrders.length > 0 && userOrders.map((cur, index)=>{
                    return (
                          <tr>
                            <td data-label="Order Id">{cur?.booking_code}</td>
                            <td data-label="Purchased on"><Moment format="DD/MM/YYYY">{cur?.createDate}</Moment></td>
                            <td data-label="Delivery Date"><Moment format="DD/MM/YYYY">{cur?.DeliveryDate}</Moment></td>
                            <td data-label="Shipping City">{cur?.shipping_address?.city}</td>
                            <td data-label="Customer Email">{cur?.userEmail}</td>
                            <td data-label="Bill To Name">{cur?.userName}</td>
                            <td data-label="Receiver Name">{cur?.shipping_address?.name}</td>
                            <td data-label="Phone Number">{cur?.userMobile}</td>
                            <td data-label="Vendor Status">{cur.vendorData.map((ven)=>{
                              return (
                                <>
                                {(ven.status == 'Unacknowledged' || ven.status == 'Acknowledged') && <button type='button' onClick={()=>{
                                  window.location = `/re-assign-order/${cur?.booking_code}?placedorderid=${ven.order_id}&redirect=${router.asPath}`
                                }} className='fill-button'>Edit Order</button>}
                                <p>{ven.status}</p>
                                <br/>
                                </>
                              )
                            })}</td> 
                            <td data-label="Vendor Status"></td>
                            <td data-label="Payment Method">{cur.paymentmethod}</td>
                            <td data-label="Shipping Method">{cur.deliverySlot == 'standardDelivery' ? "Standard" : cur.deliverySlot ==  'midNightDelivery' ? "Mid-Night" : ""}</td>
                            <td data-label="Status">{cur.BookingStatusByAdmin}{cur.BookingStatusByAdmin=='Accepted' && <button className='fill-button' onClick={()=>router.push(`/order/assign/${cur?.booking_code}`)}>Assign Vendor</button>}</td>
                           
                            <td data-label="Action"> 
                            <button onClick={()=>handleEdit(cur.booking_code)} className="text-underline">Edit</button>
                             <br/>
                            <button onClick={()=>router.push(`/order/${cur?.booking_code}`)} className="text-underline">View</button></td>

                            
                            
                            </tr>)
                  })
                }
               </tbody>
            </table> 
            {userOrders?.length == 0 && <h2 className="no-data-table">No order placed, yet</h2>}
          </>
            }
            </div>
          </div>
          {/* {totalItemsCount > 0 &&
          <Pagination
                  hideNavigation
                  activePage={activePage}
                  itemsCountPerPage={20}
                  totalItemsCount={totalItemsCount}
                  onChange={handlePageChange}
                />
} */}
        </div>
      
      
       :
       <h2 className="no-data-table">No order placed, yet</h2>
}
       <div>
{

       Orders.length > 0  ?
<div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Old Orders</h1>
            </div>
            
            {SingleOrders && <div className="heading-right-content">
              <button onClick={()=>setSingleOrders('')} className="fill-button">View Orders</button>

                </div>}
          </div>
          {SingleOrders ? <>
            <div className="view-page-content">
    
            <div className="flora-view grey-heading-box edit-veiw-order">
                <h5 class="bottom-gap bold-text-color">Order Details <span>({SingleOrders.order_increment_id})</span></h5>
                <div className="flora-row-common bottom-gap">
                    <div className="flora-row-common flora-third-col view-txt-list">
                        <div class="view-heading-bold ">Order Date & Time</div>
                        <div class="view-heading-light">< Moment format="DD/MM/YYYY hh:mm:ss a" >
    {new Date(SingleOrders?.order_date).getTime() + (5 * 60 + 30) * 60000}
  </Moment></div>
                    </div>
                <div className="flora-row-common flora-third-col view-txt-list">
                         <div class="view-heading-bold">Purchased From</div>
                        <div class="view-heading-light">{SingleOrders.store_name}</div>
                      
                    </div>
                    <div className="flora-row-common flora-third-col view-txt-list">
                         <div class="view-heading-bold">Placed From IP</div>
                        <div class="view-heading-light">{SingleOrders.remote_ip}</div>
                    
                    </div>
                    <div className="flora-row-common flora-third-col  view-txt-list">
                        <div class="view-heading-bold">Order Status</div>
                        <div class="view-heading-light">{SingleOrders.order_status =='complete'? 'Delivered' : SingleOrders.order_status =='holded'?'On Hold' : SingleOrders.order_status =='closed'?'Refunded':SingleOrders.order_status == 'processing' ? 'To be Forwarded' : SingleOrders.order_status}</div>
                       
                    </div>
                    
                    <div className="flora-row-common flora-third-col view-txt-list">
                        <div class="view-heading-bold">Delivery Instruction</div>
                        <div class="view-heading-light">{SingleOrders.mp_delivery_information && JSON.parse(SingleOrders.mp_delivery_information)?.deliveryComment}</div>
                       
                    </div>
                    <div className="flora-row-common flora-third-col view-txt-list">
                        <div class="view-heading-bold">Order Comment/Special instructions</div>
                        <div class="view-heading-light">{SingleOrders.osc_order_comment} </div>
                       
                    </div>
                    
                </div>

                <div class="view-order-table view-order-layout view-vendor-data-table vender-view-table">
                                      <table cellPadding="0" cellSpacing="0" width="100%">
                                          <thead>
                                          <tr>
                                              <th scope="col">Product Name </th>
                                              <th scope="col">Product SKU </th>
                                              <th scope="col">Quantity </th>                                          
                                              <th scope="col">Price </th>
                                              <th scope="col">Total </th>
                                          </tr>
                                          </thead>
                                          <tbody>
                                          {
                                         
                                         SingleOrders.product_data.split(',').length >0 &&  SingleOrders.product_data.split(',').map((i)=>{
                                                      
                                               return(
                                                 <tr>
                                                 <td data-label="Product Name" >  {i.split('|')[0]} </td>
                                                 <td data-label="Product SKU">{i.split('|')[1]}</td>
                                                 <td data-label="Quantity"> {parseFloat(i.split('|')[4]).toFixed(2)}</td>
                                                 <td data-label="Price">{SingleOrders.order_currency_code && SingleOrders.order_currency_code}{parseFloat(i.split('|')[2]).toFixed(2)}</td>
                                                 <td data-label="Total">
                                                 {SingleOrders.order_currency_code && SingleOrders.order_currency_code}{(parseFloat(i.split('|')[4]) * parseFloat(i.split('|')[2])).toFixed(2)} </td>
                                               
                                             </tr>
                                               )
                                             })
                                            }
                                         
                                          
                                        
                                          
                                          </tbody>
                                      </table>
                                  </div>
               
                <div className="flora-view">
                <div class="flora-row-common">
                    <div className="flora-third-col">
                        <h5 class="bottom-gap bold-text-color">Payment Details</h5>
                       <div className="view-payment">
                         <p>{SingleOrders.payment_method_code}</p>
                        
                        
                         <div className="flora-one-col"> <p className="view-heading-bold">Order was placed using  <span>{SingleOrders.order_currency_code}</span></p></div>
                     
                       </div>
                       
                    </div>
                    
                    <div className="flora-third-col">
                        <h5 class="bottom-gap bold-text-color">Delivery Details</h5>
                        <div className="view-payment">
                    
                        <p><strong>Delivery Type</strong> {SingleOrders.order_shipping_description.includes('Delivery Type -') ? SingleOrders.order_shipping_description.replace('Delivery Type - ', '') : SingleOrders.order_shipping_description == 'Fixed Time - Fixed Time' ? "Fixed Time" : SingleOrders.order_shipping_description}</p>
                        
                        <p><strong>Delivery Date : </strong>{ SingleOrders.deliverydate?  <Moment format="DD/MM/YYYY">{SingleOrders.deliverydate}</Moment>: 'N/A'}</p>
                        {SingleOrders.delivery_time &&   <p><strong>Delivery Time : </strong> {SingleOrders.delivery_time}</p>}

                       </div>
                    </div>
                    <div className="flora-third-col view-table-data-grand">
                   
                    <h5 className="bottom-gap bold-text-color">Order Charges</h5>
                    <div className="flora-one-col"><p className="view-heading-bold">Subtotal <span>₹ {SingleOrders.base_subtotal}</span></p></div>
                    {SingleOrders.tax_amount ?<div className="flora-one-col"><p className="view-heading-bold">Tax <span>₹ {SingleOrders.tax_amount} </span></p></div> :<p className="view-heading-bold">Tax <span>₹ 0 </span></p>}
                   <div className="flora-one-col"><p className="view-heading-bold">Discount <span>₹ {SingleOrders.base_discount_amount}</span></p></div>

                    <div className="flora-one-col"><p className="view-heading-bold">Delivery Charges <span>₹ {SingleOrders.shipping_amount}</span></p></div>

                    {/* <div className="flora-one-col"><p>Grand Total ₹ {cur.total_payment}</p></div> */}
                    <div className="flora-one-col"><p className="view-heading-bold">Grand Total <span>₹ {SingleOrders.base_grand_total}</span></p></div>                
                    </div>

                </div>
             </div>
            </div>
    

            <div className="flora-view grey-heading-box edit-veiw-order">
                <h5 class="bottom-gap bold-text-color">Account Information</h5>
                <div className="flora-row-common large-bottom-gap">
                    <div className="flora-row-common flora-half-col view-txt-list">
                        <div class="view-heading-bold ">Customer Name</div>
                        <div class="view-heading-light">{SingleOrders.customer_name}</div>
                    </div>
                    <div className="flora-row-common flora-half-col view-txt-list">
                        <div class="view-heading-bold">Email</div>
                        <div class="view-heading-light"><a href={`mailto:${SingleOrders.customer_email}`}>{SingleOrders.customer_email}</a></div>
                    </div>

                    {/* <div className="flora-row-common flora-half-col view-txt-list">
                        <div class="view-heading-bold">Customer Group</div>
                        <div class="view-heading-light">General</div>
                       
                    </div> */}
                    {/* <div className="flora-row-common flora-half-col view-txt-list">
                         <div class="view-heading-bold">Customer Type</div>
                        <div class="view-heading-light">Old</div>
                      
                    </div> */}
                   
                </div>
               
                <div class="flora-row-common">
                    <div className="flora-half-col">
                        <h5 class="bottom-gap bold-text-color">Billing Address</h5>
                        <Address address={SingleOrders.billing_address_id}/>
                        {/* <address>
                             {SingleOrders.billing_address_id?.name && SingleOrders.billing_address_id?.name}<br/> {SingleOrders.billing_address_id?.telephone && SingleOrders.billing_address_id?.telephone}<br/> {SingleOrders.billing_address_id?.houseNo && SingleOrders.billing_address_id?.houseNo}<br/>{SingleOrders.billing_address_id?.street && SingleOrders.billing_address_id?.street}<br/> {SingleOrders.billing_address_id?.city && SingleOrders.billing_address_id?.city}<br/>
                             {SingleOrders.billing_address_id?.state && SingleOrders.billing_address_id?.state}<br/>{SingleOrders.billing_address_id?.pincode && SingleOrders.billing_address_id?.pincode}<br/> {SingleOrders.billing_address_id?.country && SingleOrders.billing_address_id?.country}
                        </address> */}
                    </div>
                    <div className="flora-half-col">
                        <h5 class="bottom-gap bold-text-color">Shipping Address</h5>
                        <Address address={SingleOrders.shipping_address_id}/>
                        {/* <address> 
                        {SingleOrders.shipping_address_id?.name && SingleOrders.shipping_address_id?.name}<br/> {SingleOrders.shipping_address_id?.telephone && SingleOrders.shipping_address_id?.telephone}<br/> {SingleOrders.shipping_address_id?.houseNo && SingleOrders.shipping_address_id?.houseNo}<br/> {SingleOrders.shipping_address_id?.street && SingleOrders.shipping_address_id?.street}<br/> {SingleOrders.shipping_address_id?.city && SingleOrders.shipping_address_id?.city}<br/>
                        {SingleOrders.billing_address_id?.state && SingleOrders.billing_address_id?.state}<br/>{SingleOrders.shipping_address_id?.pincode && SingleOrders.shipping_address_id?.pincode}<br/>India
                        </address> */}
                    </div>

                </div>
             
            </div>
    
            </div>
          </> : <>
          <div className="table-data scroll-x-common-desktop-view">
            {fullPageLoading ? 
            <Loader/> :
            <>
              <table className="common-table  first-row-view-data" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Order ID</th>
                  <th scope="col">Purchased on</th>
                  <th scope="col">Delivery Date</th>
                  <th scope="col">Delivery Time</th>
                  <th scope="col">Customer Email</th>
                  <th scope="col">Customer Name</th>
                  <th scope="col">Billing Name</th>
                  <th scope="col">Shipping City</th>
                  <th scope="col">Shipping State</th>
                  <th scope="col">Receiver name</th>
                  <th scope="col">Receiver phone</th>
                  <th scope="col">Grand Total</th>
                  <th scope="col">Vendor Price</th>
                  <th scope="col">Vendor</th>
                  <th scope="col">Payment Method</th>
                  <th scope="col">Shipping Method</th>
                  <th scope="col">Status</th>
                  <th scope="col">View</th>




                  </tr>
                </thead>
                <tbody>
                  
                {Orders?.length > 0 && Orders.map((cur)=>{
                  let updatedDate = new Date(new Date(cur?.order_date).getTime() + (5 * 60 + 30) * 60000);

                  return (
                <tr>
                  <td data-label="Order ID">{cur.order_increment_id}</td>
                  <td data-label="Purchased on"><Moment format="DD/MM/YYYY hh:mm:ss a">{updatedDate}</Moment></td> 
                  <td  data-label="Delivery Date">{cur?.deliverydate? <Moment format="DD/MM/YYYY">{cur?.deliverydate}</Moment>:'N/A'}
                       </td>
                  <td  data-label="Delivery Time">{cur?.delivery_time}  </td>
                  <td  data-label="Customer Email">{cur.customer_email}  </td>
                  <td  data-label="Customer Name">{cur.customer_name}  </td>
                  <td  data-label="Billing Name">{cur.billing_address_id?.name}  </td>
                  <td  data-label="Shipping City">{cur.shipping_address_id?.city}  </td>
                  <td  data-label="Shipping State">{cur.shipping_address_id?.state}  </td>
                  <td  data-label="Receiver name">{cur.shipping_address_id?.name}  </td>
                  <td  data-label="Receiver Phone">{cur.shipping_address_id?.telephone}  </td>
                  <td  data-label="Grand Total">₹ {cur.base_grand_total}  </td>
                  <td  data-label="Vendor Total">₹ {Number(cur.vendor_price)}  </td>
                  <td  data-label="Vendor">{cur.vendor_name}  </td>
                  <td  data-label="Payment Method">{cur.payment_method_code}  </td>
                  <td  data-label="Shipping Method">{cur.shipping_method == 'flatrateone_flatrate' || (cur.shipping_method == 'matrixrate_matrixrate_108' ||cur.shipping_method == 'matrixrate_matrixrate_5' || cur.shipping_method == 'matrixrate_matrixrate_11') ? "Fixed time delivery" : cur.shipping_method == 'freeshipping_freeshipping' ? "Free Shipping" : cur.shipping_method == "matrixrate_matrixrate_free" ? "Standard Delivery" : cur.shipping_method =='flatratetwo_flatrate'?'Midnight Delivery': cur.shipping_method}  </td>
                  <td  data-label="Status">{cur.order_status =='complete'? 'Delivered' : cur.order_status =='closed'?'Refunded':cur.order_status == 'processing' ? 'To be Forwarded' :  cur.order_status =='holded'?'On Hold':cur.order_status}  </td>
                  <td  data-label="View"> <button  className="text-underline" onClick={()=>setSingleOrders(cur)}>View</button> </td>




                
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              {Orders?.length == 0 && <h2 className="no-data-table">No Old Order found</h2>}
              </>
              }
              </div>
              </>}
            </div>
            :
            <h2 className="no-data-table">No order placed, yet</h2>
}

       </div>
      
       
    
     </div>
}

          
      </div>
    </div>
   </>
  )
}

export default ViewCustomer;







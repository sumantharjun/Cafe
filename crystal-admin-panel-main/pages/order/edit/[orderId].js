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
import ApiBaseUrl from "../../../config";
function EditOrder() {
  const router= useRouter();
  const[orderDetails, setOrderDetails] = useState([])
  const[deliveryDate, setDeliveryDate]= useState('')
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
  const[changeShippingAddress, setChangeShippingAddress] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('');
  const [deliverySlot, setDeliverySlot] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const[adminDiscountType, setAdminDiscountType]= useState('')
  const[adminDiscountAmount, setAdminDiscountAmount] = useState('')
  const[adminDiscountReason, setAdminDiscountReason]= useState('')
  const[orderItems, setOrderItems] = useState([])
  const [deliveryCharges, setDeliveryCharges] = useState(0);
  const[cakeMessage, setCakeMessage]= useState('')
  const[fixedTimeDeliverySlot, setFixedTimeDeliverySlot]= useState('');
  const[addLoading, setAddLoading]=useState(false)
  const [addressObj, setAddressObj]= useState({})
  const [showAddAddress, setShowAddAddress]= useState(false)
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

    useEffect(()=>{
        getOrderDetails()
        getAllProducts();
      },[])
     
     
    
      useEffect(() => {
        getAddressesOfACustomer();
      }, [userId]);
     
    
    
      const getOrderDetails = async () =>{
        // try{
          setDataLoading(true);
          axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
          let Order=  await axiosInstance.post('/getAllBookingByAdminFi',{ booking_code :router.query.orderId});
         console.log("1111111111 ", Order.data.data)
         console.log("22222222222", Order?.data?.data[0]?.deliverySlot)
         setOrderDetails(Order.data.data)
         setUserId(orderDetails[0]?.user_id)
         setPaymentMethod(Order.data.data[0].paymentmethod)
         setDeliveryCharges(Order.data.data[0].deliveryCharges)
         setDeliverySlot(Order?.data?.data[0]?.deliverySlot)
         setDeliveryInstructions(Order.data.data[0].delivery_instructions)
         setDeliveryDate(Order.data.data[0]?.deliveryDate)
         setAdminDiscountType(Order.data.data[0]?.adminDiscountType?Order.data.data[0]?.adminDiscountType:discountType)
         setAdminDiscountAmount(Order.data.data[0]?.adminDiscount ? Order.data.data[0]?.adminDiscount : Order.data.data[0]?.discountAmount && Order.data.data[0]?.discountAmount)
         setAdminDiscountReason(Order.data.data[0]?.adminDiscountReason)
         setCakeMessage(Order.data.data[0].message_on_cake!=null ?Order.data.data[0].message_on_cake :'No message')
        //  setProductList(Order.data.data[0]?.bookingdetail.map((p)=>{
        //   console.log("kkkkkkkkk", p)
        //   return{
        //   value:p.product_id,
        //   label:p.product_name,
        //   qty:parseInt(p.qty),
        //   variant_name:p.variant_name?p.variant_name:null,
        //   TypeOfProduct:p.TypeOfProduct,
        //   price:p.price
        // }}))
         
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
  const getAddressesOfACustomer = async () => {
    const address = await axiosInstance.post('admin/getUserAddress', { user_id: orderDetails[0]?.user_id});

    setCustomerAddress(address.data.data);
    console.log('AVAILABLE ADDRESSES OF THIS CUSTOMER ', address.data.data);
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

    //Function to manipulate the quantity of a product in an order
    const handleProductQuantityChange = (product, newQuantity) =>{
      //Find the index of this pdt in productList and update its quantity
      const pdtIndex= productList.findIndex((item)=>item.value==product.value)
       productList[pdtIndex].qty=newQuantity
       console.log("$$$$$$$$$", productList)
    }
  
  

  //Function to open the the modal which contains form to add a new address
  const handleView = async (userId)=>{
    setShowAddAddress(true)   
  }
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
        
    }
    
    }
  // Function to add a new address
  const addOneAddress = async () => {
    try {
      setAddLoading(true);
  
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      let response = await axiosInstance.post("admin/addUserAddress", { ...addressObj, user_id: userId });
  
      console.log("1111111111111111", response.data.data);
      if (response.status === 201) {
        setAddressObj(response.data.data);
        console.log("Address added successfully");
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
      console.log("ERROR OCCURRED ", err);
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
    try{

      let bookingRequestdata = {
        user_id: userId,
        cartDetail: cartItems,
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
          type:'billing'
          // country : 'India',
          
        },
        pincode: `${selectedAddress.pincode}`,
          deliveryCharges:parseInt(deliveryCharges),
          deliverySlot:`${deliverySlot}`,
          delivery_instructions:`${deliveryInstructions}`,
          paymentmethod:`${paymentMethod}`,
          // adminDiscountType:`${adminDiscountType}`,
          // adminDiscount:parseInt(adminDiscountAmount),
          // adminDiscountReason:`${adminDiscountReason}`,
          selectedDeliverySlot:{
            date:deliveryDate, deliveryTime:fixedTimeDeliverySlot
          },
          // additionalCharges:`${additonalChargesAmount}`,
          device_name: "web",
          notifyUser:true,
          message_on_letter:`${msgOnLetter}`,
          message_on_cake:`${cakeMessage}`,
          booking_id:router.query.orderId
      };
  
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      console.log('Booking Request Data', bookingRequestdata);
  
      // Make your POST request to create a booking 
       const bookingData = await axiosInstance.post('/updateBookingFi', bookingRequestdata);
       
        
        swal({
          title: 'Success',
          text: 'The order has been updated',
          icon: "success",
          timer:2000
        })
        router.push('/orders')
       
    }catch(err){
      console.log(err)
      // swal('')
      swal({
        title: "Order could not be updated",
        text: err.response.data.message,
        timer: 3000,
        icon: "warning",
         dangerMode: true,
      });
    }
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
    <div class="grey-heading-box flora-row-common account-information-section">
      <h5 className="bottom-gap bold-text-color">Account Information</h5>
      <div className="flora-row-common">
        <div className='flora-third-col'>
          <div className="form-group">
         <label className="bold-text-color">Customer Name</label>
       
       
                  <input className="bold-text-color" value={orderDetails[0]?.userName}></input>
             </div>
            </div>
             <div className='flora-third-col'>
             <div className="form-group">
         <label className="bold-text-color">Customer Phone</label>
       
       
                  <input className="bold-text-color" value={orderDetails[0]?.userMobile}></input>
             </div>
             </div>
              <div className='flora-third-col'>
             <div className="form-group">
         <label className="bold-text-color">Customer Email</label>
       
       
                  <input className="bold-text-color" value={orderDetails[0]?.userEmail}></input>
             </div>
        </div>
       </div>
           
        </div>
       
            <div >        
              
              
                          <div className="grey-heading-box">
                            <div className='address-section'>    
                           
            <div className='address-heading-row flora-row-common order-select'>

              {
                !changeShippingAddress && <div className='flora-third-col bottom-gap' >
                    <h5 className="bold-text-color"> Shipping Address</h5>
                <Card className='active-card' >
              <Card.Body>
               
                <Card.Text>
                {orderDetails[0]?.shipping_address?.houseNo} {orderDetails[0]?.shipping_address?.street},{orderDetails[0]?.shipping_address?.city && orderDetails[0]?.shipping_address?.city + " "}
                        {orderDetails[0]?.shipping_address?.district && orderDetails[0]?.shipping_address?.district + " "}
                        {orderDetails[0]?.shipping_address?.state && orderDetails[0]?.shipping_address?.state + " "}
                        {orderDetails[0]?.shipping_address?.pincode} <br />
                        {orderDetails[0]?.shipping_address?.locality && <span>Landmark: {orderDetails[0]?.shipping_address?.locality}</span>}
                
                  
                </Card.Text>
                </Card.Body>
                </Card>
                  

                  
                <button className='fill-button' onClick={()=>{setChangeShippingAddress(true)}}>Change shipping address</button>

                </div>

               
              }
            </div>
            {
              changeShippingAddress && 
            <div className='address-heading-row flora-row-common '>
            <h5 className="bold-text-color">Select Shipping Address</h5>
            <div className="heading-right-content">
              <button onClick={()=>{handleView(userId)}} className="fill-button">Add New Address</button>
            </div> 
           
             
            <Modal show={showAddAddress} className="pincode-popup-bx address-modal" onHide={()=>{
  setShowAddAddress(false)

}}>
<Modal.Dialog>
  <Modal.Header closeButton>
    <Modal.Title>Add Address</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    {/* Form for adding a new address */}
  <Form onSubmit={(e)=>{
    e.preventDefault();
      addOneAddress();
      getAddressesOfACustomer()
   
  }}>

     {/* ... (form fields for address details) */}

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
<div className='flora-row-common order-select'>  

            {                  
                              customerAddress &&  customerAddress.length > 0 &&   customerAddress.map((cur,index)=>{
                                       return(
                                      <>
                                      <div className='flora-third-col bottom-gap'>
                                 
                                        <Card 
                                          className={active===index && 'active-card'}
                                          onClick={()=>{
                                          console.log("SELECTED SHIPPING ADDRESS ", cur)
                                          setSelectedAddress(cur)
                                          setActive(index)
                                          // billingAddSameAsShippingAdd && setBillingAddress(cur)
                                          }}>
                    <Card.Body>
                    
                      <Card.Text>
                      {cur.houseNo} {cur.street},{cur.city && cur.city + " "}
                        {cur.district && cur.district + " "}
                        {cur.state && cur.state + " "}
                        {cur.pincode} <br />
                        {cur.locality && <span>Landmark: {cur.locality}</span>}
                       
                      </Card.Text>
                      </Card.Body>
                      </Card>
                      </div>
          </>
          
                                       )
                                 })
           
                            }
                 </div>
                 </div>
            }
                             
                              </div>
                      </div>
                      <div className='grey-heading-box'>
                      <h5 className="bottom-gap bold-text-color"> Billing Information</h5>
                      <div className='flora-row-common order-select'>  
                            
          <div className='flora-third-col bottom-gap' >
          <Card 
                                         className= 'billing-active-card'
                                        >
        <Card.Body>
         
          <Card.Text>
          {orderDetails[0]?.billing_address?.houseNo} {orderDetails[0]?.billing_address?.street},{orderDetails[0]?.billing_address?.city && orderDetails[0]?.billing_address?.city + " "}
                        {orderDetails[0]?.billing_address?.district && orderDetails[0]?.billing_address?.district + " "}
                        {orderDetails[0]?.billing_address?.state && orderDetails[0]?.billing_address?.state + " "}
                        {orderDetails[0]?.billing_address?.pincode} <br />
                        {orderDetails[0]?.billing_address?.locality && <span>Landmark: {orderDetails[0]?.billing_address?.locality}</span>}
         
          </Card.Text>
          </Card.Body>
          </Card>
          </div>
        
 </div>
 </div>



<div className="flora-view grey-heading-box">
                 <h5 class="bottom-gap bold-text-color">Order Items</h5>
                 <div className="view-order-table">
                    <table cellPadding="0" cellSpacing="0" width="100%">
                        <thead>
                            <tr>
                                <th scope="col">Product </th>
                                <th scope="col">SKU </th>
                                <th scopr='col'>Image</th>
                                <th scope="col">Price </th>
                                <th scope="col">Quantity </th>
                               
                              
                            </tr>
                        </thead>
                        {orderDetails[0]?.bookingdetail.length > 0 && orderDetails[0]?.bookingdetail.map((o)=>{
                            return(
                                <tbody>
                                <tr>
                                    <td data-label="Product">{o.product_name}</td>
                                    <td data-label="SKU">{o.SKUCode}</td>
                                    <td data-label='Product Image'><img src={`${ApiBaseUrl}/upload/${o.product_images[0]}`}/></td>
                                    <td data-label="Price">₹ {o.price}</td>
                                    <td data-label="Quantity">{o.qty}</td>
                                </tr>
                               
                               
                            </tbody>
                            )
                        })}
                        
                    </table>
                 </div>
                </div>
<div className='grey-heading-box'>
            <div className='delivery-section'>
                      <h5 className="bottom-gap bold-text-color">Product Delivery</h5>

           
                              <div className="flora-row-common">
                                <div className="flora-third-col bottom-gap">
                                  <label className="bold-text-color ">Delivery Type</label>
                               <input
                                    type="text"
                                    name="deliveryCharges"
                                    className="form-control"
                                    value={deliverySlot}
                                  />
                                  <span className="err err_delivery_slot"></span>
                                </div>
                               
                                 
                                  
                               
                                <div className="flora-third-col bottom-gap">
                                  <label className="bold-text-color ">Delivery Charges</label>
                                  <input
                                    type="number"
                                    name="deliveryCharges"
                                    className="form-control"
                                    placeholder="Enter Delivery Charges"
                                    value={deliveryCharges} 
                                    // onChange={(e)=>setDeliveryCharges(e.target.value)}
                                  />
                                  <span className="err err_delivery_charges"></span>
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
                                <div className="flora-third-col bottom-gap">
      <label class="product-small-heading">Delivery Date</label>
      <DatePicker  
      selected={deliveryDate }
      onChange={(date)=>{
        console.log("444444", date)
        setDeliveryDate(date)}}
      minDate={new Date()} 
      dateFormat="dd-MM-yyyy"
      // excludeDates={blockedDates} 
       />
  </div>
                              </div>
                             
                                
                             

            </div>
            </div>


            <div className='grey-heading-box'>
            <h5 className="bottom-gap bold-text-color">Cake Message</h5>
            <div className='flora-row-common orderpayment-method'>
             
                                  <div className='orderpayment-col'>
                                  <label for="COD">Message on Cake</label>
                                    <input
                                    type="text"
                                    name="cake_message"
                                    value={cakeMessage}
                                   
                                   onChange={(e)=>setCakeMessage(e.target.value)}
                                    />
                                   
                                     
                                    </div>
                                   
                </div>
                </div>

            
            <div className='grey-heading-box'>
            <h5 className="bottom-gap bold-text-color">Payment Method</h5>
            <div className='flora-row-common orderpayment-method'>
             
                                  <div className='orderpayment-col'>
                                    <input
                                    type="radio"
                                    name="payment_method"
                                    value="Credit"
                                    checked={paymentMethod==='Credit'}
                                  //  onChange={(e)=>setPaymentMethod(e.target.value)}
                                    />
                                    <span className='redio-input-bx'></span>
                                       <label for="COD">Credit</label>
                                    </div>
                                    <div className='orderpayment-col'>
                                  <input
                                    type="radio"
                                    name="payment_method"
                                    value="Paid"
                                    checked={paymentMethod==='Paid'}
                                    // onChange={(e)=>setPaymentMethod(e.target.value)}
                                    />
                                    <span className='redio-input-bx'></span>
                                  <label for="COD">Paid</label>
                                  </div>
                </div>
                </div>
           {
            adminDiscountAmount!=0 &&
                <div className='grey-heading-box'>
              <h5 className="bottom-gap bold-text-color">Apply Discount</h5>
            <div className='flora-row-common'>
              <div className='flora-third-col bottom-gap'>
              <label className='bold-text-color '>Select Discount Type</label>
              {/* <select value={adminDiscountType} onChange={(e)=>setAdminDiscountType(e.target.value)}>
                <option value=''>Discount Type</option>
                <option value='percentage'>Percentage</option>
                <option value='amount'>Amount</option>
              </select> */}
              <input
                   type="text"
                   name="admin_discount"
                   value={adminDiscountType}
                   className="form-control"
                   placeholder="Enter Discount Type"
                  //  onChange={(e)=>setAdminDiscountAmount(e.target.value)}
                   />
                </div>
                
                 <div className='flora-third-col bottom-gap'>
                  <label className='bold-text-color'>Discount Amount</label>
                  <input
                   type="number"
                   name="admin_discount"
                   value={adminDiscountAmount}
                   className="form-control"
                   placeholder="Enter Discount Amount"
                  //  onChange={(e)=>setAdminDiscountAmount(e.target.value)}
                   />
                 </div>
                


                 <div className='flora-third-col bottom-gap'>
                  <label className='bold-text-color'>Reason</label>
                  <input
                   type="text"
                   name="admin_discount_reason"
                   value={adminDiscountReason}
                   className="form-control"
                   placeholder="Enter Reason for the discount"
                  //  onChange={(e)=>setAdminDiscountReason(e.target.value)}
                   />
                 </div>
                 </div>
                
                 </div>
           }
          


                 <div className="flora-view grey-heading-box">
                    <h5 class="bottom-gap bold-text-color">Vendor Details</h5>
                    {
                      orderDetails[0]?.vendorData.length > 0 && orderDetails[0]?.vendorData.map((cur)=>{
                                 return (
                                  <div class="view-vendor-single-list">
                                  <div class="flora-row-common">
                                      <div class="flora-row-common flora-third-col view-txt-list">
                                          <div class="view-heading-bold ">Store Name</div>
                                          <div class="view-heading-light">{cur.vendor_id.business_name}</div>
                                      </div>
                                      <div class="flora-row-common flora-third-col view-txt-list">
                                          <div class="view-heading-bold">Vendor Phone</div>
                                          <div class="view-heading-light">{cur.vendor_id.phone}</div>
                                      </div>
                                      <div class="flora-row-common flora-third-col view-txt-list">
                                          <div class="view-heading-bold">Vendor Email</div>
                                          <div class="view-heading-light"><a  href='mailto:{cur.vendor_id.email}'>{cur.vendor_id.email}</a></div>
                                      </div>
                                  </div>
                                  <div class="view-order-table view-vendor-data-table">
                                      <table cellPadding="0" cellSpacing="0" width="100%">
                                          <thead>
                                          <tr>
                                              <th scope="col">Product Name </th>
                                              <th scope="col">Price </th>
                                              <th scope="col">Quantity </th>
                                              <th scope="col">Total Charges </th>
                                          
                                          </tr>
                                          </thead>
                                          <tbody>
                                          {
                                            cur.products.length >0 && cur.products.map((i)=>{
                                              return(

                                              <tr>
                                              <td data-label="Product Name">{i.product_name}</td>
                                              <td data-label="Price">₹ {i.vendor_price}</td>
                                              <td data-label="Quantity">{i.qty}</td>
                                              <td data-label="Total Charges">₹ {i.vendor_price*i.qty}</td>
                                          </tr>
                                              )
                                            })
                                          }
                                         
                                          
                                        
                                          
                                          </tbody>
                                      </table>
                                  </div>
                                  <div className="view-vendor-orderstatus flora-row-common">
                                      <div className="flora-half-col">
                                          <div className="vendro-pro-status">
                                              <table cellPadding="0" cellSpacing="0">
                                                  <tbody>
                                                      <tr>
                                                          <td>Order Id</td>
                                                          <td>{cur.order_id}</td>
                                                      </tr>
                                                      <tr>
                                                          <td>Order Status</td>
                                                          <td>{cur.status}</td>
                                                      </tr>
                                                  </tbody>
                                              </table>
                                          </div>
                                      </div>
                                      <div className="flora-half-col">
                                          <div class="vendor-data-summary">
                                              <table>
                                                  <tbody>
                                                      <tr>
                                                          <td>Sub Total</td>
                                                          <td>₹ {cur.vendor_total_order_value - cur.vendor_delivery_charges}</td>
                                                      </tr>
                                                      <tr>
                                                          <td>Delivery Charges</td>
                                                          <td>₹ {cur.vendor_delivery_charges}</td>
                                                      </tr>
                                                      <tr>
                                                          <td>Grand Total</td>
                                                          <td>₹ {cur.vendor_total_order_value}</td>
                                                      </tr>
                                                  </tbody>
                                              </table>
                                          </div>
                                      </div>
                                  </div>
                              </div>
                                 )
                      })

                   
                    }
                    {/* <div class="view-vendor-single-list">
                        <div class="flora-row-common">
                            <div class="flora-row-common flora-third-col view-txt-list">
                                <div class="view-heading-bold ">Vendor Name</div>
                                <div class="view-heading-light">Saurabh</div>
                            </div>
                            <div class="flora-row-common flora-third-col view-txt-list">
                                <div class="view-heading-bold">Vendor Phone</div>
                                <div class="view-heading-light">981122000200</div>
                            </div>
                            <div class="flora-row-common flora-third-col view-txt-list">
                                <div class="view-heading-bold">Vendor Email</div>
                                <div class="view-heading-light"><a href="mailto:saurabh@gmail.com">saurabh@gmail.com</a></div>
                            </div>
                        </div>
                        <div class="view-order-table view-vendor-data-table">
                            <table cellPadding="0" cellSpacing="0" width="100%">
                                <thead>
                                <tr>
                                    <th scope="col">Product Name </th>
                                    <th scope="col">Price </th>
                                    <th scope="col">Quantity </th>
                                    <th scope="col">Total Charges </th>
                                
                                </tr>
                                </thead>
                                <tbody>
                                <tr>
                                    <td data-label="Product Name">Cake</td>
                                    <td data-label="Price">₹ 500.00</td>
                                    <td data-label="Quantity">1</td>
                                    <td data-label="Total Charges">₹ 500.00</td>
                                </tr>
                              
                                
                                </tbody>
                            </table>
                        </div>
                        <div className="view-vendor-orderstatus flora-row-common">
                            <div className="flora-half-col">
                                <div className="vendro-pro-status">
                                    <table cellPadding="0" cellSpacing="0">
                                        <tbody>
                                            <tr>
                                                <td>Order Id</td>
                                                <td>AM10023-1</td>
                                            </tr>
                                            <tr>
                                                <td>Order Status</td>
                                                <td>Acknowledge</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            <div className="flora-half-col">
                                <div class="vendor-data-summary">
                                    <table>
                                        <tbody>
                                            <tr>
                                                <td>Sutotal</td>
                                                <td>₹ 1500.00</td>
                                            </tr>
                                            <tr>
                                                <td>Delivery Charges</td>
                                                <td>₹ 200.00</td>
                                            </tr>
                                            <tr>
                                                <td>Grand Total</td>
                                                <td>₹ 1700.00</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div> */}
                </div>
                <button class="fill-button" onClick={handleBookingUpdate}>Update Order</button>
              </div>
       

           
        
    </div>
      
  )
}

export default EditOrder;


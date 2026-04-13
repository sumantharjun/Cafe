import React, { useEffect, useState } from 'react'
import { parse } from 'cookie';
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import Moment from "react-moment";
import { Button, Form, Modal } from 'react-bootstrap';
import Card from 'react-bootstrap/Card';
import swal from "sweetalert";
import { useRouter } from 'next/router';
import { Address } from '../address';
import moment from 'moment-timezone';

//Function to get user addresses from the backend
const getuseAddress = async(token)=>{
    try {
        let user_id= cookie.get('user_id')
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        let response = await axiosInstance.get("/getUserAddress",{user_id:user_id})
        return response
    } catch (error) {
        // console.log(error)
    }
   
}

//Function to get user details from the backend 
const usersGetOne = async(token)=>{
    try {
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        let response = await axiosInstance.get("/usersGetOne")
        // console.log(response)
        // if(response?.data?.data[0]?.magento_customer_id){

        //   localStorage.setItem('magento_customer_id', response?.data?.data[0]?.magento_customer_id)
        // }
        return response
    } catch (error) {
        // console.log(error)
    }
   
}

//Function to get orders placed by a user from the backend
const getUserOrders = async(token)=>{
    try {
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        let response =await  axiosInstance.post("/getUserBooking", {limit:20,skip:0, user_id:cookie.get('user_id')})
        // console.log(response)
        return response
    } catch (error) {
        // console.log(error)
        return error.response.data.data
    }
   
}

    

//Function to get the list of reminders added by a user
const getUserReminders = async(token)=>{
    try {
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        let response = await axiosInstance.post("/getUserBooking", {limit:20,skip:0})
        return response
    } catch (error) {
        console.log(error)
    }
}

// export const getServerSideProps = async (context) => {
//     const cookies = parse(context.req.headers.cookie || '');
//     if(!cookies?.userToken){
//       return {
//         redirect: {
//           destination: `/login`,
//           permanent: false, 
//         },
//       };
//     }
//     const [useAddress, UserOrders, UserReminders] = await Promise.all([
//         getuseAddress(cookies?.userToken),
//         getUserOrders(cookies?.userToken),
//         getUserReminders(cookies?.userToken),
//       ]);
//     return {
//         props: { useAddress:useAddress.data, UserOrders: UserOrders.data, UserReminders:UserReminders.data},
//       };
//   };
function Account(props) {
   const [userOrders, setUserOrders] = useState([])
   const[oldOrders, setOldOrders]=useState([])
   const[userProfile, setUserProfile]= useState('')
   const[userData, setuserData]= useState({})
   const[userShippingAddresses, setUserShippingAddresses] = useState([])
   const[userBillingAddresses, setUserBillingAddresses] = useState([])
   const [showAddAddress, setShowAddAddress]= useState(false);
   const [showBillingAddress, setShowBillingAddress]= useState(false);
   const[showReminder,setShowReminder]= useState(false);
   const [activeTab, setActiveTab] = useState("profile");
   const[editReminderId, setEditReminderId]= useState('');
   const[editReminderModalOpen, setEditReminderModalOpen] = useState(false);
   const[viewModal, setViewModal] = useState(false);
   const[addLoading, setAddLoading]=useState(false);
   const[orderDetails, setOrderDetails] = useState('');
   const[oldOrderDetails, setOldOrderDetails] = useState('');
   const[editAddressId, setEditAddressId] = useState('')
   const [editAddressModalOpen,setEditAddressModalOpen] = useState(false)
   const[magentoId, setMagentoId]= useState('')
   const[oldOrderViewModal,setOldOrderViewModal]=useState(false)
   const [addressObj, setAddressObj]= useState({
    name:"",
    telephone:"",
    houseNo:"",
    street :"",
    city:"",
    district:"",
    state:"",
    pincode:"",
    locality:"",
    country:""
   });
   const [reminder, setReminder] = useState({
    name:"",
    occasion:"",
    date:"",
    summary:""
   });
   const [listOfReminders, setListOfReminders]=useState([])
    const [updatePasswordPayload, setUpdatePasswordPayload] = useState({
        currentPassword:"",
        newPassword:"",
        confirmPassword:""
    })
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
      const router= useRouter()


 
    useEffect(async()=>{
if(!cookie.get("userToken")){
            // router.push('/login')
            window.location = '/login'
        }
        const [userAddress, UserOrders, UserReminders, userProfile] = await Promise.all([
            getuseAddress(cookie.get("userToken")),
            getUserOrders(cookie.get("userToken")),
            getUserReminders(cookie.get("userToken")),
            usersGetOne(cookie.get("userToken")),
            // getMagentoOrders(cookie.get("userToken"))
          ]);
          setUserProfile(userProfile?.data?.data);
          setuserData(userProfile?.data?.data[0])
          setUserBillingAddresses(userAddress?.data?.data?.filter((a)=>a.type=='billing'));
          setUserShippingAddresses( userAddress?.data?.data.filter((a)=>a.type=='shipping'))
          setUserOrders(UserOrders?.data?.data ?UserOrders?.data?.data :[])
          
          // console.log("77777", MagentoOrders)
    },[])
    // console.log(props)
  
    useEffect(()=>{
        getAllReminders();
        getMagentoOrders();
        
  },[])
  
 //Function to get old magento orders
 const getMagentoOrders = async ()=>{
  try{
    // let mag_id=localStorage.getItem('magento_customer_id')
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('userToken')}`;
    let response =await  axiosInstance.post("/user/oldBoookingData/getAll")
    // console.log("mmmmm ",response?.data?.data)
    setOldOrders(response?.data?.data)
  }catch(err){
// console.log("111111", err)
  }
}
  //The eight functions that follow are used for opening and closing atheir respective modals
   const handleAddAddressModalClose = () =>{
    
    setShowAddAddress(false)
setAddressObj({
    name:"",
    address_type:"",
    type:"",
    telephone:"",
    houseNo:"",
    street :"",
    city:"",
    district:"",
    state:"",
    pincode:"",
    locality:"",
})
}
   const handleViewModalClose = () => setViewModal(false)
   const handleViewModalOpen = (order) =>{ 
    setOrderDetails([{...order}]);
    setViewModal(true)
   }
   const handleOldViewModalOpen = (order) =>{ 
    setOldOrderDetails([{...order}]);
    setOldOrderViewModal(true)
   }
   const handleOldViewModalClose = () => setOldOrderViewModal(false)
   const handleBillingAddressModalClose= () =>{setShowBillingAddress(false)
setAddressObj({
    name:"",
    telephone:"",
    houseNo:"",
    street :"",
    city:"",
    district:"",
    state:"",
    pincode:"",
    locality:"",
})
}
   const handleReminderClose = ()=>setShowReminder(false)
   const handleEditReminderModalClose = () => setEditReminderModalOpen (false)

   const handleEditShippingAddressModal = async (add) =>{
    try{
        // console.log("ddddd", add)
        setAddressObj({
            name:add.name,
            telephone:add.telephone,
            houseNo:add.houseNo,
            street :add.street,
            city:add.city,
            district:add.district,
            state:add.state,
            pincode:add.pincode,
            locality:add.locality,
            country:add.country,
            type:add.type,
            address_type:add.address_type
           
        })
        setEditAddressModalOpen(true)
        setEditAddressId(add._id);
    }catch(err){
        console.log(err)
    }
   }
   const handleEditReminderModal = async (reminder) =>{
    try{
     
      
       setReminder({
          name:reminder.name,
          occasion:reminder.occasion,
          date:reminder.date,
          summary:reminder.summary
       })
       setEditReminderModalOpen(true)
       setEditReminderId(reminder._id)
      
    }
    catch(err){
      console.log(err)
    }
 }


 //Function to add a reminder from the frontend
   const handleAddReminder = async()=>{
    try{
        // axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        let response = await axiosInstance.post("reminder/add", reminder)
       
        setReminder({
            name:"",
            occasion:"",
            date:"",
            summary:""
        })
        handleReminderClose()
        swal({
            title: "Reminder Added Successfully",
            text: "",
            icon: "success",
            timer:2000
          })
        getAllReminders()
    }
    catch(err){
        console.log(err)
        swal({
            title: "Reminder could not be added!",
            text: "Please try again, later",
            timer: 2000,
            icon: "warning",
             dangerMode: true,
          });
    }
   }
 
   
//Function to update/edit a reminder from the frontend
   const updateReminder = async ()=>{
    try{
       
        let response = await axiosInstance.post("/reminder/update", {...reminder, Id:editReminderId})
        
        
        handleEditReminderModalClose()
        if(response.status==201){
            swal('Reminder updated, successfully');
            getAllReminders();
        }
        else{
            swal('Oops! The reminder could not be updated')
        }
    }
    catch(err){
        console.log(err)
    }
   }

//    Function to get all the existing reminders and display them on the frontend
   const getAllReminders= async () =>{
    try{
       let response= await axiosInstance.post("/reminder/getAll") 
      
       setListOfReminders(response.data.data)
    }catch(err){
       console.log(err)
    }
   }

   //  Function to delete a reminder
   const handleDeleteReminder = async (reminder) =>{
    try{
       
        let response = await axiosInstance.post("/reminder/remove", {Id:reminder._id})
            // console.log("iiiiii", response.data)
            if(response.status==200){
                swal('Reminder deleted, successfully');
                getAllReminders();

            }
            else{
                swal('Oops! The reminder could not be deleted')
            }
       
    }catch(err){
         console.log(err)
    }
   }


   //Function to add a new address
const addNewAddress = async () =>{
    try{
        setAddLoading(true);
        let response = await axiosInstance.post("/addUserAddress", { ...addressObj, user_id:cookie.get('user_id') });
    
        // console.log("1111111111111111", response.data.data);
        if (response.status === 201) {
          setAddressObj(response.data.data);
        //   console.log("Address added successfully");
          setAddLoading(false);
          setShowAddAddress(false); 
          
          let res=await getuseAddress(cookie.get("userToken"))
          setUserBillingAddresses(res.data.data.filter((a)=>a.type=='billing'));
          setUserShippingAddresses( res.data.data.filter((a)=>a.type=='shipping'))
          setAddressObj({
            name:"",
            telephone:"",
            houseNo:"",
            street :"",
            city:"",
            district:"",
            state:"",
            pincode:"",
            locality:"",
          })
        }
    }
    catch(err){
        console.log(err);
    }
}

//Function to add billing address. There can only be one billing address so. it runs just once. 
const addBillingAddress  = async () =>{
    try{
        setAddLoading(true);
    
        
        let response = await axiosInstance.post("/addUserAddress", { ...addressObj,  type:'billing', user_id:cookie.get('user_id')});
    
        // console.log("1111111111111111", response.data.data);
        if (response.status === 201) {
          setAddressObj(response.data.data);
        //   console.log("Address added successfully");
          setAddLoading(false);
          setShowBillingAddress(false); 
          let res=await getuseAddress(cookie.get("userToken"))
          setUserBillingAddresses(res.data.data.filter((a)=>a.type=='billing'));
          setUserShippingAddresses( res.data.data.filter((a)=>a.type=='shipping'))
          setAddressObj({
            name:"",
            telephone:"",
            houseNo:"",
            street :"",
            city:"",
            district:"",
            state:"",
            pincode:"",
            locality:""
          })
        }
    }
    catch(err){
        console.log(err);
    }
}

//Function to edit an address
const editAddress = async () =>{
    try{
       
        let response = await axiosInstance.post("/updateUserAddress", {...addressObj, _id:editAddressId, user_id:cookie.get('user_id')})
        
        setEditAddressModalOpen(false)
        if(response.status==200){
            swal('Address updated, successfully');
            let res=await getuseAddress(cookie.get("userToken"))
            setUserBillingAddresses(res.data.data.filter((a)=>a.type=='billing'));
            setUserShippingAddresses( res.data.data.filter((a)=>a.type=='shipping'))
            setAddressObj({
                name:"",
                telephone:"",
                houseNo:"",
                street :"",
                city:"",
                district:"",
                state:"",
                pincode:"",
                locality:""
              })
          
        }
        else{
            swal('Oops! The address could not be updated')
        }
    }
    catch(err){
        console.log(err)
    }
}

//Function to delete a shipping address form the frontend
const deleteShippingAddress = async (add)=>{
    try{
        // console.log("YYYYYYYYyyy", add)
        let response = await axiosInstance.post("/deleteUserAddress",{_id:add._id})
        if(response.status==200){
        swal("Address has been deleted, successfully")
        let res=await getuseAddress(cookie.get("userToken"))
        setUserBillingAddresses(res.data.data.filter((a)=>a.type=='billing'));
        setUserShippingAddresses( res.data.data.filter((a)=>a.type=='shipping'))
        }
        else{
            swal("Oops! The address could not be deleted")
        }
    }catch(err){
        console.log(err)
    }
}


//Function to update password from the frontend
const handlePasswordUpdate = async ()=>{
    try{

        if(updatePasswordPayload.newPassword!=updatePasswordPayload.confirmPassword){
            swal({
                title: "Password Update Failed!",
                text: 'Oops! The new passwords do not match',
                timer: 3000,
                icon: "warning",
                 dangerMode: true,
              });
           
        }
        else{
           let res= await axiosInstance.post("/changePassword", updatePasswordPayload)
        //    console.log("PPPPPPPPPPp",res.data)
           if(res.status==200){
              
              setUpdatePasswordPayload({
                currentPassword:"",
                newPassword:"",
                confirmPassword:""
              })
            //   swal()
              swal({
                title: 'Password updated, successfully',
                text: "",
                icon: "success",
                timer:2000
              })

           }
          
          
        }
    }catch(err){
        if(err.response.status==309){
          
            swal({
                title: "Password Update Failed!",
                text: 'It is mandatory to send the current and new passwords',
                timer: 3000,
                icon: "warning",
                 dangerMode: true,
              });

        }   
        else if(err.response.status==403){
            // swal('Oops! ')
              
            swal({
                title: "Password Update Failed!",
                text: 'Incorrect current password entered',
                timer: 3000,
                icon: "warning",
                 dangerMode: true,
              });
        console.log(err)
            }

    }
}
const handleProfileUpdate = async ()=>{
  setuserData({...userData, loading:true})
  try{
         let res= await axiosInstance.post("/userUpdateMobile", userData)
  setuserData(res.data.data)
  cookie.set("userName", res.data.data.name)

         if(res.status==200){
            swal({
              title: 'Profile updated, successfully',
              text: "",
              icon: "success",
              timer:2000
            })
            router.reload()
         }
  }catch(err){
  setuserData({...userData, loading:false})
                   
          swal({
              title: "Profile Update Failed!",
              timer: 3000,
              icon: "warning",
               dangerMode: true,
            });
      console.log(err)
  }
}

//Function to ensure that the two input fields for new password contain same value. It raises an error if these two differ
const handleNewPasswordMatch = async () =>{
    if(updatePasswordPayload.newPassword!=updatePasswordPayload.confirmPassword){
        swal({  
            title: " Oops!",  
            text: " New Passwords do not match",  
            icon: "error",  
           
          });  
                       
}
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
//Function to logout a user from the frontend
const handleLogout= async ()=>{
    swal({
        title: 'Confirmation',
        text: 'Are you sure you want to logout?',
        icon: 'warning',
        buttons: ["No", 'Yes'],
      }).then((result) => {
        if (result) {
            cookie.remove("userToken")
            cookie.remove("cartId")
            cookie.remove("userName")
          //  localStorage.removeItem('magento_customer_id')
            // router.push('/')
            window.location = '/'
        }
      });
    // cookie.remove("userToken")
    // cookie.remove("cartId")
    // // router.push('/')
    // window.location = '/'
}

//FUnction to download order invoice
const downloadInvoice = async (id)=>{
    // console.log("222", id)
    try {
        let response = await axiosInstance.get("/downloadInvoice", {
            params: { id: id },
            responseType: 'blob'
        });
        // console.log("333", response.data)      
          if (response && response.data) {
          const blob = new Blob([response.data], { type: 'application/pdf'});
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = "Invoice.pdf";
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          swal({
            title: "Invoice downloaded, successfully",
            text: "Check the downloads folder",
            icon: "success",
            timer:3000
          })
        } else {
          swal("No Pdf found");
        }
      } catch (error) {
        console.error('Error downloading invoice', error);
       
        swal({
          title: "Error",
          text: "Something went wrong",// Display the specific error message
          icon: "warning",
          dangerMode: true,
          timer:3000
        });
      }
    
   
   
}

//Function to reorder
const handleReorder =async(bookingCode,cartId)=>{

try{
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('userToken')}`;
  let res= await axiosInstance.post('/user/reorder',{order_id:bookingCode,cartId:cartId})
  if(res.status==200){
   window.location='/checkout'
  }
  console.log("9999", res)
}catch(err){

}

}
  return (
  
    <main class="page-content">
        <div class="flora-full-container">
        <div class="flora-row user-profile">
            <div class="user-profile-left">
                <h2>My Account</h2>
                <ul>
                    <li className={activeTab == "profile" ? "profile-nav-active" : ""} onClick={()=>setActiveTab("profile")}><a href={(e)=>{
                        e.preventDefault()
                    }}><span class="user-nav-icon"><img src="img/profile-icon.svg"/></span> <span className="user-nav-text">My Profile</span></a></li>
                    <li className={activeTab == "address" ? "profile-nav-active" : ""} onClick={()=>setActiveTab("address")}><a href={(e)=>{
                        e.preventDefault()
                    }}><span class="user-nav-icon"><img src="img/address-icon.svg"/></span> <span className="user-nav-text">My Addresses</span></a></li>
                    <li className={activeTab == "order" ? "profile-nav-active" : ""} onClick={()=>setActiveTab("order")}><a href={(e)=>{
                        e.preventDefault()
                    }}><span class="user-nav-icon"><img src="img/order-icon.svg"/></span> <span className="user-nav-text">My Orders</span></a></li>
                    <li className={activeTab == "reminders" ? "profile-nav-active" : ""} onClick={()=>setActiveTab("reminders")}><a href={(e)=>{
                        e.preventDefault()
                        setActiveTab("reminders")
                    }}><span class="user-nav-icon"><img src="img/reminder-icon.svg"/></span> <span className="user-nav-text">Reminders</span></a></li>
                    <li className={activeTab == "changePassword" ? "profile-nav-active" : ""} onClick={()=>setActiveTab("changePassword")}><a href={(e)=>{
                        e.preventDefault()
                        setActiveTab("changePassword")
                    }}><span class="user-nav-icon"><img src="/img/icons8-password-20.svg" height='20px' width='20px'/></span> <span className="user-nav-text">Change Password</span></a></li>
                    <li className={activeTab == "logout" ? "profile-nav-active" : ""} onClick={handleLogout}><a href={(e)=>{
                        e.preventDefault()
                        // setActiveTab("logout")
                    }}><span class="user-nav-icon"><img src="img/logout-icon.svg"/></span> <span className="user-nav-text">Logout</span></a></li>
                </ul>
            </div>
            {activeTab == "profile" && <div class="user-profile-right">
                <div class="user-profile-form">
                    <h2>My Profile</h2>
                   {userProfile.length >0 && userProfile.map((u)=>{
                   
                        return(

                    <form>
                        <div class="form-group">
                            <label className="product-small-heading ">Name</label>
                            <input type="text" value={userData?.name} class="form-control" onChange={(e)=>{
                              setuserData({...userData, name:e.target.value})
                            }}/>
                        </div>
                        <div class="form-group">
                            <label className="product-small-heading ">Mobile Number</label>
                            <input type="text"value={userData?.contactNumber} class="form-control" onChange={(e)=>{
                              setuserData({...userData, contactNumber:e.target.value})
                            }}/>
                        </div>
                        <div class="form-group">
                            <label className="product-small-heading ">Email</label>
                            <input type="text" readOnly value={userData?.email} class="form-control"/>
                        </div>
                        <div class="form-group">
                            
                            <button type="submit" disabled={userData?.loading} class="form-control flora-bright-button" onClick={handleProfileUpdate} > {userData?.loading ? "Updating .." : "Update"}</button>
                        </div>
                    </form>
                        )
                   })}
                </div>
                
            </div>}
            {activeTab == "address" && 
            <div class="user-profile-right">
                <div class="user-address-wrp">
                    <div class="profile-address-box">
                        <h2>Billing Address  {
                            userBillingAddresses.length==0 && <button onClick={()=>{
                                
                                setShowBillingAddress(true)
                                }} class="flora-blank-button">
                                    Add Billing Address
                                    </button>
                                    
                           }</h2>
                        <div class="address-list flora-row">
                          
                             {
                                userBillingAddresses.length > 0 && userBillingAddresses.map((add)=>{
                                   
                                    return(
                                        <div class="flora-half-col address-col">
                                        <div class="address-top-heading flora-row">
                                            <div class="user-name-address">
                                                <h5>{add.name}</h5>
                                            </div>
                                            <div class="user-phone-address">
                                                <p><span><i class="fa-solid fa-phone"></i></span> {add.telephone}</p>
                                            </div>
                                        </div>
                                        <div class="user-address-detail">
                                            <h6>Address</h6>
                                            <address>
                                            {add.address_type}<br/>
                                                {add.houseNo && add.houseNo } , {add.street && add.street}<br/>{add.city && add.city}<br/>{add.district && add.district} {add.state+" " }India {add.pincode} <br/>{add.locality &&"Landmark:"+ add.locality}
                                            </address>
                                        </div>
                                        <div class="user-address-edit-box flora-row">
                                            <div class="address-edit-left" onClick={()=>handleEditShippingAddressModal(add)} >
                                                <p><i class="fa-solid fa-pencil"></i> Edit</p>
                                            </div>
                                            {/* <div class="address-delete">
                                                <img src="img/delete-icon.svg"/>
                                            </div> */}
                                        </div>
                                    </div>
                                     )
                                })
                            }
                        </div>


                          {/* Modal to add a Billing Address */}
                        <Modal show={showBillingAddress} onHide={handleBillingAddressModalClose} >
    <Modal.Header closeButton>
          <Modal.Title>Add Billing Address</Modal.Title>
        </Modal.Header>
        <Modal.Body>
        <Form className='flora-customer-address-form flora-row' onSubmit={(e)=>{
    e.preventDefault()
   addBillingAddress()
  }}>

     {/* form fields for address details */}
     <Form.Group className="form-group " controlId="formBasicPassword">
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
<Form.Control type="text" placeholder="Name" value={addressObj.name}  required onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          name :e.target.value
        })
      }}/>
</Form.Group>
<Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="number" placeholder="Phone Number"  required  value={addressObj.telephone} onChange={(e)=>{
    
         setAddressObj({
          ...addressObj,
          telephone :e.target.value
        })
    
      }}/>
</Form.Group>
      <Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="House No."  required value={addressObj.houseNo} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          houseNo :e.target.value
        })
      }}/>
</Form.Group>
  <Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Street"  required  value={addressObj.street} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          street :e.target.value
        })
      }}/>
</Form.Group>
<Form.Group className="form-group" controlId="formBasicPassword">
  <Form.Control type="text" placeholder="Pincode" required  value={addressObj.pincode} onChange={(e)=>{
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
  <Form.Control type="text" placeholder="City"  required  value={addressObj.city} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          city :e.target.value
        })
      }}/>
</Form.Group>
  <Form.Group className="form-group" controlId="formBasicPassword">
  <Form.Control type="text" placeholder="District" required value={addressObj.district} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          district :e.target.value
        })
      }}/>
</Form.Group>

{(showBillingAddress == true || addressObj.type == 'billing') && <Form.Group className="form-group flora-half-col" controlId="formBasicPassword">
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

{(addressObj.country == 'India' || !addressObj.country) ?  <Form.Group className="form-group flora-half-col" controlId="formBasicPassword">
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
</Form.Group> : <Form.Group className="form-group flora-half-col" controlId="formBasicPassword">
<label className="product-small-heading">State</label>
<Form.Control type="text"  value={addressObj.state} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  state :e.target.value
})
}}  />	
</Form.Group>}



<Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Landmark" value={addressObj.locality} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  locality :e.target.value
})
}}  />
</Form.Group>
  <Form.Group className="form-group" controlId="form-submit">
<Button variant="primary" type='submit'  class="flora-blank-button" disabled={addLoading} style={{width:"100%"}} >
{addLoading ? "Submitting" : "Submit"}

</Button>
  </Form.Group>
</Form>
        </Modal.Body>
    </Modal>
                    </div>
                    
                    <div class="profile-address-box">
                    <h2 className="heading-btn">Shipping Address  <button onClick={()=>{
                                
                                setShowAddAddress(true)
                                }} class="flora-blank-button">
                                    Add Address
                                    </button></h2>
                   
         
    <Modal show={showAddAddress} onHide={handleAddAddressModalClose} >
    <Modal.Header closeButton>
          <Modal.Title>Add Address</Modal.Title>
        </Modal.Header>
        <Modal.Body>
        <Form className='flora-customer-address-form flora-row' onSubmit={(e)=>{
    e.preventDefault()
   addNewAddress()
  }}>

     {/* form fields for address details */}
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
<Form.Control type="text" placeholder="Name" value={addressObj.name}  required onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          name :e.target.value
        })
      }}/>
</Form.Group>
<Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Phone Number"  required  value={addressObj.telephone} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          telephone :e.target.value
        })
      }}/>
</Form.Group>
      <Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="House No."  required value={addressObj.houseNo} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          houseNo :e.target.value
        })
      }}/>
</Form.Group>
  <Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Street"  required  value={addressObj.street} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          street :e.target.value
        })
      }}/>
</Form.Group>
<Form.Group className="form-group" controlId="formBasicPassword">
  <Form.Control type="text" placeholder="Pincode" required  value={addressObj.pincode} onChange={(e)=>{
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
  <Form.Control type="text" placeholder="City"  required  value={addressObj.city} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          city :e.target.value
        })
      }}/>
</Form.Group>
  <Form.Group className="form-group" controlId="formBasicPassword">
  <Form.Control type="text" placeholder="District" required value={addressObj.district} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          district :e.target.value
        })
      }}/>
</Form.Group>


<Form.Group className="form-group" controlId="formBasicPassword">
<Form.Select name="state" required  value={addressObj.state} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  state :e.target.value
})
}}>
        <option value=""> State</option>
        {indianStates.map((sta)=><option value={sta}>{sta}</option>)}
        </Form.Select>	
</Form.Group>


<Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Landmark" value={addressObj.locality} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  locality :e.target.value
})
}}  />
</Form.Group>
  <Form.Group className="form-group" controlId="form-submit">
<Button variant="primary" type='submit'  class="flora-blank-button" disabled={addLoading} style={{width:"100%"}} >
{addLoading ? "Submitting" : "Submit"}

</Button>
  </Form.Group>
</Form>
        </Modal.Body>
    </Modal>
       

       {/* Modal to edit a shipping address */}

         <Modal show={editAddressModalOpen} onHide={()=>setEditAddressModalOpen(false)} >
    <Modal.Header closeButton>
          <Modal.Title>Edit Address</Modal.Title>
        </Modal.Header>
        <Modal.Body>
        <Form className='flora-customer-address-form flora-row' onSubmit={(e)=>{
    e.preventDefault()
  editAddress()
  }}>

     {/* form fields for address details */}
     <Form.Group className="form-group" controlId="formBasicPassword">
<Form.Select name="addressType"  value={addressObj.address_type} onChange={(e)=>{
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
<Form.Control type="text" placeholder="Name" value={addressObj.name}  required onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          name :e.target.value
        })
      }}/>
</Form.Group>
<Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control
    type="number"  
    required
    value={addressObj.telephone}
    onChange={(e) => {
      const phoneNumber = e.target.value;
      if (/^\d{10,13}$/.test(phoneNumber)) {
        // Valid phone number length is 10 to 13 digits to allow then to add + and country code
        setAddressObj({
          ...addressObj,
          telephone: phoneNumber
        });
      } else {
      
        setAddressObj({
          ...addressObj,
          telephone: phoneNumber
        });
      }
    }}
  />
  {addressObj?.telephone?.length > 0 && (addressObj?.telephone?.length < 10 || addressObj?.telephone?.length > 13) && (
    <p className="error-message">Invalid Mobile Number</p>
  )}
</Form.Group>
      <Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="House No."  required value={addressObj.houseNo} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          houseNo :e.target.value
        })
      }}/>
</Form.Group>
  <Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Street"  required  value={addressObj.street} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          street :e.target.value
        })
      }}/>
</Form.Group>
<Form.Group className="form-group" controlId="formBasicPassword">
  <Form.Control type="text" placeholder="Pincode" required  value={addressObj.pincode} onChange={(e)=>{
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
  <Form.Control type="text" placeholder="City"  required  value={addressObj.city} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          city :e.target.value
        })
      }}/>
</Form.Group>
  <Form.Group className="form-group" controlId="formBasicPassword">
  <Form.Control type="text" placeholder="District" required value={addressObj.district} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          district :e.target.value
        })
      }}/>
</Form.Group>


{(addressObj.type=='shipping') ?  
<Form.Group className="form-group flora-half-col" controlId="formBasicPassword">
{/* <label className="product-small-heading">State</label> */}
<Form.Select name="state" required  value={addressObj.state} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  state :e.target.value
})
}}>
        <option value=""> State</option>
        {indianStates.map((sta)=><option value={sta}>{sta}</option>)}
        </Form.Select>	
</Form.Group> 
: 
<Form.Group className="form-group flora-half-col" controlId="formBasicPassword">
<label className="product-small-heading">State</label>
<Form.Control type="text"  value={addressObj.state} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  state :e.target.value
})
}}  />	
</Form.Group>}
{( addressObj.type == 'billing') && <Form.Group className="form-group flora-half-col" controlId="formBasicPassword">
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
</Form.Group>}


<Form.Group className="form-group" controlId="formBasicEmail">
<Form.Control type="text" placeholder="Landmark" value={addressObj.locality} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  locality :e.target.value
})
}}  />
</Form.Group>
  <Form.Group className="form-group" controlId="form-submit">
<Button variant="primary" type='submit'  class="flora-blank-button" disabled={addLoading} style={{width:"100%"}} >
{addLoading ? "Submitting" : "Submit"}

</Button>
  </Form.Group>
</Form>
        </Modal.Body>
    </Modal>
   


                        <div class="address-list flora-row">
                            {
                                userShippingAddresses.length > 0 && userShippingAddresses.map((add)=>{
                                   
                                    return(
                                        <div class="flora-half-col address-col">
                                        <div class="address-top-heading flora-row">
                                            <div class="user-name-address">
                                                <h5>{add.name}</h5>
                                            </div>
                                            <div class="user-phone-address">
                                                <p><span><i class="fa-solid fa-phone"></i></span> {add.telephone}</p>
                                            </div>
                                        </div>
                                        <div class="user-address-detail">
                                            <h6>Address</h6>
                                            <address>
                                            {add.address_type}<br/>
                                                {add.houseNo && add.houseNo } , {add.street && add.street}<br/>{add.city && add.city}<br/>{add.district && add.district} {add.state+" " }India {add.pincode} <br/>{add.locality && "Landmark: "+add.locality}
                                            </address>
                                        </div>
                                        <div class="user-address-edit-box flora-row">
                                            <div class="address-edit-left" onClick={()=>handleEditShippingAddressModal(add)}>
                                                <p><i class="fa-solid fa-pencil"></i> Edit</p>
                                            </div>
                                            <div class="address-delete" onClick={()=>deleteShippingAddress(add)}>
                                                <img src="img/delete-icon.svg"/>
                                            </div>
                                        </div>
                                    </div>
                                     )
                                })
                            }
                            
                        </div>
                        
                    </div>
                </div>
                             
            </div>}
            {activeTab == "order" && <div class="user-profile-right">
              {
                userOrders.length > 0 ?
					<div class="user-order-wrp">
                    {userOrders.length > 0 && (
               <h2>My Orders ({userOrders.length})</h2>
                 )}
						<div class="user-order-data">
                            {
                                userOrders.length > 0 &&
							<table cellpadding="0" cellspacing="0" width="100%">
								<thead>
									<tr>
										<th scope="col">Order Id	</th>
                                        <th scope="col">Product </th>
										<th scope="col">Delivery Date</th>
										<th scope="col">Order Value</th>
										<th scope="col">Status</th>
										{/* <th scope="col">Price</th> */}
                                        <th scope="col">Action</th>
									</tr>
								</thead>
                                <tbody>
                                {
                                    userOrders.length>0 && userOrders.map((o)=>{
                                   
                                      let dd=o.DeliveryDate
                                     
                                      let istDeliveryDate = moment(dd).tz('Asia/Kolkata').format('DD/MM/YYYY');
                                      console.log("HH", dd)
                                      console.log("II", istDeliveryDate)
                                             return (
                                                <tr>
                                                <td data-label="Order Id">{o.booking_code}</td>
                                                <td data-label="Product-items"><p>{o.bookingdetail.map((pro)=>{
                                                    return (
                                                        <>
                                                        {pro.product_name}
                                                        <br/>
                                                        </>
                                                    )
                                                })}</p> </td>
                                                <td data-label="Delivery Date">{istDeliveryDate}</td>
                                                <td data-label="Order Value">₹{o.total_payment}</td>
                                                <td data-label="Status"><span class="user-order-hold">{(o.BookingStatusByAdmin=='To be forwarded'|| o.BookingStatusByAdmin=='Unacknowledged' || o.BookingStatusByAdmin =='Acknowledged' || o.BookingStatusByAdmin=='Forwarded')? 'Order Confirmed' :o.BookingStatusByAdmin}</span></td>
                                                <td data-label="Action">
                                                    <span class="user-view-order" onClick={() =>handleViewModalOpen(o) } ><img src="img/view-icon.svg"/></span>
                                                    {o.BookingStatusByAdmin == 'Delivered' &&  <span class="user-download-order" onClick={()=>downloadInvoice(o._id)}><img src="img/download-icon.svg"/></span>}
                                                    <span class="user-reorder-order" onClick={()=>handleReorder(o._id, cookie.get('cartId'))}><img src="img/re-order-icon.svg"/></span>
                                                </td>
                                            </tr>
                                             ) 
                                    })
                                   
                                }
								</tbody>
                                
								
							</table>
                            }
                                    {userOrders?.length == 0 && <h2 className="no-data-table">You have not placed any orders yet</h2>}
						</div>
					</div>
          :
          <h2>You haven't made any purchases yet.</h2>
              }

{
  oldOrders.length > 0 &&
          <div class="user-order-wrp">
                    {oldOrders?.length > 0 && (
               <h2>My Older Orders ({oldOrders?.length})</h2>
                 )}
						<div class="user-order-data">
                            {
                                oldOrders?.length > 0 &&
							<table cellpadding="0" cellspacing="0" width="100%">
								<thead>
									<tr>
										<th scope="col">Order Id	</th>
                                        <th scope="col">Product </th>
										<th scope="col">Delivery Date</th>
										<th scope="col">Order Value</th>
										<th scope="col">Status</th>
										
                                        <th scope="col">Action</th>
									</tr>
								</thead>
                                <tbody>
                                {
                                    oldOrders.length>0 && oldOrders.map((o)=>{
                                       
                                             return (
                                             
                                                <tr>
                                                <td data-label="Order Id">{o.order_id}</td>
                                               

                                                <td data-label="Product-items"><p>{o.product_data.split(',').map((pro)=>{
                                                    return (
                                                        <>
                                                        {pro.split('|')[0]}
                                                        <br/>
                                                        </>
                                                    )
                                                })}</p> </td>
                                                <td data-label="Delivery Date"><Moment format="DD/MM/YYYY">{o.deliverydate}</Moment></td>
                                                <td data-label="Order Value">₹{o.grand_total}</td>
                                                <td data-label="Status"><span class="user-order-hold">{o.order_status=='complete'? 'Delivered' : o.order_status}</span></td>
                                                <td data-label="Action">
                                                    <span class="user-view-order" onClick={() =>handleOldViewModalOpen(o) } ><img src="img/view-icon.svg"/></span>
                                                    {/* <span class="user-download-order" onClick={()=>downloadInvoice(o._id)}><img src="img/download-icon.svg"/></span>
                                                    <span class="user-reorder-order"><img src="img/re-order-icon.svg"/></span> */}
                                                </td>
                                            </tr>
                                             ) 
                                    })
                                   
                                }
								</tbody>
                                
								
							</table>
                            }
                                    {oldOrders?.length == 0 && <h2 className="no-data-table">No old orders found</h2>}
						</div>
					</div>
}

					  {/* Modal to view order details */}
                <Modal show={viewModal} onHide={handleViewModalClose}>
        <Modal.Header closeButton>
          <Modal.Title>Order Details</Modal.Title>
        </Modal.Header>
        {
            orderDetails.length> 0 && orderDetails.map((cur)=>{
               
              return(

        <Modal.Body>
             <div className="form-group">
             <div className="view-page-content front-order-detail-popup">
            <div className="flora-view flora-bottom-border-gap">
                <h5 class="bottom-gap bold-text-color">Order Id <span>({cur.booking_code})</span></h5>
                <div className="flora-row">
                    <div className="flora-half-col view-txt-list">
                        <div class="product-small-heading ">Order Date :</div>
                        <div class="view-heading-light"><Moment format="DD/MM/YYYY">{cur?.createDate}</Moment></div>
                    </div>
                    <div className="flora-half-col view-txt-list">
                        <div class="product-small-heading">Delivery Date :</div>
                        <div class="view-heading-light"><Moment format="DD/MM/YYYY">{cur?.DeliveryDate}</Moment></div>
                    </div>
                    <div className="flora-half-col view-txt-list">
                        <div class="product-small-heading">Shipping Method :</div>
                        <div class="view-heading-light">{cur.deliverySlot === 'midNightDelivery' ? 'Midnight Delivery' : (cur.deliverySlot == 'fixedTimeDelivery' ? "Fixed Time Delivery" + ' ' + (cur?.DeliveryTime && cur?.DeliveryTime) : cur.deliverySlot == 'standardDelivery' ? 'Standard Delivery' : "")}
</div>
                    </div>
                    {/* <div className="flora-half-col view-txt-list">
                        <div class="product-small-heading">Delivery Time :</div>
                        <div class="view-heading-light">{cur.DeliveryTime}</div>
                       
                    </div>
                    <div className="flora-half-col view-txt-list">
                         <div class="product-small-heading">Purchased From:</div>
                        <div class="view-heading-light">Main Website</div>
                      
                    </div>
                    <div className="flora-row-common flora-half-col view-txt-list">
                         <div class="product-small-heading">Placed From IP:</div>
                        <div class="view-heading-light">151.253.85.114</div>
                    
                    </div>
                    <div className="flora-row-common flora-half-col  view-txt-list">
                        <div class="product-small-heading">Order Status :</div>
                        <div class="view-heading-light">Delivered</div>
                       
                    </div> */}
                    <div className="flora-row flora-half-col view-txt-list">
                        <div class="product-small-heading">Message:</div>
                        <div class="view-heading-light">{cur.message_on_letter ? cur.message_on_letter  : cur.message_on_cake ? cur.message_on_cake :'No message found'}</div>
                      
                    </div>
                    <div className="flora-row flora-half-col view-txt-list">
                        <div class="product-small-heading">Special Instruction :</div>
                        <div class="view-heading-light">{cur.delivery_instructions ? cur.delivery_instructions : 'No instruction found'}</div>
                       
                    </div>
                </div>
            </div>
            {/* <div className="flora-view flora-bottom-border-gap">
                <h5 class="bottom-gap bold-text-color">Account Information</h5>
                <div className="flora-row">
                    <div className="flora-half-col view-txt-list">
                        <div class="product-small-heading ">Customer Name :</div>
                        <div class="view-heading-light">{cur.userName.toUpperCase()}</div>
                    </div>
                    <div className="flora-half-col view-txt-list">
                        <div class="product-small-heading">Email :</div>
                        <div class="view-heading-light"><a href={`mailto:${cur.userEmail}`}>{cur.userEmail}</a></div>
                    </div>
                    <div className="flora-half-col view-txt-list">
                        <div class="product-small-heading">Customer Group :</div>
                        <div class="view-heading-light">General</div>
                       
                    </div>
                    <div className="flora-half-col view-txt-list">
                         <div class="product-small-heading">Customer Type :</div>
                        <div class="view-heading-light">Old</div>
                      
                    </div>
                   
                </div>
            </div> */}
            <div className="flora-view flora-bottom-border-gap">
                <div class="flora-row">
                    <div className="flora-half-col">
                        <h5 class="bottom-gap bold-text-color">Billing Address</h5>
                        <Address address={cur.billing_address}/>
                    </div>
                    <div className="flora-half-col">
                        <h5 class="bottom-gap bold-text-color">Shipping Address</h5>
                        <Address address={cur.shipping_address}/>
                    </div>

                </div>
             </div>
             {/* <div className="flora-view flora-bottom-border-gap">
                <div class="flora-row-common">
                    <div className="flora-width-full inner-gapwrp">
                        <h5 class="bottom-gap bold-text-color">Payment</h5>
                       <div className="view-payment">
                         <p>{cur.paymentmethod}</p>
                        <p>Order was placed using <strong>{cur.CURRENCY!=null ? cur.CURRENCY:'INR'}</strong></p>
                       </div>
                       
                    </div>
                    <div className="flora-width-full">
                        <h5 class="bottom-gap bold-text-color">Shipping & Handling Information</h5>
                        <div className="view-payment">
                        <p><strong>Delivery Type:</strong> {cur.deliverySlot} </p>
                       <p>Delivery between  {cur.DeliveryTime}</p>
                       </div>
                    </div>

                </div>
             </div> */}
             <div className="flora-view flora-bottom-border-gap">
                 <h5 class="bottom-gap bold-text-color">Order Items</h5>
                 <div className="view-order-table">
                    <table cellpadding="0" cellspacing="0" width="100%">
                        <thead>
                            <tr>
                                <th scope="col">Product </th>
                               
                                <th scope="col">Price </th>
                                <th scope="col">Quantity </th>
                                <th scope="col">Subtotal </th>
                                <th scope="col">Status </th>

                               
                            </tr>
                        </thead>
                        {cur.bookingdetail.length > 0 && cur.bookingdetail.map((o)=>{
                            let status = ""
                            for(let i of cur.vendorData){
                                for(let p of i.products){
                                    if(p.product_id == o.product_id && p.variant_name == o.variant_name){
                                        status = i.status
                                    }
                                }
                            }
                            if(status == 'Unacknowledged' || status == 'Acknowledged'){
                                status = 'Will Deliver'
                            } else if(!status){
                                status =  cur.BookingStatusByAdmin
                            }
                            
                            return(
                                <tbody>
                                <tr>
                                    <td data-label="Product">{o.product_name}</td>
                                  
                                    <td data-label="Price">₹ {o.price}</td>
                                    <td data-label="Quantity">{o.qty}</td>
                                    <td data-label="Subtotal">₹{o.qty*o.price}</td>
                                    <td data-label="Quantity">{status}</td>

                                   
                                </tr>
                               
                               
                            </tbody>
                            )
                        })}
                        
                    </table>
                 </div>
                </div>
                <div className="flora-row view-table-grand-bottm">
                    <div className="flora-fourth-col"><p>Cart Sutotal (Inclusive of GST) ₹{cur.totalCartPrice}</p></div>
                    <div className="flora-fourth-col"><p>Total GST ₹ {cur.gst}</p></div>
                    {cur.adminDiscount ?  <div className="flora-third-col"><p>Discount ₹ {cur.adminDiscount}</p></div> : cur.discountAmount ?  <div className="flora-third-col"><p>Discount ₹ {cur.discountAmount}</p></div>:""}

                    <div className="flora-fourth-col"><p>Shipping & Handling ₹{cur.deliveryCharges}</p></div>
                    
                    <div className="flora-fourth-col"><p>Net Payable ₹{cur.total_payment} </p></div>
                   
                </div>
               
            </div>
                </div>
               

                
                </Modal.Body>
              )
            })
        }
      </Modal>

      {/* Modal to view order details */}
      <Modal show={oldOrderViewModal} onHide={handleOldViewModalClose}>
        <Modal.Header closeButton>
          <Modal.Title>Order Details</Modal.Title>
        </Modal.Header>
        {
            oldOrderDetails.length> 0 && oldOrderDetails.map((cur)=>{
               
              return(

        <Modal.Body>
             <div className="form-group">
             <div className="view-page-content front-order-detail-popup">
            <div className="flora-view flora-bottom-border-gap">
                <h5 class="bottom-gap bold-text-color">Order Id <span>({cur.order_id})</span></h5>
                <div className="flora-row">
                    <div className="flora-half-col view-txt-list">
                        <div class="product-small-heading ">Order Date :</div>
                        <div class="view-heading-light"><Moment format="DD/MM/YYYY">{cur?.order_date}</Moment></div>
                    </div>
                    <div className="flora-half-col view-txt-list">
                        <div class="product-small-heading">Delivery Date :</div>
                        <div class="view-heading-light"><Moment format="DD/MM/YYYY">{cur?.deliverydate}</Moment></div>
                    </div>
                    <div className="flora-half-col view-txt-list">
                        <div class="product-small-heading">Shipping Method :</div>
                        <div class="view-heading-light">{cur.order_shipping_description}</div>
                    </div>
                    
                    <div className="flora-row flora-half-col view-txt-list">
                        <div class="product-small-heading">Message:</div>
                        <div class="view-heading-light">{cur.osc_order_comment && cur.osc_order_comment}</div>
                      
                    </div>
                    <div className="flora-row flora-half-col view-txt-list">
                        <div class="product-small-heading">Special Instruction :</div>
                        <div class="view-heading-light">{cur.mp_delivery_information && JSON.parse(cur.mp_delivery_information)?.deliveryComment }</div>
                       
                    </div>
                </div>
            </div>
            
            <div className="flora-view flora-bottom-border-gap">
                <div class="flora-row">
                    <div className="flora-half-col">
                        <h5 class="bottom-gap bold-text-color">Billing Address</h5>
                        <address>
                             {cur.billing_address_id.name && cur.billing_address_id.name }<br/>{cur.billing_address_id.houseNo && cur.billing_address_id.houseNo}<br/>{cur.billing_address_id.street}<br/> {" "+cur.billing_address_id.city}<br/>{cur.billing_address_id.pincode}<br/>India
                        </address>
                    </div>
                    <div className="flora-half-col">
                        <h5 class="bottom-gap bold-text-color">Shipping Address</h5>
                        <address>
                        {cur.shipping_address_id.name && cur.shipping_address_id.name }<br/>{cur.shipping_address_id.houseNo && cur.shipping_address_id.houseNo}<br/>{cur.shipping_address_id.street}<br/> {" "+cur.shipping_address_id.city}<br/>{cur.shipping_address_id.pincode}<br/>India
                        </address>
                    </div>

                </div>
             </div>
             
             <div className="flora-view flora-bottom-border-gap">
                 <h5 class="bottom-gap bold-text-color">Order Items</h5>
                 <div className="view-order-table">
                    <table cellpadding="0" cellspacing="0" width="100%">
                        <thead>
                            <tr>
                                <th scope="col">Product </th>
                               
                                <th scope="col">Price </th>
                                <th scope="col">Quantity </th>
                                <th scope="col">Subtotal </th>
                                {/* <th scope="col">Status </th> */}

                               
                            </tr>
                        </thead>
                        {cur.product_data.split(',').length > 0 && cur.product_data.split(',').map((i)=>{
                            // let status = ""
                            // for(let i of cur.vendorData){
                            //     for(let p of i.products){
                            //         if(p.product_id == o.product_id && p.variant_name == o.variant_name){
                            //             status = i.status
                            //         }
                            //     }
                            // }
                            // if(status == 'Unacknowledged' || status == 'Acknowledged'){
                            //     status = 'Will Deliver'
                            // } else if(!status){
                            //     status =  cur.BookingStatusByAdmin
                            // }
                            
                            return(
                                <tbody>
                                <tr>
                                    <td data-label="Product">{i.split('|')[0]}</td>
                                  
                                    {/* <td data-label="Product SKU">{i.split('|')[1]}</td> */}
                                                 <td data-label="Price">{parseFloat(i.split('|')[2]).toFixed(2)}</td>
                                                 <td data-label="Quantity"> {parseFloat(i.split('|')[4]).toFixed(2)}</td>
                                                 <td data-label="Total">{(parseFloat(i.split('|')[4]) * parseFloat(i.split('|')[2])).toFixed(2)} </td>

                                   
                                </tr>
                               
                               
                            </tbody>
                            )
                        })}
                       
                    </table>
                 </div>
                </div>
                <div className="flora-row view-table-grand-bottm">
                    <div className="flora-fourth-col"><p>Cart Sutotal (Inclusive of GST) ₹{cur.base_subtotal_incl_tax}</p></div>
                    <div className="flora-fourth-col"><p>Total GST ₹ {cur.tax_amount
}</p></div>
                    {cur.discount_amount &&  <div className="flora-third-col"><p>Discount ₹ {cur.discount_amount}</p></div>}

                    <div className="flora-fourth-col"><p>Shipping & Handling ₹{cur.delivery_charges?cur.delivery_charges:'0'}</p></div>
                    
                    <div className="flora-fourth-col"><p>Net Payable ₹{cur.grand_total} </p></div>
                   
                </div>
               
            </div>
                </div>
               

                
                </Modal.Body>
              )
            })
        }
      </Modal>
				</div>
        }
            {
                activeTab == 'reminders' && <div class="user-profile-right">
                <div class="user-reminder-wrp">
                    <h2 className="heading-btn">Reminder <button class="flora-blank-button" onClick={()=>setShowReminder(true)}>Add Reminder</button></h2>
                  
                    <div class="user-reminder-box">
                         {
                            listOfReminders.length > 0 ? listOfReminders.map((o)=>{
                                     return(
                                        <div class="reminder-list">
                                        <h6 class="flora-prime-text-color">{o.occasion}</h6>
                                        <div class="reminder-text">
                                            <p>It’s <strong>{" "+o.name}&#65287;s </strong> {" "+o.occasion} on <Moment format="DD/MM/YYYY">{o.date}</Moment></p>
                                            <p>{o.summary}</p>
                                        </div>
                                        <div class="user-address-edit-box flora-row">
                                            <div class="address-edit-left" onClick={()=>handleEditReminderModal(o)}>
                                                <p><i class="fa-solid fa-pencil"></i> Edit</p>
                                            </div>
                                            <div class="address-delete" onClick={()=>handleDeleteReminder(o)}>
                                                <img src="img/delete-icon.svg"/>
                                            </div>
                                            </div>
                                        
                                    </div>
                                     )
                            })
                            :
                            <p>Click on the Add Reminder button to add a reminder</p>
                         }
                       
                    </div>
                        
                </div>

                  {/* Modal for adding a reminder */}
                <Modal show={showReminder} onHide={handleReminderClose}>
        <Modal.Header closeButton>
          <Modal.Title>Add a reminder</Modal.Title>
        </Modal.Header>
        <Modal.Body>
             <div className="form-group">
                  <label className="bold-text-color">  Name(s) of person(s)</label>
                  <input type="text" className="form-control" value={reminder.name} onChange={(e)=>setReminder({...reminder, name:e.target.value})} />
                 
                </div>
                <div className="form-group">
                  <label className="bold-text-color"> Occasion</label>
                  <input type="text" className="form-control" value={reminder.occasion} onChange={(e)=>setReminder({...reminder, occasion:e.target.value})} />
                 
                </div>

                <div className="form-group">
                  <label className="bold-text-color"> Date</label>
                  <input type="date" className="form-control"  value={reminder.date} onChange={(e)=>setReminder({...reminder, date:e.target.value})} />
                 
                </div>
                <div className="form-group">
                  <label className="bold-text-color"> Message</label>
                  <input type="text" className="form-control"  value={reminder.summary} onChange={(e)=>setReminder({...reminder, summary:e.target.value})}/>
                 
                </div>
                <button  class="flora-blank-button" onClick={handleAddReminder}>Submit</button>
                </Modal.Body>
      </Modal>

                               {/* Modal for editing a reminder */}
<Modal show={editReminderModalOpen} className="pincode-popup-bx address-modal" onHide={()=>{
   
  setEditReminderModalOpen(false)

}}>

<Modal.Header closeButton>
          <Modal.Title>Edit Reminder</Modal.Title>
        </Modal.Header>
        <Modal.Body>
             <div className="form-group">
                  <label className="bold-text-color">  Name</label>
                  <input type="text" className="form-control" value={reminder.name} onChange={(e)=>setReminder({...reminder, name:e.target.value})} />
                 
                </div>
                <div className="form-group">
                  <label className="bold-text-color"> Occasion</label>
                  <input type="text" className="form-control" value={reminder.occasion} onChange={(e)=>setReminder({...reminder, occasion:e.target.value})} />
                 
                </div>

                <div className="form-group">
                  <label className="bold-text-color"> Date</label>
                  <input type="datetime-local" className="form-control"  value={reminder.date} onChange={(e)=>setReminder({...reminder, date:e.target.value})} />
                 
                </div>
                <div className="form-group">
                  <label className="bold-text-color"> Message</label>
                  <input type="text" className="form-control"  value={reminder.summary} onChange={(e)=>setReminder({...reminder, summary:e.target.value})}/>
                 
                </div>
                <button  class="flora-blank-button" onClick={updateReminder}>Update</button>
                </Modal.Body>
        
</Modal>
                
            </div>
            }
            {
                activeTab=='changePassword' &&  <div class="user-profile-right">
                <div class="user-profile-form">
                    <h2>Update Password</h2>
                  

                    <form onSubmit={(e)=>{
                      e.preventDefault();
                      handlePasswordUpdate();
                    }}>
                        <div class="form-group">
                            <label className="product-small-heading ">Current Password</label>
                            <input type="password" class="form-control" value={updatePasswordPayload.currentPassword} onChange={(e)=>setUpdatePasswordPayload({...updatePasswordPayload, currentPassword:e.target.value})}/>
                        </div>
                        <div class="form-group">
                            <label className="product-small-heading ">New Password</label>
                            <input type="password" class="form-control" value={updatePasswordPayload.newPassword} onChange={(e)=>setUpdatePasswordPayload({...updatePasswordPayload, newPassword:e.target.value})}/>
                        </div>
                        <div class="form-group">
                            <label className="product-small-heading ">Confirm Password</label>
                            <input type="password" class="form-control" value={updatePasswordPayload.confirmPassword} onChange={(e)=>setUpdatePasswordPayload({...updatePasswordPayload, confirmPassword:e.target.value})} onBlur={handleNewPasswordMatch}/>
                        </div>
                        
                        <div class="form-group">
                            
                            <button type="submit" class="form-control flora-bright-button" onClick={handlePasswordUpdate} >Update</button>
                        </div>
                    </form>
                       
                </div>
                
            </div>
            }
        </div>
        </div>
    </main>
        
  )
}

export default Account
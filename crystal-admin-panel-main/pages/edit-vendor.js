import axiosInstance from "@/axiosConfig";
import Loader from "@/components/loader"
import { useRouter } from "next/router";
import { useEffect, useState } from "react"
import swal from "sweetalert";
import cookie from 'js-cookie';
import Switch from "react-switch";

export default function Home() {
  const router = useRouter();
  const[fullPageLoading, setFullPageLoading]=useState(false);
  const[profile, setProfile]=useState({});
  const[bankAccountChecked, setBankAccountChecked]=useState(false);

  const[pinCodes, setPinCodes]= useState([{
    pincode:"",
    deliveryCharges:"",
    standardDelivery:true,
    fixedTimeDelivery:true,
    midnightDelivery:true
  }]);

  const[bankDetails, setBankDetails]= useState([{
    accountNo:'',
    holderName:'',
    bankName:'',
    IFSC:'',
    accountType:'',
    default:false
  }])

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

  const[accountTypes, setAccountTypes]= useState([
    "Savings",
    "Current"
  ]);

  const [vendorData, setVendorData]= useState('')
 


  const addVendor= async ()=>{

    try{
        setFullPageLoading(true);
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        let response = await axiosInstance.post("/vendor/AddOne" ,profile)
        // let response = await axiosInstance.post("admin/vendor/AddOne" ,profile)
        console.log("1111111111111111", response.data.data)
        if(response.status== 201){
            setProfile(response.data.data);
            setFullPageLoading(false);
            console.log("Successfully added a new vendor")
            // router.push('/admin/vendorlist')
        }
    }catch(err){
        
              console.log("ENTERED WITH STATUS 400")
              const errorMessage = err.response.data.data[0].email; 
              
              swal('Error',errorMessage, 'err');
           
              
     
    }finally{
        setFullPageLoading(false);
    }
  
}
   
   
    
 
//   const getProfile = async ()=> {
//     setFullPageLoading(true)
//     axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('vendorToken')}`;
//     let response = await axiosInstance.get("/vendor/profile")
//     setProfile(response.data.data)
//     setFullPageLoading(false)
//   }
//   const updateProfile = async ()=> {
//     setFullPageLoading(true)
//     axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('vendorToken')}`;
//     let response = await axiosInstance.post('/vendor/Update', profile)
//     setProfile(response.data.data)
//     swal("Profile Uodated Succesfully")
//     setFullPageLoading(false)


//   }
//   useEffect(()=>{
//     getProfile()
//   },[])


  useEffect(()=>{
    console.log("1111" , profile)
    getVendorData()
  },[profile])

  const handleDefaultChange = (index) => {
    const updatedBankDetails = bankDetails.map((obj, i) => {
      if (i == index) {
        obj.default = true;
      } else {
        obj.default = false;
      }
      return obj;
    });
  
    setBankDetails(updatedBankDetails);
  
    setProfile({
      ...profile,
      bankDetails: updatedBankDetails,
    });
  };
  

  const getVendorData= async () =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Vendor = await axiosInstance.post('/admin/vendor/UpdateVendor', {vendor_id:id});
    setVendorData(Vendor)
    console.log("2222222", Vendor);
  }
  
  return (
    <>
    {fullPageLoading ? <Loader/> :
        <div className="page-content">
          <div class="header-row flora-row-common">
            <div class="heading-left-content">
                <h1>Edit Vendor</h1>
            </div>
            <div class="heading-right-content">
              <button class="fill-button" onClick={()=>router.back()}>Back</button>
            </div>
          </div>
          <div class="grey-form-wrp">
            <form onSubmit={(e)=>{
              e.preventDefault()
              addVendor()
              // router.push('/vendorlisting')
           
            }}>
                  <div className="grey-heading-box">
                    <h5 className="bottom-gap bold-text-color">Profile</h5>
                    <div className="flora-row-common"> 
                        <div className="flora-third-col">
                          <div className="form-group">
                            <label className="bold-text-color ">Bussiness Name</label>
                            <input type="text" className="form-control" value={profile.business_name} onChange={(e)=>{
                              setProfile({
                                ...profile,
                                business_name :e.target.value
                              })
                            }} required />
                            
                          </div>
                        </div>
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Owner Name</label>
                            <input type="text" className="form-control" value={profile.owner_name} required onChange={(e)=>{
                              setProfile({
                                ...profile,
                                owner_name :e.target.value
                              })
                            }}/>
                          </div>
                        </div>
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Email</label>
                            <input type="text" className="form-control" value={profile.email} required onChange={(e)=>{
                              setProfile({
                                ...profile,
                                email :e.target.value
                              })
                            }}/>
                          </div>
                        </div>
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">GST No.</label>
                            <input type="number" className="form-control" maxlength="15" required value={profile.GSTIN} onChange={(e)=>{
                              setProfile({
                                ...profile,
                                GSTIN :e.target.value
                              })
                            }}/>
                             {
                                
                                profile?.GSTIN?.toString().length>15 &&<p>GSTIN cannot be more than 15 digits</p>
                            }
                          </div>
                        </div>

                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Phone</label>
                            <input type="number" className="form-control"  required value={profile.phone} onChange={(e)=>{
                              setProfile({
                                ...profile,
                                phone :e.target.value
                              })
                            }}/>
                            {
                                profile?.phone?.toString().length>10 &&<p>Phone number cannot be more than 10 digits</p>
                            }
                          </div>
                        </div>

                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Landline</label>
                            <input type="number" className="form-control" value={profile.landline} onChange={(e)=>{
                              setProfile({
                                ...profile,
                                landline :e.target.value
                              })
                            }}/>
                            {
                                profile.landline?.toString().length >10 && <p>Landline number has 10 digits where first two represent the areacode</p>
                            }
                          </div>
                        </div>

                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Password</label>
                            <input type="text" className="form-control" value={profile.password} required onChange={(e)=>{
                              setProfile({
                                ...profile,
                                password :e.target.value
                              })
                            }} />
                          </div>
                        </div>
                       
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">State</label>
                            <select  className="form-control" value={profile.state}  required onChange={(e)=>{
                              setProfile({
                                ...profile,
                                state :e.target.value
                              })
                            }} >
                              {indianStates.map((sta)=><option value={sta}>{sta}</option>)}
                            </select>
                          </div>
                        </div>
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">City</label>
                            <input type="text" className="form-control" value={profile.city} required onChange={(e)=>{
                              setProfile({
                                ...profile,
                                city :e.target.value
                              })
                            }}/>
                          </div>
                        </div>
                        
                        
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Pincode</label>
                            <input type="text" className="form-control" value={profile.zipcode} required onChange={(e)=>{
                              setProfile({
                                ...profile,
                                zipcode :e.target.value
                              })
                            }}/>
                             {
                                profile?.zipcode?.length>6 &&<p>Zipcode cannot be more than 6 digits</p>
                            }
                          </div>
                        </div>

                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Address</label>
                            <input type="text" className="form-control" value={profile.address} required onChange={(e)=>{
                              setProfile({
                                ...profile,
                                address :e.target.value
                              })
                            }}/>
                          </div>
                        </div>

        
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Deals in</label>
                            <input type="text" className="form-control" value={profile.deals_into} required onChange={(e)=>{
                              setProfile({
                                ...profile,
                                deals_into :e.target.value
                              })
                            }}/>
                          </div>
                        </div>


                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Shop Timing</label>
                            <input type="text" className="form-control" value={profile.shop_timing} required onChange={(e)=>{
                              setProfile({
                                ...profile,
                                shop_timing :e.target.value
                              })
                            }}/>
                          </div>
                        </div>


                    </div>
                  </div>
               
                 
                 
                 
                  <div className="grey-heading-box pro-ac-detail-row">
                    <h5 className="bottom-gap bold-text-color">Account Detail</h5>
                    <div className="grey-table-top-wrp">
                    <table className="grey-table-common" cellPadding="0" cellSpacing="0" width="100%">
                      <thead>
                        <tr>
                          <th scope="col">
                          Account No
                          </th>
                          <th scope="col">
                          Holder Name
                          </th>
                          <th scope="col">
                          Bank Name
                          </th>
                          <th scope="col">
                          IFSC Code
                          </th>
                          <th scope="col">
                          Account Type
                          </th>
                          <th scope="col">
                          Default
                          </th>
                        </tr>
                     </thead>
                     <tbody>


  {
    bankDetails.length > 0 && bankDetails.map((obj, index)=>{
          return(

            <tr className="bankdetails-info">
                           
            <td>
           
             <input type="text" className="form-control" value={obj.accountNo} onChange={(e)=>{
                let tempObj={...obj};
                tempObj.accountNo=e.target.value;
                let newArr=[...bankDetails];
                newArr[index]=tempObj;

               setBankDetails([...newArr])
               setProfile({
                 ...profile,
                 bankDetails:[...bankDetails]
               })
             }}/>
             </td>
            
            <td>
          
             <input  type="text" className="form-control" value={obj.holderName} onChange={(e)=>{
              let tempObj= {...obj};
              tempObj.holderName=e.target.value;
              let newArr= [...bankDetails]
              newArr[index]=tempObj;
              setBankDetails([...newArr])
               setProfile({
                 ...profile,
                 bankDetails:[...bankDetails]
               })
             }}/></td>

<td>
          
          <input  type="text" className="form-control" value={obj.bankName} onChange={(e)=>{
           let tempObj= {...obj};
           tempObj.bankName=e.target.value;
           let newArr= [...bankDetails]
           newArr[index]=tempObj;
           setAccounts([...newArr])
            setProfile({
              ...profile,
              bankDetails:[...bankDetails]
            })
          }}/></td>

<td>
          
          <input  type="text" className="form-control" value={obj.IFSC} onChange={(e)=>{
           let tempObj= {...obj};
           tempObj.IFSC=e.target.value;
           let newArr= [...bankDetails]
           newArr[index]=tempObj;
           setBankDetails([...newArr])
            setProfile({
              ...profile,
              bankDetails:[...bankDetails]
            })
          }}/></td>

              <td>                        
                    <select  className="form-control" value={obj.accountType}  required onChange={(e)=>{
                                          let tempObj={...obj};
                                          tempObj.accountType=e.target.value;
                             let newArr=[...bankDetails];
                             newArr[index]=tempObj;
                             setBankDetails([...newArr]);
                             setProfile({
                              ...profile,
                              bankDetails:[...bankDetails]
                             })
                             
                           
                            }} >
                              {accountTypes.map((acc)=><option value={acc}>{acc}</option>)}
                            </select>
                            </td>
       
          
           <td>
            

           
           <input
            type="checkbox"
            checked={obj.default}
            onChange={() => handleDefaultChange(index)}
          />
           </td>
         
         </tr>
          )
    })
  }


 
                       
                       
                       <button className="fill-button" onClick={()=>{
                                setBankDetails([...bankDetails,{
                                  accountNo:'',
                                  holderName:'',
                                  bankName:'',
                                  IFSC:'',
                                  accountType:'',
                                  default:false
                                }])
                                        }}> Add More</button>
                    
                    
                      
                     </tbody>
                    </table>
                    </div>
                     
                   
                   
                  </div>


                  <div className="grey-heading-box pro-pincode-row">
                    
                    <h5 className="bottom-gap bold-text-color">Pincodes</h5>
                    <div className="grey-table-top-wrp">
                    <table className="grey-table-common" cellPadding="0" cellSpacing="0" width="100%">
                      <thead>
                        <tr>
                          <th scope="col">
                          Pincode
                          </th>
                          <th scope="col">
                          Delivery Charges
                          </th>
                          <th scope="col">
                          Standard Delivery
                          </th>
                          <th scope="col">
                          Fixed Time Delivery
                          </th>
                          <th scope="col">
                          Midnight Delivery
                          </th>
                        </tr>
                     </thead>
                     <tbody>


  {
    pinCodes.length > 0 && pinCodes.map((obj, index)=>{
          return(

            <tr className="pincodes-info">
                           
            <td>
           
             <input type="text" className="form-control" value={obj.pincode} onChange={(e)=>{
                let tempObj={...obj};
                tempObj.pincode=e.target.value;
                let newArr=[...pinCodes];
                newArr[index]=tempObj;

               setPinCodes(
                [...newArr]
              
               )
               setProfile({
                 ...profile,
                 pinCodes:[...pinCodes]
               })
             }}/>
              {
                               obj.pincode?.length>6 &&<p>Pincode cannot be more than 6 digits</p>
                            }</td>
            
            <td>
          
             <input  type="text" className="form-control" value={obj.deliveryCharges} onChange={(e)=>{
              let tempObj= {...obj};
              tempObj.deliveryCharges=e.target.value;
              let newArr= [...pinCodes]
              newArr[index]=tempObj;
              setPinCodes([...newArr])
               setProfile({
                 ...profile,
                 pinCodes:[...pinCodes]
               })
             }}/></td>
           <td>

            
             <Switch checked={obj.standardDelivery==true}  onChange={(e)=>{
                if(obj.standardDelivery){

                    let tempObj={...obj};
                    tempObj.standardDelivery=false;
                    let newArr=[...pinCodes];
                    newArr[index]=tempObj;
                    setPinCodes([...newArr]);
                    setProfile({
                        ...profile,
                        pinCodes:[...pinCodes]
                    })
                }
                else{
                    let tempObj={...obj};
                    tempObj.standardDelivery=true;
                    let newArr=[...pinCodes];
                    newArr[index]=tempObj;
                    setPinCodes([...newArr]);
                    setProfile({
                        ...profile,
                        pinCodes:[...pinCodes]
                    })
                }
             }}/>
             </td>
           <td>
          
             <Switch  checked={obj.fixedTimeDelivery==true}  onChange={(e)=>{
                if(obj.fixedTimeDelivery){

                    let tempObj={...obj};
                    tempObj.fixedTimeDelivery=false;
                    let newArr=[...pinCodes];
                    newArr[index]=tempObj;
                    setPinCodes([...newArr]);
                    setProfile({
                        ...profile,
                        pinCodes:[...pinCodes]
                    })
                }
                else{
                    let tempObj={...obj};
                    tempObj.fixedTimeDelivery=true;
                    let newArr=[...pinCodes];
                    newArr[index]=tempObj;
                    setPinCodes([...newArr]);
                    setProfile({
                        ...profile,
                        pinCodes:[...pinCodes]
                    })
                }
             }}/>
            
             </td>
           <td>
             <Switch checked={obj.midnightDelivery==true}  onChange={(e)=>{
                if(obj.midnightDelivery){

                    let tempObj={...obj};
                    tempObj.midnightDelivery=false;
                    let newArr=[...pinCodes];
                    newArr[index]=tempObj;
                    setPinCodes([...newArr]);
                    setProfile({
                        ...profile,
                        pinCodes:[...pinCodes]
                    })
                }
                else{
                    let tempObj={...obj};
                    tempObj.midnightDelivery=true;
                    let newArr=[...pinCodes];
                    newArr[index]=tempObj;
                    setPinCodes([...newArr]);
                    setProfile({
                        ...profile,
                        pinCodes:[...pinCodes]
                    })
                }
             }}/>
           </td>
         
         </tr>
          )
    })
  }


 
                       
                       
                       <button className="fill-button" onClick={()=>{
                                setPinCodes([...pinCodes,{
                                    pincode:"",
                                    deliveryCharges:"",
                                    standardDelivery:true,
                                    fixedTimeDelivery:true,
                                    midnightDelivery:true
                                }])
                                        }}> Add More</button>
                    
                    
                      
                     </tbody>
                    </table>
                    </div>
                  </div> 



                  <button className="fill-button" type="submit">Submit</button>
            </form>
          </div>
        </div>}
   </>
  )
} 
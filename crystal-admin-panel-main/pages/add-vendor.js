import axiosInstance from "@/axiosConfig";
import Loader from "@/components/loader"
import { useRouter } from "next/router";
import { useEffect, useState } from "react"
import swal from "sweetalert";
import cookie from 'js-cookie';
import Switch from "react-switch";
// import Pincode from 'react-pincode';
import Select from "react-select";

export default function Home() {
  const router = useRouter();
  const[fullPageLoading, setFullPageLoading]=useState(false);
  const[profile, setProfile]=useState({});
  const[AllPincodes, setAllPincodes]=useState([]);
  const[IsValueexits, setIsValueexits]=useState({
    email:false,
    GSTIN:false,
    phone:false
  });


 
  const [pincodeData, setPincodeData] = useState('');
  const[pinCodes, setPinCodes]= useState([]);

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
  ])
  const[permissions, setPermissions] = useState('')
  useEffect(()=>{
    if(cookie.get('permissions') && cookie.get('adminToken')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      
    
      if(!JSON.parse(per).includes('addNewVendor')){
        // router.push('/404')
        getallpincodes()

      }else{
        getallpincodes()
      }
    }else if(!cookie.get('adminToken') || !cookie.get('permissions') ){
      router.push('/admin-login')
    }
 },[])

 

 
  const getPincodeInfo = async(pin)=>{
    const Response = await axiosInstance.post(`/zipinfo`,{pincode:pin})
    if(Response.status == 200 && Response.data.data.PostOffice?.length > 0){
        let pininfo = Response.data.data.PostOffice[0]
        setProfile({
          ...profile,
          zipcode :pin,
          city:pininfo.Taluk,
                district:pininfo.District,
                state:pininfo.State,
                country:pininfo.Country
        })
            // setAddressObj({
            //     ...addressObj,
            //     pincode:pin,
            //     city:pininfo.Taluk,
            //     district:pininfo.District,
            //     state:pininfo.State,
            //     country:pininfo.Country
            // })
        
    }
    
    }
  const addVendor = async ()=>{
    const isValidPassword = /^(?=.*[A-Z])(?=.*[@#$%^&+=]).{8,}$/.test(profile.password);
    if(!isValidPassword){
      swal('Password must have at least 8 characters with one uppercase letter and one symbol (@#$%^&+=).')
      return
    }
      try{
        setFullPageLoading(true);
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        let response = await axiosInstance.post("/vendor/AddOne" ,profile)
     
        console.log("1111111111111111", response.data.data)
        if(response.status== 201){
            setProfile(response.data.data);
            setFullPageLoading(false);
            // console.log("Successfully added a new vendor");
            router.push('/vendors')
            
        }
    }catch(err){
              // console.log("ERROR OCCURED ", err)
              swal({
                title:'Error',
                text:err.response.data.message,
                icon:'error'

              })
                          
     
    }finally{
        setFullPageLoading(false);
    }
  
}
const checkValue = async (value, type)=>{
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  const Isss = await axiosInstance.post('/admin/vendor/check', {[type]:value})
  setIsValueexits({
    ...IsValueexits,
    [type]:Isss.data.data
  })
  
}
const getallpincodes = async ()=>{
  const Drivers = await axiosInstance.get('/pincode')
  setAllPincodes(Drivers.data.data.map((pin)=>{
    return ({
      label:pin.pincode,
      value:pin.pincode
    })
  }))
}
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
  
  const validateForm = () => {
    const requiredFields = [
      'business_name',
      'owner_name',
      'email',
      'password',
      // 'GSTIN',
      'phone',
     
    ];
  
    for (const field of requiredFields) {
      if (!profile[field]) {
        // console.log("0000000")
        alert(`Please fill in the required field: ${field}`);
        return false;
      }
    }
  
    
  
    return true;
  };
  
  return (
    <>
    {fullPageLoading ? <Loader/> :
        <div className="page-content">
          <div class="header-row flora-row-common">
            <div class="heading-left-content">
                <h1>Add Vendor</h1>
            </div>
            <div class="heading-right-content">
              <button class="fill-button" onClick={()=>router.back()}>Back</button>
            </div>
          </div>
          <div class="grey-form-wrp">
            <form onSubmit={(e)=>{
              e.preventDefault()
              if (validateForm()) {
                addVendor()
               
              }
           
            }}>
                  <div className="grey-heading-box">
                    <h5 className="bottom-gap bold-text-color">Profile</h5>
                    <div className="flora-row-common"> 
                        <div className="flora-third-col ">
                          <div className="form-group">
                            <label className="bold-text-color ">Store Name{"*"}</label>
                            <input type="text" className="form-control" required value={profile.business_name} onChange={(e)=>{
                              setProfile({
                                ...profile,
                                business_name :e.target.value
                              })
                            }}  />
                            
                          </div>
                        </div>
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Owner Name*</label>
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
                            <label className="bold-text-color">Email*</label>
                            <input type="text" className="form-control" value={profile.email} required onChange={(e)=>{
                              setProfile({
                                ...profile,
                                email :e.target.value
                              })
                              checkValue(e.target.value, 'email')
                            }}/>
                            {
                                IsValueexits.email &&<p>This email is already exists</p>
                            }
                          </div>
                        </div>
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">GSTIN</label>
                            <input type="text" className="form-control" maxlength="15"  value={profile.GSTIN} onChange={(e)=>{
                              setProfile({
                                ...profile,
                                GSTIN :e.target.value
                              })
                              checkValue(e.target.value, 'GSTIN')
                            }}/>
                             {
                                
                                profile?.GSTIN?.toString().length>15 &&<p>GSTIN cannot be more than 15 digits</p>
                            }
                            {
                                IsValueexits.GSTIN &&<p>This GSTIN is already exists</p>
                            }
                          </div>
                        </div>

                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Phone*</label>
                            <input type="number" className="form-control"  required value={profile.phone} onChange={(e)=>{
                              setProfile({
                                ...profile,
                                phone :e.target.value
                              })
                              checkValue(e.target.value, 'phone')
                            }}/>
                            {
                                profile?.phone?.toString().length>10 &&<p>Phone number cannot be more than 10 digits</p>
                            }
                            {
                                IsValueexits.phone &&<p>This Phone is already exists</p>
                            }
                          </div>
                        </div>
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Alternate Phone</label>
                            <input type="number" className="form-control"   alue={profile.alter_phone} onChange={(e)=>{
                              setProfile({
                                ...profile,
                                alter_phone :e.target.value
                              })
                            }}/>
                            {
                                profile?.alter_phone?.toString().length>10 &&<p>Phone number cannot be more than 10 digits</p>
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
                            <label className="bold-text-color">Password*</label>
                            <input type="text" className="form-control" required value={profile.password}  onChange={(e)=>{
                              const isValidPassword = /^(?=.*[A-Z])(?=.*[@#$%^&+=]).{8,}$/.test(e.target.value);

                              setProfile({
                                ...profile,
                                password :e.target.value,
                                isValidPassword:isValidPassword
                              })
                            }} />
                            {
                                (profile.password && !profile.isValidPassword) && <p>Password must have at least 8 characters with one uppercase letter and one symbol (@#$%^&+=).</p>
                            }
                          </div>
                        </div>

                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Pincode*</label>
                            <input type="number" className="form-control" value={profile.zipcode} required onChange={(e)=>{
                               if(String(e.target.value).length == 6){
                                getPincodeInfo(e.target.value)
                            }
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
                            <label className="bold-text-color">State*</label>
                            <select  className="form-control" required  value={profile.state}  onChange={(e)=>{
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
                            <label className="bold-text-color">City*</label>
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
                            <label className="bold-text-color">Address*</label>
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
                            <label className="bold-text-color">Deals in*</label>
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
                            <label className="bold-text-color">Shop Timing*</label>
                            <input type="text" className="form-control" value={profile.shop_timing} required onChange={(e)=>{
                              setProfile({
                                ...profile,
                                shop_timing :e.target.value
                              })
                            }}/>
                          </div>
                        </div>



                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                          <label className="bold-text-color">Vendor Type</label>
        <select value={profile.vendor_type} onChange={(e)=> setProfile({
                ...profile,
                vendor_type :e.target.value
              })}>
            <option value='Local'>Local</option>
            <option value='Central'>Central</option>
          
            </select>
                          </div>
                        </div>
                       
                      
                    </div>
                  </div>
               
                 
                 
                 
                  <div className="grey-heading-box pro-ac-detail-row vendor-ac-detail">
                    <h5 className="bottom-gap bold-text-color">Account Detail</h5>
                    <div className="grey-table-top-wrp account-infor-inner-table vendor-pindocde-box">
                    <table className="grey-table-common inner-table-flora " cellPadding="0" cellSpacing="0" width="100%">
                      <thead>
                        <tr>
                          <th scope="col" required>
                          Account No*
                          </th>
                          <th scope="col">
                         Account Holder Name*
                          </th>
                          <th scope="col">
                          Bank Name*
                          </th>
                          <th scope="col">
                          IFSC Code*
                          </th>
                          <th scope="col">
                          Account Type*
                          </th>
                          <th scope="col">
                          Default*
                          </th>
                          <th scope="col">
                          Delete
                          </th>
                        </tr>
                     </thead>
                     <tbody>


  {
    bankDetails.length > 0 && bankDetails.map((obj, index)=>{
          return(

            <tr className="bankdetails-info">
                           
            <td data-label="Account No">
           
             <input type="text" className="form-control" required value={obj.accountNo} onChange={(e)=>{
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
            
            <td data-label="Account Holder Name">
          
             <input  type="text" className="form-control" required value={obj.holderName} onChange={(e)=>{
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

<td data-label="Bank Name">
          
          <input  type="text" className="form-control" required value={obj.bankName} onChange={(e)=>{
           let tempObj= {...obj};
           tempObj.bankName=e.target.value;
           let newArr= [...bankDetails]
           newArr[index]=tempObj;
           setBankDetails([...newArr])
            setProfile({
              ...profile,
              bankDetails:[...bankDetails]
            })
          }}/></td>

<td data-label="IFSC Code">
          
          <input  type="text" className="form-control" required value={obj.IFSC} onChange={(e)=>{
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

              <td data-label="Account Type">                        
                    <select  className="form-control"  required value={obj.accountType}   onChange={(e)=>{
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
       
          
           <td data-label="Default">
           <div className="input-flora-checkbox">
           <input
            type="checkbox"
            // checked={ obj.default}
            checked= {bankDetails.length ==1 ? obj.default=true : obj.default}
            onChange={() => handleDefaultChange(index)}
          />
          <span className="checkobox-flora-custom"></span>
           </div>
           </td>
           <td   data-label="Action">
                  <button className="ac-vendor-btn" type='button' onClick={()=>{
                     let newArr=[...bankDetails];
                     newArr.splice(index, 1)
                     setBankDetails([...newArr]);
                     setProfile({
                      ...profile,
                    bankDetails:[...bankDetails]
                  })
                    }}><i class="fa-solid fa-trash"></i></button>
                     </td>
         
         </tr>
          )
    })
  }
     
                
                               
                    
                    
                      
                     </tbody>
                    </table>
                    <button className="fill-button top-gap" onClick={()=>{
                                setBankDetails([...bankDetails,{
                                  accountNo:'',
                                  holderName:'',
                                  bankName:'',
                                  IFSC:'',
                                  accountType:'',
                                  default:false
                                }])
                                 }}> Add More</button>
                    </div>
                     
                   
                   
                  </div>


                  <div className="grey-heading-box pro-ac-detail-row vendor-ac-detail">
                    <h5 className="bottom-gap bold-text-color">UPI/Wallet ID</h5>
                    <div className="grey-table-top-wrp">
                    <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <input type="text" className="form-control"   onChange={(e)=>{
                              setProfile({
                                ...profile,
                                upiId :[{Id: e.target.value }]
                              })
                            }}/>
                          </div>
                        </div>
                    
                    </div>
                     
                   
                   
                  </div>

                  
                  <div className="grey-heading-box pro-pincode-row">
                  <div className="flora-row-common"> 
                  <div class="heading-left-content">
                <h5>Select Pincodes</h5>
            </div>
                  <div className="flora-one-col bottom-gap">
                  <Select
                                      defaultValue={[]}
                                      isMulti
                                      name="related_category"
                                      onChange={(cat)=>{
                                        setPinCodes(cat.map((cc)=>{
                                        if(pinCodes.filter((ccc)=>cc.label == ccc.pincode).length > 0){
                                          return pinCodes.filter((ccc)=>cc.label == ccc.pincode)[0]
                                        } else{
                                          return {
                                            pincode:cc.label,
                                            deliveryCharges:"",
                                            standardDelivery:true,
                                            fixedTimeDelivery:true,
                                            midNightDelivery:true
                                        }
                                        }
                                      }))}}
                                      options={AllPincodes}
                                      className="basic-multi-select"
                                      classNamePrefix="select"
                                    />
                        </div>
                        </div>
                    <h5 className="bottom-gap bold-text-color">Pincodes</h5>
                    <div className="grey-table-top-wrp">
                    <table className="grey-table-common inner-table-flora " cellPadding="0" cellSpacing="0" width="100%">
                      <thead>
                        <tr>
                          <th scope="col">
                          Pincode*
                          </th>
                          <th scope="col">
                         Standard Delivery Charges*
                          </th>
                          <th scope="col">
                         Fixed Time Delivery Charges*
                          </th>
                          <th scope="col">
                         Midnight Delivery Charges*
                          </th>
                          <th scope="col">
                          Standard Delivery*
                          </th>
                          <th scope="col">
                          Fixed Time Delivery*
                          </th>
                          <th scope="col">
                          Midnight Delivery*
                          </th>
                        </tr>
                     </thead>
                     <tbody>


  {
    pinCodes.length > 0 && pinCodes.map((obj, index)=>{
          return(

            <tr className="pincodes-info">
                           
            <td data-label="Pincode*">
           
             <input type="text" className="form-control" required value={obj.pincode} onChange={(e)=>{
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
                      }
                      </td>
            
            <td data-label="Standard Delivery Charges*">
          
             <input  type="text" className="form-control" required value={obj.deliveryCharges} onChange={(e)=>{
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
              <td data-label="Fixed Time Delivery Charges">
          
          <input  type="text" className="form-control" required value={obj.fixedTimeDeliveryCharges} onChange={(e)=>{
           let tempObj= {...obj};
           tempObj.fixedTimeDeliveryCharges=e.target.value;
           let newArr= [...pinCodes]
           newArr[index]=tempObj;
           setPinCodes([...newArr])
            setProfile({
              ...profile,
              pinCodes:[...pinCodes]
            })
          }}/></td>
           <td data-label="Midnight Delivery Charges*">
          
          <input  type="text" className="form-control" required value={obj.midNightDeliveryCharges} onChange={(e)=>{
           let tempObj= {...obj};
           tempObj.midNightDeliveryCharges=e.target.value;
           let newArr= [...pinCodes]
           newArr[index]=tempObj;
           setPinCodes([...newArr])
            setProfile({
              ...profile,
              pinCodes:[...pinCodes]
            })
          }}/></td>
           <td data-lael=" Standard Delivery*">

            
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
           <td data-label="Fixed Time Delivery*">
          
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
           <td data-label="Midnight Delivery*">
             <Switch checked={obj.midNightDelivery==true}  onChange={(e)=>{
                if(obj.midNightDelivery){
                    let tempObj={...obj};
                    tempObj.midNightDelivery=false;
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
                    tempObj.midNightDelivery=true;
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
                     
                      
                       {/* <button className="fill-button" type='button' onClick={()=>{
                                setPinCodes([...pinCodes,{
                                    pincode:"",
                                    deliveryCharges:"",
                                    standardDelivery:true,
                                    fixedTimeDelivery:true,
                                    midNightDelivery:true
                                }])
                                        }}> Add More</button> */}
                    
                    
                      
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
import React from 'react'
import axiosInstance from "@/axiosConfig";
import Loader from "@/components/loader"
import { useRouter } from "next/router";
import { useEffect, useState } from "react"
import swal from "sweetalert";
import cookie from 'js-cookie';
import Switch from "react-switch";




function VendorView(props) {
  const router= useRouter();
  const[fullPageLoading, setFullPageLoading]=useState(false);
  const[profile, setProfile]=useState({});
  const[vendorDetails, setVendorDetails]= useState([]);
 

  const[pinCodes, setPinCodes]= useState([{
    pincode:"",
    deliveryCharges:"",
    standardDelivery:true,
    fixedTimeDelivery:true,
    midNightDelivery:true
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
  ])
    useEffect(()=>{
      if(router.query.vendorId){

        VendorData(router.query.vendorId);
      }
    },[router.query])


  const VendorData= async (id) =>{
    console.log("444444", router.query);
   
    try{
        setFullPageLoading(true);
        // const Vendors = await axiosInstance.post(`/admin/vendor/GetOne/${Router.query.vendorId}`);
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        const Vendor = await axiosInstance.post(`/admin/vendor/GetOne`, {vendor_id:id});
        console.log("11111", Vendor)
        setVendorDetails([{...Vendor.data.data}]);
        setFullPageLoading(false);
    }
    catch(err){
        swal("An error occured")
    }
  }
  return (
    <>
    {/* {fullPageLoading ? <Loader/> : */}
        <div className="page-content">
          <div class="header-row flora-row-common">
            <div class="heading-left-content">
                <h1>Vendor</h1>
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

                {
                    vendorDetails && vendorDetails.length > 0 && vendorDetails.map((obj, index)=>{
                        return(
                            <>
                              <div className="grey-heading-box">
                    <h5 className="bottom-gap bold-text-color">Profile</h5>
                    <div className="flora-row-common"> 
                        <div className="flora-third-col">
                          <div className="form-group">
                            <label className="bold-text-color ">Bussiness Name</label>
                            <input type="text" className="form-control" value={obj.business_name}  />
                            
                          </div>
                        </div>
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Owner Name</label>
                            <input type="text" className="form-control" value={obj.owner_name} required onChange={(e)=>{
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
                            <input type="text" className="form-control" value={obj.email} required onChange={(e)=>{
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
                            <input type="text" className="form-control" maxlength="15" required value={obj.GSTIN} onChange={(e)=>{
                              setProfile({
                                ...profile,
                                GSTIN :e.target.value
                              })
                            }}/>
                             
                          </div>
                        </div>

                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Phone</label>
                            <input type="number" className="form-control"  required value={obj.phone} onChange={(e)=>{
                              setProfile({
                                ...profile,
                                phone :e.target.value
                              })
                            }}/>
                            
                          </div>
                        </div>
                        <div className="flora-third-col bottom-gap">
      <div className="form-group">
        <label className="bold-text-color">Alternate Phone</label>
        <input type="number" className="form-control" value={profile.alter_phone} onChange={(e)=>{
        }}/>
      </div>
    </div>

                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Landline</label>
                            <input type="number" className="form-control" value={obj.landline} onChange={(e)=>{
                              setProfile({
                                ...profile,
                                landline :e.target.value
                              })
                            }}/>
                            
                          </div>
                        </div>

                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Password</label>
                            <input type="text" className="form-control" value={obj.password} required onChange={(e)=>{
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
                            <select  className="form-control" value={obj.state}  required onChange={(e)=>{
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
                            <input type="text" className="form-control" value={obj.city} required onChange={(e)=>{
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
                            <input type="number" className="form-control" value={obj.zipcode} required onChange={(e)=>{
                              setProfile({
                                ...profile,
                                zipcode :e.target.value
                              })
                            }}/>
                             
                          </div>
                        </div>

                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">Address</label>
                            <input type="text" className="form-control" value={obj.address} required onChange={(e)=>{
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
                            <input type="text" className="form-control" value={obj.deals_into} required onChange={(e)=>{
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
                            <input type="text" className="form-control" value={obj.shop_timing} required onChange={(e)=>{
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
        <input type="text" className="form-control" value={obj.vendor_type?obj.vendor_type:''} />
            
      </div>
    </div>
                        <div className="flora-third-col bottom-gap">
      <div className="form-group">
        <label className="bold-text-color">Status :  </label>
        <b> {obj.status}</b>
       
      </div>
    </div>
    {(obj.status!='Active') && 
    <div className="flora-third-col bottom-gap">
      <div className="form-group">
        <label className="bold-text-color">In-Active/Barred Reason</label>
        <input type="text" className="form-control" value={profile.inactive_reason} required onChange={(e)=>{
        }}/>
      </div>
    </div>}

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
    obj.bankDetails.length > 0 && obj.bankDetails.map((obj, index)=>{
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
          <div className="input-flora-checkbox">
  <input
    type="checkbox"
    checked={obj.default}
    
  />
  <span class="checkobox-flora-custom"></span>
  </div>
</td>

         
         </tr>
          )
    })
  }


 
                       

                    
                      
                     </tbody>
                    </table>
                    </div>
                     
                   
                   
                  </div>

                  <div className="grey-heading-box pro-ac-detail-row vendor-ac-detail">
                    <h5 className="bottom-gap bold-text-color">UPI/Wallet ID</h5>
                    <div className="grey-table-top-wrp">
                    <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <input type="text" className="form-control" value={obj?.upiId[0]?.Id} required 
                            />
                          </div>
                        </div>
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
                          Standard Delivery Charges
                          </th>
                          <th scope="col">
                          Fixed Time Delivery Charges
                          </th>
                          <th scope="col">
                          Midnight Delivery Charges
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
    obj.pinCodes.length > 0 && obj.pinCodes.map((obj, index)=>{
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
          
          <input  type="text" className="form-control" value={obj.fixedTimeDeliveryCharges} onChange={(e)=>{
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
          
           <td>
          
          <input  type="text" className="form-control" value={obj.midNightDeliveryCharges} onChange={(e)=>{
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
                     
                                         
                                    
                     </tbody>
                    </table>
                    </div>
                  </div> 
                            </>
                        )
                    })
                }
                  
                  

            </form>
          </div>
        </div>
       
   </>
  )
}

export default VendorView;
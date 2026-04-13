import React, { useEffect, useState } from 'react';
import axiosInstance from '@/axiosConfig';
import Loader from '@/components/loader';
import { useRouter } from 'next/router';
import swal from 'sweetalert';
import cookie from 'js-cookie';
import Switch from 'react-switch';
// import Pincode from 'react-pincode';
import Select from "react-select";

function EditVendor() {
  const router = useRouter();
  const [fullPageLoading, setFullPageLoading] = useState(false);
  const [profile, setProfile] = useState({});
  const [bankDetails, setBankDetails] = useState([]);
  const [pinCodes, setPinCodes] = useState([]);
  const[zipCodeChanged, setZipCodeChanged] = useState(false);
  const [pincodeData, setPincodeData] = useState('');
  const [accountTypes, setAccountTypes] = useState(['Savings', 'Current']);
  const[AllPincodes, setAllPincodes]=useState([]);
  const[AllSelectedPincodes, setSelectedAllPincodes]=useState([]);
  const[AllProducts, setAllProducts]=useState([]);
  const[VendorId, setVendorId]=useState('');
  const[AllProLoading, setAllProLoading]=useState(true);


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
  const getallpincodes = async ()=>{
    const Drivers = await axiosInstance.get('/pincode')
    setAllPincodes(Drivers.data.data.map((pin)=>{
      return ({
        label:pin.pincode,
        value:pin.pincode
      })
    }))
  }
  const getallproducts = async ()=>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const ProdutsResp = await axiosInstance.post('/admin/productfi/getVendorCategory',{field: 'product_vendors'})
    // console.log(ProdutsResp.data)
    setAllProducts(ProdutsResp.data.data)
    setAllProLoading(false)
  }
  useEffect(() => {
    // getVendorData();
    getallpincodes()
    getallproducts()
  }, []);


  useEffect(()=>{
    if(router.query.vendorId){

      getVendorData(router.query.vendorId)
      setVendorId(router.query.vendorId)
    }
  },[router.query])
  const getVendorData = async (id) => {
    try {
      setFullPageLoading(true);
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      const response = await axiosInstance.post(`/admin/vendor/GetOne`, {
        vendor_id: id,
      });
      setProfile({ ...response.data.data });

      setBankDetails(response.data.data.bankDetails || []);

     
      setPinCodes(response.data.data.pinCodes || []);
      setSelectedAllPincodes(response.data.data.pinCodes ? response.data.data.pinCodes.map((cc)=>{
        return {
          label:cc.pincode,
          value:cc.pincode
        }
      }) : []);


      setFullPageLoading(false);
    } catch (err) {
      swal('An error occurred');
    }
  };

  const handleDefaultChange = (index) => {
    const updatedBankDetails = bankDetails.map((obj, i) => {
      if (i === index) {
        obj.default = true;
      } else {
        obj.default = false;
      }
      return obj;
    });

    setBankDetails(updatedBankDetails);
  };

  const addNewBankAccount = () => {
    setBankDetails([
      ...bankDetails,
      {
        accountNo: '',
        holderName: '',
        bankName: '',
        IFSC: '',
        accountType: '',
        default: false,
      },
    ]);
  };

  const handleBankDetailChange = (index, field, value) => {
    const updatedBankDetails = bankDetails.map((obj, i) => {
      if (i === index) {
        return { ...obj, [field]: value };
      }
      return obj;
    });

    setBankDetails(updatedBankDetails);
  };

  const handleSwitchChange = (index, field) => {
    const updatedPinCodes = [...pinCodes];
    // console.log("333 array before change ", updatedPinCodes[index])
    
    updatedPinCodes[index][field] = !updatedPinCodes[index][field];
    // console.log("333 array after update", updatedPinCodes)
    setPinCodes(updatedPinCodes);
  };

  const handlePincodeChange = (index, field, value) => {
    const updatedPinCodes = [...pinCodes];
    updatedPinCodes[index][field] = value;
    setPinCodes(updatedPinCodes);
  };

  const addNewPincode = () => {
    setPinCodes([
      ...pinCodes,
      {
        pincode: '',
        deliveryCharges: '',
        standardDelivery: true,
        fixedTimeDelivery: true,
        midNightDelivery: true,
      },
    ]);
  };
  

  const updateVendor = async () => {
    const isValidPassword = /^(?=.*[A-Z])(?=.*[@#$%^&+=]).{8,}$/.test(profile.password);
    if(!isValidPassword){
      swal('Password must have at least 8 characters with one uppercase letter and one symbol (@#$%^&+=).')
      return
    }
    try {
      setFullPageLoading(true);
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      const [response, response2] = await Promise.all([
        await axiosInstance.post('/admin/vendor/UpdateVendor', {
          vendor_id: router.query.vendorId,
          ...profile,
          bankDetails,
          pinCodes,
        }),
        await axiosInstance.post('/admin/productfi/updateVendorsInProducts', {
          vendor_id: VendorId,
          product_ids:AllProducts.filter((cc)=>cc.product_vendors.includes(VendorId)).map((ccc)=>ccc._id)
        })
      ]);

      // console.log("4444444", response.data.data)
      setProfile({ ...response.data.data });
      
      swal({
        title: "Success!",
        text: 'Vendor data has been updated',
        icon: "success",
        button: "OK",
        timer:3000

      })
      setFullPageLoading(false);
      // router.push('/vendors')
    } catch (err) {
      // swal('An error occurred');
      // console.log("777777777", err)
    // setProfile({...profile})
      swal({
        title: "Error!",
        text: err?.response?.data?.message || 'An error occurred',
        icon: "error",
        button: "OK",
        timer:3000

      })
      setFullPageLoading(false);
    }
  };

  return (
    <>
      {fullPageLoading ? (
        <Loader />
      ) : (
        <div className="page-content">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Edit Vendor</h1>
            </div>
            <div className="heading-right-content">
              <button className="fill-button" onClick={() => router.back()}>
                Back
              </button>
            </div>
          </div>
          <div className="grey-form-wrp">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateVendor();
              }}
            >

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
        <input type="text" className="form-control" maxlength="15"  value={profile.GSTIN} onChange={(e)=>{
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
        <label className="bold-text-color">Alternate Phone</label>
        <input type="number" className="form-control" value={profile.alter_phone} onChange={(e)=>{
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
        <input type="number" className="form-control" value={profile.zipcode} required onChange={(e)=>{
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

    <div className="flora-third-col bottom-gap">
      <div className="form-group">
        <label className="bold-text-color">Status</label>
        {/* <Switch checked={profile.status}  onChange={(e)=>{
               setProfile({
                ...profile,
                status :e
              })
             }}/> */}
            <select value={profile.status} onChange={(e)=> setProfile({
                ...profile,
                status :e.target.value
              })}>
            <option value='Active'>Active</option>
            <option value='Inactive'>In-active</option>
            <option value='Barred'>Barred</option>
            </select>
      </div>
    </div>
    {profile.status != 'Active'&& 
    <div className="flora-third-col bottom-gap">
      <div className="form-group">
        <label className="bold-text-color">In-Active Reason</label>
        <input type="text" className="form-control" value={profile.inactive_reason} required onChange={(e)=>{
          setProfile({
            ...profile,
            inactive_reason :e.target.value
          })
        }}/>
      </div>
    </div>}
</div>
</div>

              <div className="grey-heading-box pro-ac-detail-row">
                <h5 className="bottom-gap bold-text-color">Account Detail</h5>
                <div className="grey-table-top-wrp account-infor-inner-table">
                  <table className="grey-table-common inner-table-flora" cellPadding="0" cellSpacing="0" width="100%">
                    <thead>
                      <tr className='bankdetails-info'>
                        <th scope="col">Account No</th>
                        <th scope="col">Holder Name</th>
                        <th scope="col">Bank Name</th>
                        <th scope="col">IFSC Code</th>
                        <th scope="col">Account Type</th>
                        <th scope="col">Default</th>
                        <th scope="col">
                          Delete
                          </th>
                      </tr>
                    </thead>
                    <tbody>
                      {bankDetails.map((bankDetail, index) => (
                        <tr key={index} className="bankdetails-info">
                          <td data-label="Account No">
                            <input
                              type="text"
                              className="form-control"
                              value={bankDetail.accountNo}
                              onChange={(e) => handleBankDetailChange(index, 'accountNo', e.target.value)}
                            />
                          </td>
                          <td data-label="Holder Name">
                            <input
                              type="text"
                              className="form-control"
                              value={bankDetail.holderName}
                              onChange={(e) => handleBankDetailChange(index, 'holderName', e.target.value)}
                            />
                          </td>
                          <td data-label='Bank Name'>
                            <input
                              type="text"
                              className="form-control"
                              value={bankDetail.bankName}
                              onChange={(e) => handleBankDetailChange(index, 'bankName', e.target.value)}
                            />
                          </td>
                          <td data-label='IFSC Code'>
                            <input
                              type="text"
                              className="form-control"
                              value={bankDetail.IFSC}
                              onChange={(e) => handleBankDetailChange(index, 'IFSC', e.target.value)}
                            />
                          </td>
                          <td data-label='Account Type'>
                            <select
                              className="form-control"
                              value={bankDetail.accountType}
                              onChange={(e) => handleBankDetailChange(index, 'accountType', e.target.value)}
                            >
                              {accountTypes.map((acc) => (
                                <option key={acc} value={acc}>
                                  {acc}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td data-label="Default">
                            <div className='input-flora-checkbox'>
                            <input
                              type="checkbox"
                              checked={bankDetail.default}
                              onChange={() => handleDefaultChange(index)}
                            />
                            <span className='checkobox-flora-custom'></span>
                            </div>
                          </td>
                          <td  data-label="Action">
                  <button className='delete-icon' type='button' onClick={()=>{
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
                      ))}
                    </tbody>
                  </table>
                </div>
                <button className="fill-button" type="button" onClick={addNewBankAccount}>
                  Add More
                </button>
              </div>

              <div className="grey-heading-box pro-ac-detail-row vendor-ac-detail">
                    <h5 className="bottom-gap bold-text-color">UPI/Wallet ID</h5>
                    <div className="grey-table-top-wrp">
                    <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            {/* <label className="bold-text-color"></label> */}
                            <input type="text" className="form-control" value={profile?.upiId?.length > 0 ? profile.upiId[0]?.Id : ""}  onChange={(e)=>{
                               setProfile({
                                ...profile,
                                upiId :[{Id: e.target.value }]
                              })
                            }}/>
                          </div>
                        </div>
                    
                    </div>
                     
                   
                   
                  </div>

              <div className="flora-row-common"> 
                  <div class="heading-left-content">
                <h1>Select Pincodes</h1>
            </div>
                  <div className="flora-one-col bottom-gap">
                  <Select
                                      defaultValue={AllSelectedPincodes}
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
              <div className="grey-heading-box pro-pincode-row">
                <h5 className="bottom-gap bold-text-color">Pincodes</h5>
                <div className="grey-table-top-wrp">
                  <table className="grey-table-common" cellPadding="0" cellSpacing="0" width="100%">
                    <thead>
                      <tr>
                        <th scope="col">Pincode</th>
                        <th scope="col">Standard Delivery Charges</th>
                        <th scope="col">Fixed-Time Delivery Charges</th>
                        <th scope="col">Mid-Night Delivery Charges</th>
                        <th scope="col">Standard Delivery</th>
                        <th scope="col">Fixed Time Delivery</th>
                        <th scope="col">Midnight Delivery</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pinCodes.map((pinCode, index) => (
                        <tr key={index} className="pincodes-info ">
                          <td data-label="Pincode">
                            <input
                              type="text"
                              className="form-control"
                              value={pinCode.pincode}
                              onChange={(e) => handlePincodeChange(index, 'pincode', e.target.value)}
                            />
                            {pinCodes?.pincode?.length > 6 && <p>Pincode cannot be more than 6 digits</p>}
                          </td>
                          <td data-label="Delivery Charges">
                            <input
                              type="text"
                              className="form-control"
                              value={pinCode.deliveryCharges}
                              onChange={(e) => handlePincodeChange(index, 'deliveryCharges', e.target.value)}
                            />
                          </td>
                          <td data-label="Fixed-Time Delivery Charges">
                            <input
                              type="text"
                              className="form-control"
                              value={pinCode.fixedTimeDeliveryCharges}
                              onChange={(e) => handlePincodeChange(index, 'fixedTimeDeliveryCharges', e.target.value)}
                            />
                          </td>
                          <td data-label="Mid-Night Delivery Charges">
                            <input
                              type="text"
                              className="form-control"
                              value={pinCode.midNightDeliveryCharges}
                              onChange={(e) => handlePincodeChange(index, 'midNightDeliveryCharges', e.target.value)}
                            />
                          </td>
                          <td data-label="Standard Delivery">
                            <Switch
                              checked={pinCode.standardDelivery}
                              onChange={() => handleSwitchChange(index, 'standardDelivery')}
                            />
                          </td>
                          <td data-label="Fixed Time Delivery">
                            <Switch
                              checked={pinCode.fixedTimeDelivery}
                              onChange={() => handleSwitchChange(index, 'fixedTimeDelivery')}
                            />
                          </td>
                          <td data-label="Midnight Delivery">
                            <Switch
                              checked={pinCode.midNightDelivery}
                              onChange={() => handleSwitchChange(index, 'midNightDelivery')}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* <button className="fill-button" type="button" onClick={addNewPincode}>
                  Add More
                </button> */}
              </div>
              <div className="flora-row-common"> 
                  <div class="heading-left-content">
                <h1>Select Products</h1>
            </div>
                        </div>
                        {AllProLoading ?  <Loader /> : 
              <div className="grey-heading-box pro-pincode-row">
                 <h5 className="bottom-gap bold-text-color">Product on this Vendor : {AllProducts.filter((cc)=>cc.product_vendors.includes(VendorId)).length}</h5>
                <div className="grey-table-top-wrp">
                  <table className="grey-table-common" cellPadding="0" cellSpacing="0" width="100%" style={{tableLayout:'fixed'}}>
                    <thead>
                      <tr>
                        <th scope="col"><input type='checkbox' checked = {AllProducts.filter((cc)=>cc.product_vendors.includes(VendorId)).length == AllProducts.length} onChange={(e)=>{
                      setAllProducts(AllProducts.map((cur)=>{
                        return {
                          ...cur,product_vendors: e.target.checked ? !cur.product_vendors.includes(VendorId) ? [...cur.product_vendors, VendorId] : cur.product_vendors : cur.product_vendors.filter((cc)=>cc!=VendorId) 
                        }
                      }))
                   }}/></th>
                        <th scope="col">SKU</th>
                        <th scope="col">Product Name</th>
                      </tr>
                    </thead>
                    <tbody>
                      {AllProducts.map((prod, index) => (
                        <tr key={index} className="pincodes-info ">
                          <td data-label="check">
                          <input type='checkbox' checked = {prod.product_vendors.includes(VendorId)} onChange={(e)=>{
                            let arr = AllProducts
                            let obj = {...prod}
                            let vendors = e.target.checked ? !obj.product_vendors.includes(VendorId) ? [...obj.product_vendors, VendorId] : obj.product_vendors : obj.product_vendors.filter((cc)=>cc!=VendorId)
                            obj['product_vendors'] = [...vendors]
                            arr[index] = obj
                      setAllProducts([...arr])
                   }}/>
                          </td>
                          <td data-label="SKU">
                            {prod.SKUCode}
                          </td>
                          <td data-label="Product Name">
                          {prod.product_name}
                            
                          </td>
                          
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
               
              </div>}
              <button className="fill-button" type="submit">
                Update
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default EditVendor;
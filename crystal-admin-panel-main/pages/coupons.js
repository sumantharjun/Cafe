import { useEffect, useState } from "react"
import Modal from "react-bootstrap/Modal";
import Form from 'react-bootstrap/Form';
import Button from "react-bootstrap/Button";
import Pagination from "react-js-pagination";
import axiosInstance from "@/axiosConfig";
import { parse } from 'cookie';
import cookie from 'js-cookie';
import swal from "sweetalert";
import Switch from "react-switch";
import Loader from "@/components/loader";
import Select from "react-select";
import DateTimePicker from "react-datetime-picker";
import { useRouter } from "next/router";
import Moment from "react-moment";
import TableActionsMenu from "@/components/ui/table-actions-menu";
export default function Coupons() {
  const router = useRouter()
  const[showwadd, setShowadd]=useState(false)
  const[modalIsOpen, setModalIsOpen]=useState(false)
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Coupons, setCoupons]=useState([])
  const[Couponstatus, setCouponstatus]=useState(true)
  const[edit, setEdit]=useState('')
  const[PerPage,setPerPage] = useState(20)
  const[Vendors, setVendors]=useState([])
  const[Vendor, setVendor]=useState("")
  const[status, setstatus]=useState(true)
  const[catelogviewstatus, setcatelogviewstatus]=useState(true)
  const[couponForm, setCouponForm]=useState({})

  const[start_date, setstart_date]=useState("")
  const[end_date, setend_date]=useState("")
  const[discountType, setdiscountType]=useState("")
  const[selectednewproducts, setselectednewproducts]=useState([])
  const[related_category, setrelated_category]=useState([])
  const[activeproduct, setactiveproduct]=useState([])
  const[maincategory, setmaincategory]=useState([])
  const[free_product_id, setfree_product_id]=useState()






  const[search, setSearch]=useState({
    name:"",
    coupon_code:"",
    status:null,
    startDate:'',
    endDate:""
  })

  const[permissions, setPermissions] = useState('')
  useEffect(()=>{
    if(cookie.get('permissions') && cookie.get('adminToken')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      handlePageChange(1)
      GetAllVendors(1)
      getAllActiveProducts()
      getAllActiveCat()
    }else if(!cookie.get('adminToken') ||!cookie.get('permissions') ){
      router.push('/admin-login')
    }

  },[])

 
  const getAllActiveProducts= async () =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Products = await axiosInstance.post('/productfi/getAllActive');
    setactiveproduct(Products.data.data.map((cur)=>{
      return {
        value:cur?._id,
        label:cur?.product_name
      }
    }))
  }
  const getAllActiveCat= async () =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const cat = await axiosInstance.get('/category/GetAllActive');
    if (cat.status === 201 || cat.status === 200) {
      setmaincategory(cat.data.data[0].map((item)=>{
        return (
          { label: item.category_name, value: item._id }
        )
      }))
    }
  }
  const onChange = (start_date) => setstart_date(start_date.target.value);
  const onChange1 = (end_date) => setend_date(end_date.target.value);
  const onChange3 = (start_date) => setstart_date({ start_date });
  const onChange4 = (end_date) => setend_date({ end_date });
  const handleChangeStatus = (checked)=> {
    if (checked) {
        setstatus(true);
    } else {
        setstatus(false);
    }
  }
  const handleChangecatelogviewstatus = (checked)=> {
    if (checked) {
        setcatelogviewstatus(true);
    } else {
        setcatelogviewstatus(false);
    }
  }
  const callAdd = ()=>{

    if (selectednewproducts && selectednewproducts.length > 0) {
      var select_ids = [];
      for (let i = 0; i < selectednewproducts.length; i++) {
        select_ids.push(selectednewproducts[i].value );
      }
    }

    var data = new FormData();
    // description Image terms coupon_code usage_limit user_type
    var couponValue = Vendors.couponValue ? Vendors.couponValue : "";
    var name = Vendors.name ? Vendors.name : "";
    var description = Vendors.description ? Vendors.description : "";
    var Image = document.querySelector('input[name="Image"]') ? document.querySelector('input[name="Image"]').files[0] : "";
    var terms = Vendors.terms ? Vendors.terms : "";
    var coupon_code = Vendors.coupon_code ? Vendors.coupon_code : "";
    var usage_limit = Vendors.usage_limit ? Vendors.usage_limit : "";
    var discount = discountType;
    var discount_amount = Vendors.discount_amount ? Vendors.discount_amount : "";
    var discount_percentage = Vendors.discount_percentage ? Vendors.discount_percentage : "";
    var discount_upto = Vendors.discount_upto ? Vendors.discount_upto : "";
    var status = Vendors.status ? Vendors.status : "";
    var selectednewproducts1 = select_ids ? select_ids : "";
    var catelogviewstatus = Vendors.catelogviewstatus ? Vendors.catelogviewstatus : "";

    data.append("discountProduct", free_product_id);

    var valueErr = document.getElementsByClassName("err");
    for (var i = 0; i < valueErr.length; i++) {
      valueErr[i].innerText = "";
    }

    if (!name) {
      valueErr = document.getElementsByClassName("err_name");
      valueErr[0].innerText = "This Field is Required";
    }
    var ststuss = false;
    if (Vendors.couponValue && Vendors.discount_amount) {
      if (+Vendors.discount_amount >= +Vendors.couponValue) {
        ststuss = true;
        valueErr = document.getElementsByClassName("err_discount_amount");
        valueErr[0].innerText = "Should be smaller than Minimum order value";
      }
    }
    if (Vendors.discount_amount) {
      if (Vendors.discount_amount <= 0) {
        ststuss = true;
        valueErr = document.getElementsByClassName("err_discount_amount");
        valueErr[0].innerText = "Should be greater than 0";
      } else if (isNaN(discount_amount)) {
        valueErr = document.getElementsByClassName("err_discount_amount");
        valueErr[0].innerText = "Amount Should be Numeric";
      }
    }

    if (Vendors.couponValue <= 0) {
      ststuss = true;
      valueErr = document.getElementsByClassName("err_couponValue");
      valueErr[0].innerText = "Should be greater than 0";
    }

    if (!discount) {
      ststuss = true;
      valueErr = document.getElementsByClassName("err_discount");
      valueErr[0].innerText = "This Field is Required";
    }

    if (!start_date) {
      ststuss = true;
      valueErr = document.getElementsByClassName("err_start_date");
      valueErr[0].innerText = "This Field is Required";
    }
    if (!end_date) {
      ststuss = true;
      valueErr = document.getElementsByClassName("err_end_date");
      valueErr[0].innerText = "This Field is Required";
    }
    if (!coupon_code) {
      ststuss = true;
      valueErr = document.getElementsByClassName("err_coupon_code");
      valueErr[0].innerText = "This Field is Required";
    }

    if (couponForm.cupon === "value") {
      if (!couponValue) {
        valueErr = document.getElementsByClassName("err_couponValue");
        valueErr[0].innerText = "This Field is Required";
      }
      
      data.append("couponValue", couponValue);
      data.append("name", name);
      data.append("description", description);
      data.append("image", Image);
      data.append("start_date", start_date);
      data.append("end_date", end_date);
      data.append("tc", terms);
      data.append("coupon_code", coupon_code);
      data.append("usageLimit", usage_limit);
      data.append("discountType", "couponValue");
      data.append("discountAmount", discount_amount);
      data.append("discountPercentage", discount_percentage);
      data.append("discount_upto", discount_upto);
      data.append("status", true);
      data.append("catelogviewstatus", true);
      data.append("product_id", []);
      data.append("ProductCategoryType", []);
      data.append("category_id", []);
    } else if (couponForm.cupon === "product") {
      if (!selectednewproducts1) {
        valueErr = document.getElementsByClassName("err_selectednewproducts");
        valueErr[0].innerText = "This Field is Required";
      }
      data.append("couponValue", couponValue);
      data.append("discountLocation", "product");
      data.append("name", name);
      data.append("description", description);
      data.append("image", Image);
      data.append("start_date", start_date);
      data.append("end_date", end_date);
      data.append("tc", terms);
      data.append("coupon_code", coupon_code);
      data.append("usageLimit", usage_limit);
      data.append("discountType", "ProductCategory");
      data.append("discountAmount", discount_amount);
      data.append("discountPercentage", discount_percentage);
      data.append("discount_upto", discount_upto);
      data.append("status", true);
      data.append("product_id", JSON.stringify(selectednewproducts1));
      data.append("ProductCategoryType", "product");
      data.append("category_id", []);
    } else {
      if (!related_category) {
        valueErr = document.getElementsByClassName("err_related_category");
        valueErr[0].innerText = "This Field is Required";
      }
      data.append("couponValue", couponValue);
      data.append("name", name);
      data.append("description", description);
      data.append("image", Image);
      data.append("start_date", start_date);
      data.append("end_date", end_date);
      data.append("tc", terms);
      data.append("coupon_code", coupon_code);
      data.append("usageLimit", usage_limit);
      data.append("discountType", "ProductCategory");
      data.append("discountAmount", discount_amount);
      data.append("discountPercentage", discount_percentage);
      data.append("discount_upto", discount_upto);
      data.append("status", true);
      data.append("product_id", []);
      data.append("ProductCategoryType", "category");
      data.append("category_id", JSON.stringify(related_category));
    }
    // console.log(data)
    if (name && start_date && end_date && coupon_code && ststuss === false) {
      setFullPageLoading(true)
       axiosInstance.post('/admin/coupon_master',data).then((res) => {
          if (res.status === 200 || res.status === 201) {
            swal({
              title: "Success",
              text: "Coupon Added Successfully !",
              icon: "success",
              successMode: true,
            });
            window.location.reload();
          } else {
            if (res.data.status == "error") {
              valueErr = document.getElementsByClassName("err_name");
              valueErr[0].innerText = res.data.result[0].product_name;
            } else if (res.data.message == "error") {
              alert("Coupon Code Already Exist");
            } else {
              swal({
                title: "Error",
                text: "Error",
                icon: "warning",
                successMode: false,
              });
            }
          }
        })
        .catch((error) => {
          console.log(error);
        });
    }
  }
const formHandler12 = (ev)=> {
  setfree_product_id(ev.target.value)
  }
  const formHandler = (ev)=> {
    setCouponForm((prevObject) => ({
      ...prevObject, 
      [ev.target.name]: ev.target.value , 
    }));
  }
  const handlePageChange = async (page,count)=>{
    let perrpage = count ? count : PerPage
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Coupons = await axiosInstance.post('/admin/getAll/coupon_master',{...search,limit:page*perrpage,skip:(page -1)*perrpage})
    setCoupons(Coupons.data.data)
    setTotalItemsCount(Coupons.data.count)
    setFullPageLoading(false)
  }
  const GetAllVendors = async ()=>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Vendors = await axiosInstance.post('/admin/vendor/GetAllForDropdown')
    setVendors(Vendors.data.data)
  }
  const downloadSheet = async () => {
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    try {
      const response = await axiosInstance.post(`/admin/downloadCoupons`,{...search});
      if (response && response.data) {
        const blob = new Blob([response.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = "Coupons.csv";
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        swal({
          title: "Coupons sheet downloaded, successfully",
          text: "Check the download/selected folder",
          icon: "success",
          timer:3000
        })
      } else {
        swal("No CSV data found in the response");
      }
    } catch (error) {
      console.error('Error downloading file:', error);
     
      swal({
        title: "Error downloading file",
        text: error.message, // Display the specific error message
        icon: "warning",
        dangerMode: true,
        timer:3000
      });
    }
  }; 

  const editDriver = async(id)=>{
    setFullPageLoading(true)
    var data = new FormData();
    data.append("name", id.name);
    data.append("coupon_code", id.coupon_code);
    data.append("usageLimit", id.usageLimit);
    data.append("start_date", id.start_date);
    data.append("end_date", id.end_date);
    data.append("_id", id._id);
    data.append("status", false);
   await axiosInstance.post('/admin/update/coupon_master',data)
   handlePageChange(activePage)
  }

  return (
    
    <>
    {
      permissions.includes('viewCouponList') &&
      <div className="page-content">
      <div className="common-table-wrap">
        <div className="header-row flora-row-common">
          <div className="heading-left-content">
            <h1>Coupons : ({!fullPageLoading ? totalItemsCount : 'loading...'})</h1>
          </div>
          {
            permissions.includes('addNewCoupon') &&
          <div className="heading-right-content">
            <button onClick={()=>setShowadd(true)} className="fill-button">Add Coupon</button>
          </div> 
          }
        </div>
          <div className="table-filter">
           
          </div>
          <div className="table-data scroll-x-common-desktop-view">
          {fullPageLoading ? 
          <Loader/> :
          <>
             <form onSubmit={(e) => {
      e.preventDefault(); 
      handlePageChange(1); 
    }}>  
            <table className="common-table filter-top-first-row" cellPadding="0" cellSpacing="0" align="left" width="100%">
              <thead>
                <tr>
                <th scope="col">Coupon Name</th>
                <th scope="col">Start Date</th>
                <th scope="col">End Date</th>
                <th scope="col">Coupon code</th>
                <th scope="col">Coupon Type</th>
                <th scope="col">Discount On</th>
                <th scope="col">Discount</th>
                <th scope="col">Usage Limit</th>
                <th scope="col">Used count</th>

                <th scope="col">Status</th>
                <th scope="col"></th>
                {/* <th scope="col">Action</th> */}
                </tr>
              </thead> 
              <tbody>
              <tr>
              
              <td><div className="form-group"><input type="text" placeholder="Coupon Name" onChange={(e)=>{
                setSearch({...search,name:e.target.value})
              }}/></div></td>
            
            <td><div className="form-group"><input type="date" onChange={(e)=>{
                setSearch({...search,startDate:e.target.value})
              }}/></div></td>
              <td><div className="form-group"><input type="date" onChange={(e)=>{
                setSearch({...search,endDate:e.target.value})
              }}/></div></td>
              <td><div className="form-group"><input type="text" placeholder="Coupon code" onChange={(e)=>{
                setSearch({...search,coupon_code:e.target.value})
              }}/></div></td>
              <td></td>
              <td></td><td></td>
              <td></td>
              <td></td>
            <td> <div className="form-group">
                <select onChange={(e)=>{
                  setSearch({
                    ...search,status:e.target.value == "true" ? true  : e.target.value == "false" ? false : null
                  })
                }}> 
                  <option value={null}>Status</option>
                  <option value="true">Active</option>
                  <option value="false">In-Active</option>
                </select>
              </div>
              
             
</td>
<td>
  <div className="form-group">
    <button className="flora-search-btn"  onClick={()=>handlePageChange(1)}><i className="fa-solid fa-magnifying-glass"></i></button>
    <button type="button" className="flora-reload-btn" onClick={()=>router.reload()}><i className="fa-solid fa-rotate-right"></i></button>
    <div className="head-download-btn"><button type="button"  className="fill-button"  onClick={()=>downloadSheet()}>Download</button></div>
  </div>
</td>
              </tr>
                
              {Coupons?.length > 0 && Coupons.map((cur)=>{
                console.log(cur)
                return (
              <tr>
                <td data-label="Coupon Name">{cur.name}</td>
                <td  data-label="Start Date"><Moment format="DD/MM/YYYY">{cur.start_date}</Moment>  </td>
                <td  data-label="End Date"><Moment format="DD/MM/YYYY">{cur.end_date}</Moment>  </td>
                <td  data-label="Coupon code">{cur.coupon_code}  </td>
                <td  data-label="Coupon Type">{cur.discountType=='couponValue'? 'Value': (cur.discountType=='ProductCategory' && cur.ProductCategoryType=='product')? 'Product': (cur.discountType=='ProductCategory' && cur.ProductCategoryType=='category') ? 'Category':''}  </td>
                <td  data-label="Discount On">{cur?.couponValue ? "Above Rs - " + cur?.couponValue : cur?.categoryDetail.length > 0 ? " Category ( " + cur?.categoryDetail.map((cc)=>cc.category_id.category_name).join(', ') + " )" : cur.productDetail.length > 0 ? "Products ( " + cur.productDetail.map((ccc)=>ccc.product_id?.product_name).join(', ') + " )" : ""}  </td>
                <td  data-label="Discount">{cur.discountAmount ? "Fixed Amount Rs - " + cur.discountAmount : cur.discountPercentage ? cur.discountPercentage + "% "+ (cur.discount_upto ? "upto " + cur.discount_upto : ""): cur.discountProduct ? "Product ( " + cur.discountProduct?.product_name + " )" : ""}  </td>
                <td  data-label="Usage Limit">{cur.usageLimit}  </td>
                <td  data-label="Used count">{cur.couponNoOfUsed}  </td>

                <td data-label="Status">
                  {
                    permissions.includes('deactivateCoupon') ? cur.status ? <Switch checked={cur.status}  onChange = {()=>editDriver(cur)}
                    disabled={false}
                     height={30}
                     width={60}
                     id="normal-switch"
                   /> : "InActive"
                   :
                   cur.status ? "Active" : "InActive"
                  }
                  

                </td>
                <td data-label="Action">
                  <TableActionsMenu
                    actions={[
                      {
                        label: 'Edit',
                        icon: 'fas fa-edit',
                        onClick: () => {
                          setShowadd(true)
                          setEdit(cur._id)
                        }
                      }
                    ]}
                  />
                </td>
              </tr>
                )
              })}
              
              </tbody>
            </table>
            </form>
            {Coupons?.length == 0 && <h2 className="no-data-table">No record found</h2>}
            </>
            }
            </div>
          </div>
          <h6 className="bottom-pagination">Per Page</h6>
          <select className="bottom-number-pagination" value={PerPage} onChange={(e)=>{
            setPerPage(e.target.value)
            setTimeout(()=>{
            handlePageChange(1, e.target.value)
            },500)
            }}>
            <option value='20'>20</option>
          
            <option value='50'>50</option>
            <option value='100'>100</option>
              <option value='200'>200</option>
              <option value='500'>500</option>
              <option value='1000'>1000</option>
          </select>
          {totalItemsCount > 0 &&
          <Pagination
                  hideNavigation
                  activePage={activePage}
                  itemsCountPerPage={PerPage}
                  totalItemsCount={totalItemsCount}
                  onChange={handlePageChange}
                />}
        </div>
    }
        <Modal show={showwadd} className="pincode-popup-bx expert_assistance_modal" onHide={()=>{
          setShowadd(false)
        }}>
        <Modal.Dialog>
          <Modal.Header closeButton>
            <Modal.Title>Add Coupon</Modal.Title>
          </Modal.Header>
          <Modal.Body>
          <div role="dialog">
                    <div className="modal-dialog coupon_popup popup-arrow-select admin-form-stylewrp form">
                      <div className="modal-content default_form_design">
                     
                        <div className="form-group">
                          <div className="modal-left-bx">
                            <p>
                              Coupon Type <span className="asterisk">*</span>
                            </p>
                          </div>
                          <div className="modal-right-bx input-flora-radio">
                            <input type="radio" name="cupon" value="value" onChange={formHandler} />
                            <span className="flora-radio-custom"></span>
                            <span className="radio-heading">Value</span>
                          </div>
                          <div className="modal-right-bx input-flora-radio">
                            <input type="radio" name="cupon" value="product" onChange={formHandler} />
                            <span className="flora-radio-custom"></span>
                            <span className="radio-heading">Product</span>
                          </div>
                          <div className="modal-right-bx input-flora-radio">
                            <input type="radio" name="cupon" value="category" onChange={formHandler} />
                            <span className="flora-radio-custom"></span>
                            <span className="radio-heading">Category</span>
                          </div>
                        </div>
                        {couponForm.cupon === "value" ? (
                          <div className="modal-form-bx btn_text">
                            <form className="add_coupon">
                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Minimum order value <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="number"
                                    name="couponValue"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Minimum order value"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_couponValue"></span>
                                </div>
                              </div>

                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Coupon Name <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="text"
                                    name="name"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Coupon Name"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_name"></span>
                                </div>
                              </div>

                          

                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Start date <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                  <input className="coupon-date" type="date" name="start_date" onChange={onChange}/>
                                  
                                  <span className="err err_start_date"></span>
                                </div>
                              </div>
                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    End Date <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <input className="coupon-date" type="date" name="end_date" onChange={onChange1}/>
                               
                                <span className="err err_end_date"></span>
                              </div>

                             

                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Coupon Code
                                    <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="text"
                                    name="coupon_code"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Coupon Code"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_coupon_code"></span>
                                </div>
                              </div>

                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>Usage Limit</p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="number"
                                    name="usage_limit"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Usage Limit"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_usage_limit"></span>
                                </div>
                              </div>

                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Select Discount Type <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                  <select name="discount" className="form-control" onChange ={(e)=>setdiscountType(e.target.value)}>
                                    <option value="">Select Discount Type</option>
                                    <option value="Percentage">Percentage</option>
                                    <option value="Fixed Amount">Fixed Amount</option>
                                    <option value="product">Product</option>
                                  </select>
                                  <span className="err err_discount"></span>
                                </div>
                              </div>

                              {discountType === "Percentage" ? (
                                <>
                                  <div className="form-group">
                                    <div className="modal-left-bx">
                                      <p>
                                        Discount Percentage <span className="asterisk">*</span>
                                      </p>
                                    </div>
                                    <div className="modal-right-bx">
                                      <input
                                        type="number"
                                        autoComplete="off"
                                        name="discount_percentage"
                                        className="form-control"
                                        placeholder="Enter Discount Percentage"
                                        onChange={formHandler}
                                      />
                                      <span className="err err_discount_percentage"></span>
                                    </div>
                                  </div>

                                  <div className="form-group">
                                    <div className="modal-left-bx">
                                      <p>Discount up-to </p>
                                    </div>
                                    <div className="modal-right-bx">
                                      <input
                                        type="text"
                                        autoComplete="off"
                                        name="discount_upto"
                                        className="form-control"
                                        placeholder="Enter Discount up-to"
                                        onChange={formHandler}
                                      />
                                      <span className="err err_discount_upto"></span>
                                    </div>
                                  </div>
                                </>
                              ) : (
                                ""
                              )}
                              {discountType === "Fixed Amount" ? (
                                <div className="form-group">
                                  <div className="modal-left-bx">
                                    <p>
                                      Discount Amount <span className="asterisk">*</span>
                                    </p>
                                  </div>
                                  <div className="modal-right-bx">
                                    <input
                                      type="number"
                                      autoComplete="off"
                                      name="discount_amount"
                                      className="form-control"
                                      placeholder="Enter Discount Amount"
                                      onChange={formHandler}
                                    />
                                    <span className="err err_discount_amount"></span>
                                  </div>
                                </div>
                              ) : (
                                ""
                              )}

                              {discountType === "product" ? (
                                <>
                                  <div className="form-group">
                                    <div className="modal-left-bx">
                                      <p>
                                        Product <span className="asterisk">*</span>
                                      </p>
                                    </div>
                                    <div className="modal-right-bx">
                                      <select autoComplete="off" name="free_product_id" className="form-control" onChange={formHandler12}>
                                        <option value="">Select Product</option>
                                        {activeproduct && activeproduct.length > 0
                                          ? activeproduct.map((item, index) => (
                                              <option value={item.value} key={index}>
                                                {item.label}
                                              </option>
                                            ))
                                          : ""}
                                      </select>
                                      <span className="err err_discount_amount"></span>
                                    </div>
                                  </div>
                                </>
                              ) : (
                                ""
                              )}

                              {/* <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>Status</p>
                                </div>
                                <div className="modal-right-bx">
                                  <Switch onChange={handleChangeStatus} checked={status} id="normal-switch" />
                                </div>
                              </div>

                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>Front-end View Status</p>
                                </div>
                                <div className="modal-right-bx">
                                  <Switch onChange={handleChangecatelogviewstatus} checked={catelogviewstatus} id="normal-switch" />
                                </div>
                              </div> */}

                              <div className="modal-bottom">
                                <button type="button" className="fill-button" onClick={callAdd}>
                                  Save
                                </button>
                              </div>
                            </form>
                          </div>
                        ) : (
                          ""
                        )}
                        {couponForm.cupon === "product" ? (
                          <div className="modal-form-bx btn_text">
                            <form className="add_coupon">
                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Products <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                  <Select
                                    defaultValue={[]}
                                    isMulti
                                    name="related_product"
                                    onChange={(pro)=>setselectednewproducts(pro)}
                                    options={activeproduct}
                                    className="basic-multi-select"
                                    classNamePrefix="select"
                                  />
                                  <span className="err err_selectednewproducts"></span>
                                </div>
                              </div>
                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Coupon Name <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="text"
                                    name="name"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Coupon Name"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_name"></span>
                                </div>
                              </div>
                              {/* <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>Description</p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="textarea"
                                    name="description"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Description"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_description"></span>
                                </div>
                              </div>
                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>Image</p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="file"
                                    name="Image"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Description"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_Image"></span>
                                </div>
                              </div> */}
                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Start date <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                <input className="coupon-date" type="date" name="start_date" onChange={onChange}/>
                                  <span className="err err_start_date"></span>
                                </div>
                              </div>
                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    End Date <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <input className="coupon-date" type="date" name="end_date" onChange={onChange1}/>

                                {/* <DateTimePicker
                                  onChange={onChange1}
                                  minDate={start_date}
                                  value={end_date}
                                  // dateFormat="DD-MM-YYYY"
                                  name="end_date"
                                /> */}
                                <span className="err err_end_date"></span>
                              </div>
                              {/* <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>Terms & Condition</p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="textarea"
                                    name="terms"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Terms & Condition"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_terms"></span>
                                </div>
                              </div> */}
                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Coupon Code
                                    <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="text"
                                    name="coupon_code"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Coupon Code"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_coupon_code"></span>
                                </div>
                              </div>
                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>Usage Limit</p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="number"
                                    name="usage_limit"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Usage Limit"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_usage_limit"></span>
                                </div>
                              </div>
                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Select Discount Type <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                  <select autoComplete="off" name="discount" className="form-control" onChange ={(e)=>setdiscountType(e.target.value)}>
                                    <option value="">Select Discount Type</option>
                                    <option value="Percentage">Percentage</option>
                                    <option value="Fixed Amount">Fixed Amount</option>
                                    <option value="product">Product</option>
                                  </select>
                                  <span className="err err_discount"></span>
                                </div>
                              </div>
                              {discountType === "Percentage" ? (
                                <>
                                  <div className="form-group">
                                    <div className="modal-left-bx">
                                      <p>
                                        Discount Percentage <span className="asterisk">*</span>
                                      </p>
                                    </div>
                                    <div className="modal-right-bx">
                                      <input
                                        type="number"
                                        autoComplete="off"
                                        name="discount_percentage"
                                        className="form-control"
                                        placeholder="Enter Discount Percentage"
                                        onChange={formHandler}
                                      />
                                      <span className="err err_discount_percentage"></span>
                                    </div>
                                  </div>

                                  <div className="form-group">
                                    <div className="modal-left-bx">
                                      <p>Discount up-to {/* <span className="asterisk">*</span> */}</p>
                                    </div>
                                    <div className="modal-right-bx">
                                      <input
                                        type="text"
                                        autoComplete="off"
                                        name="discount_upto"
                                        className="form-control"
                                        placeholder="Enter Discount up-to"
                                        onChange={formHandler}
                                      />
                                      <span className="err err_discount_upto"></span>
                                    </div>
                                  </div>
                                </>
                              ) : (
                                ""
                              )}
                              {discountType === "Fixed Amount" ? (
                                <div className="form-group">
                                  <div className="modal-left-bx">
                                    <p>
                                      Discount Amount <span className="asterisk">*</span>
                                    </p>
                                  </div>
                                  <div className="modal-right-bx">
                                    <input
                                      type="text"
                                      autoComplete="off"
                                      name="discount_amount"
                                      className="form-control"
                                      placeholder="Enter Discount Amount"
                                      onChange={formHandler}
                                    />
                                    <span className="err err_discount_amount"></span>
                                  </div>
                                </div>
                              ) : (
                                ""
                              )}
                              {discountType === "product" ? (
                                 <>
                                  <div className="form-group">
                                    <div className="modal-left-bx">
                                      <p>
                                        Product <span className="asterisk">*</span>
                                      </p>
                                    </div>
                                    <div className="modal-right-bx">
                                      <select autoComplete="off" name="free_product_id" className="form-control" onChange={formHandler12}>
                                        <option value="">Select Product</option>
                                        {activeproduct && activeproduct.length > 0
                                          ? activeproduct.map((item, index) => (
                                              <option value={item.value} key={index}>
                                                {item.label}
                                              </option>
                                            ))
                                          : ""}
                                      </select>
                                      <span className="err err_discount_amount"></span>
                                    </div>
                                  </div>
                                </>
                              ) : (
                                ""
                              )}
                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>Status</p>
                                </div>
                                <div className="modal-right-bx">
                                  <Switch onChange={handleChangeStatus} checked={status} id="normal-switch" />
                                </div>
                              </div>
                              <div className="modal-bottom">
                                <button type="button" className="fill-button" onClick={callAdd}>
                                  Save
                                </button>
                              </div>
                            </form>
                          </div>
                        ) : (
                          ""
                        )}
                        {couponForm.cupon === "category" ? (
                          <div className="modal-form-bx btn_text">
                            <form className="add_coupon">
                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Category <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                  <Select
                                    defaultValue={[]}
                                    isMulti
                                    name="related_category"
                                    onChange={(cat)=>setrelated_category(cat.map((cc)=>cc.value ))}
                                    options={maincategory}
                                    className="basic-multi-select"
                                    classNamePrefix="select"
                                  />
                                  <span className="err err_related_category"></span>
                                </div>
                              </div>

                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Coupon Name <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="text"
                                    name="name"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Coupon Name"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_name"></span>
                                </div>
                              </div>

                              {/* <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>Description</p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="textarea"
                                    name="description"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Description"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_description"></span>
                                </div>
                              </div>

                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>Image</p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="file"
                                    name="Image"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Description"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_Image"></span>
                                </div>
                              </div> */}

                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Start date <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                <input className="coupon-date" type="date" name="start_date" onChange={onChange}/>
                                  <span className="err err_start_date"></span>
                                </div>
                              </div>
                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    End Date <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <input className="coupon-date" type="date" name="end_date" onChange={onChange1}/>

                                {/* <DateTimePicker
                                  onChange={onChange1}
                                  minDate={start_date}
                                  value={end_date}
                                   name="end_date"
                                /> */}
                                <span className="err err_end_date"></span>
                              </div>

                              {/* <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>Terms & Condition</p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="textarea"
                                    name="terms"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Terms & Condition"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_terms"></span>
                                </div>
                              </div> */}

                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Coupon Code
                                    <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="text"
                                    name="coupon_code"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Coupon Code"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_coupon_code"></span>
                                </div>
                              </div>

                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>Usage Limit</p>
                                </div>
                                <div className="modal-right-bx">
                                  <input
                                    type="number"
                                    name="usage_limit"
                                    className="form-control"
                                    autoComplete="off"
                                    placeholder="Enter Usage Limit"
                                    onChange={formHandler}
                                  />
                                  <span className="err err_usage_limit"></span>
                                </div>
                              </div>

                                                          <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>
                                    Select Discount Type <span className="asterisk">*</span>
                                  </p>
                                </div>
                                <div className="modal-right-bx">
                                  <select autoComplete="off" name="discount" className="form-control" onChange ={(e)=>setdiscountType(e.target.value)}>
                                    <option value="">Select Discount Type</option>
                                    <option value="Percentage">Percentage</option>
                                    <option value="Fixed Amount">Fixed Amount</option>
                                    <option value="product">Product</option>
                                  </select>
                                  <span className="err err_discount"></span>
                                </div>
                              </div>

                              {discountType === "Percentage" ? (
                                <>
                                  <div className="form-group">
                                    <div className="modal-left-bx">
                                      <p>
                                        Discount Percentage <span className="asterisk">*</span>
                                      </p>
                                    </div>
                                    <div className="modal-right-bx">
                                      <input
                                        type="number"
                                        autoComplete="off"
                                        name="discount_percentage"
                                        className="form-control"
                                        placeholder="Enter Discount Percentage"
                                        onChange={formHandler}
                                      />
                                      <span className="err err_discount_percentage"></span>
                                    </div>
                                  </div>

                                  <div className="form-group">
                                    <div className="modal-left-bx">
                                      <p>Discount up-to {/* <span className="asterisk">*</span> */}</p>
                                    </div>
                                    <div className="modal-right-bx">
                                      <input
                                        type="text"
                                        autoComplete="off"
                                        name="discount_upto"
                                        className="form-control"
                                        placeholder="Enter Discount up-to"
                                        onChange={formHandler}
                                      />
                                      <span className="err err_discount_upto"></span>
                                    </div>
                                  </div>
                                </>
                              ) : (
                                ""
                              )}
                              {discountType === "Fixed Amount" ? (
                                <div className="form-group">
                                  <div className="modal-left-bx">
                                    <p>
                                      Discount Amount <span className="asterisk">*</span>
                                    </p>
                                  </div>
                                  <div className="modal-right-bx">
                                    <input
                                      type="text"
                                      autoComplete="off"
                                      name="discount_amount"
                                      className="form-control"
                                      placeholder="Enter Discount Amount"
                                      onChange={formHandler}
                                    />
                                    <span className="err err_discount_amount"></span>
                                  </div>
                                </div>
                              ) : (
                                ""
                              )}

                         {discountType === "product" ? (
                                <>
                                

                                  <div className="form-group">
                                    <div className="modal-left-bx">
                                      <p>
                                        Product <span className="asterisk">*</span>
                                      </p>
                                    </div>
                                    <div className="modal-right-bx">
                                      <select autoComplete="off" name="free_product_id" className="form-control" onChange={formHandler12}>
                                        <option value="">Select Product</option>
                                        {activeproduct && activeproduct.length > 0
                                          ? activeproduct.map((item, index) => (
                                              <option value={item.value} key={index}>
                                                {item.label}
                                              </option>
                                            ))
                                          : ""}
                                      </select>
                                      <span className="err err_discount_amount"></span>
                                    </div>
                                  </div>
                                </>
                              ) : (
                                ""
                              )}

                              <div className="form-group">
                                <div className="modal-left-bx">
                                  <p>Status</p>
                                </div>
                                <div className="modal-right-bx">
                                  <Switch onChange={handleChangeStatus} checked={status} id="normal-switch" />
                                </div>
                              </div>
                              <div className="modal-bottom">
                                <button type="button" className="fill-button" onClick={callAdd}>
                                  Save
                                </button>
                              </div>
                            </form>
                          </div>
                        ) : (
                          ""
                        )}
                      </div>
                    </div>
                  </div>
          </Modal.Body>
        </Modal.Dialog>
      </Modal>
        <footer></footer>
 </>
    

   
  )
} 
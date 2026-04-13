import React, { useEffect, useState } from 'react';
import Select from "react-select";
import swal from "sweetalert";
import cookie from 'js-cookie';
import { CKEditor } from 'ckeditor4-react';
import { useRouter } from 'next/router';
import axiosInstance from '@/axiosConfig';
import Cookies from 'js-cookie';
import Head from 'next/head';
import Loading from 'react-loading';
import Loader from '@/components/loader';
function CategoryTree({ categories,Ids ,setIds, setSelectedCat, selectedCat }) {
  let arr = [...selectedCat]
  let ontoggleCat = (id, checked)=>{
    if(!checked){
      arr = arr.filter((cc)=>cc!=id)
    } else{
      arr = [...arr,id]
    }
  }
  let setChildCat = (cat, checked)=>{
    ontoggleCat(cat._id, checked)
    
   if(cat.children){
    for(let i of Object.values(cat.children)){
      setChildCat(i, checked)
    }
   }
  }
  return (
    <>
    <ul>
      {categories.map((category) => {
        let cat = category
        if(Object.keys(category).length == 1){
          cat = category[Object.keys(category)[0]]
        }
        return (
          <>
          
          <li key={cat._id}>
            <input type="checkbox" className='ckeckbox' checked={selectedCat.includes(cat._id)} onClick={(e)=>{
              console.log(cat)
              setChildCat(cat, e.target.checked)
              setTimeout(() => {
                setSelectedCat(arr)
              }, 1000);
              
              // if(selectedCat.includes(cat._id)){
              //   setSelectedCat(selectedCat.filter((cc)=>cc!=cat._id))
              // } else{
              //   setSelectedCat([...selectedCat,cat._id])
              // }
            }}/>
                <a onClick={(e)=>e.preventDefault()}>{cat.category_name}</a>
                {cat.children &&
                <div className={Ids.includes(cat._id) ? 'showbottomlist' : ''}
                              onClick={() => {
                                if(Ids.includes(cat._id)){
                                  setIds(Ids.filter((cc)=>cc!=cat._id))
                                } else{
                                  setIds([...Ids,cat._id])
                                }
                              }}
                            >
                              {Ids.includes(cat._id) ? '-' : '+'}
                            </div>}
          {(cat.children && Ids.includes(cat._id)) && (
            <CategoryTree categories={Object.values(cat.children)} Ids={Ids} setIds={setIds} selectedCat={selectedCat} setSelectedCat={setSelectedCat}/>
          )}
        </li>
          </>
        )
        
          })}
          {/* <li className="category_addmore">add more</li> */}
    </ul>

    </>
  );
}
function Addproduct() {
  const [loading, setloading]= useState(false)
  const [ActiveTab, setActiveTab]= useState("info")
  const[categoryList, setCategoryList]= useState([]);
  const[TaxList, setTaxList]= useState([]);
  const[ActiveProducts, setActiveProducts]= useState([]);
  const[Vendors, setVendors]= useState([]);
  const[SelectedVendors, setSelectedVendors]= useState([]);
  const[crossSellProduct, setcrossSellProduct]= useState([]);
  const[upSellProduct, setupSellProduct]= useState([]);
  const[relatedProduct, setrelatedProduct]= useState([]);
  const[GroupPro, setGroupPro]= useState([]);
 
  const[Ids, setIds]=useState([])
  let [product, setProduct]= useState({product_type:"simple"})
  const [productType, setProductType] = useState(''); 
  const[selectedCat, setSelectedCat]= useState([]);
  const[units, setUnits]= useState([]);
  const [OccasionPrice, setOccasionPrice] = useState([]);
  const[label, setlabel]= useState({});
  const[product_name, setproduct_name]= useState('');
  const[vendorPrice, setvendorPrice]= useState('');
  const[sellingPrice, setsellingPrice]= useState('');
  const[mrp, setmrp]= useState('');
  const[measurement, setmeasurement]= useState('64ffe9bba01e91e0ad425431');
  const[long_discription, setlong_discription]= useState('');
  const[short_discription, setshort_discription]= useState('');
  const[vendor_discription, setvendor_discription]= useState('');
  const[productSpecification, setproductSpecification]= useState('');
  const[slug, setslug]= useState('');
 
  const[disclimar, setdisclimar]= useState('');
  
  const[tax, settax]= useState('');
  const[hsn, sethsn]= useState('');
  const[sku, setsku]= useState('');
const[Attributes, setAttributes]= useState();
  const[SelectedAttributes, setSelectedAttributes]= useState([]);
  const[AddedAttributes, setAddedAttributes]= useState([]);
  const[manageInventory, setmanageInventory]= useState(false);
  const[continueSellingEvenOutofStock, setcontinueSellingEvenOutofStock]= useState(false);
  const[midNightDelivery, setmidNightDelivery]= useState(false);
  const[standardDelivery, setstandardDelivery]= useState(false);
  const[fixedTimeDelivery, setfixedTimeDelivery]= useState(false);
  const[productThreshold, setproductThreshold]= useState(false);
  const[meta_keyword, setmeta_keyword]= useState(false);
  const[ogContent, setogContent]= useState("");
  const[meta_discription, setmeta_discription]= useState(false);
  const[meta_title, setmeta_title]= useState(false);


  const[product_type, setproduct_type]= useState('simple');
  const[productLabel, setProductLabel] = useState([
    {
      label:'Select a Label',
      value:''
    },
    {label:'Best Seller',
     value:'BestSeller'},
     {label:'New',
     value:'New'

     },
     {
      label:'Sale',
      value:'Sale'
     }
  ])
  const [errors, setErrors] = useState({
    productName: '',
    hsn: '',
    sku: '',
    tax: '',
    short_discription:'',
    vendor_discription:'',
    disclimar:'',

  });
const [slaLowerLimit, setSlaLowerLimit]=useState("")
const [slaUpperLimit, setSlaUpperLimit]=useState("")
const [willBeDeliveredBy, setWillBeDeliveredBy]=useState("")
const [ productNature, setproductNature] = useState("")
  const router = useRouter();
  const getAllCategories = async () => {
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Cat = await axiosInstance.get('/admin/product_category');
    setCategoryList(Cat.data.data[0])
  };

  // const getAllMeasurementUnitForDropDown= async () =>{
  //   axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  //   const Units = await axiosInstance.get('admin/GetAllActiveUnitMeasurement');
  //   console.log("UNITS", Units.data.data);
  //   const unitArr= Units.data.data.map((u)=>({
  //     value:u._id,
  //     label:u.name
  //   }))
  //   setUnits([...unitArr])
  // }
  const getAllTaxes= async () =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Units = await axiosInstance.get('/admin/getTax/active');
    setTaxList(Units.data.data.map((cur)=>{
      return {
        value:cur?._id,
        label:cur?.name
      }
    }))
  }
  const getAllActiveProducts= async () =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Products = await axiosInstance.post('/productfi/getAllActive');
    setActiveProducts(Products.data.data.map((cur)=>{
      return {
        value:cur?._id,
        label:cur?.product_name
      }
    }))
  }
  // Helper function to capitalize the first letter of a string
  const capitalizeFirstLetter = (string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }
  const getAllVendors= async () =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Vendorr = await axiosInstance.post('/admin/vendor/GetAllActive',{limit:1000,skip:0});
    setVendors(Vendorr.data.data.map((cur)=>{
      return {
        value:cur?._id,
        label:cur?.business_name
      }
    }))
  }
const getAttributes= async () =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const attt = await axiosInstance.post('/admin/attributes/getAllActive',{});
    setAttributes(attt.data.data.map((cur)=>{
      return { ...cur, label:cur.name, value:cur.name}
    }))
  }
 
  useEffect(()=>{
    getAllCategories()
    // getAllMeasurementUnitForDropDown()
    getAllTaxes()
    getAllActiveProducts()
    getAllVendors()
getAttributes()
  },[])
 





  const addProductApi= async () =>{
    console.log("hello")
    try{

      let isValid = true;
       const newErrors = {
        productName: product_name ? '' : 'Product name is required.',
        hsn: hsn ? '' : 'HSN code is required.',
        sku: sku ? '' : 'SKU code is required.',
        tax: tax ? '' : 'Tax is required.',
        short_discription: short_discription ? '' : 'Description is required,',
        // vendor_discription: vendor_discription ? '' : 'Vendor description is required.',
        // long_discription: long_discription ? '' : 'Delivery Information is required.',
        // disclimar:disclimar? '' : 'Care instruction is required',
        priceCheck: vendorPrice > sellingPrice * 0.48 
? "A product's vendor price cannot exceed 48% of selling price" 
: '' ,
priceCheckForConf: AddedAttributes.some(
(item) => 0.48* item.selling_price < item.vendor_price 
)
? "At least one variant's selling price is less than or equal to 48% of its vendor price."
: '',

        };

      setErrors(newErrors);

  isValid = Object.values(newErrors).every((error) => error === '');
console.log("HHHHHHHHHHHHHHHHHHHHHHHHH", newErrors)
  
  if (!isValid) {
    swal(Object.values(newErrors).join(''))
    return;
  }
      let requestData= new FormData();
      requestData.append("product_name",product_name );
      requestData.append("slug",slug );
      requestData.append("admin_id",Cookies.get('adminID') );
      requestData.append("TypeOfProduct",product_type );
      requestData.append("unitMeasurement",measurement );
      requestData.append("product_categories",JSON.stringify(selectedCat) );
      requestData.append("longDesc",long_discription );
      requestData.append("shortDesc",short_discription );
      requestData.append("vendor_desc",vendor_discription );
      requestData.append("productSpecification",productSpecification );
      requestData.append("disclaimer", disclimar)
      requestData.append("salesTaxOutSide",tax.value );
      requestData.append("salesTaxWithIn",tax.value );
      requestData.append("hsnCode",hsn );
      requestData.append("SKUCode",sku );
      requestData.append("product_vendors",JSON.stringify(SelectedVendors.map((ven)=>ven.value)) );
      requestData.append("crossSellProduct",JSON.stringify(crossSellProduct.map((ven)=>ven.value)) );
      requestData.append("upSellProduct",JSON.stringify(upSellProduct.map((ven)=>ven.value)) );
      requestData.append("relatedProduct",JSON.stringify(relatedProduct.map((ven)=>ven.value)) );
      label.value &&  requestData.append("label",label.value );
      requestData.append("meta_title",meta_title );
      requestData.append("meta_discription",meta_discription );
      requestData.append("meta_keyword",meta_keyword );
      requestData.append("ogContent",ogContent );
      requestData.append("productThreshold", (productThreshold && !isNaN(productThreshold)) ? productThreshold : 0 );
      requestData.append("fixedTimeDelivery",fixedTimeDelivery );
      requestData.append("standardDelivery",standardDelivery );
      requestData.append("midNightDelivery",midNightDelivery );
      requestData.append("manageInventory",manageInventory );
      requestData.append("continueSellingEvenOutofStock",continueSellingEvenOutofStock );
      if(willBeDeliveredBy){
        requestData.append("willBeDeliveredBy", willBeDeliveredBy)
      }
      if(slaLowerLimit && slaUpperLimit){
        requestData.append("slaLowerLimit", slaLowerLimit)
        requestData.append("slaUpperLimit", slaUpperLimit)
      }
      if(productNature){
        requestData.append("productNature", productNature)
      }
if(product_type == 'simple'){
      for(let image in images){
        requestData.append(`image ${image}`,images[image] );
      }
} else {
        for(let image in images){
          requestData.append(`variant${image}`,images[image] );
          
        }
        requestData.append(`attribute_group`,'652e5065a1427fbe09c13a1a' );
      }
     

      let product_data = {
        selling_price:sellingPrice,
        vendor_price:vendorPrice,
        mrp:mrp,
        occations:OccasionPrice.filter((cur)=>cur.price),
        sets : GroupPro
      }
      if(product_type == 'configurable'){
      requestData.append("product_data",JSON.stringify(AddedAttributes) );
      } else {
      requestData.append("product_data",JSON.stringify(product_data) );
}

         setloading(true)
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${Cookies.get('adminToken')}`;
        let response = await axiosInstance.post("/productfi/AddOne" ,requestData);
         setloading(false)

        if(response.status == 201){
          swal("Product added")
          router.push('/product')
        }
    }
    catch(error){
      console.log("######### ", error)
      setloading(false)
      const formatValue = (value) => {
        if (typeof value === 'object' && value !== null) {
          return Object.entries(value).map(([key, val]) => `${capitalizeFirstLetter(key)}: ${val}`).join(', ');
        }
        return value;
      };
      
      const resultObject = error?.response?.data?.result;
      let ent
      if(resultObject){

        const formattedEntries = Object.entries(resultObject)?.map(([key, value]) => ` ${formatValue(value)}`).join(', ');
        ent=formattedEntries
      }
      
      swal({
        title: "Error!",
        // text: ent?ent:error,
        icon: "warning",
      });
  }
}

 
  
  const handleCategories = async (cat) =>{
  console.log("000000000", cat);
  let arr = []
          for (let i of cat){
            arr.push(i.value);
           
          }
          setSelectedCat(arr);
          setProduct({
            ...product,
            selectedCat:[...selectedCat]
          }
          )
  
  }
  
  const [images, setImages] = useState([]); // Use an array to store multiple images

  const handleDrop = (e) => {
    e.preventDefault();
    for(let file of e.dataTransfer.files){
      handleFile(file);
    }
  };

  const preventDefault = (e) => {
    e.preventDefault();
  };

  const handleFileUpload = (e) => {
    // const file = e.target.files[0];
    for(let file of e.target.files){
      handleFile(file);
    }
    // handleFile(file);
  };

  const handleFile = (file) => {
    if (file) {
      if (file.type.startsWith('image/')) {
        setImages([...images, file]);
      } else {
        alert('Please select an image file.');
      }
    }
  };

  const handleRemove = (index) => {
    const updatedImages = [...images];
    updatedImages.splice(index, 1);
    setImages(updatedImages);
  };

  const handleClearAll = () => {
    setImages([]);
  };

  return (
    <>
    <Head>
    <script src="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.js"></script>
    <link rel="stylesheet" href="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.css"/>
    </Head>
    <div className="page-content add-product-page">
      <div className="header-row flora-row-common">
        <div className="heading-left-content">
          <h1>Add Product</h1>
        </div>
        <div className="heading-right-content">
          <button className="fill-button" onClick={() => router.back()}>Back</button>
        </div>
      </div>
      <div className="top-navhead inner-page-navigation">
<ul>  
                     <li className={ActiveTab == "info" ? "top-navhead-active" :""}>
                        <a>
                          <span>Information</span>
                          </a>
                    </li>
                    <li className={ActiveTab == "catagory" ? "top-navhead-active" :""}>
                        <a>
                          <span>Categories</span>
                          </a>
                    </li>
                    <li className={ActiveTab == "seo" ? "top-navhead-active" :""}>
                        <a>
                          
                          <span>SEO</span>
                          </a>
                    </li>
                    <li className={ActiveTab == "price" ? "top-navhead-active" :""}>
                        <a>
                          <span>Prices</span>
                          </a>
                    </li>
                    <li className={ActiveTab == "attach" ? "top-navhead-active" :""}>
                        <a>
                          <span>Attach</span>
                          </a>
                    </li>
                    <li className={ActiveTab == "vendor" ? "top-navhead-active" :""}>
                        <a>
                          <span>Stores</span>
                          </a>
                    </li>
                    <li className={ActiveTab == "other" ? "top-navhead-active" :""}>
                        <a>
                          <span>Other</span>
                          </a>
                    </li>
                
</ul>

      </div>
      {loading ? <Loader/> :
      <div className="grey-form-wrp">
        <form onSubmit={(e) => {
          e.preventDefault();
          addProductApi();
        }}>
          {
            ActiveTab == "info" && 
          <div className="grey-heading-box">
            <h5 className="bottom-gap bold-text-color">Product Info</h5>
            <div className="flora-row-common">
              

<div className="flora-third-col bottom-gap">
  <div className="form-group">
    <label className="bold-text-color"> Product Name{" "}</label>
    <span className="asterisk">*</span>
    <input
      className="form-control"
      type='text'
      name='name'
      value={product_name}
      required
      placeholder='Enter Product Name'
      onChange={(e) => {
        setproduct_name(e.target.value);
        setErrors({ ...errors, productName: '' });
      }}
    />
    {errors.productName && <span className="error-message">{errors.productName}</span>}
  </div>
</div>
<div className="flora-third-col bottom-gap">
  <div className="form-group">
    <label className="bold-text-color"> Product Slug{" "}</label>
    <span className="asterisk">*</span>
    <input
      className="form-control"
      type='text'
      name='name'
      value={slug}
      required
      placeholder='Enter Product Slug'
      onChange={(e) => {
        setslug(e.target.value);
        // setErrors({ ...errors, productName: '' });
      }}
    />
    {/* {errors.productName && <span className="error-message">{errors.productName}</span>} */}
  </div>
</div>

             

              
              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> HSN Code{" "}</label>
                  <span className="asterisk">*</span>
                  <input  className="form-control" type='text' value={hsn} name='name' required placeholder='Enter HSN Name' 
                  onChange={(e)=>{
                    sethsn(e.target.value)
                    setErrors({ ...errors, hsn: '' });
                  }}
                  />
                      {errors.hsn && <span className="error-message">{errors.hsn}</span>}

                </div>
              </div>
              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> SKU Code{" "}</label>
                  <span className="asterisk">*</span>
                  <input  className="form-control" type='text' name='name' value={sku} required placeholder='Enter SKU Name' 
                  onChange={(e)=>{
                    setsku(e.target.value);
                    setErrors({ ...errors, sku: '' });
                  }}
                  />
                      {errors.sku && <span className="error-message">{errors.sku}</span>}

                </div>
              </div>
              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                   <label className="bold-text-color"> Tax</label>
                  <span className="asterisk">*</span>
                  <Select
                    className="basic-multi-select"
                    classNamePrefix="select"
                    menuPortalTarget={typeof window !== 'undefined' ? document.body : undefined}
                    required
                    name="Select Tax of product"
                    options={TaxList}
                    value={tax}
                    onChange={(e)=>{
                      settax(e)
                      setErrors({ ...errors, tax: '' });
                    }}               
                  /> 
                      {errors.tax && <span className="error-message">{errors.tax}</span>}
                
                </div>
              </div>
              
              

             

           

              <div className="flora-third-col bottom-gap ">
                <div className="form-group">
                  <label className="bold-text-color"> Product Type </label>
                  <select className='select-full-box' value={product_type} onChange={(e)=>{
                    setproduct_type(e.target.value)
                  }}>
                    <option value="simple">Simple</option>
                    {/* <option value="configurable">Configurable</option> */}
                  
                  </select>
                 
                </div>
              </div>
             
<div className="flora-third-col bottom-gap">
                <div className="form-group">
                   <label className="bold-text-color"> Product Label</label>
                  {/* <span className="asterisk">*</span> */}
                  <Select
                    className="basic-multi-select"
                    classNamePrefix="select"
                    menuPortalTarget={typeof window !== 'undefined' ? document.body : undefined}
                    name="Select Label of product"
                    options={productLabel}
                    value={label}
                    onChange={(e)=>{
                      setlabel(e)
                      setErrors({ ...errors, productLabel: '' });
                    }}                      
                  />    

                   {errors.productLabel && <span className="error-message">{errors.productLabel}</span>}             
                </div>
              </div>


              {/* <div className="flora-third-col bottom-gap ">
                <div className="form-group">
                  <label className="bold-text-color"> To Be Delivered By </label>
                  <select className='select-full-box' value={willBeDeliveredBy} onChange={(e)=>{
                    setWillBeDeliveredBy(e.target.value)
                  }}>
                    <option value="">Select </option>
<option value="TBDBCV">Central Vendor</option>
<option value="TBDBLV">Local Vendor</option>
                  
                  </select>
                 
                </div>
              </div>
              

              <div className="flora-third-col">
                <div className="form-group">
                  <label className="bold-text-color"> SLA Lower Limit</label>
                  <input type='number' className="form-control" name='SLA Lower Limit' placeholder='Enter SLA Lower Limit' value={slaLowerLimit} 
                  onChange={(e)=>{
                    setSlaLowerLimit(e.target.value)
                  }}/>
                </div>
              </div> 

              <div className="flora-third-col">
                <div className="form-group">
                  <label className="bold-text-color">  SLA Upper Limit</label>
                  <input type='number' className="form-control" name='SLA Upper Limit' placeholder='Enter SLA Upper Limit' value={slaUpperLimit} 
                  onChange={(e)=>{
                    setSlaUpperLimit(e.target.value)
                  }}/>
                </div>
              </div> 
                  <div className="flora-third-col bottom-gap ">
                <div className="form-group">
                 
                   
                  <label className="bold-text-color"> Product Nature</label>
                    <select className='select-full-box' value={productNature} onChange={(e)=>{
                      setproductNature(e.target.value)
                    }}>
                       <option value="">Select </option>
                      <option value="Standalone">Standalone</option>
                      <option value="Non-Standalone">Non-Standalone</option>
                      <option value="Complementary">Complementary</option>
                    </select>
                </div>
              </div> */}
              <div className="flora-one-col bottom-gap product-required-text">
                <div className="form-group">
                  <label className="bold-text-color"> Images{" "}(600px X 600 px)</label>

      <div className="drop-zone" onDrop={handleDrop} onDragOver={preventDefault}>
          <p>Drag &amp; Drop an Image Here</p>
      </div>
      <input
        type="file"
        id="file-input"
        accept="image/*"
        onChange={handleFileUpload}
        style={{ display: 'none' }}
      />
      <label htmlFor="file-input" className="upload-button upload-little-btn">
        Click to Upload
      </label>
      <div className="image-list upload-figure">
        {images.map((img, index) => (
          <div key={index} className="uploaded-image-container">
            <img src={URL.createObjectURL(img)} alt={`Uploaded ${index + 1}`} className="uploaded-image" />
            <button className='delete-icon' onClick={() => handleRemove(index)}><i class="fa-solid fa-trash"></i></button>
          </div>
        ))}
      </div>
      {images.length > 0 && (
        <button className="clear-all-button upload-figure-btn blank-button" onClick={handleClearAll}>
          Clear All
        </button>
      )}
 

                </div>
              </div>
              <div className="flora-one-col bottom-gap product-required-text">
                <div className="form-group">
                  <label className="bold-text-color"> Description{" "}</label>
                  <CKEditor 
                   config={{
                    allowedContent: true,
                  }}
                   initData={short_discription} 
                   data={short_discription}
                   onChange={(e)=>{
                    console.log('kkkkkkkkkkkk', e.editor.getData())
                    setshort_discription(e.editor.getData())
                    setErrors({ ...errors, short_discription: '' });
                   }}
                   />
                {errors.short_discription && <span className="error-message">{errors.short_discription}</span>}  
                </div>
              </div>
              <div className="flora-one-col bottom-gap product-required-text">
                <div className="form-group">
                  <label className="bold-text-color"> Product Specifications{" "}</label>
                  <CKEditor 
                   config={{
                    allowedContent: true,
                  }}
                   initData={productSpecification}
                   data={productSpecification}
                   onChange={(e)=>{
                    setproductSpecification(e.editor.getData())
                    setErrors({ ...errors, productSpecification: ''})
                   }}
                   />
                  {errors.productSpecification && <span className="error-message">{errors.productSpecification}</span>}  

                </div>
              </div>
              {/* <div className="flora-one-col bottom-gap product-required-text">
                <div className="form-group">
                  <label className="bold-text-color"> Vendor Description{" "}</label>
                  <CKEditor 
                   config={{
                    allowedContent: true,
                  }}
                   initData={vendor_discription}
                   data={vendor_discription}
                   onChange={(e)=>{
                    setvendor_discription(e.editor.getData())
                    setErrors({ ...errors, vendor_discription: ''})
                   }}
                   />
                  {errors.vendor_discription && <span className="error-message">{errors.vendor_discription}</span>}  

                </div>
              </div>
              <div className="flora-one-col bottom-gap product-required-text">
                <div className="form-group">
                  <label className="bold-text-color"> Delivery Information{" "}</label>
                  <CKEditor 
                   config={{
                    allowedContent: true,
                  }}
                   initData={long_discription} 
                   data={long_discription}
                   onChange={(e)=>{
                    console.log(e.editor.getData())
                    setlong_discription(e.editor.getData());
                    setErrors({...errors, long_discription:''})
                   }}
                   />
                 {errors.long_discription && <span className="error-message">{errors.long_discription}</span>}  

                </div>
              </div>
              <div className="flora-one-col bottom-gap product-required-text">
                <div className="form-group">
                  <label className="bold-text-color"> Care Instructions{" "}</label>
                  <CKEditor 
                   config={{
                    allowedContent: true,
                  }}
                   initData={disclimar}
                   data={disclimar}
                   onChange={(e)=>{
                    setdisclimar(e.editor.getData())
                   }}
                   />
                    {errors.disclimar && <span className="error-message">{errors.disclimar}</span>}  
                </div>
              </div> */}
             
            </div>
          </div>}

         {ActiveTab == 'price' && 
          <div className="grey-heading-box price-detail-row ">
            <h5 className="bottom-gap bold-text-color">Product Prices </h5>
            {product_type == 'simple' && 
            <div className="flora-row-common">
              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> Selling Price{" "}</label>
                  <span className="asterisk">* (₹)</span>
                  <input type='number' value={sellingPrice} className="form-control" name='selling-price' placeholder='Enter Selling Price' 
                  onChange={(e)=>{
                    setsellingPrice(e.target.value)
                  }}/>
                </div>
              </div>
              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> MRP{" "}</label>
                  <span className="asterisk">* (₹)</span>
                  <input type='number' value={mrp} className="form-control" name='retail-price' placeholder='Enter MRP' 
                  onChange={(e)=>{
                    setmrp(e.target.value)
                  }}/>
                </div>
              </div>

              {/* <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> Vendor Price{" "}</label>
                  <span className="asterisk">* (₹)</span>
                  <input type='number' value={vendorPrice} className="form-control" name='vendor-price' placeholder='Enter Vendor Price' 
                  onChange={(e)=>{
                    setvendorPrice(e.target.value)
                  }}/>
                </div>
              </div>              */}
            </div>}
            {product_type == 'configurable' && <>
       <div className="flora-row-common product-price-tab-content">
              <div className="flora-half-col">
                <select multiple onChange={(event)=>{setSelectedAttributes(Array.from(event.target.selectedOptions).map(option => option.value))}}>
                  {Attributes.map((cc)=><option value={cc.name}>{cc.name}</option>)}
                </select>
              </div>
              <div className="flora-half-col">
                <button className='flora-blank-inner-btn' type='button' onClick={()=>{
                  setAddedAttributes([...AddedAttributes,{
                    status:true,
                    selling_price:"",
                    vendor_price:"",
                    attributes:Attributes.filter((ccc)=>SelectedAttributes.includes(ccc.name)),
                    occations:[]
                  }])
                }}>Add Variant</button>
              </div>
              </div>
              <div className="flora-row-common venror-main-top">
              {AddedAttributes.length > 0 && AddedAttributes?.map((att, label1index) => {
  return (
    <div className="flora-one-col flora-row-common bottom-gap selling-vendor-product add-configure-product" key={label1index}>
       <h5>Variant</h5>
      <div className='flora-row-common configure-select-'>
      {att.attributes.map((aaa, label2index) => {
        return (
          <div className='flora-third-col configure-select-data bottom-gap'>
            <label className='view-heading-bold'>&nbsp; </label>
          <select
            key={label2index}
            value={aaa.attributeValue}
            onChange={(e) => {
              let label1 = [...AddedAttributes];
              let label2 = { ...att };
              let obj = { ...aaa };
              obj['attributeValue'] = e.target.value;
              obj['attributeName'] = aaa.name;
              obj['attributeId'] = aaa._id;
              label2.attributes[label2index] = obj;
              label1[label1index] = label2;
              setAddedAttributes(label1);
            }}
          >
            <option value=''>Select {aaa.name}</option>
            {aaa.item.map((item) => (
              <option key={item.item_name} value={item.item_name}>
                {item.item_name}
              </option>
            ))}
          </select>
          </div>
        );
      })}
     
      <div className='flora-row-common v-mddile'>
      <div className='flora-third-col bottom-gap'>
      <label className='view-heading-bold'>Selling Price (₹)</label>
      <input type='number' value={att.selling_price} onChange={(e)=>{
         let label1 = [...AddedAttributes];
         let label2 = { ...att };
         label2['selling_price'] = e.target.value;
         label1[label1index] = label2;
         setAddedAttributes(label1);
      }}/>
      </div>
      <div className='flora-third-col bottom-gap' >
      <label className='view-heading-bold'>Vendor Price (₹)</label>
      <input type='number' value={att.vendor_price} onChange={(e)=>{
         let label1 = [...AddedAttributes];
         let label2 = { ...att };
         label2['vendor_price'] = e.target.value;
         label1[label1index] = label2;
         setAddedAttributes(label1);
      }}/>
      
      </div>
      <div className='flora-third-col bottom-gap' >
      <button  className='delete-icon' type='button' onClick={()=>{
         let label1 = [...AddedAttributes];
         label1.splice(label1index, 1)
         setAddedAttributes(label1);
          }}><i class="fa-solid fa-trash"></i></button>
        </div>
        </div>
     </div>
      {att?.occations?.length == 0 ? <button onClick={()=>{
        let arr= [...AddedAttributes]
        let obj = {...att}
        obj['occations'] = [{ name:"", start_date:"",end_date:"",price:""}]
        arr[label1index] = obj
        setAddedAttributes(arr)
            }} type='button' className='flora-blank-inner-btn'>Add Occasion Price</button> :
            <>
            <table className="common-table product-add-price-data inner-table-flora" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Occasion Name</th>
                  <th scope="col">Start Date</th>
                  <th scope="col">End Date</th>
                  <th scope="col">Price (₹)</th>
                  <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  
                { att?.occations.map((occ, inddd)=>{
                  return (
                <tr>
                  <td  data-label="Occasion Name"><input type='text' value={occ.name} onChange={(e)=>{
                    let arr1 = [...AddedAttributes]
                    let occa = [...att.occations]
                    let obj = {...occ}
                    obj.name = e.target.value
                    occa[inddd] = obj
                    arr1[label1index] = {...arr1[label1index],occations:occa}
                    setAddedAttributes(arr1)
                  }}/>  </td>
                  <td  data-label="Start Date"><input type='date' value={occ.start_date} onChange={(e)=>{
                   let arr1 = [...AddedAttributes]
                   let occa = [...att.occations]
                   let obj = {...occ}
                   obj.start_date = e.target.value
                   occa[inddd] = obj
                   arr1[label1index] = {...arr1[label1index],occations:occa}
                   setAddedAttributes(arr1)
                  }}/>  </td>
                  <td  data-label="End Date"><input type='date' value={occ.end_date} onChange={(e)=>{
                   let arr1 = [...AddedAttributes]
                   let occa = [...att.occations]
                   let obj = {...occ}
                   obj.end_date = e.target.value
                   occa[inddd] = obj
                   arr1[label1index] = {...arr1[label1index],occations:occa}
                   setAddedAttributes(arr1)
                  }}/>  </td>
                  <td  data-label="Price"><input type='number' value={occ.price} onChange={(e)=>{
                    let arr1 = [...AddedAttributes]
                    let occa = [...att.occations]
                    let obj = {...occ}
                    obj.price = e.target.value
                    occa[inddd] = obj
                    arr1[label1index] = {...arr1[label1index],occations:occa}
                    setAddedAttributes(arr1)
                  }}/>  </td>
                   <td  data-label="Action">
                  <button className='delete-icon' type='button' onClick={()=>{
                    let arr1 = [...AddedAttributes]
                    let occa = [...att.occations]
                    occa.splice(inddd, 1)
                    arr1[label1index] = {...arr1[label1index],occations:occa}
                    setAddedAttributes(arr1)
                    }}><i class="fa-solid fa-trash"></i></button>
                     </td>
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              <button className='flora-blank-inner-btn' onClick={()=>{
                let arr1 = [...AddedAttributes]
                let occa = [...att.occations,{name:"",start_date:"",end_date:"",price:""}]
                arr1[label1index] = {...arr1[label1index],occations:occa}
                setAddedAttributes(arr1)
              }} type='button'>Add More</button>
              </>
            }
      {/* <div className='flora-four-col bottom-gap'>
      <label className='view-heading-bold'>Image</label>
      <input type='file' onChange={(e)=>{
          handleFile(e.target.files[0]);
      }}/>
      </div> */}
    </div>
  );
})}

                {/* <input type='number'> Price</input> */}
                
              
              </div>
              </>
            }
            {/* {(product_type == 'simple' &&  OccasionPrice.length == 0) ? <button onClick={()=>{
              setOccasionPrice([{
                name:"",
                start_date:"",
                end_date:"",
                price:""
              }])
            }} type='button' className='flora-blank-inner-btn'>Add Occasion Price</button> : product_type == 'simple' &&
            <>
            <table className="common-table product-add-price-data inner-table-flora" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Occasion Name</th>
                  <th scope="col">Start Date</th>
                  <th scope="col">End Date</th>
                  <th scope="col">Price (₹)</th>
                  <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  
                { OccasionPrice.map((occ, inddd)=>{
                  return (
                <tr>
                  <td  data-label="Occasion Name"><input type='text' value={occ.name} onChange={(e)=>{
                    let obj = {...occ}
                    obj.name = e.target.value
                    let arr = [...OccasionPrice]
                    arr[inddd] = obj
                    setOccasionPrice(arr)
                  }}/>  </td>
                  <td  data-label="Start Date"><input type='date' value={occ.start_date} onChange={(e)=>{
                    let obj = {...occ}
                    obj.start_date = e.target.value
                    let arr = [...OccasionPrice]
                    arr[inddd] = obj
                    setOccasionPrice(arr)
                  }}/>  </td>
                  <td  data-label="End Date"><input type='date' value={occ.end_date} onChange={(e)=>{
                    let obj = {...occ}
                    obj.end_date = e.target.value
                    let arr = [...OccasionPrice]
                    arr[inddd] = obj
                    setOccasionPrice(arr)
                  }}/>  </td>
                  <td  data-label="Price"><input type='number' value={occ.price} onChange={(e)=>{
                    let obj = {...occ}
                    obj.price = e.target.value
                    let arr = [...OccasionPrice]
                    arr[inddd] = obj
                    setOccasionPrice(arr)
                  }}/>  </td>
                  <td  data-label="Action">
                  <button className='delete-icon' type='button' onClick={()=>{
                    let arr = [...OccasionPrice]
                     arr.splice(inddd, 1)
                     setOccasionPrice(arr)
                    }}><i class="fa-solid fa-trash"></i></button>
                     </td>
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              <button className='flora-blank-inner-btn' onClick={()=>{
                setOccasionPrice([...OccasionPrice,{
                  name:"",
                start_date:"",
                end_date:"",
                price:""
                }])
              }} type='button'>Add More</button>
              </>
            } */}

          
          </div>}

{ActiveTab == 'seo' && 
          <div className="grey-heading-box meta-details">
            <h5 className="bottom-gap bold-text-color">Product Metadata</h5>
            <div className="flora-row-common ">
             
            <div className="flora-third-col">
                <div className="form-group">
                  <label className="bold-text-color"> Meta Title</label>
                 
                  <input type='text' className="form-control" required name='meta-title' placeholder='Enter Meta Title' 
                 value={meta_title}
                 onChange={(e)=>{
                   setmeta_title(e.target.value)
                 }}/>
                </div>
              </div>


              <div className="flora-third-col">
                <div className="form-group">
                  <label className="bold-text-color"> Meta Description</label>
                 
                  <textarea type='textarea' className="form-control" required name='meta-description' placeholder='Enter Meta Description' 
                  value={meta_discription}
                  onChange={(e)=>{
                    setmeta_discription(e.target.value)
                  }}/>
                </div>
              </div>
             
              <div className="flora-third-col">
                <div className="form-group">
                  <label className="bold-text-color"> Meta Keywords</label>
                 
                  <textarea type='textarea' className="form-control" required name='meta-keywords' placeholder='Enter Meta Keywords'  value={meta_keyword}
                  onChange={(e)=>{
                    setmeta_keyword(e.target.value)
                  }}/>
                </div>
              </div>
              <div className="flora-one-col">
                <div className="form-group">
                  <label className="bold-text-color"> OG Content</label>
                 
                  <textarea type='textarea' className="form-control" name='meta-keywords' placeholder='Enter Meta Keywords'  value={ogContent}
                  onChange={(e)=>{
                    setogContent(e.target.value)
                  }}/>
                </div>
              </div>
             
            </div>
          </div>}
          {ActiveTab == "attach" &&  <div className="grey-heading-box meta-details">
            {/* <h5 className="bottom-gap bold-text-color">Product Metadata</h5> */}
            <div className="flora-row-common product-attach">
             
            <div className="flora-half-col">
                <div className="form-group">
                  <label className="bold-text-color"> Related Product</label>
                  <Select
                    className="basic-multi-select"
                    classNamePrefix="select"
                    menuPortalTarget={typeof window !== 'undefined' ? document.body : undefined}
                    defaultValue={[]}
                    isMulti
                    name="Select Related Products"
                    options={ActiveProducts}
                    value={relatedProduct}
                    onChange={(cat)=>{ 
                      setrelatedProduct(cat)
                    }}
                  />
                </div>
              </div>
              {/* <div className="flora-half-col">
                <div className="form-group">
                  <label className="bold-text-color"> Up-Sell Product</label>
                  <Select
                  className="form-control"
                    defaultValue={[]}
                    isMulti
                    name="Select Up-Sell Products"
                    options={ActiveProducts}
                    value={upSellProduct}
                    onChange={(cat)=>{
                      setupSellProduct(cat)
                    }}
                  />
                </div>
              </div> */}
              {/* <div className="flora-half-col">
                <div className="form-group">
                  <label className="bold-text-color"> Add On</label>
                  <Select
                  className="form-control"
                    defaultValue={[]}
                    isMulti
                    name="Select Add On Products"
                    options={ActiveProducts}
                    value={crossSellProduct}
                    onChange={(cat)=>{
                      setcrossSellProduct(cat)
                    }}
                  />
                </div>
              </div> */}

            </div>
          </div>}
          {ActiveTab == "vendor" &&  <div className="grey-heading-box meta-details">
            {/* <h5 className="bottom-gap bold-text-color">Product Metadata</h5> */}
            <div className="flora-row-common">
             
            <div className="flora-one-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> Stores</label>
                  <Select
                    className="basic-multi-select"
                    classNamePrefix="select"
                    menuPortalTarget={typeof window !== 'undefined' ? document.body : undefined}
                    defaultValue={[]}
                    isMulti
                    name="Select Stores"
                    options={Vendors}
                    value={SelectedVendors}
                    onChange={(vendors)=>{
                      setSelectedVendors(vendors)
                    }}
                  />
                </div>
              </div>
              <div className="form-group" style={{marginTop: '15px'}}>
                  <button className='blank-button' type='button' onClick={()=>{
                    setSelectedVendors(Vendors)
                  }}>Select All Stores</button>
                </div>
            
            </div>
          </div>}
          {
            ActiveTab == 'catagory' && <div className="grey-heading-box meta-details">
               <h5 className="bottom-gap bold-text-color">Product Categories</h5>
            <div className="flora-category-left category-page-menuItem">
              <CategoryTree categories={categoryList.map((cuuu)=>{
                if(!Object.values(cuuu)[0].parent){
                  return Object.values(cuuu)[0]
                }
              }).filter((cur)=>cur)} Ids={Ids} setIds={setIds} selectedCat={selectedCat} setSelectedCat={setSelectedCat}/>
            </div>
            <div className="flora-category-right">

            </div>
          </div>
          }
          {ActiveTab == 'other' && 
          <div className="grey-heading-box price-detail-row">
            <h5 className="bottom-gap bold-text-color">Product Other Info</h5>
            <div className="flora-row-common product-other-tab">
              {/* <div className="flora-third-col">
                <div className="form-group">
                 <input type="checkbox" checked={manageInventory} onChange={(e)=>{
                        setmanageInventory(e.target.checked)
                 }} id="manageInventory" name="manageInventory" />
                <label for="manageInventory">Manage Inventory of this Product</label>
                </div>
              </div>
                  <div className="flora-third-col">
                <div className="form-group">
                 <input type="checkbox" checked={continueSellingEvenOutofStock} onChange={(e)=>{
                        setcontinueSellingEvenOutofStock(e.target.checked)
                 }} id="continueSellingEvennOutOfStock" name="continueSellingEvennOutOfStock"/>
                 <label for="continueSellingEvennOutOfStock">Continue Selling this item even Out of Stock</label>
                </div>
              </div>  
              <div className="flora-third-col">
                <div className="form-group">
                  <label className="bold-text-color">  Product Threshold</label>
                  <input type='number' className="form-control" name='Threshold' placeholder='Enter Product Threshold Quantity' value={productThreshold} 
                  onChange={(e)=>{
                    setproductThreshold(e.target.value)
                  }}/>
                </div>
              </div>  */}
              <h5 className="bottom-gap bold-text-color" style={{width:"100%"}}>Available Delivery Slots</h5> 
              <div className='flora-row-common product-other-tab'>
              <div className="flora-third-col">
                <div className="form-group">
                 <input type="checkbox" id="manageInventory" name="manageInventory" checked={standardDelivery} onChange={(e)=>{
                        setstandardDelivery(e.target.checked)
                 }}/>
                <label for="manageInventory">Standard Delivery</label>
                </div>
              </div>
              <div className="flora-third-col">
                <div className="form-group">
                 <input type="checkbox" id="manageInventory" name="manageInventory" checked={fixedTimeDelivery} onChange={(e)=>{
                        setfixedTimeDelivery(e.target.checked)
                 }}/>
                <label for="manageInventory">FixedTime Delivery</label>
                </div>
              </div>
              {/* <div className="flora-third-col">
                <div className="form-group">
                 <input type="checkbox" id="manageInventory" name="manageInventory" checked={midNightDelivery} onChange={(e)=>{
                        setmidNightDelivery(e.target.checked)
                 }}/>
                <label for="manageInventory">MidNight Delivery</label>
                </div>
              </div>     */}
            </div>
          </div>
          </div>
          }

          <div className="flora-row-common" style={{marginTop: '20px', justifyContent: 'space-between'}}>
            {ActiveTab !== "info" && (
              <button 
                className="blank-button" 
                type="button"
                onClick={() => {
                  const tabs = ["info", "catagory", "seo", "price", "attach", "vendor", "other"];
                  const currentIndex = tabs.indexOf(ActiveTab);
                  if (currentIndex > 0) {
                    setActiveTab(tabs[currentIndex - 1]);
                  }
                }}
              >
                Previous
              </button>
            )}
            {ActiveTab === "info" && <div></div>}
            
            {ActiveTab !== "other" ? (
              <button 
                className="fill-button" 
                type="button"
                onClick={() => {
                  const tabs = ["info", "catagory", "seo", "price", "attach", "vendor", "other"];
                  const currentIndex = tabs.indexOf(ActiveTab);
                  if (currentIndex < tabs.length - 1) {
                    setActiveTab(tabs[currentIndex + 1]);
                  }
                }}
              >
                Next
              </button>
            ) : (
              <button className="fill-button" type="submit">Add Product</button>
            )}
          </div>
        </form>
      </div>}
    </div>
    </>
  );
}

export default Addproduct;

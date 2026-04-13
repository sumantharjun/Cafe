import React, { useEffect, useState } from 'react';
import Select from "react-select";
import swal from "sweetalert";
import cookie from 'js-cookie';
import { CKEditor } from 'ckeditor4-react';
import { useRouter } from 'next/router';
import axiosInstance from '@/axiosConfig';
import Cookies from 'js-cookie';
import Head from 'next/head';
import Loader from '@/components/loader';
import url from '@/config';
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
                <div className={Ids.includes(cat._id) ? '' : 'showbottomlist'}
                              onClick={() => {
                                if(Ids.includes(cat._id)){
                                  setIds(Ids.filter((cc)=>cc!=cat._id))
                                } else{
                                  setIds([...Ids,cat._id])
                                }
                              }}
                            >
                              {!Ids.includes(cat._id) ? '-' : '+'}
                            </div>}
          {(cat.children && !Ids.includes(cat._id)) && (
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
  const[prodData, setprodData]= useState();

  const [ActiveTab, setActiveTab]= useState("info")
  const [loading, setloading]= useState(true)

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

  const[product_name, setproduct_name]= useState('');
  const[slug, setslug]= useState('');

  const[vendorPrice, setvendorPrice]= useState('');
  const[sellingPrice, setsellingPrice]= useState('');
  const[mrp, setmrp]= useState('');
  const[measurement, setmeasurement]= useState('64ffe9bba01e91e0ad425431');
  const[long_discription, setlong_discription]= useState('');
  const[short_discription, setshort_discription]= useState('');
  const[vendor_discription, setvendor_discription]= useState('');
  const [Oldimages, setOldimages] = useState([]); // Use an array to store multiple images
  const[disclimar, setdisclimar]= useState('');
  const[productSpecification, setproductSpecification]= useState('');
  const [slaLowerLimit, setSlaLowerLimit]=useState("")
  const [slaUpperLimit, setSlaUpperLimit]=useState("")
  const [willBeDeliveredBy, setWillBeDeliveredBy]=useState("")
  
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


  const[product_type, setproduct_type]= useState('');
  const[label, setlabel]= useState({});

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
  const [ productNature, setproductNature] = useState("")

  const router = useRouter();
  const getProduct= async (id) =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const response = await axiosInstance.post('/productfi/GetOne',{product_id:id});
    if(response.data.data?.length > 0){
        let prod = response.data.data[0]
        // console.log("878787333", prod)
      setmanageInventory(prod.manageInventory)
      setcontinueSellingEvenOutofStock(prod.continueSellingEvenOutofStock)
      setmeta_title(prod.meta_title)
      setmeta_discription(prod.meta_description)
      setmeta_keyword(prod.meta_keyword)
      setproductThreshold(prod.productThreshold)
      setfixedTimeDelivery(prod.fixedTimeDelivery)
      setstandardDelivery(prod.standardDelivery)
      setmidNightDelivery(prod.midNightDelivery)
      setogContent(prod.ogContent)
        setprodData(prod)
        setproduct_name(prod.product_name)
        setslug(prod.slug)
        sethsn(prod.hsnCode)
        setsku(prod.SKUCode)
        settax({value:prod.salesTaxOutSide._id, label:prod.salesTaxOutSide.name})
        setproduct_type(prod.TypeOfProduct)
       if( prod.label){
         setlabel({label:prod.label, value:prod.label})
      } 
      if(prod.willBeDeliveredBy){

        setWillBeDeliveredBy(prod.willBeDeliveredBy)
      }
      if(prod.slaLowerLimit && prod.slaUpperLimit){

        setSlaLowerLimit(prod.slaLowerLimit)
        setSlaUpperLimit(prod.slaUpperLimit)
      }
       if(prod.productNature){
        setproductNature(prod.productNature)
      }
        setshort_discription(prod.shortDesc)
        setvendor_discription(prod.vendor_desc)
        setlong_discription(prod.longDesc)
        setdisclimar(prod?.disclaimer)
        setproductSpecification(prod?.productSpecification)
        setSelectedCat(prod.product_categories.map((cc)=>cc._id))
        setrelatedProduct(prod.relatedProduct.map((cc)=>{
          return {label: cc.product_id.product_name,
          value:cc.product_id._id}}))
        setupSellProduct(prod.upSellProduct.map((cc)=>{
          return {label: cc.product_id.product_name,
          value:cc.product_id._id}}))
        setcrossSellProduct(prod.crossSellProduct.map((cc)=>{
          return {label: cc.product_id.product_name,
          value:cc.product_id._id}}))
        setSelectedVendors(prod.product_vendors.map((cc)=>{
          return {label:cc.business_name, value:cc._id}
        }))
        if(prod.TypeOfProduct == 'simple'){
          setmrp(prod.simpleData[0].mrp)
          setsellingPrice(prod.simpleData[0].selling_price)
          setvendorPrice(prod.simpleData[0].vendor_price)
          setOccasionPrice(prod.simpleData[0].occations)
          setOldimages(prod.simpleData[0].images)
          setaltTags(prod.simpleData[0].altTags?prod.simpleData[0].altTags:[])
          setTitlee(prod.simpleData[0].titles? prod.simpleData[0].titles:[])




        }
        if(prod.TypeOfProduct == 'configurable'){
          // console.log("0000")
          let arr = []
          let titleArr = []
          let altArr = []
          let sel =[]
          setAddedAttributes(prod.configurableData)
          for(let i of prod.configurableData){
            // console.log("767676", i)
            for(let p of i.images){
              arr.push(p)
            }
            if(Array.isArray(i?.titles)){
             let tempTitleArr = [...titleArr, ...i.titles]
              setTitlee([...tempTitleArr])
            }
            if(Array.isArray(i?.altTags)){
              console.log("9999", i.altTags)
             let tempAltArr = [...altArr, ...i.altTags]
              setaltTags([...tempAltArr])
            }
          }
          for(let i of prod.configurableData[0].attributes ){
            if(!sel.includes(i.attributeName)){
              sel.push(i.attributeName)
            }
          }
          setSelectedAttributes(sel)
          setOldimages(arr)

        }


        console.log("eerererer",prod.shortDesc)


        setloading(false)
    }
    
  }
  const getAllCategories = async () => {
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Cat = await axiosInstance.get('/admin/product_category');
    setCategoryList(Cat.data.data[0])
  };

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
if(router.query.prodid){
    getProduct(router.query.prodid)
}
  },[router.query])
 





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
//         priceCheck: vendorPrice > sellingPrice * 0.48 
// ? "A product's vendor price cannot exceed 48% of selling price" 
// : '' ,
// priceCheckForConf: AddedAttributes.some(
// (item) => 0.48* item.selling_price < item.vendor_price 
// )
// ? "At least one variant's selling price is less than or equal to 48% of its vendor price."
// : '',

        };

      setErrors(newErrors);

  isValid = Object.values(newErrors).every((error) => error === '');
console.log("HHHHHHHHHHHHHHHHHHHHHHHHH", newErrors)
  
  if (!isValid) {
    swal(Object.values(newErrors).join(''))
    return;
  }
      let requestData= new FormData();
      requestData.append("product_id",prodData._id );
      requestData.append("slug",slug );
      requestData.append("product_name",product_name );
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
      requestData.append("searchKeywords",'' );
      requestData.append("product_vendors",JSON.stringify(SelectedVendors.map((cc)=>cc.value)) );
      requestData.append("crossSellProduct",JSON.stringify(crossSellProduct.map((cc)=>cc.value)) );
      requestData.append("upSellProduct",JSON.stringify(upSellProduct.map((cc)=>cc.value)) );
      requestData.append("relatedProduct",JSON.stringify(relatedProduct.map((cc)=>cc.value)) );
        requestData.append("label", label.value ? label.value : '' );
      requestData.append("meta_title",meta_title );
      requestData.append("meta_description",meta_discription );
      requestData.append("meta_keyword",meta_keyword );
      requestData.append("productThreshold", (productThreshold && !isNaN(productThreshold)) ? productThreshold : 0 );
      requestData.append("fixedTimeDelivery",fixedTimeDelivery );
      requestData.append("standardDelivery",standardDelivery );
      requestData.append("midNightDelivery",midNightDelivery );
      requestData.append("manageInventory",manageInventory );
      requestData.append("continueSellingEvenOutofStock",continueSellingEvenOutofStock );
      requestData.append("titles",JSON.stringify(Titlee) );
      requestData.append("altTags",JSON.stringify(altTags) );
      requestData.append("ogContent",ogContent );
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
      requestData.append(`images`,JSON.stringify(Oldimages) );
} else {
        for(let image in images){
          requestData.append(`variant${image}`,images[image] );
        }
        requestData.append(`variant_images`,JSON.stringify({'variant0' : Oldimages}) );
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

        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${Cookies.get('adminToken')}`;
        let response = await axiosInstance.post("/productfi/update" ,requestData);
        if(response.status == 200){
          swal("Product Updated")
          router.push('/product')
        }
    }
    catch(error){
      console.log(error)
              swal('An error occured while updating the product')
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
  
  const [images, setImages] = useState([]);
  const [altTags, setaltTags] = useState([]);
  const [Titlee, setTitlee] = useState([]);


   // Use an array to store multiple images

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
  const handleRemove2 = (index) => {
    const updatedImages = [...Oldimages];
    updatedImages.splice(index, 1);
    setOldimages(updatedImages);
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
    {loading ? <Loader/> :
    <div className="page-content">
      <div className="header-row flora-row-common">
        <div className="heading-left-content">
          <h1>Edit Product</h1>
        </div>
        <div className="heading-right-content">
          <button className="fill-button" onClick={() => router.back()}>Back</button>
        </div>
      </div>
      <div className="top-navhead inner-page-navigation">
<ul>  
                     <li className={ActiveTab == "info" ? "top-navhead-active" :""}>
                        <a onClick={(e)=>{
                          e.preventDefault()
                          setActiveTab("info")
                        }}>
                          <span>Information</span>
                          </a>
                    </li>
                    <li className={ActiveTab == "catagory" ? "top-navhead-active" :""}>
                        <a onClick={(e)=>{
                          e.preventDefault()
                          setActiveTab("catagory")
                        }}>
                          <span>Categories</span>
                          </a>
                    </li>
                    <li className={ActiveTab == "seo" ? "top-navhead-active" :""}>
                        <a onClick={(e)=>{
                          e.preventDefault()
                          setActiveTab("seo")
                        }}>
                          
                          <span>SEO</span>
                          </a>
                    </li>
                    <li className={ActiveTab == "price" ? "top-navhead-active" :""}>
                        <a onClick={(e)=>{
                          e.preventDefault()
                          setActiveTab("price")
                        }}>
                          <span>Prices</span>
                          </a>
                    </li>
                    <li className={ActiveTab == "attach" ? "top-navhead-active" :""}>
                        <a onClick={(e)=>{
                          e.preventDefault()
                          setActiveTab("attach")
                        }}>
                          <span>Attach</span>
                          </a>
                    </li>
                    <li className={ActiveTab == "vendor" ? "top-navhead-active" :""}>
                        <a onClick={(e)=>{
                          e.preventDefault()
                          setActiveTab("vendor")
                        }}>
                          <span>Stores</span>
                          </a>
                    </li>
                    <li className={ActiveTab == "other" ? "top-navhead-active" :""}>
                        <a onClick={(e)=>{
                          e.preventDefault()
                          setActiveTab("other")
                        }}>
                          <span>Other</span>
                          </a>
                    </li>
                
</ul>

      </div>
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
              {/* <div className="flora-third-col">
                <div className="form-group">
                  <label className="bold-text-color ">Select Category</label>
                  <Select
                  // className="form-control"
                    defaultValue={[]}
                    isMulti
                    name="Select categories"
                    options={categoryList}
                    onChange={(cat)=>handleCategories(cat)}
                  />
                </div>
              </div> */}

<div className="flora-third-col">
  <div className="form-group bottom-gap">
    <label className="bold-text-color "> Product Name{" "}</label>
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
<div className="flora-third-col">
  <div className="form-group bottom-gap">
    <label className="bold-text-color "> Product Slug{" "}</label>
    <span className="asterisk"></span>
    <input
      className="form-control"
      type='text'
      name='name'
      value={slug}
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
                  // className="form-control"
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
<div className="flora-third-col bottom-gap">
                <div className="form-group">
                   <label className="bold-text-color"> Product Label</label>
                  <span className="asterisk">*</span>
                  <Select
                  // className="form-control"
                  //  required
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
              

              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> SLA Lower Limit</label>
                  <input type='number' className="form-control" name='SLA Lower Limit' placeholder='Enter SLA Lower Limit' value={slaLowerLimit} 
                  onChange={(e)=>{
                    setSlaLowerLimit(e.target.value)
                  }}/>
                </div>
              </div> 

              <div className="flora-third-col bottom-gap">
                
                <div className="form-group">
                  <label className="bold-text-color">  SLA Upper Limit</label>
                  <input type='number' className="form-control" name='SLA Upper Limit' placeholder='Enter SLA Upper Limit' value={slaUpperLimit} 
                  onChange={(e)=>{
                    setSlaUpperLimit(e.target.value)
                  }}/>
                </div>
              </div>  */}
               </div> 
              {/* <div className="flora-third-col bottom-gap">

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
              <div className="flora-one-col bottom-gap">
                <div className="form-group ">
                  <label className="bold-text-color"> Images{" "}</label>

      <div className="drop-zone bottom-gap" onDrop={handleDrop} onDragOver={preventDefault}>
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
             <p>ALT Tag</p>
            <input type='text' value={altTags[index]} onChange={(e)=>{
              let arr = [...altTags]
              arr[index] = e.target.value
              setaltTags([...arr])
            }}/>
            <p>Title</p>
            <input type='text' value={Titlee[index]} onChange={(e)=>{
              let arr = [...Titlee]
              arr[index] = e.target.value
              setTitlee([...arr])
            }}/>
            <button className='delete-icon' onClick={() => handleRemove(index)}><i class="fa-solid fa-trash"></i></button>
          </div>
        ))}
        {Oldimages.map((img, index) => (
          <div key={index} className="uploaded-image-container">
            <img src={`${url}/upload/${img}`} alt={`Uploaded ${index + 1}`} className="uploaded-image" />
            <p>ALT Tag</p>
            <input type='text' value={altTags[index + images.length]} onChange={(e)=>{
              let arr = [...altTags]
              arr[index + images.length] = e.target.value
              setaltTags([...arr])
            }}/>
            <p>Title</p>
            <input type='text' value={Titlee[index + images.length]} onChange={(e)=>{
              let arr = [...Titlee]
              arr[index + images.length] = e.target.value
              setTitlee([...arr])
            }}/>
            <button className='delete-icon' type='button' onClick={() => handleRemove2(index)}><i class="fa-solid fa-trash"></i></button>
          </div>
        ))}
      </div>
      {/* {images.length > 0 && (
        <button className="clear-all-button" onClick={handleClearAll}>
          Clear All
        </button>
      )} */}
 

                </div>
              </div>
              <div className="flora-one-col bottom-gap ">
                <div className="form-group ">
                  <label className="bold-text-color"> Description{" "}</label>
                  <CKEditor 
                   config={{
                    allowedContent: true,
                  }}
                   initData={short_discription} 
                   data={short_discription}
                   onChange={(e)=>{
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
              {/* <div className="flora-one-col bottom-gap">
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
              <div className="flora-one-col bottom-gap">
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
              <div className="flora-one-col bottom-gap">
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
             
            
          </div>}

         {ActiveTab == 'price' && 
          <div className="grey-heading-box price-detail-row">
            <h5 className="bottom-gap bold-text-color">Product Prices</h5>
            {product_type == 'simple' && 
            <div className="flora-row-common">
              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> Selling Price{" "}</label>
                  <span className="asterisk">*</span>
                  <input type='number'  className="form-control" value={sellingPrice} name='selling-price' placeholder='Enter Selling Price' 
                  onChange={(e)=>{
                    setsellingPrice(e.target.value)
                  }}/>
                </div>
              </div>
              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> MRP{" "}</label>
                  <span className="asterisk">*</span>
                  <input type='number' className="form-control" value={mrp} name='retail-price' placeholder='Enter MRP' 
                  onChange={(e)=>{
                    setmrp(e.target.value)
                  }}/>
                </div>
              </div>

              {/* <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> Vendor Price{" "}</label>
                  <span className="asterisk">*</span>
                  <input type='number' className="form-control" value={vendorPrice} name='vendor-price' placeholder='Enter Vendor Price' 
                  onChange={(e)=>{
                    setvendorPrice(e.target.value)
                  }}/>
                </div>
              </div>              */}
            </div>}
            {product_type == 'configurable' && 
               <div className="flora-row-common">
              {/* <div className="flora-third-col">
                <select multiple onChange={(event)=>{setSelectedAttributes(Array.from(event.target.selectedOptions).map(option => option.value))}}>
                  {Attributes.map((cc)=><option value={cc.name}>{cc.name}</option>)}
                </select>
              </div> */}
              <div className="flora-third-col">
                <button type='button' className='flora-blank-inner-btn' onClick={()=>{
                  setAddedAttributes([...AddedAttributes,{
                    status:true,
                    selling_price:"",
                    vendor_price:"",
                    attributes:Attributes.filter((ccc)=>SelectedAttributes.includes(ccc.name)),
                    occations:[]
                  }])
                }}>Add Variant</button>
              </div>
              </div>}
              <div className="flora-row-common configure-result-edit">
              {AddedAttributes.length > 0 && AddedAttributes?.map((att, label1index) => {
  return (
    <div className="flora-row-common configure-edit-tab-row bottom-gap " key={label1index}>
      <div className='flora-four-col'>
      {att.attributes.map((aaa, label2index) => {
        return ( <>
        {aaa?.item ? 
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
          </select> : `${aaa.attributeName} : ${aaa.attributeValue}`}
        </>
          
        );
      })}
      </div>
      <div className='flora-four-col'>
      <label className='label-bold-text-color '>Selling Price</label>
      <input type='number' value={att.selling_price} onChange={(e)=>{
         let label1 = [...AddedAttributes];
         let label2 = { ...att };
         label2['selling_price'] = e.target.value;
         label1[label1index] = label2;
         setAddedAttributes(label1);
      }}/>
      </div>
      <div className='flora-four-col'>
      <label className='label-bold-text-color '>Vendor Price</label>
      <input type='number' value={att.vendor_price} onChange={(e)=>{
         let label1 = [...AddedAttributes];
         let label2 = { ...att };
         label2['vendor_price'] = e.target.value;
         label1[label1index] = label2;
         setAddedAttributes(label1);
      }}/>
      </div>
      <div className='flora-four-col'>
      <button type='button' className='del-icon-btn' onClick={()=>{
        let arr = [...AddedAttributes]
        arr.splice(label1index, 1)
        setAddedAttributes(arr)
      }}><i class="fa-solid fa-trash"></i></button>
      </div>
      
 {att?.occations?.length == 0 ? <button onClick={()=>{
        let arr= [...AddedAttributes]
        let obj = {...att}
        obj['occations'] = [{ name:"", start_date:"",end_date:"",price:""}]
        arr[label1index] = obj
        setAddedAttributes(arr)
            }} type='button' className='flora-blank-inner-btn'>Add Occasion Price</button> :
            <>
            <table className="common-table product-add-price-data inner-table-flora configure-table-edit-produt" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Occasion Name</th>
                  <th scope="col">Start Date</th>
                  <th scope="col">End Date</th>
                  <th scope="col">Price</th>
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
                  <td  data-label="Start Date"><input type='date' value={occ?.start_date} onChange={(e)=>{
                   let arr1 = [...AddedAttributes]
                   let occa = [...att.occations]
                   let obj = {...occ}
                   obj.start_date = e.target.value
                   occa[inddd] = obj
                   arr1[label1index] = {...arr1[label1index],occations:occa}
                   setAddedAttributes(arr1)
                  }}/>  </td>
                  <td  data-label="End Date"><input type='date' value={occ?.end_date} onChange={(e)=>{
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
                  <button type='button' className='del-icon-btn' onClick={()=>{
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
    </div>
  );
})}

                {/* <input type='number'> Price</input> */}
                
              
              </div>
            {(product_type == 'simple' &&  OccasionPrice.length == 0) ? <button className='flora-blank-inner-btn' onClick={()=>{
              setOccasionPrice([{
                name:"",
                start_date:"",
                end_date:"",
                price:""
              }])
            }} type='button'>Add Occasion Price</button> : product_type == 'simple' &&
            <>
            <table className="common-table product-add-price-data inner-table-flora" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Occasion Name</th>
                  <th scope="col">Start Date</th>
                  <th scope="col">End Date</th>
                  <th scope="col">Price</th>
                  <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  
                { OccasionPrice.map((occ, inddd)=>{
                  console.log("112233 ", occ)
                  return (
                <tr>
                  <td  data-label="Occasion Name"><input type='text' value={occ.name} onChange={(e)=>{
                    let obj = {...occ}
                    obj.name = e.target.value
                    let arr = [...OccasionPrice]
                    arr[inddd] = obj
                    setOccasionPrice(arr)
                  }}/>  </td>
                  <td  data-label="Start Date"><input type='date' value={occ?.start_date?.split('T')[0]} onChange={(e)=>{
                    let obj = {...occ}
                    obj.start_date = e.target.value
                    let arr = [...OccasionPrice]
                    arr[inddd] = obj
                    setOccasionPrice(arr)
                  }}/>  </td>
                  <td  data-label="End Date"><input type='date' value={occ?.end_date?.split('T')[0]} onChange={(e)=>{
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
            }

          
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
              {/* <div className="flora-one-col">
                <div className="form-group">
                  <label className="bold-text-color">Social Media Tags</label>
                 
                  <textarea type='textarea' className="form-control" name='og, twitter etc.' placeholder='og, twitter etc.'  value={ogContent}
                  onChange={(e)=>{
                    setogContent(e.target.value)
                  }}/>
                </div>
              </div> */}

             
            </div>
          </div>}
          {ActiveTab == "attach" &&  <div className="grey-heading-box meta-details">
            {/* <h5 className="bottom-gap bold-text-color">Product Metadata</h5> */}
            <div className="flora-row-common product-attach">
             
           
                <div className='flora-half-col'>
                <div className="form-group">
                  <label className="bold-text-color"> Related Product</label>
                  <Select
                  className="form-control"
                    defaultValue={relatedProduct}
                    isMulti
                    name="Select Related Products"
                    options={ActiveProducts}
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
                    defaultValue={upSellProduct}
                    isMulti
                    name="Select Up-Sell Products"
                    options={ActiveProducts}
                    onChange={(cat)=>{
                      setupSellProduct(cat)
                    }}
                  />
                </div>
              </div>
              <div className="flora-half-col">
                <div className="form-group">
                  <label className="bold-text-color"> Add On</label>
                  <Select
                  className="form-control"
                    defaultValue={crossSellProduct}
                    isMulti
                    name="Select Add On Products"
                    options={ActiveProducts}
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
             
            <div className="flora-one-col">
                <div className="form-group">
                  <label className="bold-text-color"> Stores</label>
                  <Select
                  className="form-control"
                    defaultValue={SelectedVendors}
                    isMulti
                    name="Select Vendors"
                    options={Vendors}
                    value={SelectedVendors}
                    onChange={(vendors)=>{
                      setSelectedVendors(vendors)
                    }}
                  />
                </div>
                <div className="form-group">
                  <button className='flora-blank-inner-btn inline-btn-vendor-all' type='button' onClick={()=>{
                    setSelectedVendors(Vendors)
                  }}>Select All Stores</button>
                </div>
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
              <div className="flora-row-common product-other-tab">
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
              <div className="flora-third-col">
                <div className="form-group">
                 <input type="checkbox" id="manageInventory" name="manageInventory" checked={midNightDelivery} onChange={(e)=>{
                        setmidNightDelivery(e.target.checked)
                 }}/>
                <label for="manageInventory">MidNight Delivery</label>
                </div>
              </div> 
            </div>   
            </div>
          </div>}


          <button className="fill-button" type="submit">Submit</button>
        </form>
      </div>
    </div>}
    </>
  );
}

export default Addproduct;

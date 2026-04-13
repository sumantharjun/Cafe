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
import Moment from 'react-moment';
import url from "@/config";
import { useRouter } from "next/router";
import Select from "react-select";
// import { CKEditor } from 'ckeditor4-react';
import TableActionsMenu from "@/components/ui/table-actions-menu";
import Head from "next/head";
// export const getServerSideProps=async(context)=>{
//   try {
//     const cookies = parse(context.req.headers.cookie || '');
//     const Categories = await axiosInstance.post('/admin/AdminUsersGetAll',{limit:20,skip:0,headers: { Authorization: `Bearer ${cookies.adminToken}`, },})
//     return{  
//              props:{Categories:Categories.data},
//     }
//   } catch (error) {
//     console.log(error)
//     return {
//       redirect: {
//         destination: '/admin-login', 
//         permanent: false,
//       },
//     };
//   }
 

// }


function CategoryTree({ categories,Ids ,setIds, setSelectedCat, selectedCat }) {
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
            <input type="checkbox" className='ckeckbox' checked={selectedCat.includes(cat._id)} 
            // onClick={()=>{
            //   if(selectedCat.includes(cat._id)){
            //     setSelectedCat(selectedCat.filter((cc)=>cc!=cat._id))
            //   } else{
            //     setSelectedCat([...selectedCat,cat._id])
            //   }
            // }}
            />
                <a onClick={(e)=>e.preventDefault()}>{cat.category_name}</a>
                {cat.children &&
                <div className={Ids.includes(cat._id) ? '' : 'showbottomlist'}
                              // onClick={() => {
                              //   if(Ids.includes(cat._id)){
                              //     setIds(Ids.filter((cc)=>cc!=cat._id))
                              //   } else{
                              //     setIds([...Ids,cat._id])
                              //   }
                              // }}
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
export default function Categories(props) {
    const router = useRouter()
    const[selectedCat, setSelectedCat]= useState([]);
  const[showwadd, setShowadd]=useState(false)
  const[isEdit, setIsEdit]=useState(false)
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Categories, setCategories]=useState([])
  const[PerPage,setPerPage] = useState(20)
  const[permissions, setPermissions] = useState('');
  const [singleProduct, setSingleProduct] = useState('');
  const[Category, setCategory]=useState({
    adminID:cookie.get("adminID"),
    category_name:"",
    status:"",
    product_name:"",
    SKUCode:"",
    priceTo:"",
    priceFrom:"",
    TypeOfProduct:"",
    quantityTo:'',
    quantityFrom:''
  })
  const[addLoading, setAddLoading]=useState(false)
  const [ActiveTab, setActiveTab]= useState("info")
  const[product_name, setproduct_name]= useState('');
  const[slug, setslug]= useState('');
  const [OccasionPrice, setOccasionPrice] = useState([]);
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
  const[meta_discription, setmeta_discription]= useState(false);
  const[meta_title, setmeta_title]= useState(false);
const [ productNature, setproductNature] = useState("")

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
const[singlePdtId, setSinglePdtId]=useState('')
const[prodData, setprodData]= useState();
  const[categoryList, setCategoryList]= useState([]);
  const[TaxList, setTaxList]= useState([]);
  const[ActiveProducts, setActiveProducts]= useState([]);
  const[Vendors, setVendors]= useState([]);
  const[SelectedVendors, setSelectedVendors]= useState([]);
  const[crossSellProduct, setcrossSellProduct]= useState([]);
  const[upSellProduct, setupSellProduct]= useState([]);
  const[relatedProduct, setrelatedProduct]= useState([]);
  const[GroupPro, setGroupPro]= useState([]);
  const [loading, setloading]= useState(false)
  const[Ids, setIds]=useState([])
  let [product, setProduct]= useState({product_type:"simple"})
  const [errors, setErrors] = useState({
    productName: '',
    hsn: '',
    sku: '',
    tax: '',
    short_discription:'',
    vendor_discription:'',
    disclimar:'',

  });
  const[search, setSearch]=useState({
    category_name:"",
    status:"",
  })
  const [slaLowerLimit, setSlaLowerLimit]=useState("")
  const [slaUpperLimit, setSlaUpperLimit]=useState("")
  const [willBeDeliveredBy, setWillBeDeliveredBy]=useState("")
  

  const handlePageChange = async (page, count)=>{
    let perrpage = count ? count : cookie.get('PerPage') ? cookie.get('PerPage') : PerPage
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Cat = await axiosInstance.post('/productfi/getAll',{...search,limit:perrpage,skip:(page -1)*perrpage})
    setCategories(Cat.data.data)
    setTotalItemsCount(Cat.data.count)
    setFullPageLoading(false)
  }
 
  useEffect(()=>{
    setPerPage(cookie.get('PerPage') ? cookie.get('PerPage') : 20)
    if(!cookie.get('adminToken')){
      router.push('/admin-login')
    }
    handlePageChange(1)
  },[])

  useEffect(()=>{
    if(cookie.get('permissions')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      if(!JSON.parse(per).includes('viewAllProducts')){
        // router.push('/404')
      }
    }else{
      router.push('/admin-login')
    }

  },[])

 
  const getProduct= async (id) =>{
    setloading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const response = await axiosInstance.post('/productfi/GetOne',{product_id:id});
    if(response.data.data?.length > 0){
        let prod = response.data.data[0]
      setmanageInventory(prod.manageInventory)
      setcontinueSellingEvenOutofStock(prod.continueSellingEvenOutofStock)
      setmeta_title(prod.meta_title)
      setmeta_discription(prod.meta_description)
      setmeta_keyword(prod.meta_keyword)
      setproductThreshold(prod.productThreshold)
      setfixedTimeDelivery(prod.fixedTimeDelivery)
      setstandardDelivery(prod.standardDelivery)
      setmidNightDelivery(prod.midNightDelivery)
      if(prod.willBeDeliveredBy){
                if(prod.willBeDeliveredBy=='TBDBCV'){

                  setWillBeDeliveredBy('Central Vendor')
                }
                else if(prod.willBeDeliveredBy=='TBDBLV'){
                  setWillBeDeliveredBy('Local Vendor')
                }
      }
      if(prod.slaLowerLimit && prod.slaUpperLimit){

        setSlaLowerLimit(prod.slaLowerLimit)
        setSlaUpperLimit(prod.slaUpperLimit)
      }
if(prod.productNature){
  setproductNature(prod.productNature)
}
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


        }
        if(prod.TypeOfProduct == 'configurable'){
          let arr = []
          let sel =[]
          setAddedAttributes(prod?.configurableData)
          for(let i of prod?.configurableData){
            for(let p of i.images){
              arr.push(p)
            }
          }
          for(let i of prod?.configurableData[0]?.attributes ){
            if(!sel.includes(i.attributeName)){
              sel.push(i.attributeName)
            }
          }
          setSelectedAttributes(sel)
          setOldimages(arr)

        }


        console.log(prod.shortDesc)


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
    // getAllTaxes()
    // getAllActiveProducts()
    // getAllVendors()
// getAttributes()
if(singleProduct){
    getProduct(singlePdtId)
}
  },[singleProduct])

  const UpdateStatus = async (_id, status)=>{
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    await axiosInstance.post('/productfi/updateStatus',{product_id:_id,status})
    handlePageChange(activePage)
  }
  const deleteProduct = async (_id)=>{
    try{
      swal({
        title: "Delete Product",
        text: "Are you sure?",
        icon: "warning",
        buttons: {
          confirm: {
            text: "Yes",
            value: true,
            visible: true,
            className: "",
            closeModal: true,
          },
          cancel: {
            text: "No",
            value: false,
            visible: true,
            className: "back-swal-btn",
            closeModal: true,
          },
        },
        dangerMode: true,
      }).then(async(willDelete)=>{
        if(willDelete){
          setFullPageLoading(true)
          axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
          await axiosInstance.post('/admin/product/delete',{Id:_id})
          swal({
            title:'Success',
            text:`Product has been deleted`,
            timer:3000,
            icon:'success',
            button:'Ok'
          })
          handlePageChange(activePage)
        }
      })

      
    }catch(err){
      swal({
        title:'Error',
        text:'Product could not be deleted',
        type:'error',
        timer:3000,
        button:'Ok'
      })
      // handlePageChange(activePage)
    }
  }
  const downloadSheet = async () => {
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    try {
      const response = await axiosInstance.post(`/admin/productfi/export`,{...search});
      if (response && response.data) {
        const blob = new Blob([response.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = "Products.csv";
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        swal({
          title: "Products downloaded, successfully",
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
          vendor_discription: vendor_discription ? '' : 'Vendor description is required.',
          long_discription: long_discription ? '' : 'Delivery Information is required.',
          disclimar:disclimar? '' : 'Care instruction is required'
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

  return (
    <>
        <div className="page-content">
        {
              singleProduct &&  !loading &&
              <div className="header-row flora-row-common">
        <div className="heading-left-content">
        <button onClick={()=>setSingleProduct('')} className="fill-button">View All Products</button>
        </div>
        <div className="heading-right-content">
                 <button className="fill-button" onClick={() => router.back()}>Back</button>
               </div>
      </div>
           
                
                 
            }

            {
          
              singleProduct ? loading?<Loader/> :
              <>
               {/* <Head>
    <script src="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.js"></script>
    <link rel="stylesheet" href="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.css"/>
    </Head> */}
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
                          <span>Vendors</span>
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
          // addProductApi();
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
      // onChange={(e) => {
      //   setproduct_name(e.target.value);
      //   setErrors({ ...errors, productName: '' });
      // }}
    />
    {/* {errors.productName && <span className="error-message">{errors.productName}</span>} */}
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
      // onChange={(e) => {
      //   setslug(e.target.value);
        // setErrors({ ...errors, productName: '' });
      // }}
    />
    {/* {errors.productName && <span className="error-message">{errors.productName}</span>} */}
  </div>
</div>

             

              
              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> HSN Code{" "}</label>
                  <span className="asterisk">*</span>
                  <input  className="form-control" type='text' value={hsn} name='name' required placeholder='Enter HSN Name' 
                  // onChange={(e)=>{
                  //   sethsn(e.target.value)
                  //   setErrors({ ...errors, hsn: '' });
                  // }}
                  />
                      {/* {errors.hsn && <span className="error-message">{errors.hsn}</span>} */}

                </div>
              </div>
              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> SKU Code{" "}</label>
                  <span className="asterisk">*</span>
                  <input  className="form-control" type='text' name='name' value={sku} required placeholder='Enter SKU Name' 
                  // onChange={(e)=>{
                  //   setsku(e.target.value);
                  //   setErrors({ ...errors, sku: '' });
                  // }}
                  />
                      {/* {errors.sku && <span className="error-message">{errors.sku}</span>} */}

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
                    // onChange={(e)=>{
                    //   settax(e)
                    //   setErrors({ ...errors, tax: '' });
                    // }}               
                  /> 
                      {/* {errors.tax && <span className="error-message">{errors.tax}</span>} */}
                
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
                    // onChange={(e)=>{
                    // setlabel(e)
                    //   setErrors({ ...errors, productLabel: '' });
                    // }}               
                  />    

                   {/* {errors.productLabel && <span className="error-message">{errors.productLabel}</span>}              */}
                </div>
              </div>
              
              <div className="flora-third-col bottom-gap ">
                <div className="form-group">
                  <label className="bold-text-color"> To Be Delivered By </label>
                  <input type='text' className="form-control" value={willBeDeliveredBy} />
                   
                 
                </div>
              </div>
              

              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> SLA Lower Limit</label>
                  <input type='number' className="form-control" name='SLA Lower Limit' placeholder='Enter SLA Lower Limit' value={slaLowerLimit} 
                  />
                </div>
              </div> 

              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color">  SLA Upper Limit</label>
                  <input type='number' className="form-control" name='SLA Upper Limit' placeholder='Enter SLA Upper Limit' value={slaUpperLimit} 
                 />
                </div>
              </div> 

  <div className="flora-third-col bottom-gap">
                <div className="form-group">
                 
                  <label className="bold-text-color">Product Nature</label>
                  <input type='text' className="form-control" name='Product Nature' placeholder='Enter Product Nature value' value={productNature} 
                 />
                </div>
              </div> 

              <div className="flora-one-col bottom-gap">
                <div className="form-group ">
                  <label className="bold-text-color"> Images{" "}</label>

      {/* <div className="drop-zone bottom-gap" onDrop={handleDrop} onDragOver={preventDefault}>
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
      </label> */}
      <div className="image-list upload-figure">
        {images.map((img, index) => (
          <div key={index} className="uploaded-image-container">
            <img src={URL.createObjectURL(img)} alt={`Uploaded ${index + 1}`} className="uploaded-image" />
            {/* <button className='delete-icon' onClick={() => handleRemove(index)}><i class="fa-solid fa-trash"></i></button> */}
          </div>
        ))}
        {Oldimages.map((img, index) => (
          <div key={index} className="uploaded-image-container">
            <img src={`${url}/upload/${img}`} alt={`Uploaded ${index + 1}`} className="uploaded-image" />
            {/* <button className='delete-icon' type='button' onClick={() => handleRemove2(index)}><i class="fa-solid fa-trash"></i></button> */}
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
                  <div className='category-bottom-content' dangerouslySetInnerHTML={{ __html: short_discription}}></div>
                  {/* <CKEditor 
                   config={{
                    allowedContent: true,
                    readOnly: true,
                  }}
                   initData={short_discription} 
                   data={short_discription}
                   onChange={(e)=>{
                    setshort_discription(e.editor.getData())
                    setErrors({ ...errors, short_discription: '' });
                   }}
                   />
                {errors.short_discription && <span className="error-message">{errors.short_discription}</span>}   */}
                </div>
              </div>
              <div className="flora-one-col bottom-gap product-required-text">
                <div className="form-group">
                  <label className="bold-text-color"> Product Specifications{" "}</label>
                  <div className='category-bottom-content' dangerouslySetInnerHTML={{ __html: productSpecification}}></div>
        

                </div>
              </div>
              <div className="flora-one-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> Vendor Description{" "}</label>
                  <div className='category-bottom-content' dangerouslySetInnerHTML={{ __html: vendor_discription}}></div>
                 

                </div>
              </div>
              <div className="flora-one-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> Delivery Information{" "}</label>
                  <div className='category-bottom-content' dangerouslySetInnerHTML={{ __html:long_discription}}></div>
                 

                </div>
              </div>
              <div className="flora-one-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> Care Instructions{" "}</label>
                  <div className='category-bottom-content' dangerouslySetInnerHTML={{ __html: disclimar}}></div>
                  
                </div>
              </div>
             
            </div>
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
                  <input type='number'  className="form-control" readOnly value={sellingPrice} name='selling-price' placeholder='Enter Selling Price' 
                  // onChange={(e)=>{
                  //   setsellingPrice(e.target.value)
                  // }}
                  
                  />
                </div>
              </div>
              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> MRP{" "}</label>
                  <span className="asterisk">*</span>
                  <input type='number' className="form-control"  readOnly value={mrp} name='retail-price' placeholder='Enter MRP' 
                  // onChange={(e)=>{
                  //   setmrp(e.target.value)
                  // }}
                  />
                </div>
              </div>

              <div className="flora-third-col bottom-gap">
                <div className="form-group">
                  <label className="bold-text-color"> Vendor Price{" "}</label>
                  <span className="asterisk">*</span>
                  <input type='number' className="form-control" value={vendorPrice}  readOnly name='vendor-price' placeholder='Enter Vendor Price' 
                  // onChange={(e)=>{
                  //   setvendorPrice(e.target.value)
                  // }}
                  />
                </div>
              </div>             
            </div>}
            {product_type == 'configurable' && 
               <div className="flora-row-common">
              {/* <div className="flora-third-col">
                <select multiple onChange={(event)=>{setSelectedAttributes(Array.from(event.target.selectedOptions).map(option => option.value))}}>
                  {Attributes.map((cc)=><option value={cc.name}>{cc.name}</option>)}
                </select>
              </div> */}
              {/* <div className="flora-third-col">
                <button type='button' className='flora-blank-inner-btn' onClick={()=>{
                  setAddedAttributes([...AddedAttributes,{
                    status:true,
                    selling_price:"",
                    vendor_price:"",
                    attributes:Attributes.filter((ccc)=>SelectedAttributes.includes(ccc.name)),
                    occations:[]
                  }])
                }}>Add Variant</button>
              </div> */}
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
            // onChange={(e) => {
            //   let label1 = [...AddedAttributes];
            //   let label2 = { ...att };
            //   let obj = { ...aaa };
            //   obj['attributeValue'] = e.target.value;
            //   obj['attributeName'] = aaa.name;
            //   obj['attributeId'] = aaa._id;
            //   label2.attributes[label2index] = obj;
            //   label1[label1index] = label2;
            //   setAddedAttributes(label1);
            // }}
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
      <input type='number' value={att.selling_price} readOnly
      // onChange={(e)=>{
      //    let label1 = [...AddedAttributes];
      //    let label2 = { ...att };
      //    label2['selling_price'] = e.target.value;
      //    label1[label1index] = label2;
      //    setAddedAttributes(label1);
      // }}
      />
      </div>
      <div className='flora-four-col'>
      <label className='label-bold-text-color '>Vendor Price</label>
      <input type='number' value={att.vendor_price} readOnly
      //  onChange={(e)=>{
      //    let label1 = [...AddedAttributes];
      //    let label2 = { ...att };
      //    label2['vendor_price'] = e.target.value;
      //    label1[label1index] = label2;
      //    setAddedAttributes(label1);
      // }}
      />
      </div>
      {/* <div className='flora-four-col'>
      <button type='button' className='del-icon-btn' onClick={()=>{
        let arr = [...AddedAttributes]
        arr.splice(label1index, 1)
        setAddedAttributes(arr)
      }}><i class="fa-solid fa-trash"></i></button>
      </div> */}
      
 {/* {att?.occations?.length == 0 ? <button onClick={()=>{
        let arr= [...AddedAttributes]
        let obj = {...att}
        obj['occations'] = [{ name:"", start_date:"",end_date:"",price:""}]
        arr[label1index] = obj
        setAddedAttributes(arr)
            }} type='button' className='flora-blank-inner-btn'>Add Occasion Price</button> : */}

            {
              att?.occations?.length != 0 &&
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
                  console.log("554466 ", occ?.start_date)
                  return (
                <tr>
                  <td  data-label="Occasion Name"><input type='text' value={occ.name} readOnly
                  // onChange={(e)=>{
                  //   let arr1 = [...AddedAttributes]
                  //   let occa = [...att.occations]
                  //   let obj = {...occ}
                  //   obj.name = e.target.value
                  //   occa[inddd] = obj
                  //   arr1[label1index] = {...arr1[label1index],occations:occa}
                  //   setAddedAttributes(arr1)
                  // }}
                  />  </td>
                  <td  data-label="Start Date"><input type='date' value={occ?.start_date}  readOnly
                  // onChange={(e)=>{
                  //  let arr1 = [...AddedAttributes]
                  //  let occa = [...att.occations]
                  //  let obj = {...occ}
                  //  obj.start_date = e.target.value
                  //  occa[inddd] = obj
                  //  arr1[label1index] = {...arr1[label1index],occations:occa}
                  //  setAddedAttributes(arr1)
                  // }}
                  />  </td>
                  <td  data-label="End Date"><input type='date' value={occ?.end_date}  readOnly
                  // onChange={(e)=>{
                  //  let arr1 = [...AddedAttributes]
                  //  let occa = [...att.occations]
                  //  let obj = {...occ}
                  //  obj.end_date = e.target.value
                  //  occa[inddd] = obj
                  //  arr1[label1index] = {...arr1[label1index],occations:occa}
                  //  setAddedAttributes(arr1)
                  // }}
                  />  </td>
                  <td  data-label="Price"><input type='number' value={occ.price}  readOnly
                  // onChange={(e)=>{
                  //   let arr1 = [...AddedAttributes]
                  //   let occa = [...att.occations]
                  //   let obj = {...occ}
                  //   obj.price = e.target.value
                  //   occa[inddd] = obj
                  //   arr1[label1index] = {...arr1[label1index],occations:occa}
                  //   setAddedAttributes(arr1)
                  // }}
                  />  </td>
                  <td  data-label="Action">
                  <button type='button' className='del-icon-btn' 
                  // onClick={()=>{
                  //   let arr1 = [...AddedAttributes]
                  //   let occa = [...att.occations]
                  //   occa.splice(inddd, 1)
                  //   arr1[label1index] = {...arr1[label1index],occations:occa}
                  //   setAddedAttributes(arr1)
                  //   }}
                    ><i class="fa-solid fa-trash"></i></button>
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
            {/* {(product_type == 'simple' &&  OccasionPrice.length == 0) ? <button className='flora-blank-inner-btn' onClick={()=>{
              setOccasionPrice([{
                name:"",
                start_date:"",
                end_date:"",
                price:""
              }])
            }} type='button'>Add Occasion Price</button> : product_type == 'simple' && */}

            {(product_type == 'simple' &&  !OccasionPrice.length == 0) &&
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
                   console.log("rrr  ", occ?.start_date)
                  return (
                <tr>
                  <td  data-label="Occasion Name"><input type='text' value={occ.name} 
                  // onChange={(e)=>{
                  //   let obj = {...occ}
                  //   obj.name = e.target.value
                  //   let arr = [...OccasionPrice]
                  //   arr[inddd] = obj
                  //   setOccasionPrice(arr)
                  // }}
                  />  </td>
                  <td  data-label="Start Date"><input type='date' value={occ?.start_date?.split('T')[0]}
                  // onChange={(e)=>{
                  //   let obj = {...occ}
                  //   obj.start_date = e.target.value
                  //   let arr = [...OccasionPrice]
                  //   arr[inddd] = obj
                  //   setOccasionPrice(arr)
                  // }}
                  />  </td>
                  <td  data-label="End Date"><input type='date' value={occ?.end_date?.split('T')[0]} 
                  // onChange={(e)=>{
                  //   let obj = {...occ}
                  //   obj.end_date = e.target.value
                  //   let arr = [...OccasionPrice]
                  //   arr[inddd] = obj
                  //   setOccasionPrice(arr)
                  // }}
                  />  </td>
                  <td  data-label="Price"><input type='number' value={occ.price} 
                  // onChange={(e)=>{
                  //   let obj = {...occ}
                  //   obj.price = e.target.value
                  //   let arr = [...OccasionPrice]
                  //   arr[inddd] = obj
                  //   setOccasionPrice(arr)
                  // }}
                  />  </td>
                  <td  data-label="Action">
                  <button className='delete-icon' type='button' 
                  // onClick={()=>{
                  //   let arr = [...OccasionPrice]
                  //    arr.splice(inddd, 1)
                  //    setOccasionPrice(arr)
                  //   }}
                    ><i class="fa-solid fa-trash"></i></button>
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
                //  onChange={(e)=>{
                //    setmeta_title(e.target.value)
                //  }}
                 
                 />
                </div>
              </div>


              <div className="flora-third-col">
                <div className="form-group">
                  <label className="bold-text-color"> Meta Description</label>
                 
                  <textarea type='textarea' className="form-control" required  readOnly  name='meta-description' placeholder='Enter Meta Description' 
                  value={meta_discription}
                  // onChange={(e)=>{
                  //   setmeta_discription(e.target.value)
                  // }}
                  />
                </div>
              </div>
             
              <div className="flora-third-col">
                <div className="form-group">
                  <label className="bold-text-color"> Meta Keywords</label>
                 
                  <textarea type='textarea' className="form-control" required name='meta-keywords' placeholder='Enter Meta Keywords'  value={meta_keyword}
                  // onChange={(e)=>{
                  //   setmeta_keyword(e.target.value)
                  // }}
                  />
                </div>
              </div>

             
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
                    isDisabled={true}
                    name="Select Related Products"
                    options={ActiveProducts}
                    // onChange={(cat)=>{
                    //   setrelatedProduct(cat)
                    // }}
                  />
                </div>
                </div>
                <div className="flora-half-col">
                <div className="form-group">
                  <label className="bold-text-color"> Up-Sell Product</label>
                  <Select
                  className="form-control"
                    defaultValue={upSellProduct}
                    isMulti
                    isDisabled={true}
                    name="Select Up-Sell Products"
                    options={ActiveProducts}
                    // onChange={(cat)=>{
                    //   setupSellProduct(cat)
                    // }}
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
                    isDisabled={true}
                    name="Select Add On Products"
                    options={ActiveProducts}
                    // onChange={(cat)=>{
                    //   setcrossSellProduct(cat)
                    // }}
                  />
                </div>
              </div>
             
             
              

            </div>
          </div>}
          {ActiveTab == "vendor" &&  <div className="grey-heading-box meta-details">
            {/* <h5 className="bottom-gap bold-text-color">Product Metadata</h5> */}
            <div className="flora-row-common">
             
            <div className="flora-one-col">
                <div className="form-group">
                  <label className="bold-text-color"> Vendor</label>
                  <Select
                  className="form-control"
                    defaultValue={SelectedVendors}
                    isMulti
                    isDisabled={true}
                    name="Select Vendors"
                    options={Vendors}
                    value={SelectedVendors}
                    // onChange={(vendors)=>{
                    //   setSelectedVendors(vendors)
                    // }}
                  />
                </div>
                {/* <div className="form-group">
                  <button className='flora-blank-inner-btn inline-btn-vendor-all' type='button' 
                  onClick={()=>{
                    setSelectedVendors(Vendors)
                  }}
                  >Select All Vendors</button>
                </div> */}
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
              <div className="flora-third-col">
                <div className="form-group">
                 <input type="checkbox" checked={manageInventory} 
                //  onChange={(e)=>{
                //         setmanageInventory(e.target.checked)
                //  }} 
                 id="manageInventory" name="manageInventory" />
                <label for="manageInventory">Manage Inventory of this Product</label>
                </div>
              </div>
                  <div className="flora-third-col">
                <div className="form-group">
                 <input type="checkbox" checked={continueSellingEvenOutofStock} 
                //  onChange={(e)=>{
                //         setcontinueSellingEvenOutofStock(e.target.checked)
                //  }}
                  id="continueSellingEvennOutOfStock" name="continueSellingEvennOutOfStock"/>
                 <label for="continueSellingEvennOutOfStock">Continue Selling this item even Out of Stock</label>
                </div>
              </div>  
              <div className="flora-third-col">
                <div className="form-group">
                  <label className="bold-text-color">  Product Threshold</label>
                  <input type='number' className="form-control" name='Threshold' placeholder='Enter Product Threshold Quantity' value={productThreshold} 
                  // onChange={(e)=>{
                  //   setproductThreshold(e.target.value)
                  // }}
                  />
                </div>
              </div> 
              <h5 className="bottom-gap bold-text-color" style={{width:"100%"}}>Available Delivery Slots</h5> 
              <div className="flora-row-common product-other-tab">
              <div className="flora-third-col">
                <div className="form-group">
                 <input type="checkbox" id="manageInventory" name="manageInventory" checked={standardDelivery}
                //   onChange={(e)=>{
                //         setstandardDelivery(e.target.checked)
                //  }}
                 />
                <label for="manageInventory">Standard Delivery</label>
                </div>
              </div>
              <div className="flora-third-col">
                <div className="form-group">
                 <input type="checkbox" id="manageInventory" name="manageInventory" checked={fixedTimeDelivery} 
                //  onChange={(e)=>{
                //         setfixedTimeDelivery(e.target.checked)
                //  }}
                 />
                <label for="manageInventory">FixedTime Delivery</label>
                </div>
              </div>
              <div className="flora-third-col">
                <div className="form-group">
                 <input type="checkbox" id="manageInventory" name="manageInventory" checked={midNightDelivery} 
                //  onChange={(e)=>{
                //         setmidNightDelivery(e.target.checked)
                //  }}
                 />
                <label for="manageInventory">MidNight Delivery</label>
                </div>
              </div> 
            </div>   
            </div>
          </div>}


          {/* <button className="fill-button" type="submit">Submit</button> */}
        </form>
      </div>
              </>
              :
              <>
               <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            
               
             
            <div className="heading-left-content">
              <h1>Products : ({!fullPageLoading ? totalItemsCount : 'loading...'})</h1>
            </div>



            <div className="heading-right-content">
              <button onClick={()=>router.push("/product/add-product")} className="fill-button">Add Product</button>
            </div>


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
                  <th scope="col">Image</th>
                  <th scope="col">Name</th>
                  {/* <th scope="col">Nature</th>
                  <th scope="col">Type</th> */}
                  <th scope="col">Selling Price</th>
                  <th scope="col">SKU</th>
                  {/* <th scope="col">Qty</th> */}
                  <th scope="col">Status</th>
                  <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                <tr>
              <td></td>

              <td><div className="form-group"><input type="text" placeholder="Name" onChange={(e)=>{
                setSearch({...search,product_name:e.target.value})
              }}/></div></td>
               {/* <td><div className="form-group">
              <select value={search.productNature} onChange={(e)=>{
                setSearch({...search,productNature:e.target.value})
              }}>
              <option>Nature</option>
              
                      <option value="Standalone">Standalone</option>
                      <option value="Non-Standalone">Non-Standalone</option>
                      <option value="Complementary">Complementary</option>
              </select></div></td> 
             <td><div className="form-group">
              <select value={search.TypeOfProduct} onChange={(e)=>{
                setSearch({...search,TypeOfProduct:e.target.value})
              }}>
              <option>Type</option>
              <option value={'simple'}>Simple</option>
              <option value={"configurable"}>Configurable</option>
              </select></div></td>  */}
              <td><div className="form-group"><input type="number" value={search.priceFrom} placeholder="From" onChange={(e)=>{
                setSearch({...search,priceFrom:Number(e.target.value)})
              }}/></div>
              <div className="form-group"><input type="number" placeholder="To" value={search.priceTo} onChange={(e)=>{
                setSearch({...search,priceTo:Number(e.target.value)})
              }}/></div></td>
             
              <td><div className="form-group"><input type="text" placeholder="Sku" onChange={(e)=>{
                setSearch({...search,SKUCode:e.target.value})
              }}/></div></td>
              {/* <td><div className="form-group"><input type="number" placeholder="From" onChange={(e)=>{
                setSearch({...search,quantityFrom:Number(e.target.value)})
              }}/></div>
              <div className="form-group"><input type="number" placeholder="To" onChange={(e)=>{
                setSearch({...search,quantityTo:Number(e.target.value)})
              }}/></div></td> */}
              <td><div className="form-group">
                <select onChange={(e)=>{
                  setSearch({
                    ...search, status:  e.target.value
                  })
                }}>
                 <option value=""> Status</option>
                  <option value={true}> Active</option>
                  <option value={false}>In-Active</option>
                </select>
              </div></td>
              <td><div className="form-group"><button  className="flora-search-btn" onClick={()=>handlePageChange(1)}><i class="fa-solid fa-magnifying-glass"></i></button>
              <button type="button"  className="flora-reload-btn" onClick={()=>router.reload()}><i class="fa-solid fa-rotate-right"></i></button>
</div>
{/* <div className="form-group">
  <button onClick={()=>downloadSheet()} className="fill-button" type="button">Download</button>
</div> */}
</td>
              </tr>
                  
                {Categories?.length > 0 && Categories.map((cur)=>{
                  return (
                <tr key={cur._id}>
                  <td  data-label="Image">{cur.TypeOfProduct == 'simple' ? <img style={{maxWidth:"100px"}} src={`${url}/upload/${cur?.simpleData[0]?.images[0]}`}></img> : cur.TypeOfProduct == 'configurable' ? <img style={{maxWidth:"100px"}} src={`${url}/upload/${cur?.configurableData[0]?.images[0]}`}></img> : "" }  </td>
                  <td  data-label="Name">{cur.product_name}  </td>
                  {/* <td  data-label="Name">{cur.productNature?cur.productNature:""}   </td>
                  <td  data-label="Type">{cur.TypeOfProduct}  </td> */}
                  <td  data-label="Selling Price">{cur.TypeOfProduct == 'simple' ? cur?.simpleData[0]?.selling_price:cur.TypeOfProduct == 'configurable' ? cur?.configurableData[0]?.selling_price : ""}  </td>
                  <td  data-label="SKU">{cur.SKUCode}  </td>
                  {/* <td  data-label="Qty">{cur.availableQuantity}  </td> */}
                  <td  data-label="Status">
                  <Switch checked={cur.status}
                  onChange = {(e)=>{UpdateStatus(cur._id, e)}}
                             disabled={false}
                              height={30}
                              width={60}
                              id="normal-switch"
                            />
                      </td>
                  <td data-label="Action">
                    <TableActionsMenu
                      actions={[
                        {
                          label: 'View',
                          icon: 'fas fa-eye',
                          onClick: () => {
                            setSinglePdtId(cur._id)
                            setSingleProduct(cur._id)
                          }
                        },
                        {
                          label: 'Edit',
                          icon: 'fas fa-edit',
                          onClick: () => {
                            window.location.href = `/product/edit/${cur._id}`
                          }
                        },
                        {
                          label: 'Delete',
                          icon: 'fas fa-trash',
                          onClick: () => deleteProduct(cur._id),
                          className: 'text-danger'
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

              {Categories?.length == 0 && <h6 className="no-data-table">No record found</h6>}
              </>
              }
              </div>
            
            </div>
            
            <h6 className="bottom-pagination">Per Page</h6>
            <select className="bottom-number-pagination" value={PerPage} onChange={(e)=>{
              setPerPage(e.target.value)
              cookie.set('PerPage', e.target.value)
              setTimeout(()=>{
              handlePageChange(1, e.target.value)
              },500)
              }}>
              <option value='20'>20</option>
              <option value='30'>30</option>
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
                  {/* <button className="fill-button" type="button" onClick={()=>{
                    window.location = `${url}/api/admin/productfi/export`
                  }}>Download All Products</button> */}
              </>
             
            }
       

                 
          </div>
          <footer></footer>
   </>
                
  )
} 
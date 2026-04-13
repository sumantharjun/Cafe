import { useEffect, useState } from "react"
import { CKEditor } from 'ckeditor4-react';
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import Loader from "@/components/loader";
import { useRouter } from "next/router";
import Head from "next/head";
import Switch from "react-switch";
import swal from "sweetalert";
import Select from "react-select";

export const getServerSideProps=async(context)=>{
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  const Cat = await axiosInstance.post('/getOneBlog',{blog_id:context.query.edit});
  return{  
           props:{data:Cat.data}
  }
}


export default function Drivers(props) {
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[Name, setName]=useState("")
  const[Title, setTitle]=useState("")
  const[MetaTitle, setMetaTitle]=useState("")
  const[MetaDiscription, setMetaDiscription]=useState("")
  const[MetaKeywords, setMetaKeywords]=useState("")
  const[Image, setImage]=useState("")
  const[Contentt, setContent]=useState(props.data.data.description1)
  const[Status, setStatus]=useState(true)
  const[ActiveProducts, setActiveProducts]= useState([]);
  const[relatedProduct, setrelatedProduct]= useState([]);
  const[catt, setcatt]= useState([]);
  const[Author, setAuthor]=useState(props.data.data.chefName)
  const[SelecteDate, setSelecteDate]=useState(props.data.data.date)
  const[Tags, setTags]=useState(props.data.data.tags ? props.data.data.tags.join(',') : "")
  const[Slug, setSlug]=useState(props.data.data.slug)
  const[categoryList, setCategoryList]= useState([]);

 

const router=useRouter();
useEffect(()=>{
  if(!cookie.get('adminToken')){
    router.push('/admin-login')
  }
  getAllActiveProducts()
  getAllCategories()
  setTitle(props.data.data.title)
  setMetaDiscription(props.data.data.meta_desc)
  setMetaKeywords(props.data.data.meta_keyword)
  setMetaTitle(props.data.data.meta_title)
  setStatus(props.data.data.status)
  setcatt(props.data.data.parentCat_id.map((cc)=>{
    return {
      value:cc._id,
      label:cc.name
    }
  }))
  setrelatedProduct(props.data.data.relatedProduct.filter(ccc=>ccc?.product_id).map((cc)=>{
    return {
      label:cc.product_id.product_name,
      value:cc.product_id._id
    }
  }))

},[router.query])
const getAllCategories = async () => {
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  const Cat = await axiosInstance.post('/admin/getBlogCat');
  setCategoryList(Cat.data.data.map((cc)=>{
    return {
      label:cc.name,
      value:cc._id
    }
  }))
};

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
  const AddPage = async (id)=>{
    setFullPageLoading(true)
    const formDataObject = new FormData();
    formDataObject.append('_id', router.query.edit1);
    formDataObject.append('name', Name);
    formDataObject.append('slug', Slug);
    formDataObject.append('date', SelecteDate);
    formDataObject.append('tags', JSON.stringify(Tags.split(',')));
    formDataObject.append('chefName', Author);
    formDataObject.append('title', Title);
    formDataObject.append('description1', Contentt);
    formDataObject.append('meta_title', MetaTitle);
    formDataObject.append('meta_desc', MetaDiscription);
    formDataObject.append('meta_keywords', MetaKeywords);
    formDataObject.append('banner', Image);
    formDataObject.append('status', Status);
    formDataObject.append('relatedProduct', JSON.stringify(relatedProduct.map((cc)=>{
      return {
        product_id:cc.value
      }
    })));
    formDataObject.append('parentCat_id', JSON.stringify(catt.map((cc)=>cc.value)));


    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    let response = await axiosInstance.post('/admin/updateBlog',formDataObject)
    setFullPageLoading(true)
    if(response.status == 200){
      setFullPageLoading(true)

       
        swal({
          title:'Success',
          text:'Blog updated',
          icon:'success',
          button:'Ok',
          timer:3000
        })
        router.push("/blogs")
    }else{
        
        swal({
          title:'Error',
          text:'Oops! The blog could not be updated'
        })
    }
  }
  return (
    fullPageLoading? <Loader/> :
    <>
    <Head>
    <script src="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.js"></script>
    <link rel="stylesheet" href="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.css"/>
    </Head>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Edit Blog</h1>
            </div>
            <div className="heading-right-content">
              <button onClick={()=>router.back()} className="fill-button">Back</button>
            </div> 
          </div>
          <div class="grey-form-wrp">
            <form onSubmit={(e)=>{
              e.preventDefault()
              AddPage()
            }}>
                  <div className="grey-heading-box">
                    <div className="flora-row-common"> 
                        {/* <div className="flora-half-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Title*</label>
                            <input type="text" className="form-control" required value={Name} onChange={(e)=>{
                              setName(e.target.value)}}
                            />
                            
                          </div>
                        </div> */}
                        <div className="flora-half-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Page Title*</label>
                            <input type="text" className="form-control" required value={Title} onChange={(e)=>{
                              setTitle(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        <div className="flora-half-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Slug*</label>
                            <input type="text" className="form-control" required value={Slug} onChange={(e)=>{
                              setSlug(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        <div className="flora-half-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Tags (seperated by ,)</label>
                            <textarea type="text" className="form-control" value={Tags} onChange={(e)=>{
                              setTags(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        <div className="flora-half-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Meta Title</label>
                            <input type="text" className="form-control" value={MetaTitle} onChange={(e)=>{
                              setMetaTitle(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        <div className="flora-half-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Meta Description</label>
                            <input type="text" className="form-control"  value={MetaDiscription} onChange={(e)=>{
                              setMetaDiscription(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        <div className="flora-half-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Meta Keywords</label>
                            <input type="text" className="form-control"  value={MetaKeywords} onChange={(e)=>{
                              setMetaKeywords(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        
                        <div className="flora-half-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Banner</label>
                            <input type="file" className="form-control" onChange={(e)=>{
                              setImage(e.target.files[0])
                            }}  />
                            
                          </div>
                        </div>
                        <div className="flora-half-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Status</label>
                            <Switch checked={Status} onChange = {(e)=>setStatus(e)} disabled={false} height={30}
                              width={60}
                              id="normal-switch"
                            />
                            
                          </div>
                        </div>
                        <div className="flora-half-col bottom-gap">
                        <div className="form-group">
                            <label className="bold-text-color ">Author</label>
                            <input type="text" className="form-control"  value={Author} onChange={(e)=>{
                              setAuthor(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        <div className="flora-half-col bottom-gap">
                        <div className="form-group">
                            <label className="bold-text-color ">Publication Date</label>
                            <input type="date" className="form-control"  value={SelecteDate} onChange={(e)=>{
                              setSelecteDate(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        <div className="flora-third-col">
                <div className="form-group">
                  <label className="bold-text-color"> Select Blog Categories</label>
                  <Select
                  className="form-control"
                    defaultValue={[]}
                    isMulti
                    value={catt}
                    name="Select Related Products"
                    options={categoryList}
                    onChange={(cat)=>{
                      setcatt(cat)
                    }}
                  />
                </div>
              </div>
                        <div className="flora-one-col">
                <div className="form-group">
                  <label className="bold-text-color"> Related Product</label>
                  <Select
                  className="form-control"
                    defaultValue={[]}
                    isMulti
                    value={relatedProduct}
                    name="Select Related Products"
                    options={ActiveProducts}
                    onChange={(cat)=>{
                      setrelatedProduct(cat)
                    }}
                  />
                </div>
              </div>
                        <div className="flora-one-col">
                <div className="form-group">
                  <label className="bold-text-color"> Content{" "}</label>
                  <CKEditor 
                   config={{
                    allowedContent: true,
                  }}
                  initData={Contentt}
                  data={Contentt}
                   onChange={(e)=>{
                    setContent(e.editor.getData())
                   }}
                   />
                </div>
              </div>
                    </div>
                  </div>
               
                  <button className="fill-button" type="submit">Submit</button>
            </form>
          </div>
            </div>
          </div>
        
   </>
  )
} 
import { useEffect, useState } from "react"
import { CKEditor } from 'ckeditor4-react';
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import Loader from "@/components/loader";
import { useRouter } from "next/router";
import Head from "next/head";
import Switch from "react-switch";
import swal from "sweetalert";
import { parse } from 'cookie';
export const getServerSideProps=async(context)=>{
  const cookies = parse(context.req.headers.cookie || '');
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookies.adminToken}`;
  let response = await axiosInstance.post('admin/page/GetOne',{_id:context.query.edit});
  return{  
           props:{data: response.data.data}
  }
}


export default function Drivers(props) {
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[Name, setName]=useState(props.data.name)
  const[Title, setTitle]=useState(props.data.title)
  const[MetaTitle, setMetaTitle]=useState(props.data.meta_title)
  const[MetaDiscription, setMetaDiscription]=useState(props.data.meta_desc)
  const[MetaKeywords, setMetaKeywords]=useState(props.data?.MetaKeywords)
  const[Image, setActivePage]=useState("")
  const[Content, setContent]=useState(props.data.detail)
  const[Status, setStatus]=useState(props.data.status)
 const[pageId, setPageId]= useState('')
 

const router=useRouter();
useEffect(()=>{
  if(!cookie.get('adminToken')){
    router.push('/admin-login')
  }
},[router])

  const EditPage = async ()=>{
    try{
    
      setFullPageLoading(true)
      const formDataObject = new FormData();
      formDataObject.append('_id', props.data._id);
      formDataObject.append('name', Name);
      formDataObject.append('title', Title);
      formDataObject.append('detail', Content);
      formDataObject.append('priority', 1);
      formDataObject.append('meta_title', MetaTitle);
      formDataObject.append('meta_desc', MetaDiscription);
      formDataObject.append('meta_keywords', MetaKeywords);
      formDataObject.append('image', Image);
      formDataObject.append('status', Status);
      console.log('9999', formDataObject)
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      let response = await axiosInstance.post('/admin/page/UpdateOne',formDataObject)
      if(response.status == 200){
          swal({
            title:'Success',
            icon:'success',
            title:"The page has been edited"})
          router.push("/pages")
      }else{
          swal("Something went wrong")
      }
    }
    catch(err){
      swal({
        title:'Error',
        text:'Something went wrong'
      })
    }
    
  }
  return (
    <>
    <Head>
    <script src="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.js"></script>
    <link rel="stylesheet" href="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.css"/>
    </Head>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Edit Page</h1>
            </div>
            <div className="heading-right-content">
              <button onClick={()=>router.back()} className="fill-button">Back</button>
            </div> 
          </div>
          <div class="grey-form-wrp">
            <form onSubmit={(e)=>{
              e.preventDefault()
              EditPage()
            }}>
                  <div className="grey-heading-box">
                    <div className="flora-row-common"> 
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Page Name*</label>
                            <input type="text" className="form-control" required value={Name} onChange={(e)=>{
                              setName(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        {/* <div className="flora-two-col ">
                          <div className="form-group">
                            <label className="bold-text-color ">Page Title*</label>
                            <input type="text" className="form-control" required value={Title} onChange={(e)=>{
                              setTitle(e.target.value)}}
                            />
                            
                          </div>
                        </div> */}
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Meta Title</label>
                            <input type="text" className="form-control" value={MetaTitle} onChange={(e)=>{
                              setMetaTitle(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Meta Description</label>
                            <input type="text" className="form-control"  value={MetaDiscription} onChange={(e)=>{
                              setMetaDiscription(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Meta Keywords</label>
                            <input type="text" className="form-control"  value={MetaKeywords} onChange={(e)=>{
                              setMetaKeywords(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        
                        {/* <div className="flora-two-col ">
                          <div className="form-group">
                            <label className="bold-text-color ">Image</label>
                            <input type="file" className="form-control" onChange={(e)=>{
                              setName(e.target.files[0])
                            }}  />
                            
                          </div>
                        </div> */}
                        <div className="flora-third-col bottom-gap ">
                          <div className="form-group switch-statsu-full">
                            <label className="bold-text-color ">Status</label>
                            <Switch checked={Status} onChange = {(e)=>setStatus(e)} disabled={false} height={30}
                              width={60}
                              id="normal-switch"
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
                   initData={Content} 
                   data={Content}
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
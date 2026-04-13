import React, { useEffect, useState } from 'react';
import Select from "react-select";
import swal from "sweetalert";
import cookie from 'js-cookie';
import { CKEditor } from 'ckeditor4-react';
import { useRouter } from 'next/router';
import axiosInstance from '@/axiosConfig';
import Cookies from 'js-cookie';
import Head from 'next/head';
import Loader from "@/components/loader";
import Switch from "react-switch";
import { Button, Form, Modal } from 'react-bootstrap';

function Addproduct() {
  const[ActiveProducts, setActiveProducts]= useState([]);
  const[Sections, setSections]= useState([]);
  const[FullPageLoading, setFullPageLoading]= useState(false);
  const[SectionType, setSectionType]= useState(["Rich Text", "Product Slider"]);
  const [showAddAddress, setShowAddAddress]= useState(false)
  const[permissions, setPermissions] = useState('');
  const sectionsEndRef = React.useRef(null);

  const router = useRouter();
  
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
  const getAll= async () =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Products = await axiosInstance.post('/admin/home_page/getAll');
    setSections(Products.data.data)
  }
  const allUpdate= async () =>{
    try{

      setFullPageLoading(true)
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      const Products = await axiosInstance.post('/admin/home_page/update',Sections);
      setFullPageLoading(false)
      // swal("Data Updated Successfully")
      swal({
        title:'Success',
        text:'The section has been updated',
        icon:'success',
        button:'Ok'
      })
      // setSections(Products.data.data)
    }catch(err){
          swal({
            title:"Error!",
            buttons:'Ok'
          })
    }
  }
  
 
 

  useEffect(()=>{
    if(cookie.get('permissions')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))

    
  
      if(!JSON.parse(per).includes('addSectionToHomepage')){
        // router.push('/404')
        getAllActiveProducts()
    getAll()

      }else{
        getAllActiveProducts()
    getAll()
      }
    }else if(!cookie.get('adminToken') || !cookie.get('permissions') ){
      router.push('/admin-login')
    }

  },[])
  
  return (
    <>
      <Head>
        <script src="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.js"></script>
        <link rel="stylesheet" href="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.css" />
      </Head>
      {FullPageLoading ? <Loader /> :
        <div className="page-content">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Admin Home</h1>
            </div>
            <div className="heading-right-content">
              <button className="fill-button" onClick={() => router.back()}>Back</button>
            </div>
          </div>
          <div className="grey-form-wrp admin-home-label">
            <div className="header-row flora-row-common" style={{marginBottom: "20px", gap: "10px"}}>
              <button className="fill-button" style={{maxWidth: "200px"}} onClick={() => {
                setSections([...Sections, {
                  "section_name": "",
                  "section_type": "Rich Text",
                  "priority": "",
                  "content": "",
                  "products": [],
                  "heading": "",
                  "view_all_url": "",
                  background_img: "",
                  status: true
                }]);
                setTimeout(() => {
                  if (sectionsEndRef.current) {
                    sectionsEndRef.current.scrollIntoView({ behavior: 'smooth' });
                  }
                }, 100);
              }}>Add New Section</button>
              {permissions.includes('addSectionToHomepage') &&
                <button className='admin-banner-btn blank-button' style={{maxWidth: "200px"}} onClick={() => setShowAddAddress(true)}><span><i className="fa-solid fa-image" style={{marginRight: "8px"}}></i></span>Banner Size</button>
              }
            </div>
            <Modal show={showAddAddress} className="pincode-popup-bx bannersize-box" onHide={() => {
              setShowAddAddress(false)
            }}>
              <Modal.Dialog>
                <Modal.Header closeButton>
                  <Modal.Title>Image/ Banner sizes</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                  <ol>
                    <li>Top Banner - 1974px X 362px</li>
                    <li>Single Image size in Category Slider- 357px X 214px</li>
                    <li>Our Promise to you - 270px X 240px</li>
                    <li>Product Slider Images - 600px X 600px</li>
                    <li>Single Image size in Sections:  446px X 267px</li>
                  </ol>
                </Modal.Body>
              </Modal.Dialog>
            </Modal>
            {Sections.map((sec, index) => {
              return (
                <div className="grey-heading-box" key={index}>
                  <div className="flora-row-common">
                    <div className="flora-four-col ">
                      <div className="form-group">
                        <label className="bold-text-color ">Section Name</label>
                        <input type="text" className="form-control" required value={sec.section_name} onChange={(e) => {
                          let arr = [...Sections]
                          let obj = { ...sec }
                          obj["section_name"] = e.target.value
                          arr[index] = obj
                          setSections(arr)
                        }} />
                      </div>
                    </div>
                    <div className="flora-four-col ">
                      <div className="form-group">
                        <label className="bold-text-color ">Section Type</label>
                        <select value={sec.section_type} onChange={(e) => {
                          let arr = [...Sections]
                          let obj = { ...sec }
                          obj["section_type"] = e.target.value
                          arr[index] = obj
                          setSections(arr)
                        }}>
                          <option value="">Select</option>
                          {SectionType.map((cur) => <option value={cur} key={cur}>{cur}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="flora-four-col">
                      <div className="form-group">
                        <label className="bold-text-color ">Section Priority</label>
                        <input type="number" className="form-control" value={sec.priority} required onChange={(e) => {
                          let arr = [...Sections]
                          let obj = { ...sec }
                          obj["priority"] = e.target.value
                          arr[index] = obj
                          setSections(arr)
                        }} />
                      </div>
                    </div>
                    {permissions.includes('deactivateSectionFromHomepage') &&
                      <div className="flora-four-col">
                        <div className="form-group">
                          <label className="bold-text-color ">Status</label>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Switch checked={sec.status}
                              onChange={(e) => {
                                let arr = [...Sections]
                                let obj = { ...sec }
                                obj["status"] = e
                                arr[index] = obj
                                setSections(arr)
                              }}
                              disabled={false}
                              height={30}
                              width={60}
                              id="normal-switch"
                            />
                            <button
                              onClick={() => {
                                let arr = [...Sections];
                                arr.splice(index, 1);
                                setSections(arr);
                              }}
                              style={{
                                background: '#e74c3c',
                                color: '#fff',
                                border: 'none',
                                padding: '6px 8px',
                                fontSize: '12px',
                                borderRadius: '4px',
                                cursor: 'pointer'
                              }}
                              title="Delete section"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    }
                    {/* ...existing code... */}
                    {sec.section_type == "Rich Text" && <div className="flora-one-col ">
                      <div className="form-group">
                        <label className="bold-text-color"> Enter Content{" "}</label>
                        <CKEditor
                          config={{
                            allowedContent: true,
                          }}
                          initData={sec.content}
                          data={sec.content}
                          onChange={(e) => {
                            let arr = [...Sections]
                            let obj = { ...sec }
                            obj["content"] = e.editor.getData()
                            arr[index] = obj
                            setSections(arr)
                          }} />
                      </div>
                    </div>}
                    {sec.section_type == "Product Slider" &&
                      <>
                        <div className="flora-one-col">
                          <div className="form-group">
                            <label className="bold-text-color"> Select Product</label>
                            <Select
                              className="form-control"
                              defaultValue={[]}
                              isMulti
                              value={sec.products}
                              name="Select Products"
                              options={ActiveProducts}
                              onChange={(cat) => {
                                let arr = [...Sections]
                                let obj = { ...sec }
                                obj["products"] = cat
                                arr[index] = obj
                                setSections(arr)
                              }}
                            />
                          </div>
                        </div>
                        <div className='flora-row-common'>
                          <div className="flora-third-col ">
                            <div className="form-group">
                              <label className="bold-text-color ">Heading</label>
                              <input type="text" className="form-control" required value={sec.heading} onChange={(e) => {
                                let arr = [...Sections]
                                let obj = { ...sec }
                                obj["heading"] = e.target.value
                                arr[index] = obj
                                setSections(arr)
                              }} />
                            </div>
                          </div>
                          <div className="flora-third-col ">
                            <div className="form-group">
                              <label className="bold-text-color ">View all url</label>
                              <input type="text" className="form-control" required value={sec.view_all_url} onChange={(e) => {
                                let arr = [...Sections]
                                let obj = { ...sec }
                                obj["view_all_url"] = e.target.value
                                arr[index] = obj
                                setSections(arr)
                              }} />
                            </div>
                          </div>
                          <div className="flora-third-col ">
                            <div className="form-group">
                              <label className="bold-text-color ">Background Image url</label>
                              <input type="text" className="form-control" required value={sec.background_img} onChange={(e) => {
                                let arr = [...Sections]
                                let obj = { ...sec }
                                obj["background_img"] = e.target.value
                                arr[index] = obj
                                setSections(arr)
                              }} />
                            </div>
                          </div>
                        </div>
                      </>
                    }
                  </div>
                </div>
              )
            })}
            {/* Scroll anchor for auto-scroll */}
            <div ref={sectionsEndRef}></div>
            <button className="fill-button" type="submit" onClick={(e) => {
              e.preventDefault()
              allUpdate()
            }}>Submit</button>
          </div>
        </div>
      }
    </>
  );
}

export default Addproduct;

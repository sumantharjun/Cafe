import Head from 'next/head'
import React, { useState } from 'react'
import axiosInstance from "@/axiosConfig";
import swal from 'sweetalert';


export const getServerSideProps=async(context)=>{
    const Response = await axiosInstance.post('/admin/page/GetActiveOne',{slug:'corporate'})
    return{  
             props:{data:Response.data.data}
    }
  }
 

function Corporate(props) {
	const [Page, setPage] = useState(props.data)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        mobile: '',
        reason: 'Request', // Default reason
        feedbackText: '',
      });
      const [loading, setLoading] = useState(false);
    
    
      const [validationErrors, setValidationErrors] = useState({});
    
      const handleInputChange = (e) => {
        const { name, value } = e.target;
        
        // Allow only numeric characters for the mobile field
        if (name === 'mobile' && /^\d{10,13}$/.test(value)) {
          setFormData({ ...formData, [name]: value });
      }
      // For other fields, update the state without any restrictions
      else {
        setFormData({ ...formData, [name]: value });
      }
      };
      
    
      const validateForm = () => {
        const errors = {};
        if (!formData.name.trim()) {
          errors.name = 'Name is required';
        }
      
    
      // Validate email field
      if (!formData.email.trim()) {
        errors.email = 'Email is required';
      } else if (!isValidEmail(formData.email)) {
        errors.email = 'Invalid email format';
      }
    
      // Validate mobile field (exactly 13 digits)
      if (!formData.mobile.trim() || formData.mobile.trim().length < 10|| formData.mobile.trim().length >13 || !/^\d+$/.test(formData.mobile)) {
        errors.mobile = 'Invalid mobile number';
      }
        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
      };
    
      const isValidEmail = (email) => {
        // Implement email validation logic 
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      };
    
      const handleSubmit = async (e) => {
        e.preventDefault();
      
        if (validateForm()) {
          setLoading(true); // Show loading indicator
      
          const formDataObject = new FormData();
          formDataObject.append('name', formData.name);
          formDataObject.append('email', formData.email);
          formDataObject.append('mobile', formData.mobile);
          formDataObject.append('reason', formData.reason);
          formDataObject.append('feedback', formData.feedbackText);
          
      
          try {
            const response = await axiosInstance.post('/addFeedback', formDataObject);
            if (response.data.message == "ok") {
              // Handle a successful API response here
              swal('Success!', 'Feedback submitted successfully', 'success');
              setFormData({
                name: '',
                email: '',
                mobile: '',
                reason: 'Request', // Default reason
                feedbackText: '',
              })
             } else {
              // Handle API errors here
              swal('Error', 'Something went wrong', 'error');
              console.error('API error:', response.statusText);
            }
          } catch (error) {
            // Handle network or other errors
            swal('Error', 'An error occurred', 'error');
            console.error('An error occurred:', error);
          } finally {
            setLoading(false); // Hide loading indicator
          }
        }
      };
    
  return (
    <main className='flora-full-container page-content'>
	<div className='static-content-page faq-page-content' dangerouslySetInnerHTML={{ __html: Page.detail }} />
    <div className='query-form'>
    <div class="contact-detail">
								<h4>Send  us a message</h4>
                                <form onSubmit={handleSubmit} className="flora-row">
        <div className="form-group half-width">
          <label htmlFor="name" class="product-small-heading">Name*</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
          />
          {validationErrors.name && (
            <span className="error">{validationErrors.name}</span>
          )}
        </div>
        <div class="form-group half-width">
            <label class="product-small-heading">Email*</label>
            <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
          />
          {validationErrors.email && (
            <span className="error">{validationErrors.email}</span>
          )}
          </div>
          <div class="form-group half-width">
            <label class="product-small-heading">Phone No*</label>
            <input
            type="number"
            id="mobile"
            name="mobile"
            value={formData.mobile}
            onChange={handleInputChange}
          />
          {validationErrors.mobile && (
            <span className="error">{validationErrors.mobile}</span>
          )}
										</div>
        {/* Repeat similar input fields for other form fields */}
        <div className="form-group half-width">
          <label class="product-small-heading" htmlFor="reason">Reason</label>
          <select
            id="reason"
            name="reason"
            value={formData.reason}
            onChange={handleInputChange}
          >
												
            <option value="Request">Request</option>
            <option value="Enquiries">Enquiries</option>
            <option value="Feedback">Feedback</option>
            <option value="Payments">Payments</option>
            <option value="Others">Others</option>
            {/* Add more options */}
          </select>
        </div>
        <div className="form-group">
          <label className="product-small-heading" htmlFor="feedbackText">What’s in your mind?(*)</label>
          <textarea
            id="feedbackText"
            name="feedbackText"
            value={formData.feedbackText}
            onChange={handleInputChange}
          ></textarea>
        </div>
        <div className="form-group">
            {loading ?  <button type="submit" disabled className="flora-bright-button">
            Submitting
          </button>:
          <button type="submit" className="flora-bright-button">
            Submit
          </button>}
        </div>
                            </form>
							</div>
    </div>
 </main>
  )
}

export default  Corporate
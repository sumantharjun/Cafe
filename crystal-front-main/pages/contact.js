import React, { useEffect, useState } from 'react';
import swal from 'sweetalert';
import axiosInstance from "@/axiosConfig";

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    reason: 'Request', // Default reason
    feedbackText: '',
  });
  const [loading, setLoading] = useState(false);


  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://embed.tawk.to/5c2725ce82491369ba9fd7b6/default';
    script.charset = 'UTF-8';
    script.setAttribute('crossorigin', '*');
    document.head.appendChild(script);

      window.dataLayer = window.dataLayer || [];
      function gtag() {
        window.dataLayer.push(arguments);
      }
      gtag('js', new Date());
      gtag('config', 'G-LK4JLESVFV');
      
    return () => {
      document.head.removeChild(script);
    };
  }, []);
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Allow only numeric characters for the mobile field
    if (name === 'mobile' && /^\d{0,13}$/.test(value)) {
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
      formDataObject.append('orderId', formData.orderId);
      
  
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
            orderId: ''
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
    <main class="page-content">
			<div class="flora-full-container">
				<div class="contact-us-wrp">
					<div class="flora-row">
						<div class="flora-half-col left-part-contact">
							<div class="contact-detail">
								<h4>Contact Info</h4>
								<ul class="flora-row">
									<li class="contact-list flora-row">
										<div class="contact-icon">
											<div class="ct-fig">
												<img src="img/phone-icon.svg"/>
											</div>
										</div>
										<div class="contact-text">
											<h6>Phone</h6>
											<p>+91 9347465441</p>
										</div>
									</li>
									<li class="contact-list flora-row">
										<div class="contact-icon">
											<div class="ct-fig">
												<img src="img/whatsapp-icon.svg"/>
											</div>
										</div>
										<div class="contact-text">
											<h6>Whatsapp</h6>
											<p>+91 9347465441</p>
										</div>
									</li>
									<li class="contact-list flora-row">
										<div class="contact-icon">
											<div class="ct-fig">
												<img src="img/mail-icon.svg"/>
											</div>
										</div>
										<div class="contact-text">
											<h6>Email</h6>
											<p><a href="mailto:sribhishmaenterprises@gmail.com">sribhishmaenterprises@gmail.com</a></p>
										</div>
									</li>
								</ul>
							</div>
							<div class="contact-detail">
								<h4>Opening Hours</h4>
								<ul class="flora-row">
									<li class="contact-list flora-row" >
										<div class="contact-icon">
											<div class="ct-fig">
												<img src="img/clock-iocn.svg"/>
											</div>
										</div>
										<div class="contact-text">
											<h6>Monday - Sunday </h6>
											<p>8:00AM - 9:00PM</p>
										</div>
									</li>
								</ul>
							</div>
							
						</div>
						<div class="flora-half-col right-part-contact">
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

                    <div class="form-group half-width">
            <label class="product-small-heading">Order Id</label>
            <input
            type="text"
            id="orderId"
            name="orderId"
            value={formData.orderId}
            onChange={handleInputChange}
          />
          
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
          <label className="product-small-heading" htmlFor="feedbackText">What’s in your mind?*</label>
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
					</div>
				</div>
			</div>	
				
				
			
		</main>
  );
}

export default Contact;

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import swal from 'sweetalert';

export default function ForgetPassword() {
    const router = useRouter()
  const [formData, setFormData] = useState({
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(()=>{
    setFormData({...formData, user_id:router.query.user_id})
  },[router.query])

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  
  const handleSubmit = async () => {
    setIsLoading(true);
    setError('');

    // Validate the form data here (e.g., check if password, phone, and password are valid)
    if (!formData.password) {
      setError('Please fill in all required fields.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await axiosInstance.post('/user/UpdateForgetPassword', formData); // Replace '/signup' with your API endpoint
      if (response.status === 200) {
        swal('Your Password has been updated, login to continue')
        setTimeout(()=>{
          window.location = '/login'   
        }, 2000)
      } else {
       
        setError('Something went. Please try again later.');
      }
    } catch (error) {
      console.error('Error:', error);
      setError(error.response.data.message);
    //   swal({
    //     title: "Login Failed!",
    //     text: error.response.data.message,
    //     timer: 2000,
    //     icon: "warning",
    //      dangerMode: true,
    //   });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="page-content">
      <div className="flora-form-wrapper">
        <div className="flora-full-container">
          <div className="flora-form login-form-page">
            <h2>Reset Password</h2>
            <form onSubmit={(e)=>{
              e.preventDefault();
              handleSubmit();
            }}>
              <div className="form-group">
                <label className="product-small-heading">Password</label>
                <input
                  type="text"
                  className="form-control"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="form-group">
			<span class="dt-actoun-not"><a href="/login">Login</a></span>
							
              </div>
              <div className="form-group">
                <button
                  type="submit"
                  className="flora-bright-button"
                  onClick={handleSubmit}
                  disabled={isLoading}
                >
                  {isLoading ? 'Reseting...' : 'Reset'}
                </button>
              </div>
            </form>
            {error && <p className="error-message">{error}</p>}
            
          </div>
        </div>
      </div>
    </main>
  );
}

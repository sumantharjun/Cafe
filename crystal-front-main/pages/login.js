import React, { useState } from 'react';
import { useRouter } from 'next/router';
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import swal from 'sweetalert';

export default function Signup() {
    const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    contactNumber: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  const mergeCart = async(mergeStatus, user_id, guest_cart_id)=>{
    let Response = await axiosInstance.post(`/mergeCart`,{mergeStatus, user_id, guest_cart_id})
    cookie.set("cartId", Response.data.data._id)
        // router.push('/account')
        window.location = '/'

  }
  const handleSubmit = async () => {
    setIsLoading(true);
    setError('');

    // Validate the form data here (e.g., check if email, phone, and password are valid)
    if (!formData.email || !formData.password) {
      setError('Please fill in all required fields.');
      swal({
        text:'Oops!You missed one/more required field(s).'
      })
      setIsLoading(false);
      return;
    }

    try {
      const response = await axiosInstance.post('/login', formData); // Replace '/signup' with your API endpoint
      if (response.status === 200) {
        cookie.set("userToken", response.data.token)
        cookie.set("userName", response.data.user.name)
        cookie.set("user_id",response.data.user._id )

        if(cookie.get('cartId')){
          mergeCart(false, response.data.user._id, cookie.get('cartId'))
        } else{
        // router.push('/account')
        cookie.set('cartId', response.data.cart._id)
        setTimeout(()=>{
         window.location = '/'
        },1000)

        }

        
        // Signup successful
        // You can handle the success case here (e.g., redirect to login page)
      } else {
        // Signup failed
        // You can handle the error case here (e.g., show an error message)
        setError('Signup failed. Please try again later.');
      }
    } catch (error) {
      console.error('Error:', error);
      setError(error?.response?.data?.message);
      swal({
        title: "Log in Failed!",
        text: error?.response?.data?.message,
        timer: 2000,
        icon: "warning",
         dangerMode: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="page-content">
      <div className="flora-form-wrapper">
        <div className="flora-full-container">
          <div className="flora-form login-form-page">
            {/* <h2>Sign in</h2> */}
            <form className='sign-in-new-box' onSubmit={(e)=>{
              e.preventDefault();
              handleSubmit();
            }}>
              <div className="form-group">
                <label className="product-small-heading">Email</label>
                <input
                  type="text"
                  className="form-control"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label className="product-small-heading">Password</label>
                <input
                  type="password"
                  className="form-control"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                />
              </div>
             
              <div className="form-group">
                <button
                  type="submit"
                  className="flora-bright-button"
                  onClick={handleSubmit}
                  disabled={isLoading}
                >
                  {isLoading ? 'Signing in...' : 'Sign in'}
                </button>
                <span class="rember"><a href="/forgot-password">Forgot password?</a></span>
              </div>
              <div className='form-group'>
                <button type="button" className='flora-blank-button' onClick={()=>router.push('/signup')}>Sign Up</button>
              </div>

            </form>
            {/* {error && <p className="error-message">{error}</p>} */}
            
          </div>
        </div>
      </div>
    </main>
  );
}

import React, { useEffect, useState } from 'react';
import cookie from 'js-cookie';
import axiosInstance from '../axiosConfig';
import swal from 'sweetalert';

export default function ForgetPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

 

  const handleLogin = async () => {
    if (!email) {
      swal('Error', 'Email is required.', 'error');
      return;
    }
    try {
      setLoading(true)
      const response = await axiosInstance.post('/admin/ForgetPassword', {
        email
      });
      setLoading(false)
   if(response.status==200){
    swal({
      title:'Success',
      text:'Please check your Email for reset  password link',
     icon:'success'
      

    })
   }


      // You can also redirect the user to a different page here
      // For example: window.location.href = '/dashboard';
    } catch (error) {
      setLoading(false)
      swal('Error', error.response.data.message, 'error');
    }
  };

  return (
    <>
      <div className="login-box">
        <div className="logo-icon">
          <img src="images/logo.png" alt="Logo" />
        </div>
        <form className="login-form" onSubmit={(e)=>{
          e.preventDefault()
          handleLogin()
        }}>
          <div className="form-group">
            <input
              type="email"
              placeholder="Enter email address"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <a href="/admin-login" className="text-body">
              Login
            </a>
          </div>
          <div className="form-group">
            {loading ? <button type="button" className="fill-button">
            Submitting
            </button> :
            <button type="button" className="fill-button" onClick={handleLogin}>
              Submit
            </button>}
          </div>
        </form>
      </div>
    </>
  );
}

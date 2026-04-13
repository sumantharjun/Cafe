import React, { useEffect, useState } from 'react';
import cookie from 'js-cookie';
import axiosInstance from '../axiosConfig';
import swal from 'sweetalert';
import { useRouter } from 'next/router';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const router = useRouter()
  useEffect(()=>{
    if(cookie.get('adminToken')){
      cookie.remove("adminToken")
    }
  },[])

  const handleLogin = async () => {
    if (!email || !password) {
      swal('Error', 'Both email and password are required.', 'error');
      return;
    }
    setLoading(true)

    try {
      const response = await axiosInstance.post('/adminLogin', {
        email,
        password,
      });
      

      setLoading(false)
      if(response.status == 200){
        const token = response.data.token; 
        cookie.set('adminToken', token,{expires:1});
        cookie.set('adminID', response.data._id, {expires:1});
        cookie.set('userName',response.data.username, {expires:1})
        cookie.set('userRole',response.data.user_role.role_name, {expires:1})
        cookie.set('permissions', JSON.stringify(response.data.user_role.modules),{expires:1})
        router.push('/')
      } else {
        setLoading(false)
        swal('Error', 'Login failed. Please check your credentials.', 'error');
      }
       
    } catch (error) {
      console.error('Login failed', error);
      setLoading(false)
      swal('Error', 'Login failed. Please check your credentials.', 'error');
    }
  };

  return (
    <>
      <div className="login-box">
        <div className="login-logo">
          <img src="/images/Cheroney-removebg-preview.png" alt="Cheroney Logo" className="login-logo-img" />
        </div>
        <form className="login-form" onSubmit={(e)=>{
          e.preventDefault()
          handleLogin()
        }}>
          <div className="form-group">
            <input
              type="email"
              placeholder="Enter email address"
              className="form-control login-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <input
              type="password"
              placeholder="Password"
              className="form-control login-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <a href="/forgot-password" className="text-body">
              Forgot password?
            </a>
          </div>
          <div className="form-group">
            {loading ? 
            <button type="submit" className="fill-button">
              Login-in..
            </button> : <button type="submit" className="fill-button" onClick={handleLogin}>
              Login
            </button>}
          </div>
        </form>
      </div>

      <style jsx>{`
        .login-box {
          background: rgba(247, 243, 233, 0.95) !important;
          box-shadow: 0 8px 32px rgba(122, 78, 39, 0.2);
          border: 2px solid #7A4E27;
          padding: 12px 20px 20px;
        }

        .login-logo {
          display: flex;
          justify-content: center;
          align-items: center;
          padding-top: 4px;
          margin-bottom: 12px;
        }

        .login-logo-img {
          max-width: 180px;
          height: auto;
          display: block;
        }

        :global(.login-input) {
          background-color: white !important;
          border: 2px solid #7A4E27 !important;
          color: #000 !important;
          font-size: 16px !important;
          padding: 12px 16px !important;
        }

        :global(.login-input::placeholder) {
          color: #999 !important;
          opacity: 1 !important;
        }

        :global(.login-input:focus) {
          background-color: white !important;
          border-color: #5A3818 !important;
          box-shadow: 0 0 0 4px rgba(122, 78, 39, 0.1) !important;
          outline: none !important;
        }

        :global(.text-body) {
          color: #7A4E27 !important;
          text-decoration: none;
          font-weight: 600;
          transition: all 0.3s ease;
        }

        :global(.text-body:hover) {
          color: #5A3818 !important;
          text-decoration: underline;
        }
      `}</style>
    </>
  );
}

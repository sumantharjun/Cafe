import React, { useState, useEffect } from 'react';
import axiosInstance from '../axiosConfig';
import swal from 'sweetalert';
import { useRouter } from 'next/router';
export async function getServerSideProps(context) {
  const { query } = context;
  const token = query.token || ''; // Access the 'token' query parameter

  return {
    props: {
      token,
    },
  };
}
export default function ResetPassword(props) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
const router = useRouter()

  useEffect(() => {
    if (!props.token) {
        console.log(router)
      swal('Error', 'Your link is broken. Please forget your password again.', 'error').then(()=>{
        router.push('/forget-password')
      });
    } 
  }, []);
  const handleResetPassword = async () => {
    if (!password || !confirmPassword) {
      swal('Error', 'Both password and confirm password are required.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      swal('Error', 'Passwords do not match.', 'error');
      return;
    }

    setLoading(true);

    try {
      const response = await axiosInstance.post('/vendor/UpdatePassword', {
        password,
        vendor_id:props.token
      });
      setLoading(false);
      const token = response.data.token; // Assuming the response contains a token field
      // You can store the token in a cookie or perform any other necessary action
    } catch (error) {
      console.error('Password reset failed', error);
      swal('Error', 'Password reset failed. Please try again.', 'error');
    }
  };

  return (
    <>
      <div className="login-box">
        <div className="logo-icon">
          <img src="images/logo.png" alt="Logo" />
        </div>
        <form className="login-form" onSubmit={(e) => e.preventDefault()}>
          <div className="form-group">
            <input
              type="password"
              placeholder="New Password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <input
              type="password"
              placeholder="Confirm New Password"
              className="form-control"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            {loading ? (
              <button type="button" className="fill-button">
                Resetting Password...
              </button>
            ) : (
              <button
                type="button"
                className="fill-button"
                onClick={handleResetPassword}
              >
                Reset Password
              </button>
            )}
          </div>
        </form>
      </div>
    </>
  );
}

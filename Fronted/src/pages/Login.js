import React, { useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext' // Integrated Universal Auth

function Login () {
  const navigate = useNavigate()
  const { login } = useAuth() // Access global login function

  const [mobile, setMobile] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)

    try {
      if (!otpSent) {
        // --- STAGE 1: SEND OTP ---
        const res = await fetch('http://localhost:5000/api/user/send-otp', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include', // same as withCredentials: true
          body: JSON.stringify({ mobile })
        })

        const data = await res.json()


        console.log('OTP Sent:', data)
        setOtpSent(true)
        alert('OTP Sent Successfully to ' + mobile)
      } else {
        // --- STAGE 2: VERIFY OTP ---
        const res = await axios.post(
          'http://localhost:5000/api/user/verify-otp',
          { mobile, otp },
          {
            withCredentials: true
          }
        )

        // console.log("Verify Response:", res.data);

        // Accessing the ID using the path you provided from your console
        const userId = res.data.data?.user?.id || res.data.Authid

        if (userId) {
          // login() updates the Context AND LocalStorage simultaneously
          login(userId)

          alert('Login Successful! Welcome to AgriTech.')

          // Redirect to Home - Navbar will update automatically without a reload
          navigate('/')
        } else {
          alert('Login failed: User ID not received from server.')
        }
      }
    } catch (error) {
      console.error('Auth Error:', error)
      alert(
        error.response?.data?.message ||
          'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='auth-overlay'>
      <div className='auth-card'>
        {/* Close Button redirects back to Home */}
        <Link to='/' className='auth-close-btn'>
          &times;
        </Link>

        <div className='auth-header-static'>
          <div className='auth-icon-circle'>🌱</div>
          <h2>Welcome Back</h2>
          <p className='sub-text'>Login to access your farm analytics.</p>
        </div>

        <form className='auth-form' onSubmit={handleSubmit}>
          {/* MOBILE FIELD */}
          <div className='input-group'>
            <label>Mobile Number</label>
            <div className='tel-wrapper'>
              <span className='prefix'>+91</span>
              <input
                type='tel'
                placeholder='9876543210'
                value={mobile}
                onChange={e => setMobile(e.target.value)}
                required
                disabled={otpSent} // Lock mobile input once OTP is sent
              />
            </div>
          </div>

          {/* OTP FIELD (Appears only after mobile is submitted) */}
          {otpSent && (
            <div className='input-group staggered-1'>
              <label>Enter 6-Digit OTP</label>
              <input
                type='number'
                placeholder='0 0 0 0 0 0'
                value={otp}
                onChange={e => setOtp(e.target.value)}
                required
                autoFocus
              />
              <p
                className='resend-link'
                onClick={() => setOtpSent(false)}
                style={{ cursor: 'pointer' }}
              >
                Change mobile number?
              </p>
            </div>
          )}

          {/* DYNAMIC SUBMIT BUTTON */}
          <button type='submit' className='submit-btn' disabled={loading}>
            {loading
              ? 'Processing...'
              : otpSent
              ? 'Verify & Access Lab ⚡'
              : 'Get Verification Code'}
          </button>
        </form>

        <div className='auth-footer'>
          <p>
            By logging in, you agree to our <span>Terms of Service</span>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login

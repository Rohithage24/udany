import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

function ProfilePage () {
  const { authId } = useAuth()
//  console.log(authId);
   const authID =  authId;
  const [profileExists, setProfileExists] = useState(false)

  const [formData, setFormData] = useState({
    authID: authID,
    name: '',
    email: '',
    password: '',
    serviceNo: '',
    mobile: '',
    address: ''
  })

  // Sparkles
  const [sparkles, setSparkles] = useState([])

  useEffect(() => {
    const newSparkles = Array.from({ length: 120 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 3 + 2}px`,
      delay: `${Math.random() * 5}s`,
      duration: `${Math.random() * 3 + 2}s`
    }))
    setSparkles(newSparkles)
  }, [])

  // --------------------------------
  // Check if profile exists
  // --------------------------------
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/profile/profile/${authID}`, {
            withCredentials: true
          }
        )
          // console.log(res.data);

        if (res.data) {
          // console.log(res.data);
          
          setProfileExists(true)
          setFormData(res.data.data.user) // autofill form
        }
      } catch (error) {
        console.log('Profile not found')
        setProfileExists(false)
      }
    }

    if (authID) {
      fetchProfile()
    }
  }, [authID])

  // Handle Change
  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  // --------------------------------
  // Submit Form
  // --------------------------------
  const handleSubmit = async e => {
    e.preventDefault()

    try {
      if (profileExists) {
        // UPDATE PROFILE
        await axios.patch(
          'http://localhost:5000/api/profile/Profile',
          { authID, ...formData },
          {
            withCredentials: true
          }
        )
        alert('Profile Updated Successfully')
      } else {
        // CREATE PROFILE
        // console.log("auth ID",authID);
        
        await axios.post(
          'http://localhost:5000/api/profile/createProfile',
          { authID, ...formData },
          {
            withCredentials: true
          }
        )
        alert('Profile Created Successfully')
        setProfileExists(true)
      }
    } catch (error) {
      console.error(error)
      alert('Something went wrong')
    }
  }

  return (
    <div className='analysis-page-container'>
      <div className='analysis-bg-overlay'></div>

      <div className='sparkle-container'>
        {sparkles.map(s => (
          <div
            key={s.id}
            className='sparkle'
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
              animationDuration: s.duration
            }}
          />
        ))}
      </div>

      <section className='content-wrap staggered-1'>
        <div className='analysis-header'>
          <span className='badge-ai'>Farmer Identity Module</span>
          <h1>
            Farmer <span className='text-highlight'>Profile</span>
          </h1>
        </div>

        <div className='profile-card-container'>
          <form className='profile-form-grid' onSubmit={handleSubmit}>
            <div className='form-group full-width'>
              <label>Name</label>
              <input
                type='text'
                name='name'
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className='form-group full-width'>
              <label>Email</label>
              <input
                type='email'
                name='email'
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className='form-group'>
              <label>Mobile</label>
              <input
                type='text'
                name='mobile'
                value={formData.mobile}
                onChange={handleChange}
              />
            </div>

            <div className='form-group'>
              <label>Service Number</label>
              <input
                type='text'
                name='serviceNo'
                value={formData.serviceNo}
                onChange={handleChange}
              />
            </div>

            <div className='form-group full-width'>
              <label>Address</label>
              <textarea
                name='address'
                rows='2'
                value={formData.address}
                onChange={handleChange}
              />
            </div>

            <div className='button-center-container full-width'>
              <button type='submit' className='btn-detail-analysis'>
                {profileExists ? 'Update Profile' : 'Create Profile'} ✓
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  )
}

export default ProfilePage

// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";

// function ProfilePage() {
//   const navigate = useNavigate();
//   const {authID} = useAuth();

//   const [formData, setFormData] = useState({
//     name: "",
//     address: "",
//     jilha: "",
//     taluka: "",
//     gao: "",
//     surveyNumber: ""
//   });

//   // --- 120 Sparkles Background ---
//   const [sparkles, setSparkles] = useState([]);
//   useEffect(() => {
//     const newSparkles = Array.from({ length: 120 }).map((_, i) => ({
//       id: i,
//       left: `${Math.random() * 100}%`,
//       top: `${Math.random() * 100}%`,
//       size: `${Math.random() * 3 + 2}px`,
//       delay: `${Math.random() * 5}s`,
//       duration: `${Math.random() * 3 + 2}s`,
//     }));
//     setSparkles(newSparkles);
//   }, []);

//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     console.log("Profile Saved:", formData);
//     // You can add a success toast or navigation here
//   };

//   return (
//     <div className="analysis-page-container">
//       <div className="analysis-bg-overlay"></div>
//       <div className="sparkle-container">
//         {sparkles.map((s) => (
//           <div key={s.id} className="sparkle" style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay, animationDuration: s.duration }} />
//         ))}
//       </div>

//       <section className="content-wrap staggered-1">
//         <div className="analysis-header">
//           <span className="badge-ai">Farmer Identity Module</span>
//           <h1>Farmer <span className="text-highlight">Profile</span></h1>
//         </div>

//         <div className="profile-card-container">
//           <form className="profile-form-grid" onSubmit={handleSubmit}>

//             {/* Basic Info */}
//             <div className="form-group full-width staggered-1">
//               <label>Full Name</label>
//               <input type="text" name="name" placeholder="Enter your full name" onChange={handleChange} required />
//             </div>

//             <div className="form-group full-width staggered-2">
//               <label>Address</label>
//               <textarea name="address" placeholder="Residential Address" onChange={handleChange} rows="2" />
//             </div>

//             {/* Location Selectors */}
//             <div className="form-group staggered-3">
//               <label>Jilha (District)</label>
//               <select name="jilha" onChange={handleChange} required>
//                 <option value="">Select Jilha</option>
//                 <option value="pune">Pune</option>
//                 <option value="nashik">Nashik</option>
//                 <option value="satara">Satara</option>
//               </select>
//             </div>

//             <div className="form-group staggered-3">
//               <label>Taluka</label>
//               <select name="taluka" onChange={handleChange} required>
//                 <option value="">Select Taluka</option>
//                 <option value="haveli">Haveli</option>
//                 <option value="karad">Karad</option>
//               </select>
//             </div>

//             <div className="form-group staggered-4">
//               <label>Gao (Village)</label>
//               <input type="text" name="gao" placeholder="Enter Village Name" onChange={handleChange} required />
//             </div>

//             <div className="form-group staggered-4">
//               <label>Survey Number</label>
//               <input type="text" name="surveyNumber" placeholder="e.g. D205" onChange={handleChange} required />
//             </div>

//             <div className="button-center-container full-width staggered-4">
//               <button type="submit" className="btn-detail-analysis">
//                 Save Profile Information <span>&check;</span>
//               </button>
//             </div>
//           </form>
//         </div>
//       </section>
//     </div>
//   );
// }

// export default ProfilePage;

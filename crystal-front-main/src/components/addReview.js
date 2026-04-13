import React, { useState } from 'react';
import axiosInstance from "@/axiosConfig";
import ReactStars from 'react-stars'

export default function AddReview({ userToken, id }) {
  const [formData, setFormData] = useState({
    product_id:id,
    rating: '5',
    summary: '',
    review: '',
    image: null, // Initialize image as null
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;

    // If the input field is a file input (image), store the selected file
    if (name === 'image') {
      setFormData({
        ...formData,
        [name]: files[0], // Store the first selected file
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError('');

    // Validate the form data here (e.g., check if all required fields are filled)
    if (!formData.rating || !formData.summary || !formData.review) {
      setError('Please fill in all required fields.');
      setIsLoading(false);
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('product_id', formData.product_id);
      formDataToSend.append('rating', formData.rating);
      formDataToSend.append('summary', formData.summary);
      formDataToSend.append('review', formData.review);
      formDataToSend.append('image', formData.image); // Append the image file to FormData

      const response = await axiosInstance.post('/ratingreviews/add', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${userToken}`, // Include your authentication header if needed
        },
      });

      if (response.status === 200) {
        // Review submitted successfully
        // You can handle the success case here (e.g., show a success message)
        swal('Thank you for writing a review.')
        setFormData({
          product_id:id,
          rating: '5',
          summary: '',
          review: '',
          image: null,
        })
      } else {
        // Review submission failed
        // You can handle the error case here (e.g., show an error message)
        setError('Review submission failed. Please try again later.');
      }
    } catch (error) {
      console.error('Error:', error);
      setError(error.response.data.data);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flora-half-col reveiw-left">
      <div className="flora-row review-inner-heading ">
        
      </div>
      <form>
        <div className="form-group">
          <label>Your Rating</label>
        
          <ReactStars
                  count={5}
                  value={formData.rating}
                  onChange={(r)=>setFormData({
                    ...formData,
                    rating:r
                  })}
                  edit={true}
                  activeColor="#ffd700"
                  size={25}
                  />
        </div>
        <div className="form-group">
          <input
            type="text"
            placeholder="Summary*"
            className="form-control"
            name="summary"
            value={formData.summary}
            onChange={handleInputChange}
          />
        </div>
        <div className="form-group">	
          <textarea
            type="text"
            placeholder="Review*"
            className="form-control"
            name="review"
            value={formData.review}
            onChange={handleInputChange}
          ></textarea>
        </div>
        <div className="form-group">	
          <label>Image</label>
          <input
            type="file"
            className="form-control"
            name="image"
            onChange={handleInputChange}
          />
        </div>
        <div className="form-group">	
          <button
            type="button"
            className="flora-bright-button"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      </form>
      {error && <p className="error-message">{error}</p>}
    </div>
  );
}

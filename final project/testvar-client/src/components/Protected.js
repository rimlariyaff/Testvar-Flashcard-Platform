import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Protected() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProtected = async () => {
      const token = localStorage.getItem('token');
      try {
        const response = await axios.get('http://localhost:5000/api/protected', {
          headers: { Authorization: token },
        });
        setMessage(response.data.message);
      } catch (error) {
        alert('Access denied');
      }
    };

    fetchProtected();
  }, []);

  return <h1>{message}</h1>;
}

export default Protected;

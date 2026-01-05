import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000'; 

// Fetch all flashcards
export const getFlashcards = async () => {
  try {
    
    const token = localStorage.getItem('token');
    console.log(token); 
    if (!token) {
      throw new Error("No token found. Please log in.");
    }
  
    const response = await axios.get(`${API_BASE_URL}/api/flashcards`, {
      headers: {
        Authorization: `Bearer ${token}`, // Include the token in the Authorization header
      },
    });
    console.log(response);
    return response.data;
  } catch (error) {
    console.error("Error fetching flashcards:", error);
    throw error;
  }
};

export const createFlashcard = async (data) => {
  try {
    const token = localStorage.getItem('token'); 
    const response = await axios.post(`${API_BASE_URL}/api/flashcards`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error creating flashcard:', error.response?.data || error.message);
    throw error;
  }
};

// Update an existing flashcard (you could modify this to support editing)
export const updateFlashcard = async (id, data) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/api/flashcards/${id}`, data);
    return response.data;
  } catch (error) {
    console.error("Error updating flashcard:", error);
    throw error;
  }
};


export const resetPassword = async (email, newPassword,confirmPassword) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.post(`${API_BASE_URL}/api/reset-password`,
      { email, newPassword,confirmPassword },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log('Response:', response.data);
    return response.data; 
  } catch (error) {
    console.error('Error resetting password:', error.response?.data || error.message);
    throw error; 
  }
};


// Delete a flashcard
export const deleteFlashcard = async (id) => {
  try {
    await axios.delete(`${API_BASE_URL}/api/flashcards/${id}`);
  } catch (error) {
    console.error("Error deleting flashcard:", error);
    throw error;
  }
};

// Get the current settings for the admin
export const getSettings = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/admin/limit`);
    return response.data;
  } catch (error) {
    console.error("Error fetching settings:", error);
    throw error;
  }
};

// Update the daily flashcard creation limit
export const updateSettings = async (data) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/api/admin/limit`, data);
    return response.data;
  } catch (error) {
    console.error("Error updating settings:", error);
    throw error;
  }
};

export default { getFlashcards, createFlashcard, updateFlashcard, deleteFlashcard, getSettings, updateSettings,resetPassword };

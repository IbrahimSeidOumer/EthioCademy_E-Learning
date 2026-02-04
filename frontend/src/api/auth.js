import axios from "axios";
import BASE_URL from "./config";

export const login = async () => {
  try {
    const res = await axios.post(`${BASE_URL}/users/login/`);
    
    localStorage.setItem("access", res.data.access);
    localStorage.setItem("refresh", res.data.refresh);

    localStorage.setItem("user_id", res.data.user.id);
    localStorage.setItem("first_name", res.data.user.first_name);
    localStorage.setItem("last_name", res.data.user.last_name);
    localStorage.setItem("email", res.data.user.email);
    localStorage.setItem("role", res.data.user.role);

    if (res.data.user.tutor_approval_status) {
      localStorage.setItem(
        "tutor_approval_status",
        res.data.user.tutor_approval_status
      );
    }

    return res.data;
  } catch (error) {
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    } else if (error.response?.data) {
      throw new Error(JSON.stringify(error.response.data));
    } else {
      throw new Error(error.message || "Login failed");
    }
  }
};

export const registerUser = async (data) => {
  try {
    const res = await axios.post(`${BASE_URL}/users/register/`, data);
    return res.data;
  } catch (error) {
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    } else if (error.response?.data) {
      throw new Error(JSON.stringify(error.response.data));
    } else {
      throw new Error(error.message || "Registration failed");
    }
  }
};

export const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("access")}`,
  },
});

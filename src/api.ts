import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8000/api/kruskal";

export interface ApiResponse {
    message: string;
}

export const fetchMessage = async (): Promise<ApiResponse> => {
    try {
      const response = await axios.get<ApiResponse>(`${API_BASE_URL}`);
      console.log(response.data);
      return response.data;
    } catch (error) {
      console.error("Error fetching message:", error);
      return { message: "Error fetching data" };
    }
  };


import React, { useEffect, useState } from "react";
import { fetchMessage, ApiResponse } from "./api";

const MessageComponent: React.FC = () => {
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    const getMessage = async () => {
      const response: ApiResponse = await fetchMessage();
      setMessage(response.message);
    };
    getMessage();
  }, []);

  return <h1>{message}</h1>;
};

export default MessageComponent;

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ProductsPage() {
  const navigate = useNavigate();
  
  useEffect(() => {
    // We merged Products and Frontpage into the Amazon Layout on HomePage.jsx
    navigate('/home');
  }, [navigate]);

  return null;
}

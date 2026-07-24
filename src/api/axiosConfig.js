
import axios from 'axios';
import { API_BASE } from '../config/apiEndpoints';

const apiClient = axios.create({
    baseURL: API_BASE, // No '/api' here
    headers: { 'Content-Type': 'application/json' }
});

export default apiClient;
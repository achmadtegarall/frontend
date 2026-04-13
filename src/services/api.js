import axios from 'axios'
import Swal from 'sweetalert2'
import { STORAGE_KEYS } from '@/utils/constants'

const baseURLEnv = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const finalBaseURL = baseURLEnv.endsWith('/') ? baseURLEnv.slice(0, -1) : (baseURLEnv.endsWith('/api') ? baseURLEnv : baseURLEnv + '/api');

const api = axios.create({
  baseURL: finalBaseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    
    if (config.url && config.url.startsWith('/') && !config.url.startsWith('http')) {
      config.url = config.url.substring(1)
    }
    
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    const errorResponse = error.response?.data
    const status = error.response?.status
    let message = 'Something went wrong'

    if (errorResponse) {
      if (typeof errorResponse === 'string') {
        message = errorResponse
      } else if (errorResponse.message) {
        message = errorResponse.message
      } else if (errorResponse.error) {
        message = errorResponse.error
      }
    } else if (error.message) {
      message = error.message
    }

    if (status === 401 && !error.config?.url?.includes('/login')) {
      
      message = 'Sesi Anda tidak valid atau telah berakhir. Silakan muat ulang (refresh) halaman atau login kembali.'
    }

    if (status === 500) {
      
      let displayMessage = message;
      if (message.includes('invocation') || message.includes('Prisma') || message.length > 200) {
        displayMessage = 'An internal server error occurred. Please try again later or contact support if the issue persists.';
      }

      Swal.fire({
        icon: 'error',
        iconColor: '#b91c1c',
        title: 'Server Error',
        text: displayMessage,
        confirmButtonColor: '#b91c1c',
        confirmButtonText: 'OKE',
        customClass: {
          popup: 'premium-error-popup'
        }
      })
    } else if (!error.response) {
       Swal.fire({
        icon: 'error',
        iconColor: '#b91c1c',
        title: 'Network Error',
        text: 'Unable to connect to server. Please check your internet connection.',
        confirmButtonColor: '#b91c1c',
        confirmButtonText: 'OKE',
        customClass: {
          popup: 'premium-error-popup'
        }
      })
    }

    error.formattedMessage = message
    console.error('API Error:', message)
    return Promise.reject(error)
  },
)

export default api

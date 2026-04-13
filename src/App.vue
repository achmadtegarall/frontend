<template>
  <router-view />
</template>

<script setup>

</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.colored-toast {
  font-family: 'Poppins', 'Segoe UI', sans-serif !important;
}

.colored-toast .swal2-title,
.colored-toast .swal2-html-container {
  font-family: 'Poppins', 'Segoe UI', sans-serif !important;
}

html,
body {
  width: 100%;
  height: 100%;
}

#app {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f7fa;
}

.premium-swal-popup, .premium-success-popup {
  border-radius: 5px !important;
  font-family: 'Inter', 'Segoe UI', sans-serif !important;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.2) !important;
}

.swal2-icon.swal2-success {
  border-color: #006400 !important;
  color: #006400 !important;
}

.swal2-icon.swal2-success [class^='swal2-success-line'] {
  background-color: #006400 !important;
}

.swal2-icon.swal2-success .swal2-success-ring {
  border: .25em solid rgba(0, 100, 0, 0.2) !important;
}

.premium-swal-confirm-button, .premium-swal-button {
  background-color: #1977F2 !important;
  color: #fff !important;
  font-family: 'Inter', 'Segoe UI', sans-serif !important;
  font-weight: 600 !important;
  padding: 8px 32px !important;
  border-radius: 6px !important;
  font-size: 0.9rem !important;
  transition: background-color 0.2s ease !important;
  box-shadow: 0 4px 12px rgba(25, 119, 242, 0.3) !important;
  text-transform: uppercase !important;
}

.premium-swal-confirm-button:hover, .premium-swal-button:hover {
  background-color: #003670 !important; 
  box-shadow: 0 6px 15px rgba(0, 73, 153, 0.4) !important;
}

.premium-swal-confirm-button:active, .premium-swal-button:active {
  background-color: #001a35 !important; 
}

.premium-swal-button-error {
  padding: 8px 32px !important;
  font-size: 0.9rem !important;
  font-weight: 600 !important;
  border-radius: 6px !important;
  text-transform: uppercase !important;
  letter-spacing: 0.5px !important;
  box-shadow: 0 4px 6px -1px rgba(239, 68, 68, 0.4) !important;
  transition: background-color 0.2s ease !important;
  color: #fff !important;
  background-color: #ef4444 !important;
}

.premium-swal-button-error:hover {
  background-color: #dc2626 !important;
  box-shadow: 0 10px 15px -3px rgba(239, 68, 68, 0.5) !important;
}

@media (max-width: 640px) {
  .premium-swal-popup {
    width: 90% !important;
    padding: 1.5rem 1rem !important;
  }
  .premium-swal-button, .premium-swal-button-error {
    padding: 10px 24px !important;
    width: 100% !important;
  }
  
  .swal2-popup.premium-error-popup {
    width: 95% !important;
    padding: 1.5rem 1rem !important;
    max-width: 450px !important;
  }
  .premium-error-popup .swal2-title {
    font-size: 1.25rem !important;
    margin-top: 10px !important;
    margin-bottom: 15px !important;
  }
  .premium-error-popup .swal2-html-container {
    font-size: 1rem !important;
    margin-bottom: 20px !important;
  }
  .premium-error-popup .swal2-confirm {
    padding: 12px 60px !important;
    font-size: 1rem !important;
  }
}


.swal2-popup.premium-error-popup {
  font-family: 'Inter', 'Segoe UI', sans-serif !important;
  border-radius: 5px !important;
  padding: 2.5rem !important;
}

.premium-error-popup .swal2-title {
  font-family: 'Inter', 'Segoe UI', sans-serif !important;
  font-size: 1.5rem !important;
  font-weight: 700 !important;
  color: #1e293b !important;
  margin-top: 15px !important;
  margin-bottom: 25px !important;
}

.premium-error-popup .swal2-html-container {
  font-family: 'Inter', 'Segoe UI', sans-serif !important;
  font-size: 1.25rem !important;
  font-weight: 500 !important;
  color: #475569 !important;
  line-height: 1.7 !important;
  max-height: 300px !important;
  overflow-y: auto !important;
  padding: 0 10px !important;
  margin-bottom: 25px !important;
}

.premium-error-popup .swal2-icon.swal2-error {
  border-color: #b91c1c !important;
  color: #b91c1c !important;
}

.premium-error-popup .swal2-icon.swal2-error [class^='swal2-x-mark-line'] {
  background-color: #b91c1c !important;
}

.premium-error-popup .swal2-confirm {
  background-color: #b91c1c !important;
  font-family: 'Inter', 'Segoe UI', sans-serif !important;
  font-size: 1.25rem !important;
  font-weight: 700 !important;
  padding: 16px 85px !important;
  border-radius: 5px !important;
  transition: background-color 0.2s ease !important;
  box-shadow: 0 4px 10px rgba(185, 28, 28, 0.3) !important;
  margin-top: 15px !important;
  text-transform: uppercase;
}

.premium-error-popup .swal2-confirm:hover {
  background-color: #991b1b !important;
}

.premium-error-popup .swal2-confirm:active {
  background-color: #7f1d1d !important;
}



.swal2-container .swal2-styled.swal2-confirm,
.swal2-container .swal2-styled.swal2-cancel {
  color: #ffffff !important;
  font-weight: 600 !important;
}

.admin-confirm-popup.swal2-popup {
  font-family: 'Inter', sans-serif !important;
  border-radius: 10px !important;
  max-width: 95% !important;
  padding: 1.5rem 1rem !important;
}

.admin-confirm-popup.swal2-popup .swal2-title {
  font-family: 'Inter', sans-serif !important;
  font-size: 1.45rem !important;
  font-weight: 400 !important;
  color: #1e293b !important;
}

.admin-confirm-popup.swal2-popup .swal2-html-container {
  font-family: 'Inter', sans-serif !important;
  font-size: 1rem !important;
  font-weight: 400 !important;
  color: #64748b !important;
}

.admin-confirm-popup.swal2-popup .swal2-textarea {
  font-family: 'Inter', sans-serif !important;
  font-size: 0.95rem !important;
  border: 1px solid #cbd5e1 !important;
  border-radius: 6px !important;
  padding: 12px !important;
  color: #334155 !important;
  resize: none !important;
  height: 350px !important;
  margin-top: 15px !important;
}

.admin-confirm-popup.swal2-popup .swal2-textarea:focus {
  border-color: #1977F2 !important;
  box-shadow: 0 0 0 2px rgba(25, 119, 242, 0.1) !important;
  outline: none !important;
}

.admin-confirm-popup.swal2-popup .swal2-actions .swal2-styled {
  color: #ffffff !important;
  font-family: 'Inter', sans-serif !important;
  border-radius: 5px !important;
  padding: 12px 32px !important;
  font-size: 1.05rem !important;
  min-width: 140px !important;
  transition: all 0.2s ease !important;
  font-weight: 500 !important;
  text-transform: none !important;
}

.admin-confirm-popup.swal2-popup .swal2-actions {
  display: flex !important;
  gap: 15px !important;
  margin-top: 25px !important;
}


.admin-confirm-popup.swal2-popup .swal2-actions .swal2-confirm {
  background-color: #1977F2 !important; 
}

.admin-confirm-popup.swal2-popup .swal2-actions .swal2-cancel {
  background-color: #dc2626 !important; 
}

.admin-confirm-popup.swal2-popup .swal2-confirm:hover {
  background-color: #003670 !important; 
  box-shadow: 0 4px 10px rgba(25, 119, 242, 0.4) !important;
}

.admin-confirm-popup.swal2-popup .swal2-cancel:hover {
  background-color: #991b1b !important; 
  box-shadow: 0 4px 10px rgba(220, 38, 38, 0.4) !important;
}

.swal2-container.swal2-backdrop-show {
  backdrop-filter: blur(5px) !important;
  background: rgba(0, 0, 0, 0.4) !important;
}
</style>

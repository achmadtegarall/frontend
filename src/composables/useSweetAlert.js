import Swal from 'sweetalert2'

export function useSweetAlert() {
  const showSuccess = (title, text = '') => {
    return Swal.fire({
      icon: 'success',
      title: `<span style="font-family: 'Inter', sans-serif !important; font-weight: 700; color: #1e293b; font-size: 24px;">${title}</span>`,
      html: `<div style="font-family: 'Inter', sans-serif !important; color: #475569; font-size: 20px !important; line-height: 1.5; margin-top: 10px;">${text}</div>`,
      confirmButtonColor: '#004999',
      confirmButtonText: 'OK',
      customClass: {
        popup: 'premium-success-popup',
        confirmButton: 'premium-swal-confirm-button'
      },
      buttonsStyling: true,
      padding: '2rem',
      borderRadius: '5px'
    })
  }

  const showError = (title, text = '') => {
    return Swal.fire({
      icon: undefined,
      title: '',
      html: `
        <div style="margin: 10px 0 15px 0; font-size: 60px; color: #b91c1c;">
          <i class="fa-solid fa-file-circle-xmark"></i>
        </div>
        <div style="font-family: 'Inter', sans-serif !important; font-weight: 600; color: #1e293b; font-size: 1.5rem; margin-bottom: 25px;">
          ${title}
        </div>
        <div style="font-family: 'Inter', sans-serif !important; color: #475569; font-size: 1.3rem; line-height: 1.6; font-weight: 400;">
          ${text}
        </div>
      `,
      confirmButtonColor: '#004999',
      confirmButtonText: 'OK',
      width: '550px',
      customClass: {
        popup: 'admin-confirm-popup',
        confirmButton: 'premium-swal-confirm-button'
      },
      buttonsStyling: true,
      padding: '1.5rem 1rem',
    })
  }

  const showConfirm = async (title, text = '', confirmText = 'Yes, perform action') => {
    const result = await Swal.fire({
      title: title,
      text: text,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#1a73e8',
      cancelButtonColor: '#d33',
      confirmButtonText: confirmText,
    })
    return result.isConfirmed
  }

  const showLoading = (title = 'Processing...') => {
    Swal.fire({
      title: `<span style="font-family: 'Inter', sans-serif !important; font-weight: 700; color: #1e293b; font-size: 22px;">${title}</span>`,
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading()
      },
    })
  }

  const showValidationError = (title, text = '') => {
    return Swal.fire({
      icon: undefined,
      title: '',
      html: `
        <div style="margin: 10px 0 15px 0; font-size: 60px; color: #b91c1c;">
          <i class="fa-solid fa-file-circle-exclamation"></i>
        </div>
        <div style="font-family: 'Inter', sans-serif !important; font-weight: 600; color: #1e293b; font-size: 1.5rem; margin-bottom: 25px;">
          ${title}
        </div>
        <div style="font-family: 'Inter', sans-serif !important; color: #475569; font-size: 1.3rem; line-height: 1.6; font-weight: 400;">
          ${text}
        </div>
      `,
      width: '550px',
      confirmButtonColor: '#004999',
      confirmButtonText: 'OK',
      customClass: {
        popup: 'admin-confirm-popup',
        confirmButton: 'premium-swal-confirm-button'
      },
      buttonsStyling: true,
      padding: '1.5rem 1rem',
    })
  }

  const closeAlert = () => {
    Swal.close()
  }

  return {
    showSuccess,
    showError,
    showConfirm,
    showLoading,
    showValidationError,
    closeAlert,
  }
}

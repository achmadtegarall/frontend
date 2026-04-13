<template>
  <div class="integrated-form-wrapper">

    <div :class="['modal-overlay', { active: showModal }]">
      <div :class="['modal-bg', { 'dark-mode': darkMode }]">

        <div class="modal-card">
          <div class="modal-brand">
            <img src="/img/pdg.png" alt="PDG Logo" class="brand-logo" />
          </div>

          <button 
            v-if="currentStep === 2" 
            class="btn-back-step" 
            @click="router.push({ name: 'SelectForm' })"
          >
            <i class="fas fa-arrow-left"></i> {{ t.back }}
          </button>

          <div v-if="currentStep === 1" class="step-content">
            <p class="modal-desc">{{ t.desc }}</p>
            <div class="modal-options">
              <button
                class="option-card ewp-card"
                :class="{ selected: selectedMode === 'EWP' }"
                @click="selectMode('EWP')"
              >
                <div class="option-icon ewp-icon">
                  <i class="fas fa-user"></i>
                </div>
                <span class="option-label">{{ t.ewpLabel }}</span>
                <span class="option-hint">{{ t.ewpHint }}</span>
              </button>
              <button
                class="option-card eas-card"
                :class="{ selected: selectedMode === 'EAS' }"
                @click="selectMode('EAS')"
              >
                <div class="option-icon eas-icon">
                  <i class="fas fa-people-carry"></i>
                </div>
                <span class="option-label">{{ t.bothLabel }}</span>
                <span class="option-hint">{{ t.bothHint }}</span>
              </button>
            </div>

            <div class="visitor-action-grid step1-actions">
              <button type="button" class="btn-visitor-dashboard" @click="router.push('/visitor/submissions')">
                <span>{{ t.btnDashboard }}</span>
              </button>
              <button type="button" class="btn-visitor-logout" @click="handleLogout">
                <span>{{ t.logout }}</span>
              </button>
            </div>
          </div>

          <div v-if="currentStep === 2" class="step-content">
            <p class="modal-desc">{{ t.descId }}</p>
            <div class="location-selection-grid">
              <button 
                v-for="loc in locations" 
                :key="loc.name"
                class="location-button"
                :class="loc.name.toLowerCase().split(' ')[0]"
                @click="selectLocation(loc)"
              >
                <div class="loc-details">
                  <span class="loc-name">{{ loc.name }}</span>
                  <span class="loc-type">{{ loc.type === 'ID' ? 'ID1' : 'JC1' }}</span>
                </div>
                <i class="fas fa-chevron-right arrow-icon"></i>
              </button>
            </div>

            <div class="visitor-action-grid step2-actions">
              <button type="button" class="btn-visitor-dashboard" @click="router.push('/visitor/submissions')">
                <span>{{ t.btnDashboard }}</span>
              </button>
              <button type="button" class="btn-visitor-logout" @click="handleLogout">
                <span>{{ t.logout }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!showModal" class="forms-stack">
      <EASForm 
        v-if="shouldShowEAS"
        :mode="selectedMode" 
        :ewp-type="ewpType"
        :load-id="id" 
        :readonly="action === 'preview'" 
        @eas-submitted="handleEasSubmitted"
        ref="easFormComponent" 
      />

      <EWPForm
        v-if="shouldShowEWP"
        :ewp-type="ewpType"
        :mode="selectedMode"
        :eas-data="easData"
        :load-id="id"
        :group-ref="easGroupRef"
        :readonly="action === 'preview'"
        ref="ewpFormComponent"
      />
    </div>

    <!-- Custom Logout Modal removed, replaced by standardized Swal.fire in handleLogout -->

    <div v-if="selectedMode === 'EAS' && action !== 'preview'" class="unified-submit-container">
      <button
        type="button"
        class="btn-unified-submit"
        @click="submitEASForm"
      >
        {{ id ? t.btnSaveUpdate : t.submitEAS }}
      </button>

      <button
        type="button"
        class="btn-unified-logout"
        @click="handleLogout"
      >
        {{ t.logout }}
      </button>
    </div>
    

    <FloatingNav v-if="!showModal" />
  </div>

  <transition name="visitor-logout-fade">
    <div v-if="isLoggingOut" class="visitor-logout-overlay">
      <div class="visitor-logout-content">
        <div class="visitor-logout-logo-ring">
          <img src="/img/pdg.png" alt="PDG" class="visitor-logout-logo" />
        </div>
        <div class="visitor-logout-spinner-wrapper">
          <div class="visitor-logout-spinner"></div>
        </div>
        <p class="visitor-logout-title">Signing Out</p>
        <p class="visitor-logout-subtitle">Please wait a moment...</p>
        <div class="visitor-logout-dots">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import EASForm from './EASForm.vue'
import EWPForm from './EWPForm.vue'
import FloatingNav from './common/FloatingNav.vue'
import { unifiedService } from '@/services/unifiedService'
import { usePreferenceStore } from '@/stores/preference'
import { useSweetAlert } from '@/composables/useSweetAlert'
import authService from '@/services/authService'
import { useRouter, useRoute } from 'vue-router'
import Swal from 'sweetalert2'

const preferenceStore = usePreferenceStore()
const { showSuccess, showError, showLoading, closeAlert } = useSweetAlert()

const router = useRouter()
const route = useRoute()

const showModal = ref(true)
const selectedMode = ref('')
const ewpType = ref('')
const currentStep = ref(1)
const easFormComponent = ref(null)
const ewpFormComponent = ref(null)
const easData = ref(null)
const lang = computed(() => preferenceStore.lang)
const isLoggingOut = ref(false)
const unifiedFormToken = ref('')
const isFetchingToken = ref(false)
const countdown = ref(0)
const darkMode = ref(false)
const id = ref('')
const action = ref('')
const currentUser = ref(null);
const userRole = computed(() => {
  const role = currentUser.value?.role || authService.getUserRole();
  return role ? role.toLowerCase() : 'visitor';
});
const showLogoutConfirm = ref(false)
const easGroupRef = ref('')
const tokenLifecycleTimer = ref(null)

const handleEasSubmitted = (payload) => {
  easGroupRef.value = payload.groupRef || payload.easData?.groupRef || ''
}



const loadUnifiedToken = async (isRefresh = false) => {
  if (isFetchingToken.value) return;
  
  isFetchingToken.value = true;
  try {
    const { unifiedService } = await import('@/services/unifiedService');
    const res = await unifiedService.getFormToken();
    if (res && res.token) {
      if (isRefresh) {
        
        
        setTimeout(() => {
          unifiedFormToken.value = res.token;
        }, 12000); 
      } else {
        unifiedFormToken.value = res.token;
      }
    }
  } catch (e) {
    console.warn('Could not fetch unified form token', e);
  } finally {
    isFetchingToken.value = false;
  }
};

const startTokenLifecycle = () => {
  stopTokenLifecycle();
  
  tokenLifecycleTimer.value = setInterval(() => {
    loadUnifiedToken(true);
  }, 240000);
};

const stopTokenLifecycle = () => {
  if (tokenLifecycleTimer.value) {
    clearInterval(tokenLifecycleTimer.value);
    tokenLifecycleTimer.value = null;
  }
};

onMounted(async () => {
  
  const userStr = localStorage.getItem('currentUser');
  if (userStr) {
    currentUser.value = JSON.parse(userStr);
  }
  
  const querySource = route.query.source || route.query.channel || route.query[''];
  let detectedChannel = '';

  if (querySource) {
    const val = querySource.toString().toLowerCase();
    if (val === 'whatsapp') detectedChannel = 'Whatsapp';
    else if (val === 'email') detectedChannel = 'Email';
  }

  
  if (!detectedChannel) {
    if (route.path.includes('whatsapp')) detectedChannel = 'Whatsapp';
    else if (route.path.includes('email')) detectedChannel = 'Email';
  }

  if (detectedChannel) {
    preferenceStore.setChannel(detectedChannel);
  }

  await loadUnifiedToken();
  if (selectedMode.value === 'EAS') {
    startTokenLifecycle();
  }
});

onUnmounted(() => {
  stopTokenLifecycle();
});

watch(
  () => [route.name, route.params],
  () => {
    syncStateWithRoute()
  },
  { immediate: true, deep: true }
)


watch(
  () => easFormComponent.value?.formData,
  (newVal) => {
    if (selectedMode.value === 'EAS' && newVal && ewpFormComponent.value) {
      const ewpData = ewpFormComponent.value.formData
      if (newVal.company) ewpData.company = newVal.company
      if (newVal.picName) ewpData.picName = newVal.picName
      if (newVal.email) ewpData.email = newVal.email
      if (newVal.phone) ewpData.phone = newVal.phone
      if (newVal.requestDate) ewpData.requestDate = newVal.requestDate
    }
  },
  { deep: true }
)

function syncStateWithRoute() {
  if (route.name === 'SelectForm') {
    showModal.value = true
    currentStep.value = 1
    selectedMode.value = ''
    ewpType.value = ''
  } else if (route.name === 'LocationSelection') {
    showModal.value = true
    currentStep.value = 2
    selectedMode.value = route.params.formMode || ''
    
    
    const validModes = ['EWP', 'EAS']
    if (selectedMode.value && !validModes.includes(selectedMode.value)) {
      router.push({ name: 'SelectForm' })
      return
    }
    
    ewpType.value = ''
  } else if (route.name === 'FormFilling') {
    showModal.value = false
    selectedMode.value = route.params.formMode || ''
    
    
    const validModes = ['EWP', 'EAS']
    if (selectedMode.value && !validModes.includes(selectedMode.value)) {
      router.push({ name: 'SelectForm' })
      return
    }
    
    ewpType.value = route.params.ewpType || ''
    id.value = route.params.id || ''
    action.value = route.params.action || ''
    if (selectedMode.value === 'EAS') {
      loadUnifiedToken()
    }
  }
}



const startCountdown = () => {
  countdown.value = 10
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) clearInterval(timer)
  }, 1000)
}

const translations = {
  en: {
    welcome: 'Welcome!',
    desc: 'Please select the type of form you wish to complete.',
    ewpLabel: 'EWP',
    ewpHint: 'Electronic Working Permit',
    bothLabel: 'EAS',
    bothHint: 'Electronic Access Submission & Equipment Installation',
    idType: 'Select Location Type',
    idLabel: 'ID1',
    idHint: '',
    jcLabel: 'JC1',
    jcHint: '',
    descId: 'Select your data center location.',
    submitEAS: 'Submit All Forms',
    back: 'Back',
    logout: 'Logout',
    loadingSubmit: 'Securing your submission...',
    errorValidation: 'Please double-check your form fields.',
    btnSubmitting: 'Sending form...',
    btnSaveUpdate: 'Save Changes',
    btnDashboard: 'Dashboard',
    logoutConfirmTitle: 'Logout Confirmation',
    logoutConfirmText: 'Are you sure you want to end this session?',
    btnYes: 'Logout',
    btnNo: 'Cancel'
  },
}

const t = computed(() => translations.en)

const shouldShowEAS = computed(() => {
  return selectedMode.value === 'EAS'
})

const shouldShowEWP = computed(() => {
  return selectedMode.value !== ''
})

const selectMode = async (mode) => {
  selectedMode.value = mode
  preferenceStore.setMode(mode)
  
  if (mode === 'EAS') {
    loadUnifiedToken()
  }
  router.push({ name: 'LocationSelection', params: { formMode: mode } })
}

const locations = [
  { name: 'Bintaro', type: 'ID' },
  { name: 'Bandung', type: 'ID' },
  { name: 'Surabaya', type: 'ID' },
  { name: 'Pekanbaru', type: 'ID' },
  { name: 'Jakarta Cibitung', type: 'JC' }
]

const selectLocation = (loc) => {
  ewpType.value = loc.type
  preferenceStore.setIdType(loc.type)
  router.push({ 
    name: 'FormFilling', 
    params: { 
      formMode: selectedMode.value, 
      ewpType: loc.type 
    },
    query: { loc: loc.name }
  })
}

const selectIdType = (type) => {
  ewpType.value = type
  preferenceStore.setIdType(type)
  router.push({ 
    name: 'FormFilling', 
    params: { 
      formMode: selectedMode.value, 
      ewpType: type 
    } 
  })
}

const confirmReset = async () => {
  const result = await Swal.fire({
    title: 'Change Form Type?',
    text: "Current form progress will be lost.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, change it!'
  });

  if (result.isConfirmed) {
    resetSelection();
  }
};

const resetSelection = () => {
  router.push({ name: 'SelectForm' })
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const goBack = () => {
  
  if (id.value || route.params.id) {
    if (userRole.value === 'visitor') {
      router.push('/visitor/submissions');
    } else {
      router.push('/admin/submissions');
    }
    return;
  }

  
  const isFormFilling = route.name === 'FormFilling' || route.path.includes('/form');
  const isLocationSelection = route.name === 'LocationSelection' || route.path.includes('/location');
  const mode = route.params.formMode || selectedMode.value || preferenceStore.mode;

  
  if (isFormFilling) {
    
    if (mode) {
      router.push({ name: 'LocationSelection', params: { formMode: mode } });
    } else {
      router.push({ name: 'SelectForm' });
    }
  } else if (isLocationSelection) {
    
    router.push({ name: 'SelectForm' });
  } else {
    
    router.push({ name: 'SelectForm' }).catch(() => {
      
      router.push('/type-form');
    });
  }
};

const handleLogout = () => {
  Swal.fire({
    title: '',
    html: `<div style="font-family: 'Inter', sans-serif !important; color: #475569; font-size: 1.3rem; line-height: 1.6; font-weight: 400; margin-top: 10px;">Are you sure you want to end this session?</div>`,
    icon: 'question',
    iconColor: '#eab308',
    showCancelButton: true,
    confirmButtonText: 'Logout',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#004999',
    cancelButtonColor: '#dc2626',
    reverseButtons: true,
    width: '550px',
    padding: '1.5rem 1rem',
    customClass: {
      popup: 'admin-confirm-popup',
      confirmButton: 'premium-swal-confirm-button',
      cancelButton: 'premium-swal-confirm-button'
    }
  }).then((result) => {
    if (result.isConfirmed) {
      confirmLogout();
    }
  });
};

const confirmLogout = async () => {
  showLogoutConfirm.value = false
  isLoggingOut.value = true;
  await new Promise(resolve => setTimeout(resolve, 1500));
  authService.logout();
  router.push('/');
};

const submitEASForm = async () => {
  if (!easFormComponent.value || !ewpFormComponent.value) return;

  const easValid = await easFormComponent.value.validate();
  if (!easValid.valid) {
    showError('Validation Error', 'Please complete the EAS form');
    return;
  }

  const ewpValid = await ewpFormComponent.value.validate();
  if (!ewpValid.valid) {
    showError('Validation Error', 'Please complete the EWP form');
    return;
  }

  
  if (!preferenceStore.channel) {
      const { value: source } = await Swal.fire({
        title: '',
        html: `
          <p style="margin-bottom: 25px; font-family: 'Inter', sans-serif !important; font-size: 1.3rem; color: #475569; font-weight: 400;">
            You accessed the raw link. Please select the source of this link:
          </p>
          <div style="display: flex; justify-content: center; gap: 60px; margin: 25px 0; font-family: 'Inter', sans-serif !important;">
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="radio" name="source" value="Whatsapp" checked style="width: 18px; height: 18px; cursor: pointer; accent-color: #004999;" />
              <i class="fab fa-whatsapp" style="color: #25D366; font-size: 1.6rem;"></i>
              <span style="font-weight: 500; color: #334155; font-size: 1.3rem;">Whatsapp</span>
            </label>
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="radio" name="source" value="Email" style="width: 18px; height: 18px; cursor: pointer; accent-color: #004999;" />
              <i class="fas fa-envelope" style="color: #ea4335; font-size: 1.4rem;"></i>
              <span style="font-weight: 500; color: #334155; font-size: 1.3rem;">Email</span>
            </label>
          </div>
        `,
        icon: 'question',
        iconColor: '#eab308',
        showCancelButton: true,
        confirmButtonText: 'Continue',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#004999',
        cancelButtonColor: '#dc2626',
        reverseButtons: true,
        width: '550px',
        padding: '1.5rem 1rem',
        customClass: {
          popup: 'admin-confirm-popup',
          confirmButton: 'premium-swal-confirm-button',
          cancelButton: 'premium-swal-confirm-button'
        },
      preConfirm: () => {
        const selected = document.querySelector('input[name="source"]:checked');
        if (!selected) {
          Swal.showValidationMessage('Please select a source');
          return false;
        }
        return selected.value;
      }
    });

    if (source) {
      preferenceStore.setChannel(source);
    } else {
      return; 
    }
  }

  const result = await Swal.fire({
    title: 'Submit EAS?',
    text: 'You are about to submit your EAS (with EWP) form.',
    icon: 'question',
    iconColor: '#eab308',
    showCancelButton: true,
    confirmButtonColor: '#28a745',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, Submit All',
    cancelButtonText: 'Cancel'
  });

  if (!result.isConfirmed) return;

  try {
    showLoading('Submitting...');

    let _token = unifiedFormToken.value;

    
    if (!_token) {
      const { unifiedService } = await import('@/services/unifiedService');
      const tokenRes = await unifiedService.getFormToken();
      _token = tokenRes.token;
    }

    if (easGroupRef.value) {
      
      await ewpFormComponent.value.onValidSubmit(ewpFormComponent.value.getFormData());
      return;
    }

    const easDataPayload = easFormComponent.value.getFormData();
    const ewpDataPayload = ewpFormComponent.value.getFormData();

    
    const coreFields = ['subjectRequest', 'requestDate', 'company', 'picName', 'email', 'phone'];
    coreFields.forEach(field => {
      if (easDataPayload[field] && !ewpDataPayload[field]) {
        ewpDataPayload[field] = easDataPayload[field];
      }
    });

    const combinedPayload = {
      _formToken: _token,
      easData: easDataPayload,
      ewpData: ewpDataPayload
    };

    if (id.value) {
      await unifiedService.update(id.value, combinedPayload);
    } else {
      await unifiedService.submit(combinedPayload);
    }

    stopTokenLifecycle();

    
    if (easFormComponent.value?.formData?._clearLocalStorage) easFormComponent.value.formData._clearLocalStorage();
    if (ewpFormComponent.value?.formData?._clearLocalStorage) ewpFormComponent.value.formData._clearLocalStorage();

    if (easFormComponent.value?.reset) easFormComponent.value.reset();
    if (ewpFormComponent.value?.reset) ewpFormComponent.value.reset();

    
    preferenceStore.clearChannel();

    closeAlert();
    const succResult = await Swal.fire({
      icon: 'success',
      title: 'EAS Submitted!',
      text: 'Your consolidated EAS form has been submitted.',
      showDenyButton: true,
      confirmButtonText: 'Dashboard',
      denyButtonText: 'Home Page',
      confirmButtonColor: '#004999',
      denyButtonColor: '#28a745',
      allowOutsideClick: false
    });

    if (succResult.isConfirmed) {
      router.push('/visitor/submissions');
    } else {
      router.push('/type-form');
    }
  } catch (error) {
    console.error('Submission error:', error);
    showError('Error', 'Failed to submit forms');
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:deep(body) {
  background-color: #f5f7fa;
  color: #333;
  line-height: 1.6;
  padding: 20px;
}

.integrated-form-wrapper {
  --page-bg-color: #004999;
  --section-ewp-bg: linear-gradient(135deg, #1e3a8a, #3b82f6);
  --section-ewp-hover: linear-gradient(135deg, #152c6b, #2563eb);
  --section-eas-bg: linear-gradient(135deg, #fbbf24, #f59e0b);
  --section-eas-hover: linear-gradient(135deg, #f59e0b, #d97706);
  --section-id-bg: #49a94c;
  --section-id-hover: #3d8b40;
  --section-jc-bg: #c90c05;
  --section-jc-hover: #9f0e03;

  width: 100%;
  background-color: #004999;
  padding: 30px 20px;
  min-height: 100vh;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}

@media (max-width: 768px) {
  .integrated-form-wrapper {
    padding: 10px;
  }
}

.forms-stack {
  display: flex;
  flex-direction: column;
  gap: 40px;
  padding: 15px 0 20px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.15s ease, visibility 0.15s ease;
  overflow-y: auto;
  padding: 40px 20px;
  background: linear-gradient(rgba(25, 119, 242, 0.5), rgba(25, 119, 242, 0.5)), 
              url('/img/pdg_new_bg.png') no-repeat center center fixed;
  background-size: cover;
  flex-direction: column; 
}

@media (max-width: 768px) {
  .modal-overlay {
    padding: 0 !important;
    background: #ffffff !important; 
  }
}

.modal-overlay::-webkit-scrollbar {
  width: 8px;
}

.modal-overlay::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
}

.modal-overlay::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 10px;
  border: 2px solid #e2e8f0;
}

.modal-overlay::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}

.modal-overlay.active {
  opacity: 1;
  visibility: visible;
}

@media (max-width: 768px) {
  .modal-overlay {
    align-items: flex-start !important;
    justify-content: flex-start !important;
    padding: 0 !important;
    background: #ffffff !important;
  }
}

.modal-bg {
  width: 100%;
  min-height: 100%;
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
}

@media (max-width: 768px) {
  .modal-bg {
    padding: 0 !important;
    justify-content: flex-start !important;
  }
}

.modal-brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: -10px;
  margin-bottom: -5px; 
}

.brand-logo {
  width: 130px;
  height: 130px;
  object-fit: contain;
  margin-bottom: 0;
}

.brand-subtitle {
  font-size: 1rem;
  font-weight: 700;
  color: #1a1a2e;
  letter-spacing: 1.5px;
  margin-top: 15px;
  font-family: 'Segoe UI', 'Inter', sans-serif;
}

.brand-title {
  font-size: 1.3rem;
  font-weight: 800;
  color: #fff;
  letter-spacing: 2px;
  text-transform: uppercase;
}

.modal-card {
  position: relative;
  background: #ffffff; 
  border-radius: 12px;
  width: 100%;
  max-width: 650px;
  text-align: center;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.2);
  margin: 20px 0;
  padding: 40px;
}

@media (max-width: 768px) {
  .modal-card {
    border-radius: 0 !important;
    width: 100% !important;
    margin: 0 !important;
    min-height: 100vh !important;
    padding: 30px 20px !important;
    box-shadow: none !important;
  }
}

.dropdown-container {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 100;
}

.btn-dropdown {
  background: #e3f2fd;
  border: 1px solid #90caf9;
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #1565c0;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-dropdown:hover {
  background: #bbdefb;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  padding: 4px 0;
  min-width: 130px;
  display: flex;
  flex-direction: column;
}

.dropdown-item {
  padding: 8px 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #333;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 500;
  transition: background 0.2s;
}

.dropdown-item:hover {
  background: #f5f5f5;
}

.text-primary { color: #d93025; }
.text-success { color: #25d366; }

.modal-welcome {
  font-size: 1.2rem;
  font-weight: 401; 
  color: #49505c;
  margin-bottom: 6px;
  font-family: 'Poppins', sans-serif;
  letter-spacing: -0.01em;
}

.modal-desc {
  color: #64748b;
  margin-bottom: 30px; 
  font-size: 0.97rem;
  line-height: 1.5;
  font-weight: 400;
}

.modal-options {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px;
  margin-bottom: 20px;
}

@media (max-width: 768px) {
  .modal-options {
    flex-direction: row;
    align-items: stretch;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
  }
  .option-card {
    width: 100% !important;
    flex: 1;
    max-width: none !important;
  }
}

.option-card {
  padding: 25px 20px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  cursor: pointer;
  background: #fff;
  transition: all 0.25s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  position: relative;
  overflow: hidden;
}

.option-card.selected {
  border-color: transparent;
  background: #e3f2fd;
  box-shadow: 0 4px 16px rgba(21, 101, 192, 0.15);
}

.option-icon {
  width: 52px; height: 52px;
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.3rem;
  transition: transform 0.25s ease;
}

.ewp-icon { background: #cee7f9; color: #242424; border-radius: 10px; box-shadow: 0 4px 16px rgba(21,101,192,0.25); }
.eas-icon { background: #f5f4c9; color: #2c2c2c; border-radius: 10px; box-shadow: 0 4px 16px rgba(77,182,172,0.25); }

.ewp-card, .eas-card, .id-selection-card, .jc-selection-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 250px !important; 
  max-width: 250px;
  height: 230px !important; 
  border-radius: 12px !important;
  border: 1px solid rgba(0, 0, 0, 0.05) !important;
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.05) !important;
  transition: all 0.3s ease !important;
  box-sizing: border-box !important;
}

.ewp-card {
  background: var(--section-ewp-bg) !important; 
  padding: 20px !important;
}

.ewp-card .option-label {
  color: #fff !important;
}
.ewp-card .option-hint {
  color: #fff !important;
}

.eas-card {
  background: var(--section-eas-bg) !important; 
  padding: 20px !important;
}

.eas-card .option-label {
  color: #ffffff !important;
}

.eas-card .option-hint {
  color: #ffffff !important;
}

.ewp-card:hover {
  background: var(--section-ewp-hover) !important; 
}

.eas-card:hover {
  background: var(--section-eas-hover) !important; 
}

.id-selection-card {
  background: var(--section-id-bg) !important; 
  padding: 20px !important;
}

.id-selection-card:hover {
  background: var(--section-id-hover) !important;
}

.id-selection-card .option-label, .id-selection-card .option-hint {
  color: #fff !important;
}

.jc-selection-card {
  background: var(--section-jc-bg) !important; 
  padding: 20px !important;
}

.jc-selection-card:hover {
  background: var(--section-jc-hover) !important;
}

.jc-selection-card .option-label, .jc-selection-card .option-hint {
  color: #ffffff !important;
}

.option-icon {
  width: 64px !important;
  height: 64px !important;
  font-size: 1.6rem !important;
  margin-bottom: 12px !important;
  display: flex !important;
  align-items: center;
  justify-content: center;
}

.eas-img-icon {
  width: 70%;
  height: 70%;
  object-fit: contain;
  transform: scaleX(-1);
}

.option-label {
  font-weight: 500;
  font-size: 1.15rem !important;
  margin-bottom: 6px !important;
}

.option-hint {
  font-size: 0.82rem !important;
  line-height: 1.4 !important;
  max-width: 90%;
  text-align: center;
}

.id-icon { background: #dcfce7; color: #15803d; }
.jc-icon { background: #f7dbd8; color: #c2410c; }

.option-label {
  font-weight: 600;
  font-size: 0.92rem;
  color: #1e293b;
}

.option-hint {
  font-size: 0.72rem;
  color: #94a3b8;
  font-weight: 500;
}

.visitor-action-grid {
  display: flex !important;
  flex-direction: row; 
  justify-content: center;
  align-items: center;
  gap: 20px; 
  margin: 30px auto 10px; 
  max-width: 520px; 
  width: 100%;
  visibility: visible !important;
  opacity: 1 !important;
  box-sizing: border-box;
}

.visitor-action-grid.step1-actions {
  max-width: 520px;
  margin-top: 30px;
}

.visitor-action-grid.step2-actions {
  max-width: 800px;
  margin-top: 30px;
}

.btn-visitor-dashboard {
  background: #1977F2;
  color: #ffffff;
  border: none;
  height: 50px;
  border-radius: 8px;
  width: 100%;
  flex: 1; 
  max-width: 480px;
  font-size: 1.15rem;
  font-weight: 600;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(25, 119, 242, 0.2);
}

.btn-visitor-dashboard:hover {
  background: #1066d6;
  box-shadow: 0 4px 12px rgba(25, 119, 242, 0.2);
}

.btn-visitor-logout {
  background: #DC2627;
  color: #ffffff;
  border: none;
  height: 50px;
  border-radius: 8px;
  width: 100%;
  flex: 1; 
  max-width: 480px;
  font-size: 1.15rem;
  font-weight: 600;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.2);
}

.btn-visitor-logout:hover {
  background: #b91c1c;
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.2);
}

.custom-logout-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(8px);
  z-index: 100000;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.3s ease;
}

.logout-confirm-card {
  background: #ffffff;
  padding: 30px 24px;
  border-radius: 9px;
  width: 90%;
  max-width: 550px;
  text-align: center;
  box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.3);
}

@media (min-width: 1024px) {
  .logout-confirm-card {
    max-width: 480px;
    padding: 40px 30px;
    border-radius: 8px;
  }
}

.logout-confirm-icon-modern {
  width: 80px;
  height: 80px;
  border: 4px solid #f59e0b;
  color: #f59e0b;
  font-size: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  margin: 0 auto 20px;
}

.logout-confirm-text-modern {
  font-family: 'Inter', sans-serif !important;
  font-size: 1.4rem;
  font-weight: 400;
  color: #1e293b;
  margin-bottom: 30px;
  padding: 0 10px;
  line-height: 1.5;
}

.logout-confirm-actions-modern {
  display: flex;
  justify-content: center;
  gap: 20px;
}

@media (min-width: 1024px) {
  .logout-confirm-icon-modern {
    width: 110px;
    height: 110px;
    font-size: 3.5rem;
    margin-bottom: 30px;
  }
  .logout-confirm-text-modern {
    font-size: 1.4rem;
    margin-bottom: 40px;
  }
  .btn-modern-confirm, .btn-modern-cancel {
    padding: 16px 50px;
    font-size: 1.25rem;
    min-width: 160px;
  }
}

.btn-modern-confirm, .btn-modern-cancel {
  padding: 12px 40px;
  border-radius: 4px;
  font-size: 1.1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  min-width: 130px;
}

.btn-modern-cancel {
  background: #c62828;
  color: white;
}

.btn-modern-cancel:hover {
  background: #b71c1c;
  transform: translateY(-2px);
}

.btn-modern-confirm {
  background: #004999;
  color: white;
}

.btn-modern-confirm:hover {
  background: #003d80;
  transform: translateY(-2px);
}

.fade-scale-enter-active, .fade-scale-leave-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fade-scale-enter-from, .fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

.step-content {
  animation: fadeIn 0.4s ease;
}

.step-header-row {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
}

.btn-back-step {
  position: absolute;
  top: 25px;
  left: 25px;
  background: #eaba1c;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 1.05rem;
  font-weight: 600;
  color: #000000;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  z-index: 20000; 
  box-shadow: 0 4px 15px rgba(234, 186, 28, 0.2);
}

@media (min-width: 1024px) {
  .btn-back-step {
    padding: 20px 45px;
    font-size: 1.3rem;
    top: 30px;
    left: 30px;
  }
}

.btn-back-step:hover {
  background: #d89f0e;
  color: #000000;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(245, 197, 24, 0.5);
}

@media (max-width: 768px) {
  .btn-back-step {
    position: absolute !important; 
    top: 15px !important;
    left: 15px !important;
  }
}

.step-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 20px 0 16px;
  color: #94a3b8;
  font-size: 0.82rem;
  font-weight: 600;
}

.step-divider::before,
.step-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e2e8f0;
}

@media (max-width: 768px) {
  .copyright-footer {
    position: relative !important;
    bottom: 0 !important;
    margin-top: 20px !important;
    padding-bottom: 20px !important;
    color: rgba(255, 255, 255, 0.9) !important; 
    width: 100% !important;
    flex-shrink: 0;
  }
}

.copyright-footer {
  position: absolute;
  bottom: 25px;
  left: 0;
  width: 100%;
  text-align: center;
  color: rgba(255, 255, 255, 0.989);
  font-size: 0.8rem;
  font-weight: 400;
  letter-spacing: 0.5px;
  z-index: 100;
  animation: fadeIn 0.8s ease-out 0.4s both;
}

@keyframes fadeSlideDown {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.eas-container {
  max-width: 1300px;
  margin: 0 auto 20px;
  overflow: hidden;
  border: 1px solid #d1d9e6;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
}

.unified-submit-container {
  max-width: 1300px;
  margin: 0 auto 40px;
  padding: 0;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.btn-unified-submit {
  width: 100%;
  padding: 22px 60px;
  font-size: 1.3rem;
  font-weight: 550;
  color: #ffffff;
  background: #28a745;
  border: 2px solid #28a745;
  border-radius: 8px;
  cursor: default;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  letter-spacing: 1px;
  box-shadow: 0 10px 30px rgba(40, 167, 69, 0.3);
  transition: all 0.3s ease;
}

.btn-unified-submit:hover {
  background-color: #145c22;
  border-color: #145c22;
  color: #ffffff;
}

.btn-unified-submit i {
  font-size: 1.4rem;
}

.btn-unified-logout {
  width: 100%;
  padding: 22px 60px;
  font-size: 1.3rem;
  font-weight: 550;
  color: #ffffff;
  background: #DC2627;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  letter-spacing: 1px;
  box-shadow: 0 10px 30px rgba(185, 28, 28, 0.3);
  transition: all 0.3s ease;
}

.btn-unified-logout:hover {
  background-color: #b91c1c;
  color: #ffffff;
}

.btn-unified-logout i {
  font-size: 1.4rem;
}

.fab-reset {
  position: fixed;
  bottom: 30px; right: 30px;
  border-radius: 50%;
  background-color: #64748b;
  color: white;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 15px rgba(0,0,0,0.3);
  border: none;
  cursor: pointer;
  z-index: 9990;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.fab-reset:hover {
  transform: scale(1.1) rotate(-180deg);
  background-color: #475569;
}

.fab-back {
  position: absolute;
  top: 24px;
  left: 24px;
  height: 42px;
  padding: 0 18px;
  border-radius: 8px;
  background-color: #ffffff;
  color: #035FD4;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 700;
  letter-spacing: 0.3px;
  box-shadow: 0 4px 12px rgba(3, 95, 212, 0.2);
  border: 2px solid #035FD4;
  cursor: pointer;
  z-index: 10001;
  transition: all 0.25s ease;
}

.fab-back:hover {
  background-color: #e0b200;
  box-shadow: 0 6px 18px rgba(245, 197, 24, 0.55);
  transform: translateY(-1px);
}

.fab-back i {
  font-size: 0.9rem;
}

.fab-logout {
  position: fixed;
  top: 30px; 
  right: 30px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #dc3545;
  color: white;
  display: flex; 
  align-items: center; 
  justify-content: center;
  box-shadow: 0 4px 15px rgba(0,0,0,0.3);
  border: none;
  cursor: pointer;
  z-index: 9990;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.fab-logout:hover {
  transform: scale(1.1);
  background-color: #c82333;
}

.fab-logout i {
  font-size: 1.3rem;
}

.fab-reset i {
  font-size: 1.5rem;
}

@media (max-width: 600px) {
  .modal-overlay {
    padding: 0 !important;
    align-items: flex-start !important;
    justify-content: flex-start !important;
    overflow-y: auto !important;
    background: #ffffff !important;
  }

  .modal-bg {
    padding: 0 !important;
    width: 100% !important;
    justify-content: center !important;
    align-items: flex-start !important;
    min-height: unset !important;
  }

  .modal-card {
    padding: 30px 20px !important;
    width: 100% !important;
    max-width: 100% !important;
    border-radius: 0 !important;
    margin: 0 !important;
    min-height: auto !important;
    box-sizing: border-box !important;
    background: #ffffff !important;
    box-shadow: none !important;
  }

  .brand-logo {
    width: 90px !important;
    height: 90px !important;
    object-fit: contain !important;
    margin-bottom: 0 !important;
  }

  .modal-desc {
    font-size: 0.88rem !important;
    margin-bottom: 18px !important;
    padding: 0 !important;
    text-align: center !important;
    line-height: 1.4 !important;
    color: #555 !important;
  }


  .modal-options {
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    gap: 15px !important;
    width: 100% !important;
    margin: 0 0 10px 0 !important;
    box-sizing: border-box !important;
  }

  .ewp-card, .eas-card {
    width: 95% !important;
    max-width: 350px !important;
    height: auto !important;
    flex: none !important;
    padding: 35px 15px !important;
    min-height: 270px !important;
    flex-direction: column !important;
    justify-content: center !important;
    align-items: center !important;
    text-align: center !important;
    gap: 6px !important;
    border-radius: 16px !important;
    box-sizing: border-box !important;
    transition: all 0.3s ease !important;
  }

  .ewp-card {
    background: #F1F5F9 !important;
    border: 1.5px solid #7DD3FC !important; 
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.05) !important;
  }

  .eas-card {
    background: #F1F5F9 !important;
    border: 1.5px solid #FDE047 !important; 
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.05) !important;
  }

  .option-icon {
    width: 90px !important;
    height: 90px !important;
    flex-shrink: 0 !important;
    margin-bottom: 12px !important;
    border-radius: 18px !important;
    font-size: 2.5rem !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-shadow: none !important;
  }

  .ewp-icon {
    background: #E0F2FE !important;
    color: #000000 !important; 
    box-shadow: none !important;
  }

  .eas-icon {
    background: #FFF9DB !important;
    color: #374151 !important; 
    box-shadow: none !important;
    overflow: hidden;
  }

  .eas-img-icon {
    width: 70% !important;
    height: 70% !important;
    object-fit: contain;
    transform: scaleX(-1);
  }

  .option-label {
    font-size: 1.5rem !important;
    font-weight: 600 !important;
    margin-bottom: 4px !important;
  }

  .ewp-card .option-label,
  .ewp-card .option-hint {
    color: #334155 !important;
  }

  .eas-card .option-label,
  .eas-card .option-hint {
    color: #334155 !important;
  }

  .option-hint {
    font-size: 1.05rem !important;
    text-align: center !important;
    line-height: 1.4 !important;
    max-width: 90% !important;
  }

  .visitor-action-grid {
    display: flex !important;
    flex-direction: column !important;
    justify-content: center !important;
    align-items: center !important;
    gap: 12px !important;
    width: 100% !important;
    margin: 20px 0 0 !important; 
    padding-top: 10px !important;
    border-top: 1px solid rgba(0, 0, 0, 0.08) !important;
  }

  .btn-visitor-dashboard {
    width: 95% !important;
    max-width: 350px !important;
    padding: 20px !important;
    font-size: 1.3rem !important;
    font-weight: 500 !important;
    font-family: 'Inter', sans-serif !important;
    border-radius: 8px !important;
    background: #1977F2 !important; 
    color: #ffffff !important;
    border: none !important;
    display: flex !important;
    justify-content: center !important;
    align-items: center !important;
    gap: 10px !important;
    box-sizing: border-box !important;
    cursor: pointer !important;
    transition: background 0.2s ease !important;
  }

  .btn-visitor-dashboard:active,
  .btn-visitor-dashboard:hover {
    background: #1565C0 !important; 
  }

  .btn-visitor-logout {
    width: 95% !important;
    max-width: 350px !important;
    padding: 20px !important;
    font-size: 1.3rem !important;
    font-weight: 500 !important;
    font-family: 'Inter', sans-serif !important;
    border-radius: 8px !important;
    background: #DC2627 !important; 
    color: #ffffff !important;
    border: none !important;
    display: flex !important;
    justify-content: center !important;
    align-items: center !important;
    gap: 10px !important;
    box-sizing: border-box !important;
    cursor: pointer !important;
    transition: background 0.2s ease !important;
  }

  .btn-visitor-logout:active,
  .btn-visitor-logout:hover {
    background: #b91c1c !important; 
  }

  
  .unified-submit-container {
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    gap: 12px !important;
    margin-top: 0 !important; 
    padding: 0 0 20px !important; 
    width: 100% !important;
    box-sizing: border-box !important;
  }

  .btn-unified-submit, 
  .btn-unified-logout {
    width: 100% !important;
    max-width: none !important;
    padding: 20px !important;
    font-size: 1.15rem !important;
    font-weight: 700 !important;
    height: auto !important;
    box-shadow: none !important;
    letter-spacing: normal !important;
    display: flex !important;
    justify-content: center !important;
    align-items: center !important;
    white-space: nowrap !important;
  }

  .btn-unified-submit i,
  .btn-unified-logout i {
    font-size: 1rem !important;
  }

  .copyright-footer-inner {
    display: block;
    color: #999 !important;
    font-size: 0.75rem !important;
    margin-top: 16px !important;
    text-align: center !important;
  }


  .copyright-footer {
    color: rgba(255, 255, 255, 0.75) !important;
    font-size: 0.75rem !important;
    margin-top: 14px !important;
    text-align: center !important;
  }


  .location-selection-grid {
    display: grid !important;
    grid-template-columns: 1fr !important;
    gap: 12px !important;
    max-height: none !important;
    overflow-y: visible !important;
    width: 95% !important;
    max-width: 350px !important;
    margin: 20px auto !important;
    padding: 2px !important;
    box-sizing: border-box !important;
  }

  .location-button {
    padding: 12px 10px !important;
    flex-direction: column !important;
    justify-content: center !important;
    text-align: center !important;
    gap: 6px !important;
    border-radius: 4px !important;
    min-height: 80px !important;
    background: #f1f5f9 !important; 
    border: 1.5px solid #cbd5e1 !important; 
    box-shadow: none !important;
  }

  .loc-details {
    padding: 10px 5px !important;
    align-items: center !important;
    justify-content: center !important;
    text-align: center !important;
  }

  .loc-name {
    color: #0056b3 !important; 
  }
}


  .btn-back-step {
    top: 16px !important;
    left: 16px !important;
    padding: 7px 14px !important;
    font-size: 0.75rem !important;
    border-radius: 4px !important;
    background: #eaba1c !important;
    color: #000000 !important;
    font-weight: 500 !important;
    border: none !important;
    position: absolute !important;
  }

  .fab-back {
    top: 16px !important;
    left: 16px !important;
    height: 36px !important;
    padding: 0 12px !important;
    font-size: 0.78rem !important;
    position: absolute !important;
  }


.visitor-logout-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: linear-gradient(135deg, #001a4d 0%, #003080 50%, #004999 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.visitor-logout-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.visitor-logout-logo-ring {
  width: 90px;
  height: 90px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: vLogoPulse 2s ease-in-out infinite;
}

.visitor-logout-logo {
  width: 58px;
  height: 58px;
  object-fit: contain;
}

.visitor-logout-spinner-wrapper {
  width: 50px;
  height: 50px;
}

.visitor-logout-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(255, 255, 255, 0.15);
  border-top-color: #fff;
  border-radius: 50%;
  animation: vSpin 0.9s linear infinite;
}

.visitor-logout-title {
  color: #ffffff;
  font-family: 'Inter', 'Poppins', sans-serif;
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0;
  letter-spacing: 0.5px;
}

.visitor-logout-subtitle {
  color: rgba(255, 255, 255, 0.65);
  font-family: 'Inter', 'Poppins', sans-serif;
  font-size: 0.88rem;
  font-weight: 400;
  margin: 0;
}

.visitor-logout-dots {
  display: flex;
  gap: 8px;
}

.visitor-logout-dots span {
  width: 8px;
  height: 8px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 50%;
  animation: vDotBounce 1.2s ease-in-out infinite;
}

.visitor-logout-dots span:nth-child(2) { animation-delay: 0.2s; }
.visitor-logout-dots span:nth-child(3) { animation-delay: 0.4s; }

@keyframes vSpin {
  to { transform: rotate(360deg); }
}

@keyframes vLogoPulse {
  0%, 100% { box-shadow: 0 0 30px rgba(255,255,255,0.08), 0 0 60px rgba(0,100,255,0.15); }
  50% { box-shadow: 0 0 50px rgba(255,255,255,0.18), 0 0 100px rgba(0,100,255,0.3); }
}

@keyframes vDotBounce {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
  40% { transform: scale(1); opacity: 1; }
}

.visitor-logout-fade-enter-active,
.visitor-logout-fade-leave-active {
  transition: opacity 0.4s ease;
}
.visitor-logout-fade-enter-from,
.visitor-logout-fade-leave-to {
  opacity: 0;
}

@keyframes dropdownShake {
  0% { transform: translateX(0); box-shadow: 0 0 0 rgba(239, 68, 68, 0); }
  25% { transform: translateX(-5px); box-shadow: 0 0 15px rgba(239, 68, 68, 0.6); border-color: #ef4444; }
  50% { transform: translateX(5px); box-shadow: 0 0 15px rgba(239, 68, 68, 0.6); border-color: #ef4444; }
  75% { transform: translateX(-5px); box-shadow: 0 0 15px rgba(239, 68, 68, 0.6); border-color: #ef4444; }
  100% { transform: translateX(0); box-shadow: 0 0 0 rgba(239, 68, 68, 0); }
}

.dropdown-highlight {
  animation: dropdownShake 0.4s ease-in-out;
  border-color: #ef4444 !important;
  color: #ef4444 !important;
  font-weight: 700;
  background: #fef2f2 !important;
}

.selection-warning-fixed {
  position: absolute;
  bottom: 110%;
  right: 0;
  width: max-content;
  max-width: 250px;
  background: #fff5f5;
  color: #e53e3e;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.72rem;
  font-weight: 500;
  margin-bottom: 8px;
  line-height: 1.4;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  border: 1px solid #feb2b2;
  z-index: 101;
  text-align: left;
  animation: fadeIn 0.3s ease;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.selection-warning-fixed::before {
  content: '\f06a';
  font-family: 'Font Awesome 5 Free';
  font-weight: 900;
  font-size: 0.9rem;
}

.selection-warning-fixed::after {
  content: '';
  position: absolute;
  top: 100%;
  right: 20px;
  border: 7px solid transparent;
  border-top-color: #feb2b2;
}

.selection-warning-fixed {
  position: absolute;
  bottom: 110%;
  right: 0;
  width: max-content;
  max-width: 250px;
  background: #fff5f5;
  color: #e53e3e;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.72rem;
  font-weight: 500;
  margin-bottom: 8px;
  line-height: 1.4;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  border: 1px solid #feb2b2;
  z-index: 101;
  text-align: left;
  animation: fadeIn 0.3s ease;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.selection-warning-fixed::before {
  content: '\f06a';
  font-family: 'Font Awesome 5 Free';
  font-weight: 900;
  font-size: 0.9rem;
}

.selection-warning-fixed::after {
  content: '';
  position: absolute;
  top: 100%;
  right: 20px;
  border: 7px solid transparent;
  border-top-color: #feb2b2;
}

.location-selection-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin: 20px 0;
  width: 100%;
}

@media (max-width: 768px) {
  .location-selection-grid {
    grid-template-columns: 1fr !important;
    gap: 12px !important;
  }
}

@media (min-width: 630px) {
  .location-selection-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.location-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start; 
  padding: 0; 
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
  background: #f1f5f9;
  position: relative;
  overflow: hidden;
  height: auto;
  min-height: 100px;
}

.location-button:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08); 
  border-color: #cbd5e1;
}




.loc-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  padding: 24px 12px 18px;
  text-align: center;
  align-items: center !important;
  justify-content: center !important;
}

.loc-name {
  font-weight: 500;
  font-size: 1.2rem;
  color: #1977F2;
  line-height: 1.4;
  text-align: center !important;
  margin: 0 auto !important;
  display: block !important;
  max-width: 200px; 
}

.loc-type {
  font-size: 0.95rem;
  color: #1977F2;
  opacity: 0.8;
  font-weight: 500;
  text-align: center !important;
  margin: 0 auto !important;
  display: block !important;
}

.arrow-icon {
  display: none; 
}


.location-button:hover {
  background: #e2e8f0;
  border-color: #1977F2;
  box-shadow: 0 4px 12px rgba(25, 119, 242, 0.15);
}

</style>


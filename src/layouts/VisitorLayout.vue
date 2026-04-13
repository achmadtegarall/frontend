<template>
  <div class="visitor-layout">
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="sidebar-logo-group">
          <img src="/img/pdg.png" alt="PDG Logo" class="sidebar-logo-img" />
        </div>
        <div class="brand-text">
          <span class="brand-name">FORM REQUEST</span>
          <span class="brand-sub">Visitor Dashboard</span>
        </div>
      </div>

      <nav class="sidebar-nav">
        <router-link 
          v-for="item in navItems" 
          :key="item.path" 
          :to="item.path" 
          class="nav-item"
          :class="{ active: route.path === item.path || route.path.startsWith(item.path) }"
        >
          <i :class="item.icon"></i>
          <span>{{ item.label }}</span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <button @click="router.push('/type-form')" class="form-selection-btn">
          <i class="fas fa-list"></i>
          <span>{{ t.formSelection }}</span>
        </button>
        <button @click="handleRealLogout" class="logout-btn" style="margin-top: 8px;">
          <i class="fas fa-sign-out-alt"></i>
          <span>{{ t.logout }}</span>
        </button>
        <p class="sidebar-copyright">&copy; 2026 Princeton Digital Group.</p>
      </div>
    </aside>

    <main class="visitor-main">
      <header class="top-bar">
        <div class="top-bar-left">
          <h1 class="page-title">
            <span class="desktop-title">{{ pageTitle }}</span>
            <span class="mobile-title">Submission Management</span>
          </h1>
          <p class="page-subtitle">{{ pageSubtitle }}</p>
        </div>

        <div class="top-bar-right">
          <div class="datetime-info">
            <span class="date-text">{{ currentDate }}</span>
            <span class="time-text">{{ currentTime }}</span>
          </div>

          <div class="user-profile-wrapper">
            <div class="user-profile" @click.stop="isProfileDropdownOpen = !isProfileDropdownOpen">
              <div class="user-avatar">
                <img v-if="visitorAvatar" :src="visitorAvatar" alt="Avatar" class="avatar-img" />
                <i v-else class="fas fa-user"></i>
              </div>
              <div class="user-details">
                <span class="user-name">{{ visitorName }}</span>
                <span class="user-role">Visitor</span>
              </div>
              <i class="fas fa-chevron-down dropdown-arrow" :class="{ rotated: isProfileDropdownOpen }"></i>
            </div>

            <transition name="dropdown-fade">
              <div v-if="isProfileDropdownOpen" class="profile-dropdown" v-click-outside="() => isProfileDropdownOpen = false">
                <button class="dropdown-item" @click="openSettings">
                  <i class="fas fa-cog"></i>
                  <span>{{ t.settings }}</span>
                </button>
              </div>
            </transition>
          </div>
        </div>
      </header>

      <section class="content-view">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </section>
    </main>

    <nav class="mobile-nav">
      <router-link 
        v-for="item in navItems" 
        :key="'mob-'+item.path" 
        :to="item.path" 
        class="mob-nav-item"
      >
        <i :class="item.icon"></i>
        <span>{{ item.label }}</span>
      </router-link>
      
      <router-link to="/visitor/profile" class="mob-nav-item">
        <i class="fas fa-user"></i>
        <span>{{ t.profile }}</span>
      </router-link>

      <button @click="router.push('/type-form')" class="mob-nav-item">
        <i class="fas fa-list"></i>
        <span>{{ t.formSelection }}</span>
      </button>

      <button @click="handleRealLogout" class="mob-nav-item logout">
        <i class="fas fa-sign-out-alt"></i>
        <span>{{ t.logout }}</span>
      </button>
    </nav>


    <teleport to="body">
      <transition name="modal-fade">
        <div v-if="showSettingsModal" class="modal-overlay" @click.self="closeSettingsModal">
          <div class="settings-modal-card">
            <div class="modal-header">
              <h3>{{ t.settingsTitle }}</h3>
              <button class="modal-close" @click="closeSettingsModal"><i class="fas fa-times"></i></button>
            </div>
            
            <div class="modal-body">
              <div class="settings-section">
                <label class="section-label">{{ t.labelProfilePhoto }}</label>
                <div class="profile-upload-row">
                  <div class="avatar-edit-wrapper">
                    <img v-if="tempAvatar" :src="tempAvatar" alt="Avatar" class="avatar-large" />
                    <div v-else class="avatar-large-placeholder">
                      <i class="fas fa-user"></i>
                    </div>
                    <label for="visitor-avatar-input" class="camera-badge">
                      <i class="fas fa-camera"></i>
                    </label>
                    <input type="file" id="visitor-avatar-input" @change="handleFileChange" accept="image/*" class="hidden-input" />
                  </div>
                  <div class="upload-info">
                    <button class="btn-choose-media" @click="triggerFileInput">
                      <i class="fas fa-upload"></i>
                      {{ t.btnChoosePhoto }}
                    </button>
                    <p class="section-hint">Allowed JPG, GIF or PNG. Max size of 800kB</p>
                  </div>
                </div>
              </div>

              <div class="settings-section">
                <label class="section-label">{{ t.labelDisplayName }}</label>
                <div class="input-wrapper-desktop">
                  <i class="fas fa-user input-icon"></i>
                  <input type="text" class="modal-input" v-model="editName" :placeholder="t.placeholderName" />
                </div>
              </div>

              <div class="settings-section">
                <label class="section-label">Email Address</label>
                <div class="input-wrapper-desktop disabled">
                  <i class="fas fa-envelope input-icon"></i>
                  <input type="text" class="modal-input" :value="visitorEmail || '-'" disabled />
                </div>
                <p class="field-info-modal">Email cannot be changed by the user.</p>
              </div>
            </div>

            <div class="modal-footer">
              <button class="btn-modal-cancel" @click="closeSettingsModal">{{ t.btnCancel }}</button>
              <button class="btn-modal-save" @click="saveSettings" :disabled="savingSettings">
                <i v-if="savingSettings" class="fas fa-spinner fa-spin"></i>
                {{ t.btnSave }}
              </button>
            </div>
          </div>
        </div>
      </transition>
    </teleport>

    <transition name="overlay-fade">
      <div v-if="isLoggingOut" class="logout-overlay">
        <div class="loading-content">
          <div class="spin-ring"></div>
          <p>{{ t.loggingOut }}</p>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { usePreferenceStore } from '@/stores/preference';
import authService from '@/services/authService';
import Swal from 'sweetalert2';

const vClickOutside = {
  mounted(el, binding) {
    el.clickOutsideEvent = (event) => {
      if (!(el === event.target || el.contains(event.target))) {
        binding.value(event);
      }
    };
    document.addEventListener('click', el.clickOutsideEvent);
  },
  unmounted(el) {
    document.removeEventListener('click', el.clickOutsideEvent);
  },
};

const router = useRouter();
const route = useRoute();
const preferenceStore = usePreferenceStore();
const lang = computed(() => preferenceStore.lang);

const isSidebarCollapsed = ref(false);
const isLoggingOut = ref(false);
const visitorName = ref('Visitor');
const visitorEmail = ref('');
const visitorAvatar = ref(null);
const isProfileDropdownOpen = ref(false);
const showSettingsModal = ref(false);
const savingSettings = ref(false);
const editName = ref('');
const tempAvatar = ref(null);

const translations = {
  en: {
    dashboard: 'Dashboard',
    submissions: 'Submissions',
    submissionsSubtitle: 'View and manage all EWP & EAS submissions',
    settings: 'Settings',
    settingsTitle: 'Account Settings',
    labelProfilePhoto: 'Profile Photo',
    btnChoosePhoto: 'Choose Image',
    labelDisplayName: 'Full Name',
    placeholderName: 'Enter name...',
    labelLanguage: 'Language',
    btnCancel: 'Cancel',
    btnSave: 'Save Changes',
    formSelection: 'Form Selection',
    logout: 'Logout',
    profile: 'Profile',
    confirmLogoutTitle: 'Go Back',
    confirmLogoutText: 'Return to form selection page?',
    cancel: 'Cancel'
  }
};

const t = computed(() => translations.en);

const navItems = computed(() => [
  { path: '/visitor/submissions', label: t.value.submissions, icon: 'fas fa-edit' }
]);

const pageTitle = computed(() => {
  const current = navItems.value.find(item => route.path.startsWith(item.path));
  if (route.path.startsWith('/visitor/profile')) return 'Profile';
  return current ? current.label : t.value.submissions;
});

const pageSubtitle = computed(() => {
  if (route.path.startsWith('/visitor/dashboard')) return 'Overview of your activities and submissions';
  if (route.path.startsWith('/visitor/submissions')) return t.value.submissionsSubtitle;
  if (route.path.startsWith('/visitor/profile')) return 'Manage your profile and account settings';
  return '';
});

const currentTime = ref('');
const currentDate = ref('');

let timer; 

const updateDateTime = () => {
  const now = new Date();
  currentTime.value = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }).replace(':', '.');
  currentDate.value = now.toLocaleDateString('en-US', { 
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' 
  });
};

watch(lang, () => {
  updateDateTime();
});

onMounted(() => {
  updateDateTime();
  timer = setInterval(updateDateTime, 60000);
  
  const userStr = localStorage.getItem('currentUser');
  if (userStr) {
    const user = JSON.parse(userStr);
    visitorName.value = user.full_name || user.username || 'Visitor';
    visitorEmail.value = user.email || '';
    editName.value = visitorName.value;

    const userId = user.id || user.username;
    const savedAvatar = localStorage.getItem(`userAvatar_${userId}`);
    visitorAvatar.value = savedAvatar || user.avatar_url || null;
    tempAvatar.value = visitorAvatar.value;
  }
});

const openSettings = () => {
  isProfileDropdownOpen.value = false;
  showSettingsModal.value = true;
};

const closeSettingsModal = () => {
  showSettingsModal.value = false;
  tempAvatar.value = visitorAvatar.value;
  editName.value = visitorName.value;
};

const handleFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (event) => {
      tempAvatar.value = event.target.result;
    };
    reader.readAsDataURL(file);
  }
};

const triggerFileInput = () => {
  document.getElementById('visitor-avatar-input').click();
};

const saveSettings = async () => {
  savingSettings.value = true;
  
  visitorName.value = editName.value;
  visitorAvatar.value = tempAvatar.value;
  
  const userStr = localStorage.getItem('currentUser');
  if (userStr) {
    const user = JSON.parse(userStr);
    user.full_name = editName.value;
    user.avatar_url = tempAvatar.value;
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  savingSettings.value = false;
  showSettingsModal.value = false;
  
  Swal.fire({
    icon: 'success',
    title: 'Success',
    text: 'Profile has been updated.',
    timer: 1500,
    showConfirmButton: false
  });
};

onUnmounted(() => clearInterval(timer));

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value;
};

const handleLogout = async () => {
  const result = await Swal.fire({
    title: '',
    text: t.value.confirmLogoutText,
    icon: 'question',
    iconColor: '#eab308',
    showCancelButton: true,
    confirmButtonColor: '#b91c1c',
    cancelButtonColor: '#3b82f6',
    confirmButtonText: 'Form Selection',
    cancelButtonText: 'Cancel',
    reverseButtons: true,
    customClass: { popup: 'admin-confirm-popup' }
  });

  if (result.isConfirmed) {
    router.push('/type-form');
  }
};

const handleRealLogout = () => {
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
    },
  }).then((result) => {
    if (result.isConfirmed) {
      authService.logout();
      router.push('/');
    }
  });
};
</script>

<style scoped>
.visitor-layout {
  display: flex;
  min-height: 100vh;
  background: #E3F2FD;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}

.sidebar {
  width: 280px;
  background: linear-gradient(180deg, #1977F2 0%, #1066d6 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 100;
  box-shadow: 4px 0 20px rgba(0, 0, 0, 0.15);
}

.sidebar-header {
  padding: 30px 20px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.sidebar-logo-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 0px;
}

.sidebar-logo-img {
  height: 55px;
  width: auto;
  object-fit: contain;
  margin-bottom: 0px;
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.brand-name {
  font-family: 'Inter', sans-serif;
  font-size: 1.25rem;
  font-weight: 500;
  letter-spacing: 1px;
  color: #fff;
}

.brand-sub {
  font-family: 'Inter', sans-serif;
  font-size: 1.1rem;
  opacity: 0.85;
  letter-spacing: 0.5px;
  font-weight: 400;
  color: #fff;
}

.sidebar-nav {
  flex: 1;
  padding: 16px 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 28px;
  color: rgba(255, 255, 255, 0.75);
  text-decoration: none;
  font-size: 1.22rem;
  font-weight: 400;
  transition: all 0.2s ease;
  border-left: 4px solid transparent;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.nav-item.active {
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  font-weight: 500;
  border-left-color: #fff;
}

.nav-item i {
  width: 24px;
  text-align: center;
  font-size: 1.25rem;
}

.sidebar-footer {
  padding: 16px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  font-size: 1.22rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-family: 'Inter', sans-serif;
}

.logout-btn i {
  width: 24px;
  text-align: center;
  font-size: 1.25rem;
}

.logout-btn:hover {
  background: rgba(239, 68, 68, 0.2);
  border-color: rgba(239, 68, 68, 0.3);
  color: #fca5a5;
}

.form-selection-btn {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  font-size: 1.22rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-family: 'Inter', sans-serif;
  margin-bottom: 8px;
}

.form-selection-btn i {
  width: 24px;
  text-align: center;
  font-size: 1.25rem;
}

.form-selection-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
  color: #fff;
}

.sidebar-copyright {
  font-size: 0.85rem;
  text-align: center;
  opacity: 0.7;
  margin-top: 10px;
}


.visitor-main {
  flex: 1;
  margin-left: 280px;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 100vh;
}


.top-bar {
  background: linear-gradient(135deg, #1977F2 0%, #1066d6 100%);
  color: #fff;
  padding: 16px 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 50;
}

.top-bar-left {
  display: flex;
  flex-direction: column;
}

.page-title {
  font-size: 1.40rem;
  font-weight: 500;
  margin: 0;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}

.mobile-title {
  display: none;
}

.page-subtitle {
  font-size: 0.9rem;
  opacity: 0.8;
  margin: 2px 0 0;
}

.top-bar-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.datetime-info {
  text-align: right;
}

.date-text {
  font-family: 'Inter', sans-serif;
  display: block;
  font-size: 0.9rem;
  color: rgba(255,255,255,0.8);
  font-weight: 500;
  margin-bottom: 3px;
}

.time-text {
  display: block;
  font-size: 1.15rem;
  color: #fff;
  font-weight: 500;
  letter-spacing: 0.5px;
}

.notif-bell {
  width: 44px;
  height: 44px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.12);
  border: none;
  color: #fff;
  font-size: 1.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  position: relative;
}

.notif-bell:hover {
  background: rgba(255, 255, 255, 0.22);
}

.user-profile-wrapper {
  position: relative;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.user-profile:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-1px);
}

.user-avatar {
  width: 38px;
  height: 38px;
  background: white;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #004999;
  font-size: 1.1rem;
  overflow: hidden;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.dropdown-arrow {
  font-size: 0.7rem;
  opacity: 0.7;
  margin-left: 4px;
  transition: transform 0.3s ease;
}

.dropdown-arrow.rotated {
  transform: rotate(180deg);
}


.profile-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 180px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.15);
  padding: 8px;
  z-index: 1000;
  transform-origin: top right;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 14px;
  background: none;
  border: none;
  color: #1e293b;
  font-size: 0.88rem;
  font-weight: 500;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s;
}

.dropdown-item:hover {
  background: #f1f5f9;
  color: #004999;
}

.dropdown-item i {
  color: #64748b;
  font-size: 0.95rem;
}


.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.settings-modal-card {
  background: #fff;
  width: 100%;
  max-width: 450px;
  border-radius: 8px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
  animation: modalScale 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  font-family: 'Inter', sans-serif;
  display: flex;
  flex-direction: column;
}

@keyframes modalScale {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

.modal-header {
  padding: 1.5rem 2rem;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.30rem;
  font-weight: 600;
  color: #1e293b;
  font-family: 'Inter', sans-serif;
}

.modal-close {
  background: #f1f5f9;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.modal-close:hover {
  background: #fee2e2;
  color: #dc2626;
}

.modal-body {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-height: 480px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

.modal-body::-webkit-scrollbar {
  width: 4px;
}

.modal-body::-webkit-scrollbar-track {
  background: transparent;
}

.modal-body::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 10px;
}

.settings-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.section-label {
  font-size: 1.05rem;
  font-weight: 600;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}

.profile-upload-row {
  display: flex;
  align-items: center;
  gap: 20px;
}

.avatar-edit-wrapper {
  position: relative;
  width: 80px;
  height: 80px;
}

.avatar-large, .avatar-large-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 12px;
  object-fit: cover;
  background: #e3f2fd;
  color: #004999;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  font-weight: 700;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
}

.camera-badge {
  position: absolute;
  bottom: -4px;
  right: -4px;
  width: 28px;
  height: 28px;
  background: #1977F2;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  cursor: pointer;
  border: 3px solid #fff;
}

.btn-choose-media {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  background: #e3f2fd;
  color: #1977F2;
  border: 1.5px solid #bbdefb;
  border-radius: 5px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: 'Inter', sans-serif;
  height: fit-content;
}

.btn-choose-media:hover {
  background: #bbdefb;
  color: #1066d6;
}

.section-hint {
  font-size: 0.75rem;
  color: #64748b;
  line-height: 1.5;
  font-family: 'Inter', 'Segoe UI', sans-serif;
  margin-top: 10px;
}

.field-info-modal {
  font-size: 0.95rem;
  color: #64748b;
  margin-top: 8px;
}

.modal-input {
  width: 100%;
  height: 50px;
  padding: 0 15px 0 45px;
  border: 1.5px solid #e2e8f0;
  border-radius: 5px;
  font-size: 1.0rem;
  background: #f8fafc;
  transition: all 0.2s ease;
  font-family: 'Inter', sans-serif;
  color: #1e293b;
}

.input-wrapper-desktop {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}

.input-wrapper-desktop i.input-icon {
  position: absolute;
  left: 14px;
  color: #64748b;
  font-size: 1rem;
  pointer-events: none;
  z-index: 5;
}

.input-wrapper-desktop .modal-input {
  padding-left: 44px;
}

.input-wrapper-desktop.disabled {
  opacity: 0.8;
}

.input-wrapper-desktop.disabled .modal-input {
  background: #f1f5f9;
  border-color: #e2e8f0;
  color: #94a3b8;
  cursor: not-allowed;
}

.modal-input:focus {
  outline: none;
  border-color: #1977F2;
  box-shadow: 0 0 0 4px rgba(25, 119, 242, 0.1);
  background: #fff;
}

.modal-footer {
  padding: 1.5rem 2rem;
  background: #ffffff;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  border-top: 1px solid #f1f5f9;
}

.btn-modal-cancel {
  padding: 12px 24px;
  background: #fff;
  color: #b91c1c;
  border: 1.5px solid #fecaca;
  border-radius: 5px;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  font-family: 'Inter', sans-serif;
}

.btn-modal-cancel:hover {
  background: #fef2f2;
}

.btn-modal-save {
  padding: 12px 28px;
  background: #1977F2;
  color: #fff;
  border: none;
  border-radius: 5px;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.2s;
  font-family: 'Inter', sans-serif;
}

.btn-modal-save:hover {
  background: #003670;
}

.btn-modal-save:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}

.lang-btn-modal img {
  width: 24px;
  height: auto;
  border-radius: 2px;
}

.hidden-input {
  display: none;
}


.dropdown-fade-enter-active, .dropdown-fade-leave-active {
  transition: all 0.2s ease-out;
}
.dropdown-fade-enter-from, .dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
}

.modal-fade-enter-active, .modal-fade-leave-active {
  transition: opacity 0.3s ease;
}
.modal-fade-enter-from, .modal-fade-leave-to {
  opacity: 0;
}
.modal-fade-enter-active .settings-modal-card {
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.modal-fade-enter-from .settings-modal-card {
  transform: scale(0.9);
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 0.8rem;
  font-weight: 600;
}

.user-role {
  font-size: 0.65rem;
  opacity: 0.8;
}

.dropdown-arrow {
  font-size: 0.7rem;
  opacity: 0.7;
  margin-left: 4px;
}

.content-view {
  padding: 30px;
  flex: 1;
}


.mobile-nav {
  display: none;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 64px;
  background: #003580;
  z-index: 1000;
  border-top: 2px solid rgba(255,255,255,0.1);
}

.mob-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: rgba(255, 255, 255, 0.55);
  text-decoration: none;
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  transition: background 0.2s, color 0.2s;
  background: none;
  border: none;
  border-right: 1px solid rgba(255,255,255,0.1);
  padding: 0;
  cursor: pointer;
  flex: 1;
  height: 100%;
}

.mob-nav-item:last-child {
  border-right: none;
}

.mob-nav-item i {
  font-size: 1.25rem;
  transition: transform 0.2s;
}

.mob-nav-item.router-link-active,
.mob-nav-item.active {
  color: #fff;
  background: rgba(255,255,255,0.12);
}

.mob-nav-item.router-link-active i,
.mob-nav-item.active i {
  transform: none;
}

.mob-nav-item.logout {
  color: #fda4af;
}

.mob-nav-item.logout:active {
  color: #f43f5e;
  background: rgba(244,63,94,0.1);
}


.logout-overlay {
  position: fixed;
  inset: 0;
  background: white;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-content {
  text-align: center;
}

.spin-ring {
  width: 50px;
  height: 50px;
  border: 4px solid #e2e8f0;
  border-top-color: #004999;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 15px;
}

@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 768px) {
  .sidebar {
    display: none;
  }
  .mobile-nav {
    display: flex;
  }
  .visitor-main {
    margin-left: 0;
    padding-bottom: 64px;
  }
  .desktop-only,
  .datetime-info,
  .user-profile-wrapper,
  .page-subtitle {
    display: none;
  }
  .top-bar {
    padding: 12px 16px;
    height: 64px;
    justify-content: center;
    background: linear-gradient(135deg, #004999 0%, #003580 100%);
  }
  .top-bar-left {
    align-items: center;
    text-align: center;
    width: 100%;
    gap: 4px;
  }
  .desktop-title {
    display: none;
  }
  .mobile-title {
    display: block;
    font-size: 1.25rem;
    font-weight: 700;
  }
  .user-profile-wrapper {
    display: none !important;
  }
  .user-profile {
    padding: 4px;
    gap: 0;
    background: transparent;
    border: none;
  }
  .user-avatar {
    width: 32px;
    height: 32px;
    border-radius: 8px;
  }
  .dropdown-arrow {
    font-size: 0.6rem;
    margin-left: 2px;
  }
  .content-view {
    padding: 16px;
  }
}


.fade-slide-enter-active, .fade-slide-leave-active {
  transition: all 0.3s ease;
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(15px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-15px);
}
</style>

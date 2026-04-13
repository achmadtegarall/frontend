<template>
  <div class="admin-layout">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="sidebar-logo-group">
          <img src="/img/pdg.png" alt="PDG Logo" class="sidebar-logo-img" />
        </div>
        <div class="brand-text">
          <span class="brand-name">FORM REQUEST</span>
          <span class="brand-sub">Backoffice System</span>
        </div>
      </div>
      <nav class="sidebar-nav">
        <router-link 
          v-for="item in filteredNavItems" 
          v-show="item.path"
          :key="item.path"
          :to="item.path || ''" 
          class="nav-item" 
          :class="{ active: route.path === item.path || (item.path && item.path !== '/admin' && route.path.startsWith(item.path)) }"
        >
          <i :class="item.icon"></i>
          <span>{{ item.label }}</span>
        </router-link>
      </nav>
      <div class="sidebar-footer">
        <button @click="handleLogout" class="logout-btn">
          <i class="fas fa-sign-out-alt"></i>
          <span>{{ t.btnLogout }}</span>
        </button>
        <p class="sidebar-copyright">&copy; 2026 Princeton Digital Group.</p>
      </div>
    </aside>

    <main class="main-content">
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

          
          <div class="notification-container" ref="notifContainer">
            <button class="notif-bell" @click="toggleNotifMenu" :class="{ 'has-unread': unreadCount > 0 }">
              <i class="fas fa-bell"></i>
              <span v-if="unreadCount > 0" class="notif-badge">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
            </button>
          </div>

          
          <div class="profile-dropdown-container" ref="profileDropdown">
            <div class="user-profile" @click="toggleProfileMenu">
              <div class="user-avatar">
                <img v-if="userAvatar" :src="userAvatar" alt="Avatar" class="avatar-img" />
                <i v-else class="fas fa-user"></i>
              </div>
              <div class="user-details">
                <span class="user-name">{{ userName }}</span>
                <span class="user-role">{{ userRole }}</span>
              </div>
              <i class="fas fa-chevron-down dropdown-arrow" :class="{ 'rotate': isProfileOpen }"></i>
            </div>

            <div v-if="isProfileOpen" class="profile-menu">
                <div class="profile-menu-items">
                  <button class="profile-menu-item" @click="handleOpenSettings">
                    <i class="fas fa-cog"></i>
                    <span>Profile Settings</span>
                  </button>
                </div></div>
          </div>
        </div>
      </header>

      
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
                      <img v-if="avatarPreview" :src="avatarPreview" alt="Avatar" class="avatar-large" />
                      <div v-else class="avatar-large-placeholder">
                        <i class="fas fa-user"></i>
                      </div>
                      <label for="admin-avatar-input" class="camera-badge">
                        <i class="fas fa-camera"></i>
                      </label>
                      <input type="file" id="admin-avatar-input" @change="handleFileChange" accept="image/*" class="hidden-input" />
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
                    <input type="text" class="modal-input" :value="currentUser?.email || '-'" disabled />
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

      <teleport to="body">
        <transition name="notif-slide">
          <div v-if="isNotifOpen" class="notif-modal-backdrop" @click.self="isNotifOpen = false">
            <div class="notif-modal-panel">
              
              <div class="notif-modal-header">
                <div class="notif-modal-header-left">
                  <div class="notif-header-icon">
                    <i class="fas fa-bell"></i>
                    <span v-if="unreadCount > 0" class="notif-modal-badge">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
                  </div>
                  <div>
                    <h2 class="notif-modal-title">{{ t.notifTitle }}</h2>
                    <p class="notif-modal-subtitle">You have {{ unreadCount }} unread notifications</p>
                  </div>
                </div>
                <div class="notif-modal-header-right">
                  <button class="btn-mark-read-minimal" @click="markAllAsRead" v-if="unreadCount > 0" title="Mark All as Read">
                    <i class="fas fa-check"></i>
                    <span>Mark All Read</span>
                  </button>
                  <button class="btn-close-notif" @click="isNotifOpen = false">
                    <i class="fas fa-times"></i>
                  </button>
                </div>
              </div>

              
              <div class="notif-modal-body">
                <div v-if="notifLoading" class="notif-skeleton-list">
                  <div v-for="i in 5" :key="i" class="notif-skeleton-item"></div>
                </div>
                <div v-else-if="notifications.length === 0" class="notif-empty-state">
                  <div class="notif-empty-icon">
                    <i class="fas fa-bell-slash"></i>
                  </div>
                  <p class="notif-empty-title">No notifications yet</p>
                </div>
                <div v-else class="notif-list">
                  <div v-for="notif in notifications" :key="notif.id + '-' + notif.type" class="notif-modal-item" :class="{ 'unread': !notif.read_at }" @click="handleNotifClick(notif)">
                    <div class="notif-item-icon" :class="notif.type.toLowerCase() + '-icon'">
                      <img v-if="notif.type.toLowerCase() === 'eas'" src="/img/eas-trolley-clean.png" class="notif-icon-img" alt="EAS" />
                      <i v-else class="fas fa-user"></i>
                    </div>
                    <div class="notif-item-content">
                      <div class="notif-item-top">
                        <span class="notif-type-badge" :class="'badge-' + notif.type.toLowerCase()">{{ notif.type.toUpperCase() }}</span>
                        <span class="notif-item-time">{{ formatTimeAgo(notif.created_at) }}</span>
                      </div>
                      <div class="notif-item-title">{{ notif.company }}</div>
                      <div class="notif-item-desc">PIC: {{ notif.pic_name }}</div>
                      <div class="notif-item-status" :class="notif.status">
                        {{ notif.status }}
                      </div>
                    </div>
                    <button class="btn-notif-item-delete" @click.stop="deleteNotification(notif)" title="Delete">
                      <i class="fas fa-trash-alt"></i>
                    </button>
                  </div>
                </div>
              </div>

              
              <div class="notif-modal-footer">
                <router-link to="/admin/submissions" @click="isNotifOpen = false" class="btn-view-all">

                  View All Submissions
                </router-link>
              </div>
            </div>
          </div>
        </transition>
      </teleport>

      <div class="content-wrapper">
        <router-view />
      </div>
    </main>

    <transition name="logout-fade">
      <div v-if="loggingOut" class="logout-overlay">
        <div class="logout-overlay-content">
          <div class="logout-logo-ring">
            <img src="/img/pdg.png" alt="PDG" class="logout-logo" />
          </div>
          <div class="logout-spinner-wrapper">
            <div class="logout-spinner"></div>
          </div>
          <p class="logout-title">{{ t.loggingOut }}</p>
          <p class="logout-subtitle">{{ t.logoutSub }}</p>
          <div class="logout-dots">
            <span></span><span></span><span></span>
          </div>
        </div>
      </div>
    </transition>

    
    <nav class="mobile-nav">
      <template v-for="item in filteredNavItems" :key="'mob-'+(item.path || item.action)">
        <router-link 
          v-if="item.path"
          :to="item.path" 
          class="mob-nav-item"
        >
          <i :class="item.icon"></i>
          <span>{{ item.label }}</span>
        </router-link>
        
        <button 
          v-else-if="item.action === 'notifications'"
          @click="toggleNotifMenu"
          class="mob-nav-item"
          :class="{ active: isNotifOpen }"
        >
          <div class="mob-icon-badge-wrapper">
            <i :class="item.icon"></i>
            <span v-if="unreadCount > 0" class="mob-notif-badge">{{ unreadCount }}</span>
          </div>
          <span>{{ item.label }}</span>
        </button>
      </template>
      
      <router-link to="/admin/profile" class="mob-nav-item" :class="{ active: route.path === '/admin/profile' }">
        <i class="fas fa-user"></i>
        <span>Profil</span>
      </router-link>

      <button @click="handleLogout" class="mob-nav-item logout">
        <i class="fas fa-sign-out-alt"></i>
        <span>{{ t.btnLogout }}</span>
      </button>
    </nav>


  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { onClickOutside } from '@vueuse/core';
import { usePreferenceStore } from '@/stores/preference';
import authService from '@/services/authService';
import adminService from '@/services/adminService';
import api from '@/services/api';
import Swal from 'sweetalert2';

const route = useRoute();
const router = useRouter();
const preferenceStore = usePreferenceStore();
const lang = computed(() => preferenceStore.lang);

const translations = {
  en: {
    btnLogout: 'Logout',
    navSettings: 'Settings',
    settingsTitle: 'Profile Settings',
    labelProfilePhoto: 'Profile Photo',
    btnChoosePhoto: 'Choose Photo',
    labelDisplayName: 'Display Name',
    placeholderName: 'Enter name...',
    labelLanguage: 'Language',
    btnCancel: 'Cancel',
    btnSave: 'Save',
    loggingOut: 'Logging out...',
    logoutSub: 'Thank you, see you later!',
    notifTitle: 'Notifications',
    navDashboard: 'Dashboard',
    navSubmissions: 'Submissions',
    navUsers: 'Users',
    navActivities: 'Log Activity',
    statusApproved: 'Approved',
    statusRejected: 'Rejected',
    statusPending: 'Pending',
    pageTitles: {
      '/admin/dashboard': 'Dashboard',
      '/admin/submissions': 'Submission List',
      '/admin/users': 'User Management',
      '/admin/activities': 'Activity Logs',
      '/admin/profile': 'Profile Settings',
    },
    pageSubtitles: {
      '/admin/dashboard': 'Summary of data and recent activities',
      '/admin/submissions': 'Manage all incoming submissions',
      '/admin/users': 'Manage system user accounts',
      '/admin/activities': 'Track user actions and system events',
      '/admin/profile': 'Update your personal information and photo',
    },
    confirmLogoutTitle: 'Confirm Logout',
    confirmLogoutText: 'Are you sure you want to logout?',
    confirmLogoutBtn: 'Logout',
    cancelBtn: 'Cancel',
  }
};

const t = computed(() => translations.en);

const navItems = computed(() => [
  { path: '/admin/dashboard', label: t.value.navDashboard, icon: 'fa-solid fa-house', roles: ['admin', 'superadmin', 'agent'] },
  { path: '/admin/submissions', label: t.value.navSubmissions, icon: 'fas fa-edit', roles: ['admin', 'superadmin', 'agent'] },
  { path: '/admin/users', label: t.value.navUsers, icon: 'fas fa-users', roles: ['admin', 'superadmin', 'agent'] },
  { path: '/admin/activities', label: t.value.navActivities, icon: 'fa-solid fa-chalkboard-user', roles: ['admin', 'superadmin', 'agent'] },
  { action: 'notifications', label: 'Notifications', icon: 'fas fa-bell', roles: ['admin', 'superadmin', 'agent'] },
]);

const currentUser = ref(authService.getCurrentUser());
const userRoleValue = computed(() => currentUser.value?.role || 'visitor');

const filteredNavItems = computed(() =>
  navItems.value.filter(item => item.roles.includes(userRoleValue.value))
);

const pageTitle = computed(() => {
  const titles = t.value.pageTitles;
  for (const [path, title] of Object.entries(titles)) {
    if (route.path === path || route.path.startsWith(path + '/')) return title;
  }
  return 'Admin';
});

const pageSubtitle = computed(() => {
  const subs = t.value.pageSubtitles;
  for (const [path, sub] of Object.entries(subs)) {
    if (route.path === path || route.path.startsWith(path + '/')) return sub;
  }
  return '';
});

const currentDate = ref('');
const currentTime = ref('');
let timeInterval = null;

function updateDateTime() {
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  currentDate.value = now.toLocaleDateString('en-US', options).replace(/,([^,]*)$/, '$1');
  currentTime.value = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

const userName = computed(() => currentUser.value?.name || currentUser.value?.username || 'Admin');
const userRole = computed(() => {
  const role = currentUser.value?.role;
  if (role === 'superadmin') return 'Super Admin';
  if (role === 'admin') return 'Admin';
  if (role === 'agent') return 'Agent';
  return 'Visitor';
});
const userAvatar = ref(null);

const profileDropdown = ref(null);
const isProfileOpen = ref(false);

const showSettingsModal = ref(false);
const savingSettings = ref(false);
const editName = ref('');
const avatarPreview = ref(null);
const avatarFile = ref(null);

const handleOpenSettings = () => {
  isProfileOpen.value = false;
  editName.value = currentUser.value?.name || currentUser.value?.username || '';
  avatarPreview.value = currentUser.value?.avatar_url || null;
  avatarFile.value = null;
  showSettingsModal.value = true;
};

const closeSettingsModal = () => {
  showSettingsModal.value = false;
};

const triggerFileInput = () => {
  document.getElementById('admin-avatar-input').click();
};

const handleFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    if (file.size > 800 * 1024) {
      Swal.fire('Error', 'Image size must be less than 800kB', 'error');
      return;
    }
    avatarFile.value = file;
    const reader = new FileReader();
    reader.onload = (event) => {
      avatarPreview.value = event.target.result;
    };
    reader.readAsDataURL(file);
  }
};

const saveSettings = async () => {
  savingSettings.value = true;
  try {
    const user = { ...currentUser.value };
    user.name = editName.value;
    if (avatarPreview.value) {
      user.avatar_url = avatarPreview.value;
      
      const userId = user.id || user.username;
      localStorage.setItem(`userAvatar_${userId}`, avatarPreview.value);
    }
    
    localStorage.setItem('currentUser', JSON.stringify(user));
    currentUser.value = user;
    
    Swal.fire({
      icon: 'success',
      title: 'Success',
      text: 'Profile updated successfully',
      timer: 1500,
      showConfirmButton: false
    });
    showSettingsModal.value = false;
  } catch (err) {
    console.error('Save settings failed:', err);
    Swal.fire('Error', 'Failed to update profile', 'error');
  } finally {
    savingSettings.value = false;
  }
};

function toggleProfileMenu() {
  isProfileOpen.value = !isProfileOpen.value;
}

onClickOutside(profileDropdown, () => {
  isProfileOpen.value = false;
});

const notifContainer = ref(null);
const isNotifOpen = ref(false);
const notifications = ref([]);
const notifLoading = ref(false);

const unreadCount = computed(() => notifications.value.filter(n => !n.read_at).length);

function toggleNotifMenu() {
  isNotifOpen.value = !isNotifOpen.value;
  if (isNotifOpen.value && notifications.value.length === 0) {
    fetchNotifications();
  }
}

async function fetchNotifications() {
  notifLoading.value = true;
  try {
    const res = await adminService.getAllSubmissions({ limit: 20, sort: 'newest', excludeDeletedNotif: true });
    const items = res.data || res.submissions || res || [];
    
    
    const localMarkAll = localStorage.getItem('markedAllReadAt');
    const localReadNotifs = JSON.parse(localStorage.getItem('readNotifs') || '{}');
    const localDeletedNotifs = JSON.parse(localStorage.getItem('deletedNotifs') || '{}');
    
    notifications.value = items
      .filter(item => {
        const type = item.form_type || item.type || 'EWP';
        return !localDeletedNotifs[`${type}_${item.id}`];
      })
      .map(item => {
      const type = item.form_type || item.type || 'EWP';
      let readAt = item.read_at || null;
      
      const createdAtDate = new Date(item.created_at || item.createdAt || new Date());
      
      
      if (!readAt && localMarkAll && createdAtDate <= new Date(localMarkAll)) {
        readAt = localMarkAll;
      }
      
      
      if (!readAt && localReadNotifs[`${type}_${item.id}`]) {
        readAt = localReadNotifs[`${type}_${item.id}`];
      }

      return {
        id: item.id,
        type: type,
        company: item.company || item.company_name || 'Unknown',
        pic_name: item.pic_name || '-',
        status: item.status || 'pending',
        statusLabel: item.status === 'approved' ? t.value.statusApproved : item.status === 'rejected' ? t.value.statusPending : t.value.statusPending,
        read_at: readAt,
        created_at: item.created_at || item.createdAt || new Date().toISOString(),
      };
    });
  } catch (err) {
    console.error('Fetch notifications failed:', err);
  } finally {
    notifLoading.value = false;
  }
}

async function markAllAsRead() {
  const now = new Date().toISOString();
  try {
    await adminService.markAllRead();
  } catch (err) {
    console.error('Mark all read failed:', err);
  } finally {
    
    localStorage.setItem('markedAllReadAt', now);
    notifications.value = notifications.value.map(n => ({ ...n, read_at: n.read_at || now }));
  }
}

async function handleNotifClick(notif) {
  if (!notif.read_at) {
    const now = new Date().toISOString();
    try {
      await adminService.markRead(notif.type, notif.id);
    } catch (err) {
      console.error('Mark read failed:', err);
    } finally {
      notif.read_at = now;
      const localReadNotifs = JSON.parse(localStorage.getItem('readNotifs') || '{}');
      localReadNotifs[`${notif.type}_${notif.id}`] = now;
      localStorage.setItem('readNotifs', JSON.stringify(localReadNotifs));
    }
  }
  isNotifOpen.value = false;
  router.push(`/admin/submissions/${notif.type}/${notif.id}`);
}

async function deleteNotification(notif) {
  
  const localDeletedNotifs = JSON.parse(localStorage.getItem('deletedNotifs') || '{}');
  localDeletedNotifs[`${notif.type}_${notif.id}`] = new Date().toISOString();
  localStorage.setItem('deletedNotifs', JSON.stringify(localDeletedNotifs));

  notifications.value = notifications.value.filter(n => {
    return !(String(n.id) === String(notif.id) && n.type === notif.type);
  });
  
  
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'success',
    title: 'Notification deleted',
    showConfirmButton: false,
    timer: 1500,
    timerProgressBar: true
  });

  try {
    await adminService.deleteNotification(notif.type, notif.id);
  } catch (err) {
    console.error('Delete notification failed:', err);
  }
}

function formatTimeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}


const loggingOut = ref(false);

const handleLogout = () => {
  Swal.fire({
    title: '',
    html: `<div style="font-family: 'Inter', sans-serif !important; color: #475569; font-size: 1.3rem; line-height: 1.6; font-weight: 400; margin-top: 10px;">Are you sure you want to logout?</div>`,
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
      loggingOut.value = true;
      setTimeout(() => {
        authService.logout();
        router.push('/');
      }, 2000);
    }
  });
};


onMounted(() => {
  updateDateTime();
  timeInterval = setInterval(updateDateTime, 60000);
  fetchNotifications();
});

onUnmounted(() => {
  if (timeInterval) clearInterval(timeInterval);
});
</script>

<style scoped>

.admin-layout {
  display: flex;
  min-height: 100vh;
  font-family: 'Inter', 'Segoe UI', sans-serif;
  background: #f1f5f9;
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

.notif-modal-item {
  position: relative;
}

.btn-notif-item-delete {
  position: absolute;
  right: 12px;
  bottom: 12px;
  width: 42px;
  height: 42px;
  border-radius: 8px;
  border: none;
  background: #fff1f2;
  color: #f43f5e;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transition: all 0.2s ease;
  z-index: 5;
  font-size: 1.3rem;
}

.notif-modal-item:hover .btn-notif-item-delete {
  opacity: 1;
}

.btn-notif-item-delete:hover {
  background: #f43f5e;
  color: #fff;
}

.sidebar-header {
  padding: 30px 20px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 12px;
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

.sidebar-copyright {
  font-size: 0.90rem;
  text-align: center;
  opacity: 0.7;
  margin-top: 24px;
}

.main-content {
  flex: 1;
  margin-left: 280px;
  display: flex;
  flex-direction: column;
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


.notification-container {
  position: relative;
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

.notif-bell.has-unread {
  animation: bellPulse 2s infinite;
}

@keyframes bellPulse {
  0%, 100% { box-shadow: none; }
  50% { box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.3); }
}

.notif-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #ef4444;
  color: #fff;
  font-size: 0.6rem;
  font-weight: 700;
  min-width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #004999;
  padding: 0 3px;
}


.notif-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9000;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: none;
  display: flex;
  justify-content: flex-end;
}

.notif-modal-panel {
  width: 95%;
  max-width: 480px;
  height: 100vh;
  background: #ffffff !important;
  display: flex;
  flex-direction: column;
  box-shadow: -10px 0 40px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  font-family: 'Inter', 'Segoe UI', sans-serif;
  position: relative;
  z-index: 9001;
}


.notif-slide-enter-active { transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.notif-slide-leave-active { transition: transform 0.25s ease-in; }
.notif-slide-enter-from .notif-modal-panel,
.notif-slide-leave-to .notif-modal-panel { transform: translateX(100%); }
.notif-slide-enter-from { opacity: 0; }
.notif-slide-leave-to { opacity: 0; }
.notif-slide-enter-active .notif-modal-panel,
.notif-slide-leave-active .notif-modal-panel { transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); }

.notif-modal-header {
  padding: 20px 20px 16px;
  background: linear-gradient(135deg, #1977F2 0%, #1565C0 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.notif-modal-header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.notif-header-icon {
  position: relative;
  width: 48px;
  height: 48px;
  background: rgba(255,255,255,0.15);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.3rem;
}

.notif-modal-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  background: #ef4444;
  color: #fff;
  font-size: 0.6rem;
  font-weight: 700;
  min-width: 16px;
  height: 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #004999;
  padding: 0 3px;
}

.notif-modal-title {
  color: #fff;
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0 0 4px;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}

.notif-modal-subtitle {
  color: rgba(255,255,255,0.8);
  font-size: 0.9rem;
  margin: 0;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}

.notif-modal-header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-mark-all {
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.25);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: all 0.2s;
  font-family: 'Inter', sans-serif;
}

.btn-mark-all:hover { background: rgba(255,255,255,0.25); }

.btn-notif-close {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(255,255,255,0.12);
  border: none;
  color: #fff;
  font-size: 0.85rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.btn-mark-read-minimal {
  background: none;
  border: none;
  color: #fff;
  opacity: 0.9;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  font-size: 0.82rem;
  font-weight: 400;
  transition: all 0.2s;
  border-radius: 6px;
  white-space: nowrap;
  font-family: 'Inter', sans-serif;
}

.btn-mark-read-minimal i {
  font-size: 0.9rem;
}

.btn-mark-read-minimal:hover {
  background: rgba(255, 255, 255, 0.12);
  opacity: 1;
}

.btn-close-notif {
  background: none;
  border: none;
  color: #fff;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.2s;
  border-radius: 6px;
  opacity: 0.8;
}

.btn-close-notif:hover {
  background: rgba(255, 255, 255, 0.15);
  opacity: 1;
}

.notif-modal-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.notif-modal-count {
  font-size: 0.72rem;
  color: #64748b;
  font-weight: 600;
  font-family: 'Inter', sans-serif;
}

.btn-notif-refresh {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: transparent;
  border: 1px solid #e2e8f0;
  color: #64748b;
  font-size: 0.8rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-notif-refresh:hover { background: #e3f2fd; color: #004999; }
.btn-notif-refresh.spinning i { animation: spin360 0.6s linear; }
@keyframes spin360 { to { transform: rotate(360deg); } }

.notif-modal-body {
  flex: 1;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

.notif-modal-body::-webkit-scrollbar { width: 4px; }
.notif-modal-body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }

.notif-modal-loading,
.notif-modal-empty,
.notif-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 220px 20px 80px;
  gap: 16px;
  color: #94a3b8;
}

.notif-empty-icon {
  width: 100px;
  height: 100px;
  background: #f1f5f9;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  color: #cbd5e1;
  margin-bottom: 12px;
}

.notif-empty-title {
  font-size: 1.3rem;
  font-weight: 400;
  font-family: 'Inter', sans-serif;
  color: #9ba8ba;
  margin: 0;
}

.notif-empty-sub {
  font-size: 0.8rem;
  color: #94a3b8;
  margin: 0;
  text-align: center;
}

.notif-modal-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid #f1f5f9;
  cursor: pointer;
  transition: background 0.15s;
  position: relative;
}

.notif-modal-item:hover { background: #f8fafc; }

.notif-modal-item.is-unread {
  background: linear-gradient(90deg, #eff6ff 0%, #fff 100%);
}

.notif-modal-item.is-unread:hover { background: #e0eeff; }

.notif-item-unread-dot {
  position: absolute;
  left: 6px;
  top: 50%;
  transform: translateY(-50%);
  width: 6px;
  height: 6px;
  background: #004999;
  border-radius: 50%;
}

.notif-item-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  flex-shrink: 0;
}

.notif-item-icon.eas-icon { background: #ffffff; border: 1.5px solid #ffffff; color: #004d40; overflow: hidden; }
.notif-item-icon.ewp-icon { background: #f0fdf4; color: #16a34a; }

.notif-icon-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  mix-blend-mode: multiply;
}
.eas-icon .notif-icon-img { transform: scaleX(-1); }

.notif-item-body { flex: 1; min-width: 0; }

.notif-item-content { flex: 1; min-width: 0; }

.notif-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.notif-type-badge {
  font-size: 0.85rem;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 4px;
  letter-spacing: 0.5px;
  font-family: 'Inter', sans-serif;
}

.badge-eas { background: #e0f2fe; color: #0369a1; }
.badge-ewp { background: #f0fdf4; color: #16a34a; }

.notif-item-time {
  font-size: 0.99rem;
  color: #64748b;
  font-weight: 300;
  font-family: 'Inter', sans-serif;
}

.notif-item-title {
  font-size: 1.15rem;
  font-weight: 500;
  color: #334155;
  margin-bottom: 3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: 'Inter', sans-serif;
}

.notif-item-desc {
  font-size: 0.95rem;
  color: #64748b;
  margin-bottom: 6px;
  font-family: 'Inter', sans-serif;
}

.notif-item-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.92rem;
  font-weight: 400;
  color: #64748b;
  font-family: 'Inter', sans-serif;
}

.notif-status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.notif-status-dot.pending { background: #f59e0b; }
.notif-status-dot.approved { background: #1977F2; }
.notif-status-dot.rejected { background: #ef4444; }

.notif-item-status.pending { color: #f59e0b; }
.notif-item-status.approved { color: #1977F2; }
.notif-item-status.rejected { color: #ef4444; }

.notif-modal-footer {
  padding: 14px 18px;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
  flex-shrink: 0;
}

.btn-view-all {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 15px;
  background: #1977F2;
  color: #fff;
  text-decoration: none;
  border-radius: 5px;
  font-size: 1.0rem;
  font-weight: 600;
  transition: background 0.2s;
  font-family: 'Inter', sans-serif;
}

.btn-view-all:hover { background: #1565C0; }

.user-profile {
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(255, 255, 255, 0.1);
  padding: 8px 16px 8px 8px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
}

.user-profile:hover {
  background: rgba(255, 255, 255, 0.2);
}

.user-avatar {
  width: 44px;
  height: 44px;
  border-radius: 8px;
  background: #e3f2fd;
  color: #1977F2;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
  overflow: hidden;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-family: 'Inter', sans-serif;
  font-size: 1.1rem;
  font-weight: 500;
}

.user-role {
  font-family: 'Inter', sans-serif;
  font-size: 0.85rem;
  opacity: 0.8;
}

.dropdown-arrow {
  font-size: 0.7rem;
  opacity: 0.7;
  margin-left: 4px;
  transition: transform 0.3s;
}

.dropdown-arrow.rotate {
  transform: rotate(180deg);
}

.profile-dropdown-container {
  position: relative;
}

.profile-menu {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  min-width: 140px;
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.15);
  padding: 0;
  z-index: 100;
  animation: dropdownFade 0.2s ease-out;
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

@keyframes dropdownFade {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

.profile-menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px;
  width: 100%;
  border: none;
  background: transparent;
  color: #475569;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
  outline: none;
}

.profile-menu-item i {
  font-size: 1rem;
  color: #64748b;
  width: 20px;
  text-align: center;
}

.profile-menu-item:hover {
  background: #f1f5f9;
  color: #004999;
}

.profile-menu-item:hover i {
  color: #004999;
}


.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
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
  max-height: 400px;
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
  background: #004999;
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
  color: #004999;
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
  color: #0d47a1;
}

.btn-choose-media i {
  font-size: 0.95rem;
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
  border-radius: 10px;
  font-size: 1.0rem;
  background: white;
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

.lang-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.lang-btn-modal {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  color: #475569;
  font-size: 0.88rem;
  transition: all 0.2s;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}

.lang-btn-modal img {
  width: 20px;
}

.lang-btn-modal:hover {
  background: #f1f5f9;
}

.lang-btn-modal.active {
  background: #e3f2fd;
  border-color: #004999;
  color: #004999;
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

.hidden-input {
  display: none;
}

.content-wrapper {
  flex: 1;
  padding: 28px;
  overflow-y: auto;
}


.mobile-nav {
  display: none;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 75px;
  background: linear-gradient(135deg, #004999 0%, #003580 100%);
  box-shadow: 0 -5px 25px rgba(0,0,0,0.2);
  padding: 0 5px;
  justify-content: space-around;
  align-items: center;
  z-index: 1000;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
}

.mob-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.5);
  text-decoration: none;
  font-size: 0.65rem;
  font-weight: 600;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  background: none;
  border: none;
  padding: 8px 10px;
  cursor: pointer;
  flex: 1;
  position: relative;
  font-family: 'Inter', sans-serif;
}

.mob-nav-item i {
  font-size: 1.4rem;
  transition: transform 0.2s;
}

.mob-nav-item.router-link-active,
.mob-nav-item.active {
  color: #fff;
}

.mob-nav-item.router-link-active i,
.mob-nav-item.active i {
  transform: translateY(-2px);
}

.mob-nav-item.router-link-active::after,
.mob-nav-item.active::after {
  content: '';
  position: absolute;
  top: -8px;
  width: 40px;
  height: 4px;
  background: #fff;
  border-radius: 0 0 4px 4px;
  box-shadow: 0 2px 10px rgba(255, 255, 255, 0.3);
}

.mob-nav-item.logout {
  color: #fda4af;
}


@media (max-width: 1024px) {
  .sidebar {
    display: none;
  }
  
  .main-content {
    margin-left: 0;
    padding-bottom: 75px;
  }
  
  .mobile-nav {
    display: flex;
    background: linear-gradient(to right, #003580, #004999);
    border-top: none;
    box-shadow: 0 -4px 15px rgba(0, 0, 0, 0.15);
  }
  
  .top-bar-right .datetime-info,
  .top-bar-right .profile-dropdown-container {
    display: none;
  }
  
  .top-bar-left .page-subtitle {
    display: none;
  }
  
  .top-bar {
    padding: 10px 16px;
    height: 56px;
    justify-content: space-between;
  }
  
  .top-bar-left {
    align-items: flex-start;
    text-align: left;
    gap: 2px;
  }
  
  .desktop-title {
    display: none;
  }
  
  .mobile-title {
    display: block;
    font-size: 0.95rem;
    font-weight: 700;
  }
  
  .page-subtitle {
    display: none;
  }
  
  .top-bar-right {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .notification-container .notif-bell {
    width: 32px;
    height: 32px;
    font-size: 1rem;
    background: rgba(255, 255, 255, 0.1);
  }

  .notif-badge {
    min-width: 12px;
    height: 12px;
    font-size: 0.5rem;
  }

  .user-profile {
    padding: 2px;
    gap: 0;
    background: transparent;
    border: none;
  }

  .user-avatar {
    width: 30px;
    height: 30px;
    border-radius: 6px;
  }

  .mob-icon-badge-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .mob-notif-badge {
    position: absolute;
    top: -5px;
    right: -5px;
    background: #ef4444;
    color: white;
    font-size: 0.6rem;
    font-weight: 800;
    min-width: 16px;
    height: 16px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid #004999;
    padding: 0 4px;
  }

  .dropdown-arrow {
    font-size: 0.55rem;
    margin-left: 2px;
  }

  .content-wrapper {
    padding: 12px;
  }
}


</style>



<style scoped>
.admin-lang-switcher {
  display: flex;
  background: rgba(0, 0, 0, 0.05);
  padding: 4px;
  border-radius: 8px;
  margin-right: 20px;
}

.lang-btn {
  border: none;
  background: transparent;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #64748b;
}

.lang-btn.active {
  background: #ffffff;
  color: #0056b3;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.lang-btn:hover:not(.active) {
  background: rgba(255, 255, 255, 0.5);
}


.logout-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: linear-gradient(135deg, #001a4d 0%, #003080 50%, #004999 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.logout-overlay-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.logout-logo-ring {
  width: 90px;
  height: 90px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 40px rgba(255, 255, 255, 0.1), 0 0 80px rgba(0, 100, 255, 0.2);
  animation: logoPulse 2s ease-in-out infinite;
}

.logout-logo {
  width: 58px;
  height: 58px;
  object-fit: contain;
}

.logout-spinner-wrapper {
  position: relative;
  width: 50px;
  height: 50px;
}

.logout-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(255, 255, 255, 0.15);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spinRound 0.9s linear infinite;
}

.logout-title {
  color: #ffffff;
  font-family: 'Inter', 'Segoe UI', sans-serif;
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0;
  letter-spacing: 0.5px;
}

.logout-subtitle {
  color: rgba(255, 255, 255, 0.65);
  font-family: 'Inter', 'Segoe UI', sans-serif;
  font-size: 0.88rem;
  font-weight: 400;
  margin: 0;
}

.logout-dots {
  display: flex;
  gap: 8px;
}

.logout-dots span {
  width: 8px;
  height: 8px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 50%;
  animation: dotBounce 1.2s ease-in-out infinite;
}

.logout-dots span:nth-child(2) { animation-delay: 0.2s; }
.logout-dots span:nth-child(3) { animation-delay: 0.4s; }

@keyframes spinRound {
  to { transform: rotate(360deg); }
}

@keyframes logoPulse {
  0%, 100% { box-shadow: 0 0 30px rgba(255,255,255,0.08), 0 0 60px rgba(0,100,255,0.15); }
  50% { box-shadow: 0 0 50px rgba(255,255,255,0.18), 0 0 100px rgba(0,100,255,0.3); }
}

@keyframes dotBounce {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
  40% { transform: scale(1); opacity: 1; }
}

.logout-fade-enter-active,
.logout-fade-leave-active {
  transition: opacity 0.4s ease;
}
.logout-fade-enter-from,
.logout-fade-leave-to {
  opacity: 0;
}
</style>

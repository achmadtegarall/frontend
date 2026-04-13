<template>
  <div class="profile-page">
    
    <div class="mobile-only mobile-profile-layout">
      <div class="profile-hero-card">
        <div class="avatar-section">
          <div class="avatar-edit-wrapper-mob">
            <img v-if="avatarPreview" :src="avatarPreview" alt="Avatar" class="avatar-large-mob" />
            <div v-else class="avatar-large-placeholder-mob">
              <i class="fas fa-user"></i>
            </div>
            <input type="file" id="admin-avatar-input-mob" @change="handleFileChange" accept="image/*" class="hidden-input" />
          </div>
          <div class="profile-meta-mob">
            <h2 class="profile-name-mob">{{ userName }}</h2>
            <span class="profile-role-text-mob">{{ userRole }}</span>
            <label for="admin-avatar-input-mob" class="btn-choose-photo-mob">
              Choose Photo
            </label>
          </div>
        </div>
      </div>

      <div class="settings-form-card-mob">
        <h3 class="section-title-mob">
          <i class="fas fa-user-edit"></i>
          {{ t.labelDisplayName }}
        </h3>
        <input
          type="text"
          class="form-input-mob"
          v-model="editName"
          :placeholder="t.placeholderName"
        />
      </div>

      <div class="settings-form-card-mob">
        <h3 class="section-title-mob">
          <i class="fas fa-envelope"></i>
          Email Address
        </h3>
        <input
          type="text"
          class="form-input-mob disabled"
          :value="currentUser?.email || '-'"
          disabled
        />
        <p class="field-info-mob">Email cannot be changed by the user.</p>
      </div>

      <button class="btn-save-full-mob" @click="saveSettings" :disabled="savingSettings || !isModified">
        <i v-if="savingSettings" class="fas fa-spinner fa-spin"></i>
        {{ savingSettings ? 'Saving...' : t.btnSave }}
      </button>
    </div>

    
    <div class="desktop-only profile-card-wrapper">
      <div class="profile-header">
        <h2>{{ t.settingsTitle }}</h2>
        <p class="profile-subtitle">Update your personal information and profile picture</p>
      </div>

      <div class="profile-content">
        <div class="settings-section">
          <label class="section-label">{{ t.labelProfilePhoto }}</label>
          <div class="profile-upload-row">
            <div class="avatar-edit-wrapper">
              <img v-if="avatarPreview" :src="avatarPreview" alt="Avatar" class="avatar-large" />
              <div v-else class="avatar-large-placeholder"><i class="fas fa-user"></i></div>
              <label for="avatar-input-page" class="camera-badge">
                <i class="fas fa-camera"></i>
              </label>
              <input type="file" id="avatar-input-page" @change="handleFileChange" accept="image/*" class="hidden-input" />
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
          <div class="input-wrapper">
            <i class="fas fa-user input-icon"></i>
            <input type="text" class="profile-input" v-model="editName" :placeholder="t.placeholderName" />
          </div>
        </div>

        <div class="settings-section">
          <label class="section-label">Email Address</label>
          <div class="input-wrapper disabled">
            <i class="fas fa-envelope input-icon"></i>
            <input type="text" class="profile-input" :value="currentUser?.email || '-'" disabled />
          </div>
          <p class="field-info">Email cannot be changed by the user.</p>
        </div>
      </div>

      <div class="profile-footer">
        <button class="btn-cancel" @click="handleCancel">{{ t.btnCancel }}</button>
        <button class="btn-save" @click="saveSettings" :disabled="savingSettings || !isModified">
          <i v-if="savingSettings" class="fas fa-spinner fa-spin"></i>
          {{ t.btnSave }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import authService from '@/services/authService';
import { usePreferenceStore } from '@/stores/preference';
import Swal from 'sweetalert2';

const router = useRouter();
const preferenceStore = usePreferenceStore();

const translations = {
  en: {
    settingsTitle: 'Profile Settings',
    labelProfilePhoto: 'Profile Photo',
    btnChoosePhoto: 'Choose Photo',
    labelDisplayName: 'Full Name',
    placeholderName: 'Enter name...',
    btnCancel: 'Cancel',
    btnSave: 'Save Changes',
  }
};

const t = computed(() => translations.en);

const currentUser = ref(authService.getCurrentUser());
const editName = ref('');
const avatarPreview = ref(null);
const avatarFile = ref(null);
const savingSettings = ref(false);

const initialName = ref('');
const isModified = computed(() => {
  return editName.value !== initialName.value || avatarFile.value !== null;
});

const userName = computed(() => currentUser.value?.name || currentUser.value?.username || 'Admin');
const userRole = computed(() => {
  const role = currentUser.value?.role;
  if (role === 'superadmin') return 'Super Admin';
  if (role === 'admin') return 'Admin';
  if (role === 'agent') return 'Agent';
  return 'Staff';
});

onMounted(() => {
  if (currentUser.value) {
    editName.value = currentUser.value.name || currentUser.value.username || '';
    initialName.value = editName.value;
    
  }
});

function triggerFileInput() {
  document.getElementById('avatar-input-page').click();
}

function handleFileChange(e) {
  const file = e.target.files[0];
  if (file) {
    avatarFile.value = file;
    const reader = new FileReader();
    reader.onload = (ev) => { avatarPreview.value = ev.target.result; };
    reader.readAsDataURL(file);
  }
}

async function saveSettings() {
  savingSettings.value = true;
  try {
    
    if (editName.value) {
      const updatedUser = { ...currentUser.value, name: editName.value };
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      currentUser.value = updatedUser;
      initialName.value = editName.value;
      
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: 'Profile has been updated.',
        timer: 1500,
        showConfirmButton: false,
        toast: true,
        position: 'top-end',
        customClass: { popup: 'premium-toast' }
      });
    }
  } catch (err) {
    console.error('Save settings failed:', err);
    Swal.fire({
      icon: 'error',
      title: 'Update Failed',
      text: 'There was an error saving your profile.'
    });
  } finally {
    savingSettings.value = false;
  }
}

function handleCancel() {
  router.back();
}
</script>

<style scoped>

.mobile-only { display: none !important; }
.desktop-only { display: flex !important; }

.profile-page {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 40px 20px;
  min-height: calc(100vh - 120px);
}

.profile-card-wrapper {
  background: white;
  width: 100%;
  max-width: 600px;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.profile-header {
  padding: 30px 40px;
  border-bottom: 1px solid #f1f5f9;
  background: linear-gradient(to right, #f8fafc, #ffffff);
}

.profile-header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
}

.profile-subtitle {
  margin: 5px 0 0;
  font-size: 0.9rem;
  color: #64748b;
}

.profile-content {
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.settings-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-label {
  font-size: 0.85rem;
  font-weight: 700;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.profile-upload-row {
  display: flex;
  align-items: center;
  gap: 24px;
}

.avatar-edit-wrapper {
  position: relative;
  width: 100px;
  height: 100px;
  flex-shrink: 0;
}

.avatar-large, .avatar-large-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 20px;
  object-fit: cover;
  border: 3px solid #f1f5f9;
}

.avatar-large-placeholder {
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  color: #cbd5e1;
}

.camera-badge {
  position: absolute;
  bottom: -5px;
  right: -5px;
  width: 32px;
  height: 32px;
  background: #004999;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  cursor: pointer;
  border: 4px solid #fff;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.upload-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.btn-choose-media {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  background: #e3f2fd;
  color: #004999;
  border: none;
  border-radius: 10px;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  width: fit-content;
}

.btn-choose-media:hover {
  background: #bbdefb;
}

.section-hint {
  font-size: 0.75rem;
  color: #94a3b8;
  margin: 0;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 14px;
  color: #94a3b8;
  font-size: 0.9rem;
}

.profile-input {
  width: 100%;
  padding: 12px 12px 12px 42px;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  font-size: 0.95rem;
  color: #334155;
  transition: all 0.2s;
}

.profile-input:focus {
  outline: none;
  border-color: #004999;
  box-shadow: 0 0 0 4px rgba(0, 73, 153, 0.1);
}

.input-wrapper.disabled .profile-input {
  background: #f8fafc;
  cursor: not-allowed;
  border-color: #f1f5f9;
}

.field-info {
  font-size: 0.75rem;
  color: #94a3b8;
  margin: 4px 0 0;
}

.profile-footer {
  padding: 24px 40px;
  border-top: 1px solid #f1f5f9;
  background: #f8fafc;
  display: flex;
  justify-content: flex-end;
  gap: 16px;
}

.btn-cancel {
  padding: 12px 24px;
  background: white;
  color: #dc2626;
  border: 1px solid #fecaca;
  border-radius: 12px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel:hover {
  background: #fff1f2;
}

.btn-save {
  padding: 12px 32px;
  background: #004999;
  color: #fff;
  border: none;
  border-radius: 12px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.2s;
}

.btn-save:hover:not(:disabled) {
  background: #003580;
  transform: translateY(-1px);
}

.btn-save:disabled {
  background: #cbd5e1;
  cursor: not-allowed;
}

.hidden-input {
  display: none;
}


@media (max-width: 768px) {
  .mobile-only { display: flex !important; }
  .desktop-only { display: none !important; }

  .profile-page {
    padding: 12px;
    background: #f5f8fa;
    min-height: calc(100vh - 75px);
    display: block;
  }

  .mobile-profile-layout {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding-bottom: 80px;
  }

  .profile-hero-card {
    background: linear-gradient(135deg, #004999 0%, #003580 100%);
    border-radius: 12px;
    padding: 24px 20px;
    color: white;
    box-shadow: 0 4px 15px rgba(0, 73, 153, 0.2);
  }

  .avatar-section {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .avatar-edit-wrapper-mob {
    position: relative;
    width: 80px;
    height: 80px;
    flex-shrink: 0;
  }

  .avatar-large-mob {
    width: 100%;
    height: 100%;
    border-radius: 12px;
    object-fit: cover;
    border: 3px solid rgba(255, 255, 255, 0.4);
  }

  .avatar-large-placeholder-mob {
    width: 100%;
    height: 100%;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.15);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
    color: rgba(255, 255, 255, 0.8);
    border: 3px solid rgba(255, 255, 255, 0.2);
  }

  .profile-meta-mob {
    flex: 1;
  }

  .profile-name-mob {
    font-size: 1.25rem;
    font-weight: 800;
    margin: 0 0 4px;
    color: #fff;
  }

  .profile-role-text-mob {
    display: block;
    color: rgba(255, 255, 255, 0.7);
    font-size: 0.75rem;
    font-weight: 500;
    margin-bottom: 10px;
    letter-spacing: 0.3px;
  }

  .btn-choose-photo-mob {
    display: inline-flex;
    align-items: center;
    padding: 6px 14px;
    background: rgba(255, 255, 255, 0.15);
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.3);
    border-radius: 6px;
    font-size: 0.75rem;
    font-weight: 600;
    cursor: pointer;
    font-family: 'Inter', sans-serif;
  }

  .settings-form-card-mob {
    background: white;
    border-radius: 12px;
    padding: 16px 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.04);
    border: 1px solid #e2eaef;
  }

  .section-title-mob {
    font-size: 0.8rem;
    font-weight: 700;
    color: #475569;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .section-title-mob i {
    color: #004999;
  }

  .form-input-mob {
    width: 100%;
    padding: 12px 14px;
    border: 1.5px solid #e2e8f0;
    border-radius: 10px;
    font-size: 0.95rem;
    color: #1e293b;
    font-family: 'Inter', sans-serif;
    outline: none;
    box-sizing: border-box;
  }

  .form-input-mob:focus {
    border-color: #004999;
  }

  .form-input-mob.disabled {
    background: #f8fafc;
    color: #94a3b8;
    border-color: #f1f5f9;
  }

  .field-info-mob {
    font-size: 0.7rem;
    color: #94a3b8;
    margin: 0;
  }

  .btn-save-full-mob {
    position: fixed;
    bottom: 90px;
    left: 12px;
    right: 12px;
    padding: 16px;
    background: #004999;
    color: white;
    border: none;
    border-radius: 12px;
    font-size: 0.95rem;
    font-weight: 700;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    box-shadow: 0 4px 15px rgba(0, 73, 153, 0.25);
    z-index: 100;
  }

  .btn-save-full-mob:disabled {
    opacity: 0.6;
    background: #94a3b8;
    box-shadow: none;
  }
}
</style>

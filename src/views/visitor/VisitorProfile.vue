<template>
  <div class="visitor-profile-page">

    <div class="profile-hero-card">
      <div class="avatar-section">
        <div class="avatar-edit-wrapper">
          <img v-if="tempAvatar" :src="tempAvatar" alt="Avatar" class="avatar-large" />
          <div v-else class="avatar-large-placeholder">
            <i class="fas fa-user"></i>
          </div>
          <input type="file" id="visitor-avatar-input-page" @change="handleFileChange" accept="image/*" class="hidden-input" />
        </div>
        <div class="profile-meta">
          <h2 class="profile-name">{{ visitorName }}</h2>
          <span class="profile-role-text">Visitor</span>
          <label for="visitor-avatar-input-page" class="btn-choose-photo">
            Choose Photo
          </label>
        </div>
      </div>
    </div>

    
    <div class="settings-form-card">
      <h3 class="section-title">
        <i class="fas fa-user-edit"></i>
        {{ t.labelDisplayName }}
      </h3>
      <input
        type="text"
        class="form-input"
        v-model="editName"
        :placeholder="t.placeholderName"
      />
    </div>

    
    <button class="btn-save-full" @click="saveSettings" :disabled="savingSettings">
      <i v-if="savingSettings" class="fas fa-spinner fa-spin"></i>
      {{ savingSettings ? t.saving : t.btnSave }}
    </button>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { usePreferenceStore } from '@/stores/preference';
import Swal from 'sweetalert2';

const preferenceStore = usePreferenceStore();

const visitorName = ref('Visitor');
const editName = ref('');
const tempAvatar = ref(null);
const savingSettings = ref(false);

const translations = {
  en: {
    labelDisplayName: 'Full Name',
    placeholderName: 'Enter name...',
    btnSave: 'Save Changes',
    saving: 'Saving...',
  }
};

const t = computed(() => translations.en);

onMounted(() => {
  const userStr = localStorage.getItem('currentUser');
  if (userStr) {
    const user = JSON.parse(userStr);
    visitorName.value = user.full_name || user.username || 'Visitor';
    editName.value = visitorName.value;

    
    const userId = user.id || user.username;
    const savedAvatar = localStorage.getItem(`userAvatar_${userId}`);
    tempAvatar.value = savedAvatar || user.avatar_url || null;
  }
});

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

const saveSettings = async () => {
  savingSettings.value = true;

  visitorName.value = editName.value;

  const userStr = localStorage.getItem('currentUser');
  if (userStr) {
    const user = JSON.parse(userStr);
    user.full_name = editName.value;
    user.avatar_url = tempAvatar.value;
    localStorage.setItem('currentUser', JSON.stringify(user));

    const userId = user.id || user.username;
    if (tempAvatar.value) {
      localStorage.setItem(`userAvatar_${userId}`, tempAvatar.value);
    } else {
      localStorage.removeItem(`userAvatar_${userId}`);
    }
  }

  savingSettings.value = false;

  Swal.fire({
    icon: 'success',
    title: 'Success',
    text: 'Profile has been updated.',
    timer: 1500,
    showConfirmButton: false,
    toast: true,
    position: 'top-end',
  });
};
</script>

<style scoped>
.visitor-profile-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 600px;
  margin: 0 auto;
  padding-bottom: 20px;
}

.profile-hero-card {
  background: linear-gradient(135deg, #004999 0%, #003580 100%);
  border-radius: 5px;
  padding: 32px 24px;
  color: white;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 24px;
}

.avatar-edit-wrapper {
  position: relative;
  width: 90px;
  height: 90px;
  flex-shrink: 0;
}

.avatar-large {
  width: 100%;
  height: 100%;
  border-radius: 6px;
  object-fit: cover;
  border: 3px solid rgba(255, 255, 255, 0.4);
}

.avatar-large-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.2rem;
  color: rgba(255, 255, 255, 0.8);
  border: 3px solid rgba(255, 255, 255, 0.2);
}


.profile-meta {
  flex: 1;
}

.profile-name {
  font-size: 1.4rem;
  font-weight: 800;
  margin: 0 0 8px;
  color: #fff;
}

.profile-role-text {
  display: block;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.8rem;
  font-weight: 300;
  margin-bottom: 12px;
  letter-spacing: 0.3px;
}

.btn-choose-photo {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-family: 'Inter', sans-serif;
}

.btn-choose-photo:hover {
  background: rgba(255, 255, 255, 0.25);
}

.settings-form-card {
  background: white;
  border-radius: 5px;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.04);
  border: 1px solid #f1f5f9;
}

.section-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: #475569;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.section-title i {
  color: #004999;
  font-size: 0.9rem;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.95rem;
  color: #1e293b;
  font-family: 'Inter', sans-serif;
  transition: all 0.2s;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #004999;
  box-shadow: 0 0 0 3px rgba(0, 73, 153, 0.08);
}

.lang-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.lang-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 12px;
  border: 1.5px solid #e2e8f0;
  border-radius: 5px;
  background: #f8fafc;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.9rem;
  color: #475569;
  transition: all 0.2s;
  font-family: 'Inter', sans-serif;
}

.lang-btn img {
  width: 24px;
  height: auto;
  border-radius: 2px;
}

.lang-btn.active {
  border-color: #004999;
  background: #eef5ff;
  color: #004999;
}

.lang-btn:not(.active):hover {
  background: #f1f5f9;
}

.btn-save-full {
  width: 100%;
  padding: 16px;
  background: #004999;
  color: white;
  border: none;
  border-radius: 5px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-family: 'Inter', sans-serif;
  transition: all 0.2s;
  box-shadow: 0 4px 15px rgba(0, 73, 153, 0.25);
}

.btn-save-full:hover:not(:disabled) {
  background: #003580;
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(0, 73, 153, 0.35);
}

.btn-save-full:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.hidden-input {
  display: none;
}
</style>

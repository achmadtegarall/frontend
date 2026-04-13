<template>
  <div class="users-page">
    <div class="page-header-row">
      <h2 class="page-section-title">{{ t.pageTitle }}</h2>
      <button class="btn-add-user" @click="openAddModal"><i class="fas fa-plus"></i> {{ t.btnAddUser }}</button>
    </div>
    <div class="table-container">
      
      <div v-if="errorMsg" class="fetch-error">
        <i class="fas fa-exclamation-triangle"></i> {{ errorMsg }}
      </div>
      
      <div v-else-if="users.length === 0 && !loading" class="empty-state">
        <i class="fas fa-users"></i>
        <p>{{ currentUserRole === 'agent' ? 'No visitors registered yet.' : 'No users found.' }}</p>
      </div>
      
      <table v-else class="data-table">
        <thead>
          <tr>
            <th>{{ t.colUser }}</th>
            <th class="text-center">{{ t.colRole }}</th>
            <th class="text-center">{{ t.colCreated }}</th>
            <th class="text-center">{{ t.colActions }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td>
              <div class="user-cell">
                <div class="user-avatar" :style="{ background: user.avatarBg, color: user.avatarColor }">{{ user.initials }}</div>
                <div class="user-info"><span class="user-name">{{ user.name }}</span><span class="user-email">{{ user.email }}</span></div>
              </div>
            </td>
            <td class="text-center"><span :class="['role-badge', user.role]">{{ user.role }}</span></td>
            <td class="text-center">{{ user.created }}</td>
            <td class="text-center">
              <div class="action-btns">
                <button class="btn-edit" @click="editUser(user)">{{ t.btnEdit }}</button>
                <button class="btn-delete" @click="deleteUser(user)">{{ t.btnDelete }}</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <teleport to="body">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal-card">
          <div class="modal-header"><h3>{{ isEditing ? t.modalEdit : t.modalAdd }}</h3><button class="modal-close" @click="closeModal"><i class="fas fa-times"></i></button></div>
          <form @submit.prevent="handleSubmit" class="modal-form">
            <div class="form-group"><label>{{ t.labelName }}</label><input type="text" v-model="newUser.name" required :placeholder="t.placeholderName" /></div>
            <div class="form-group"><label>{{ t.labelEmail }}</label><input type="email" v-model="newUser.email" required :placeholder="t.placeholderEmail" /></div>
            <div class="form-group"><label>{{ t.labelUsername }}</label><input type="text" v-model="newUser.username" required pattern="[^@]+" title="Username cannot contain @" :placeholder="t.placeholderUsername" /></div>
            <div class="form-group"><label>{{ t.labelRole }}</label><select v-if="availableRoles.length > 1" v-model="newUser.role"><option v-for="role in availableRoles" :key="role.value" :value="role.value">{{ role.label }}</option></select><input v-else type="text" :value="availableRoles[0]?.label" readonly class="readonly-input" /></div>
            <div class="form-group">
              <label>{{ t.labelPassword }}</label>
              <div class="password-input-wrapper">
                <input
                  :type="showModalPassword ? 'text' : 'password'"
                  v-model="newUser.password"
                  :required="!isEditing"
                  :placeholder="isEditing ? 'Leave blank to keep current password' : t.placeholderPassword"
                />
                <button
                  type="button"
                  class="btn-eye-modal"
                  @click="showModalPassword = !showModalPassword"
                  :title="showModalPassword ? 'Hide password' : 'Show password'"
                  tabindex="-1"
                >
                  <i :class="showModalPassword ? 'fas fa-eye' : 'fas fa-eye-slash'"></i>
                </button>
              </div>
            </div>
            <div class="modal-actions"><button type="button" class="btn-cancel" @click="closeModal">{{ t.btnCancel }}</button><button type="submit" class="btn-submit">{{ isEditing ? t.btnUpdate : t.btnCreate }}</button></div>
          </form>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import Swal from 'sweetalert2';
import { usePreferenceStore } from '@/stores/preference';
import userService from '@/services/userService';
import authService from '@/services/authService';
import { useSweetAlert } from '@/composables/useSweetAlert';

const preferenceStore = usePreferenceStore();
const { showError } = useSweetAlert();

const translations = {
  en: {
    pageTitle: 'Backoffice Users',
    btnAddUser: 'Add New User',
    colUser: 'USER',
    colRole: 'ROLE',
    colCreated: 'CREATED',
    colStatus: 'STATUS',
    colActions: 'ACTIONS',
    btnEdit: 'Edit',
    btnDelete: 'Delete',
    modalAdd: 'Add New User',
    modalEdit: 'Edit User',
    labelName: 'Full Name',
    labelUsername: 'Username',
    labelRole: 'Role',
    labelPassword: 'Password',
    placeholderName: 'Enter full name',
    placeholderUsername: 'Enter username',
    labelEmail: 'Email Address',
    placeholderEmail: 'Enter email address',
    placeholderPassword: 'Enter password',
    btnCancel: 'Cancel',
    btnUpdate: 'Update User',
    btnCreate: 'Create User',
    alertSuccessUpdate: 'User Updated',
    alertSuccessAdd: 'User Added',
    alertDeleted: 'Deleted!',
    confirmDeleteTitle: 'Are you sure?',
    confirmDeleteText: 'You are about to delete {name}. This action cannot be undone.',
    successUpdateMsg: '{name} has been updated successfully.',
    successAddMsg: '{name} has been added successfully.',
    successDeleteMsg: '{name} has been deleted.',
    btnYesDelete: 'Delete',
    btnNoCancel: 'Cancel'
  }
};

const t = computed(() => translations.en);

const currentUserRole = computed(() => authService.getUserRole());

const availableRoles = computed(() => {
  if (currentUserRole.value === 'superadmin') {
    return [
      { value: 'agent', label: 'Agent' },
      { value: 'visitor', label: 'Visitor' }
    ];
  } else if (currentUserRole.value === 'agent') {
    return [
      { value: 'visitor', label: 'Visitor' }
    ];
  }
  return [];
});

const showModal = ref(false);
const isEditing = ref(false);
const editingId = ref(null);
const newUser = ref({ name: '', username: '', email: '', role: 'visitor', password: '' });
const users = ref([]);
const loading = ref(false);
const showModalPassword = ref(false);
const errorMsg = ref('');

const mapUser = (backendUser) => {
  const name = backendUser.full_name || backendUser.username;
  const parts = name.split(' ');
  const initials = parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : name.substring(0, 2).toUpperCase();
  const colors = [
    { bg: '#e3f2fd', color: '#004999' }, 
    { bg: '#e8f5e9', color: '#2e7d32' }, 
    { bg: '#fff3e0', color: '#e65100' }, 
    { bg: '#f3e5f5', color: '#7b1fa2' }
  ];
  const c = colors[backendUser.id % colors.length];

  return {
    ...backendUser,
    id: backendUser.id,
    name: name,
    username: backendUser.username || '-',
    initials,
    avatarBg: c.bg,
    avatarColor: c.color,
    role: backendUser.role,
    created: new Date(backendUser.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    status: 'ACTIVE'
  };
};

const fetchUsers = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    const response = await userService.getAll();
    if (response.status === 'success') {
      let data = response.data.map(mapUser);
      if (currentUserRole.value === 'agent') {
        data = data.filter(u => u.role === 'visitor');
      }
      users.value = data;
    } else {
      errorMsg.value = 'Failed to load users.';
    }
  } catch (error) {
    console.error('Failed to fetch users:', error);
    const status = error?.response?.status;
    if (status === 401 || status === 403) {
      errorMsg.value = 'Your session has expired. Please logout and login again.';
    } else {
      errorMsg.value = 'Cannot connect to server. Check your connection.';
    }
  } finally {
    loading.value = false;
  }
};

onMounted(fetchUsers);

const openAddModal = () => {
  isEditing.value = false;
  editingId.value = null;
  newUser.value = { name: '', username: '', email: '', role: availableRoles.value[0]?.value || 'visitor', password: '' };
  showModalPassword.value = false;
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  showModalPassword.value = false;
};

const handleSubmit = async () => {
  try {
    
    const payload = {
      full_name: newUser.value.name,
      role: newUser.value.role,
      email: newUser.value.email,
      password: newUser.value.password,
      username: newUser.value.username
    };

    if (isEditing.value) {
      const response = await userService.update(editingId.value, payload);
      if (response.status === 'success') {
        Swal.fire({
          icon: 'success',
          title: t.value.alertSuccessUpdate,
          text: t.value.successUpdateMsg.replace('{name}', newUser.value.name),
          timer: 1500,
          showConfirmButton: false,
          customClass: {
            popup: 'premium-swal-popup',
            title: 'premium-swal-title',
            htmlContainer: 'premium-swal-text'
          }
        });
        await fetchUsers();
      }
    } else {
      const response = await userService.create(payload);
      if (response.status === 'success') {
        Swal.fire({
          icon: 'success',
          title: t.value.alertSuccessAdd,
          text: t.value.successAddMsg.replace('{name}', newUser.value.name),
          timer: 1500,
          showConfirmButton: false,
          customClass: {
            popup: 'premium-swal-popup',
            title: 'premium-swal-title',
            htmlContainer: 'premium-swal-text'
          }
        });
        await fetchUsers();
      }
    }
    closeModal();
  } catch (error) {
    showError('Error', error.formattedMessage || 'Failed to save user');
  }
};

const editUser = (user) => {
  isEditing.value = true;
  editingId.value = user.id;
  newUser.value = { 
    name: user.full_name || '', 
    username: user.username || '', 
    email: user.email || '',
    role: user.role, 
    password: ''
  };
  showModalPassword.value = false;
  showModal.value = true;
};

const deleteUser = (user) => {
  Swal.fire({
    title: t.value.confirmDeleteTitle,
    text: t.value.confirmDeleteText.replace('{name}', user.name),
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#b91c1c',
    cancelButtonColor: '#f59e0b',
    confirmButtonText: t.value.btnYesDelete,
    cancelButtonText: t.value.btnNoCancel,
    reverseButtons: true,
    customClass: { popup: 'admin-confirm-popup' }
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        await userService.delete(user.id);
        Swal.fire({
          icon: 'success',
          title: t.value.alertDeleted,
          text: t.value.successDeleteMsg.replace('{name}', user.name),
          timer: 1500,
          showConfirmButton: false,
          customClass: {
            popup: 'premium-swal-popup',
            title: 'premium-swal-title',
            htmlContainer: 'premium-swal-text'
          }
        });
        await fetchUsers();
      } catch (error) {
        showError('Error', error.formattedMessage || 'Failed to delete user');
      }
    }
  });
};
</script>

<style scoped>
.users-page { display: flex; flex-direction: column; gap: 20px; }
.page-header-row { display: flex; justify-content: space-between; align-items: center; background: #fff; padding: 20px 24px; border-radius: 12px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
.page-section-title { font-size: 1.40rem; font-weight: 500; color: #334155; margin: 0; font-family: 'Inter', 'Segoe UI', sans-serif; }
.btn-add-user { 
  display: flex; 
  align-items: center; 
  gap: 10px; 
  padding: 14px 28px; 
  background: #1977F2; 
  color: #fff; 
  border: none; 
  border-radius: 5px; 
  font-size: 1.05rem; 
  font-weight: 700; 
  cursor: pointer; 
  transition: all 0.2s; 
}
.btn-add-user i { font-size: 1.2rem; }
.btn-add-user:hover { background: #1565C0 !important; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(25, 119, 242, 0.2); }
.table-container { background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
.data-table { width: 100%; border-collapse: collapse; }
.data-table thead tr { background: #fef9e7; }
.data-table th { padding: 14px 16px; text-align: left; font-size: 0.95rem; font-weight: 700; color: #004999; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0; white-space: nowrap; }
.data-table td { padding: 14px 16px; font-size: 1.0rem; color: #334155; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
.text-center { text-align: center !important; }

.data-table th:nth-child(1), .data-table td:nth-child(1) { width: 40%; }
.data-table th:nth-child(2), .data-table td:nth-child(2) { width: 20%; }
.data-table th:nth-child(3), .data-table td:nth-child(3) { width: 20%; }
.data-table td:nth-child(3) { font-size: 0.9rem; }
.data-table th:nth-child(4), .data-table td:nth-child(4) { width: 20%; }

.data-table tbody tr:hover { background: #f8fafc; }
.user-cell { display: flex; align-items: center; gap: 12px; }
.user-avatar { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.0rem; font-weight: 700; flex-shrink: 0; }
.user-info { display: flex; flex-direction: column; }
.user-name { font-weight: 400; color: #334155; font-size: 1.0rem; }
.user-email { font-size: 0.95rem; color: #64748b; margin-top: 2px; }
.role-badge { padding: 6px 16px; border-radius: 5px; font-size: 0.95rem; font-weight: 600; text-transform: capitalize; }
.role-badge.superadmin { background: #e8eaf6; color: #283593; }
.role-badge.agent { background: #e3f2fd; color: #004999; }
.role-badge.visitor { background: #fff8e1; color: #f57f17; }
.status-badge { padding: 4px 14px; border-radius: 5px; font-size: 0.82rem; font-weight: 700; letter-spacing: 0.3px; }
.status-badge.active { background: #e8f5e9; color: #2e7d32; }
.status-badge.inactive { background: #fff3e0; color: #e65100; }
.action-btns { display: flex; gap: 8px; justify-content: center; }
.btn-edit { padding: 8px 18px; background: #1977F2; color: #ffffff; border: none; border-radius: 4px; font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }
.btn-edit:hover { background: #1565C0; transform: translateY(-1px); }
.btn-delete { padding: 8px 18px; background: #DC2627; color: #ffffff; border: none; border-radius: 4px; font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }
.btn-delete:hover { background: #b91c1c; transform: translateY(-1px); }

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #94a3b8;
  gap: 12px;
}
.empty-state i { font-size: 2.5rem; opacity: 0.4; }
.empty-state p { font-size: 0.9rem; margin: 0; }

.fetch-error {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px;
  margin: 16px;
  background: #fff5f5;
  border: 1px solid #fecaca;
  border-radius: 8px;
  color: #b91c1c;
  font-size: 0.88rem;
  font-weight: 500;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}
.fetch-error i { font-size: 1rem; }



:deep(.premium-swal-popup) {
  width: 32rem !important; 
  border-radius: 22px !important; 
  padding: 1.5rem 1rem 2.5rem !important;
  font-family: 'Inter', 'Segoe UI', sans-serif !important;
}

:deep(.premium-swal-title) {
  font-family: 'Inter', 'Segoe UI', sans-serif !important;
  font-weight: 700 !important;
  color: #1e293b !important;
}

:deep(.premium-swal-text) {
  font-family: 'Inter', 'Segoe UI', sans-serif !important;
  color: #64748b !important;
}


:deep(.swal2-icon.swal2-success) {
  border-color: #006400 !important;
  color: #006400 !important;
}

:deep(.swal2-icon.swal2-success [class^='swal2-success-line']) {
  background-color: #006400 !important;
}

:deep(.swal2-icon.swal2-success .swal2-success-ring) {
  border: .25em solid rgba(0, 100, 0, .3) !important;
}

:deep(.swal2-icon.swal2-success .swal2-success-fix) {
  background-color: transparent !important;
}

.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-card { background: #fff; border-radius: 12px; width: 100%; max-width: 480px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); overflow: hidden; font-family: 'Inter', sans-serif; }
.modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #e2e8f0; }
.modal-header h3 { margin: 0; font-size: 1.25rem; font-weight: 500; color: #334155; font-family: 'Inter', sans-serif; }
.modal-close { 
  background: #fef2f2; 
  border: none; 
  color: #ef4444; 
  font-size: 0.95rem; 
  cursor: pointer; 
  padding: 8px; 
  border-radius: 8px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}
.modal-close:hover { 
  background: #fee2e2;
  color: #b91c1c; 
}
.modal-close:active {
  background: #ef4444;
  color: #ffffff;
}
.modal-form { padding: 24px; }
.modal-form .form-group { margin-bottom: 18px; }
.modal-form label { display: block; font-size: 0.85rem; font-weight: 500; color: #475569; margin-bottom: 6px; font-family: 'Inter', sans-serif; }
.modal-form input, .modal-form select { width: 100%; padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 0.9rem; font-weight: 400; box-sizing: border-box; transition: border-color 0.2s; }
.modal-form input:focus, .modal-form select:focus { outline: none; border-color: #004999; }
.readonly-input { background-color: #f8fafc !important; color: #64748b !important; cursor: not-allowed; border-style: dashed !important; font-weight: 300 !important; }
.modal-actions { display: flex; gap: 20px; justify-content: flex-end; margin-top: 24px; }
.btn-cancel { padding: 10px 20px; background: #dc2626; color: #fff; border: none; border-radius: 5px; font-size: 0.85rem; font-weight: 600; cursor: pointer; transition: all 0.2s ease; font-family: 'Inter', sans-serif; }
.btn-cancel:hover { background: #991b1b; }
.btn-cancel:active { background: #7f1d1d; transform: translateY(1px); }
.btn-submit { padding: 10px 24px; background: #1977F2; color: #fff; border: none; border-radius: 5px; font-size: 0.85rem; font-weight: 600; font-family: 'Inter', sans-serif; cursor: pointer; transition: all 0.2s ease; }
.btn-submit:hover { background: #003670 !important; }
.btn-submit:active { background: #001a35 !important; transition: none !important; }

.password-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.password-input-wrapper input {
  padding-right: 42px !important;
}

.btn-eye-modal {
  position: absolute;
  right: 10px;
  background: none;
  border: none;
  cursor: pointer;
  color: #94a3b8;
  font-size: 0.9rem;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
  line-height: 1;
}

.btn-eye-modal:hover {
  color: #004999;
}
</style>

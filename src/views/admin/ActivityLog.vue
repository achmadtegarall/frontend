<template>
  <div class="activity-log-page">
    <div class="page-header">
      <h2 class="page-title">User Activity Logs</h2>
      <p class="page-subtitle">History of user creation, modification, and deletion</p>
    </div>

    <div class="card">
      <div v-if="loading" class="loading-state">
        <i class="fas fa-spinner fa-spin"></i> Loading activities...
      </div>
      <div v-else-if="logs.length === 0" class="empty-state">
        <i class="fas fa-file-circle-xmark empty-icon"></i>
        <p>No activity logs found.</p>
      </div>
      <div v-else class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Action</th>
              <th>Details</th>
              <th>Performed By</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="log in logs" :key="log.id">
              <td>{{ formatDate(log.created_at) }}</td>
              <td>
                <span :class="['action-badge', log.action]">{{ formatAction(log.action) }}</span>
              </td>
              <td>{{ log.details }}</td>
              <td class="actor-cell">
                <i class="fas fa-user-circle"></i> {{ log.actor }}
              </td>
              <td>
                <span :class="['role-badge', log.actor_role]">{{ formatRole(log.actor_role) }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import adminService from '@/services/adminService';

const logs = ref([]);
const loading = ref(true);

const fetchLogs = async () => {
  try {
    loading.value = true;
    const res = await adminService.getUserActivities();
    logs.value = res.data || res.logs || [];
  } catch (error) {
    console.error('Error fetching activity logs:', error);
  } finally {
    loading.value = false;
  }
};

const formatDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    numaric: 'auto',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatAction = (action) => {
  if (!action) return '-';
  return action.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

const formatRole = (role) => {
  if (!role) return 'System';
  return role.charAt(0).toUpperCase() + role.slice(1);
};

onMounted(() => {
  fetchLogs();
});
</script>

<style scoped>
.activity-log-page {
  display: flex;
  flex-direction: column;
}

.page-header {
  background: #fff;
  padding: 20px 24px;
  border-radius: 12px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
  margin-bottom: 20px;
}

.page-title {
  font-size: 1.3rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 6px;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}

.page-subtitle {
  color: #64748b;
  margin: 0;
  font-size: 0.95rem;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}

.card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.loading-state, .empty-state {
  padding: 48px 24px;
  text-align: center;
  color: #64748b;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  font-size: 3rem;
  color: #cbd5e1;
}

.table-responsive {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 16px 20px;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
}

.data-table th {
  background: #f8fafc;
  color: #475569;
  font-weight: 600;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.data-table tbody tr:hover {
  background-color: #f8fafc;
}

.actor-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  color: #334155;
}

.action-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  background: #f1f5f9;
  color: #475569;
}

.action-badge.created_user {
  background: #dcfce7;
  color: #166534;
}

.action-badge.updated_user {
  background: #dbeafe;
  color: #1e40af;
}

.action-badge.deleted_user {
  background: #fee2e2;
  color: #991b1b;
}

.role-badge {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  background: #f1f5f9;
  color: #64748b;
}

.role-badge.superadmin {
  background: #fef3c7;
  color: #92400e;
}

.role-badge.admin {
  background: #e0e7ff;
  color: #3730a3;
}

.role-badge.agent {
  background: #f3e8ff;
  color: #6b21a8;
}

.role-badge.visitor {
  background: #ecfdf5;
  color: #065f46;
}
</style>

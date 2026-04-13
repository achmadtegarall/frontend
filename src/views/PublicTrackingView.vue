<template>
  <div class="public-tracking-view">
    <div class="container">
      <div class="header">
        <div class="logo">
          <i class="fas fa-edit"></i>
        </div>
        <h2>Submission Tracking</h2>
        <p>Public Access • {{ uuid }}</p>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Fetching your submission details...</p>
      </div>

      <div v-else-if="error" class="error-state card">
        <div class="error-icon">
          <i class="fas fa-exclamation-triangle"></i>
        </div>
        <h3>Submission Not Found</h3>
        <p>{{ error }}</p>
        <router-link to="/" class="btn-home">Go to Login</router-link>
      </div>

      <div v-else-if="submission" class="content-wrapper">
        <div class="card">
          <SubmissionDetailContent 
            :id="uuid" 
            :type="submissionType" 
            :readonly="true"
            :publicData="submission"
            :hideStatus="true"
          />
        </div>
      </div>

      <div class="footer">
        &copy; {{ new Date().getFullYear() }} Digital Form PDG • Secure Public Tracking
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import publicService from '@/services/publicService';
import SubmissionDetailContent from '@/components/admin/SubmissionDetailContent.vue';

const route = useRoute();
const uuid = route.params.uuid;

const loading = ref(true);
const error = ref(null);
const submission = ref(null);

const submissionType = computed(() => {
  if (!submission.value) return 'EAS';
  if (submission.value.form_type === 'UNIFIED') return 'EAS';
  return submission.value.form_type || 'EAS';
});

onMounted(async () => {
  try {
    const res = await publicService.getSubmissionByUuid(uuid);
    if (res.status === 'success') {
      if (res.form_type === 'UNIFIED') {
        submission.value = {
          ...res.data.eas,
          ewp_data: res.data.ewp,
          form_type: 'EAS'
        };
      } else {
        submission.value = {
          ...res.data,
          form_type: res.form_type
        };
      }
    } else {
      error.value = 'We could not find any submission matching this ID.';
    }
  } catch (err) {
    error.value = err.formattedMessage || 'Failed to load submission. Please check the ID and try again.';
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.public-tracking-view {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  padding: 60px 20px;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

.container {
  max-width: 1000px;
  margin: 0 auto;
}

.header {
  text-align: center;
  margin-bottom: 40px;
}

.logo {
  font-size: 3rem;
  color: #2563eb;
  margin-bottom: 16px;
}

.header h2 {
  font-size: 2rem;
  color: #1e293b;
  margin: 0 0 8px 0;
  font-weight: 800;
}

.header p {
  color: #64748b;
  font-size: 1rem;
  margin: 0;
}

.card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(226, 232, 240, 0.8);
  overflow: hidden;
}

.loading-state, .error-state {
  text-align: center;
  padding: 60px 40px;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #e2e8f0;
  border-top: 4px solid #2563eb;
  border-radius: 50%;
  margin: 0 auto 20px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-icon {
  font-size: 4rem;
  color: #ef4444;
  margin-bottom: 24px;
}

.error-state h3 {
  font-size: 1.5rem;
  color: #1e293b;
  margin-bottom: 12px;
}

.error-state p {
  color: #64748b;
  margin-bottom: 30px;
}

.btn-home {
  display: inline-block;
  padding: 12px 24px;
  background-color: #2563eb;
  color: white;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.2s;
}

.btn-home:hover {
  background-color: #1d4ed8;
  transform: translateY(-1px);
}

.footer {
  text-align: center;
  margin-top: 50px;
  color: #94a3b8;
  font-size: 0.9rem;
}

@media (max-width: 640px) {
  .public-tracking-view {
    padding: 30px 15px;
  }
}
</style>

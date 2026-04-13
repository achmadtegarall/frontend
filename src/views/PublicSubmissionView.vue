<template>
  <div class="public-submission-view">
    <div class="container">
      <div class="header">
        <h2>Digital Form Submission</h2>
        <p>Public View</p>
      </div>

      <div class="card">
        <SubmissionDetailContent 
          :id="id" 
          :type="type" 
          :readonly="true"
          :hideStatus="true"
        />
      </div>

      <div class="footer">
        &copy; {{ new Date().getFullYear() }} Digital Form PDG
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router';
import SubmissionDetailContent from '@/components/admin/SubmissionDetailContent.vue';

const route = useRoute();
const type = route.params.type.toUpperCase();
const id = route.params.id;
</script>

<style scoped>
.public-submission-view {
  min-height: 100vh;
  background-color: #f1f5f9;
  padding: 40px 20px;
}

.container {
  max-width: 900px;
  margin: 0 auto;
}

.header {
  text-align: center;
  margin-bottom: 30px;
}

.header h2 {
  color: #1e293b;
  margin: 0 0 8px 0;
}

.header p {
  color: #64748b;
  margin: 0;
}

.card {
  background: #fff;
  padding: 32px;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.footer {
  text-align: center;
  margin-top: 40px;
  color: #94a3b8;
  font-size: 0.85rem;
}
</style>

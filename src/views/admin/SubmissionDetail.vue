<template>
  <div class="submission-detail">
    <div class="detail-header">
      <router-link to="/admin/submissions" class="back-link">
        <i class="fas fa-arrow-left"></i> {{ t.backToSubmissions }}
      </router-link>
      <h2>{{ t.pageTitle }}</h2>
    </div>
    <SubmissionDetailContent :id="route.params.id" :type="route.params.type" />
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import SubmissionDetailContent from '@/components/admin/SubmissionDetailContent.vue';
import { usePreferenceStore } from '@/stores/preference';

const route = useRoute();
const preferenceStore = usePreferenceStore();
const translations = {
  en: {
    backToSubmissions: 'Back to Submissions',
    pageTitle: 'Submission Detail'
  }
};

const t = computed(() => translations.en);
</script>

<style scoped>
.submission-detail { display: flex; flex-direction: column; gap: 20px; }
.detail-header { display: flex; align-items: center; gap: 16px; }
.back-link { display: flex; align-items: center; gap: 8px; color: #004999; text-decoration: none; font-size: 0.9rem; font-weight: 500; }
.back-link:hover { color: #0d47a1; }
.detail-header h2 { margin: 0; font-size: 1.2rem; font-weight: 700; color: #1e293b; }
.loading-state { text-align: center; padding: 60px 20px; color: #64748b; }
.loading-state i { font-size: 2rem; margin-bottom: 12px; }
</style>

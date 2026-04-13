<template>
  <div class="section-title">
    <i v-if="icon" :class="icon"></i>
    <span>{{ title }}</span>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
  icon: {
    type: String,
    default: '',
  },
})
</script>

<style scoped>

</style>

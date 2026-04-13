<template>
  <transition name="fade">
    <div v-if="isVisible" class="floating-nav">
      <button 
        type="button" 
        class="nav-btn up" 
        @click="scrollToTop" 
        title="Scroll to Top"
        aria-label="Scroll to top"
      >
        <i class="fas fa-arrow-up"></i>
      </button>
      <button 
        type="button" 
        class="nav-btn down" 
        @click="scrollToBottom" 
        title="Scroll to Bottom"
        aria-label="Scroll to bottom"
      >
        <i class="fas fa-arrow-down"></i>
      </button>
    </div>
  </transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const isVisible = ref(false)

const handleScroll = () => {
  
  isVisible.value = window.scrollY > 300 || document.body.scrollHeight > window.innerHeight * 1.5
}

const easeInOutQuad = (t, b, c, d) => {
  t /= d / 2
  if (t < 1) return c / 2 * t * t + b
  t--
  return -c / 2 * (t * (t - 2) - 1) + b
}

const slowScroll = (targetY, duration) => {
  const startY = window.scrollY || window.pageYOffset
  const difference = targetY - startY
  let startTime = null

  const step = (currentTime) => {
    if (!startTime) startTime = currentTime
    const time = currentTime - startTime
    const easeResult = easeInOutQuad(time, startY, difference, duration)
    window.scrollTo(0, easeResult)
    if (time < duration) {
      window.requestAnimationFrame(step)
    }
  }
  window.requestAnimationFrame(step)
}

const scrollToTop = () => {
  const startY = window.scrollY || window.pageYOffset
  const targetY = Math.max(0, startY - window.innerHeight * 0.7)
  slowScroll(targetY, 600)
}

const scrollToBottom = () => {
  const startY = window.scrollY || window.pageYOffset
  const targetY = Math.min(document.body.scrollHeight, startY + window.innerHeight * 0.7)
  slowScroll(targetY, 600)
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  handleScroll() 
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.floating-nav {
  position: fixed;
  right: 25px;
  bottom: 80px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  z-index: 999;
}

.nav-btn {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #ffcc00;
  color: #004999;
  border: none;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.25);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.nav-btn:hover {
  transform: translateY(-5px) scale(1.08);
  background: #f0c000;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.35);
}

.nav-btn:active {
  transform: scale(0.95);
}


.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

@media (max-width: 768px) {
  .floating-nav {
    right: 15px;
    bottom: 150px; 
  }
  
  .nav-btn {
    width: 42px;
    height: 42px;
    font-size: 16px;
  }
}
</style>

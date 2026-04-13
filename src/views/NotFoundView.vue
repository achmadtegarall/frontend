<template>
  <div class="not-found-page">
    <div class="stars-bg"></div>
    <div class="content-card">
      <div class="error-code">404</div>
      <div class="divider"></div>
      <h1 class="error-title">Page Not Found</h1>
      <p class="error-message">
        The page you are looking for doesn't exist or has been moved.
      </p>
      
      <div class="action-buttons">
        <button @click="goHome" class="btn-primary">
          <i class="fas fa-home"></i>
          Back to Home
        </button>
        <button @click="goBack" class="btn-secondary">
          <i class="fas fa-arrow-left"></i>
          Go Back
        </button>
      </div>
    </div>
    
    <div class="footer-brand">
      <img src="/img/pdg.png" alt="PDG Logo" class="footer-logo" />
      <span>Princeton Digital Group</span>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import authService from '@/services/authService';

const router = useRouter();

const goHome = () => {
  const user = authService.getCurrentUser();
  if (!user) {
    router.push('/');
  } else if (user.role === 'visitor') {
    router.push('/visitor/submissions');
  } else {
    router.push('/admin/dashboard');
  }
};

const goBack = () => {
  router.back();
};
</script>

<style scoped>
.not-found-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #146FE6;
  color: #ffffff;
  font-family: 'Inter', 'Segoe UI', sans-serif;
  overflow: hidden;
  padding: 20px;
}

.stars-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    radial-gradient(white, rgba(255,255,255,.2) 2px, transparent 40px),
    radial-gradient(white, rgba(255,255,255,.15) 1px, transparent 30px),
    radial-gradient(white, rgba(255,255,255,.1) 2px, transparent 40px);
  background-size: 550px 550px, 350px 350px, 250px 250px;
  background-position: 0 0, 40px 60px, 130px 270px;
  opacity: 0.3;
  pointer-events: none;
}

.content-card {
  position: relative;
  z-index: 10;
  text-align: center;
  max-width: 500px;
  animation: fadeInDown 0.8s ease-out;
}

.error-code {
  font-size: 10rem;
  font-weight: 900;
  line-height: 1;
  background: linear-gradient(to bottom, #fff, rgba(255, 255, 255, 0.4));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 20px;
  letter-spacing: -5px;
}

.divider {
  width: 60px;
  height: 4px;
  background: #fff;
  margin: 0 auto 30px;
  border-radius: 2px;
}

.error-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 15px;
}

.error-message {
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 40px;
  line-height: 1.6;
}

.action-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-primary {
  background: #fff;
  color: #003580;
  border: none;
  padding: 14px 28px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 10px 20px rgba(0,0,0,0.2);
}

.btn-primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 30px rgba(0,0,0,0.3);
  background: #f8fafc;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 14px 28px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s;
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.4);
}

.footer-brand {
  position: absolute;
  bottom: 40px;
  display: flex;
  align-items: center;
  gap: 12px;
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.9rem;
  font-weight: 500;
}

.footer-logo {
  height: 24px;
  opacity: 0.8;
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 640px) {
  .error-code {
    font-size: 6rem;
  }
  .error-title {
    font-size: 1.8rem;
  }
}
</style>

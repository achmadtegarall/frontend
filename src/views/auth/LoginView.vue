<template>
  <div class="login-wrapper">
    <!-- Visual Section (Left) — hanya tampil di desktop -->
    <div class="login-left">
      <div class="visual-overlay"></div>
      <div class="visual-content">
        <div class="brand-badge">
          <img src="/img/pdg.png" alt="PDG Logo" class="badge-logo" />
          <div class="badge-text">
            <h3>Princeton Digital Group</h3>
            <p>Data Center Solutions</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Form Section (Right) -->
    <div class="login-right">
      <div class="login-form-container">
        <!-- Header biru (mobile) / teks hitam (desktop) -->
        <div class="form-header">
          <div class="mobile-logo">
            <img src="/img/pdg.png" alt="PDG Logo" />
          </div>
          <h1 class="form-title">{{ t.title }}</h1>
          <p class="form-subtitle">{{ t.subtitle }}</p>
        </div>
        <!-- Heading khusus desktop (disembunyikan di mobile) -->
        <div class="desktop-heading">
          <div class="desktop-logo">
            <img src="/img/pdg.png" alt="PDG Logo" />
          </div>
          <p class="desktop-subtitle">Please sign in to access the Data Center Facilities Management System.</p>
        </div>

        <form @submit.prevent="handleLogin" class="form-content">
          <div class="form-group">
            <label>{{ t.emailLabel }} <span class="required">*</span></label>
            <div class="input-wrapper">
              <i class="fas fa-user"></i>
              <input
                type="text"
                v-model="email"
                :placeholder="t.emailPlaceholder"
                required
                :disabled="loading"
              />
            </div>
          </div>

          <div class="form-group">
            <label>{{ t.passwordLabel }} <span class="required">*</span></label>
            <div class="password-field-wrapper">
              <div class="input-wrapper">
                <i class="fas fa-lock"></i>
                <input
                  :type="showPassword ? 'text' : 'password'"
                  v-model="password"
                  :placeholder="t.passwordPlaceholder"
                  required
                  :disabled="loading"
                  class="password-input"
                  autocomplete="current-password"
                />
              </div>
              <button
                type="button"
                class="btn-eye"
                @mousedown.prevent="togglePassword"
              >
                <i :class="showPassword ? 'fas fa-eye' : 'fas fa-eye-slash'"></i>
              </button>
            </div>
          </div>

          <div v-if="error" class="error-message">
            <i class="fas fa-exclamation-circle"></i> {{ error }}
          </div>

          <div class="form-options">
            <label class="remember-me">
              <input type="checkbox" v-model="rememberMe" />
              <span>{{ t.rememberMe }}</span>
            </label>
            <a href="#" class="forgot-link">Forgot Password?</a>
          </div>

          <button type="submit" class="btn-login" :disabled="loading">
            <i v-if="loading" class="fas fa-spinner fa-spin"></i>
            {{ loading ? t.loggingIn : t.loginBtn }}
          </button>
        </form>

        <div class="form-footer">
          <p class="copyright-text">&copy; 2026 Princeton Digital Group. All rights reserved.</p>
        </div>
      </div>
    </div>

    <!-- Copyright mobile (pseudo-element via wrapper class) -->
    <p class="copyright-mobile">&copy; 2026 Princeton Digital Group.</p>

    <!-- Full Screen Loading Overlay -->
    <transition name="fade">
      <div v-if="loading" class="login-overlay">
        <div class="loading-content">
          <div class="spinner-ring">
            <img src="/img/pdg.png" alt="PDG" class="loading-logo" />
          </div>
          <p>Signing you in...</p>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import authService from '@/services/authService';

const router = useRouter();

const translations = {
  en: {
    title: 'FORM REQUEST',
    subtitle: 'Data Center Facilities Management System',
    emailLabel: 'Username',
    passwordLabel: 'Password',
    emailPlaceholder: 'Enter your username',
    passwordPlaceholder: 'Enter your password',
    rememberMe: 'Remember me',
    loginBtn: 'Sign In',
    loggingIn: 'Signing in...',
    errorMsg: 'Login failed. Please check your credentials.'
  }
};

const t = computed(() => translations.en);

const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');
const rememberMe = ref(false);
const showPassword = ref(false);

const togglePassword = () => {
  showPassword.value = !showPassword.value;
};

const handleLogin = async () => {
  loading.value = true;
  error.value = '';
  try {
    const data = await authService.login(email.value, password.value, rememberMe.value);
    const role = data.user.role;
    if (role === 'visitor') {
      router.push('/type-form');
    } else {
      router.push('/admin');
    }
  } catch (err) {
    error.value = typeof err === 'string' ? err : t.value.errorMsg;
  } finally {
    loading.value = false;
  }
};
</script>

<style>
/* Suppress browser native password/credential auto-fill controls globally */
input[type="password"]::-ms-reveal { display: none !important; }
input[type="password"]::-ms-clear { display: none !important; }
input::-webkit-credentials-auto-fill-button {
  visibility: hidden !important;
  display: none !important;
  pointer-events: none !important;
  height: 0 !important;
  width: 0 !important;
  margin: 0 !important;
}
input::-webkit-textfield-decoration-container { pointer-events: none !important; }
input::-webkit-contacts-auto-fill-button {
  visibility: hidden !important;
  pointer-events: none !important;
}
</style>

<style scoped>
/* ============================================================
   BASE / SHARED
   ============================================================ */
.required { color: #ef4444; }

.error-message {
  background-color: #fff1f2;
  border: 1px solid #fee2e2;
  color: #e11d48;
  padding: 11px 14px;
  border-radius: 8px;
  font-size: 0.86rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Loading overlay — sama di semua ukuran */
.login-overlay {
  position: fixed;
  inset: 0;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}
.loading-content { text-align: center; }
.loading-content p {
  margin-top: 12px;
  font-size: 0.95rem;
  color: #64748b;
  font-weight: 500;
}
.spinner-ring {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 3px solid #e2e8f0;
  border-top-color: #1977F2;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: spin 1s linear infinite;
  margin: 0 auto;
}
.loading-logo {
  width: 38px;
  animation: counterSpin 1s linear infinite;
}

/* Transitions */
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* Password field wrapper */
.password-field-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}
.password-field-wrapper .input-wrapper {
  flex: 1;
}
.password-field-wrapper .input-wrapper input {
  padding-right: 48px !important;
}

/* Hide browser native password controls (Safari, Chrome, Edge) */
input[type="password"]::-ms-reveal,
input[type="password"]::-ms-clear {
  display: none !important;
}
input::-webkit-credentials-auto-fill-button {
  visibility: hidden !important;
  pointer-events: none !important;
  position: absolute !important;
  right: 0;
}
input::-webkit-contacts-auto-fill-button {
  visibility: hidden !important;
  pointer-events: none !important;
  position: absolute !important;
}

/* btn-eye */
.btn-eye {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 14px;
  color: #94a3b8;
  font-size: 1rem;
  z-index: 9999;
  pointer-events: all !important;
  user-select: none;
  transition: color 0.2s;
  -webkit-appearance: none;
  appearance: none;
}
.btn-eye:hover { color: #1977F2; }
.input-wrapper { position: relative; }

/* ============================================================
   MOBILE / TABLET  ≤ 1023px
   Tampilan ASLI: background full-screen + card terpusat
   ============================================================ */
@media (max-width: 1023px) {
  .login-wrapper {
    font-family: 'Segoe UI', 'Inter', sans-serif;
    position: relative;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background:
      linear-gradient(rgba(25, 119, 242, 0.5), rgba(25, 119, 242, 0.5)),
      url('/img/pdg_new_bg.png') no-repeat center center fixed;
    background-size: cover;
    padding: 20px;
    overflow: hidden;
  }

  /* Panel kiri DISEMBUNYIKAN di mobile */
  .login-left { display: none; }

  /* Desktop heading disembunyikan di mobile */
  .desktop-heading { display: none; }

  /* Panel kanan = transparan, full-width, center */
  .login-right {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    padding: 0;
  }

  /* Container form = card putih asli */
  .login-form-container {
    width: 100%;
    max-width: 400px;
    background: #ffffff;
    border-radius: 7px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
    border: 1px solid #1977F2;
    overflow: hidden;
  }

  /* Header card biru seperti tampilan asli */
  .form-header {
    background: #1977F2;
    color: #fff;
    text-align: center;
    padding: 30px 20px;
  }

  .mobile-logo {
    display: block;
    width: 120px;
    margin: 0 auto 15px;
  }
  .mobile-logo img { width: 100%; height: auto; display: block; }

  .form-title {
    font-size: 1.2rem;
    font-weight: 700;
    color: #fff;
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .form-subtitle {
    font-family: 'Inter', sans-serif;
    font-size: 0.8rem;
    color: rgba(255, 255, 255, 0.9);
    margin-top: 5px;
    font-weight: 500;
    line-height: 1.5;
  }

  .form-content {
    display: flex;
    flex-direction: column;
    padding: 30px;
    gap: 0;
  }
  .form-group {
    display: flex;
    flex-direction: column;
    margin-bottom: 20px;
  }
  .form-group label {
    display: block;
    font-size: 0.85rem;
    font-weight: 500;
    color: #333;
    margin-bottom: 8px;
  }

  .input-wrapper i {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: #888;
    font-size: 0.9rem;
    pointer-events: none;
  }
  .input-wrapper input {
    width: 100%;
    padding: 10px 42px 10px 38px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 0.9rem;
    color: #333;
    background: #fff;
    transition: border-color 0.2s;
    box-sizing: border-box;
  }
  .input-wrapper input:focus {
    outline: none;
    border-color: #1977F2;
    box-shadow: none;
  }
  .btn-eye {
    right: 10px;
    color: #888;
    font-size: 0.9rem;
    padding: 4px;
  }
  .btn-eye:hover { color: #1977F2; }

  .form-options {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    margin-bottom: 25px;
    font-size: 0.85rem;
  }
  .remember-me {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    color: #555;
  }
  .remember-me input { cursor: pointer; border-radius: 3px; }

  /* Sembunyikan "Forgot" di mobile sesuai tampilan asli */
  .forgot-link { display: none; }

  .btn-login {
    width: 100%;
    padding: 12px;
    background: #1977F2;
    color: #fff;
    border: none;
    border-radius: 4px;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;
  }
  .btn-login:hover { background: #1565C0; }
  .btn-login:active { background: #083375; }
  .btn-login:disabled { background: #b0bec5; cursor: not-allowed; }

  /* Footer & copyright mobile */
  .form-footer { display: none; }
  .copyright-mobile {
    position: absolute;
    bottom: 25px;
    left: 0;
    width: 100%;
    text-align: center;
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.85rem;
    font-weight: 400;
    letter-spacing: 0.5px;
    z-index: 100;
    font-family: 'Inter', 'Segoe UI', sans-serif;
    margin: 0;
  }
}

/* ============================================================
   DESKTOP  ≥ 1024px
   Tampilan BARU: split-screen — kiri gambar, kanan form putih
   ============================================================ */
@media (min-width: 1024px) {
  /* Sembunyikan copyright mobile */
  .copyright-mobile { display: none; }

  .login-wrapper {
    display: flex;
    min-height: 100vh;
    width: 100%;
    font-family: 'Inter', 'Segoe UI', sans-serif;
  }

  /* --- Panel Kiri: Background Image --- */
  .login-left {
    flex: 1.5;
    position: relative;
    background: url('/img/pdg_new_bg.png') no-repeat center center;
    background-size: cover;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .visual-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      135deg,
      rgba(25, 119, 242, 0.45) 0%,
      rgba(0, 49, 130, 0.68) 100%
    );
  }

  .visual-content {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px;
  }

  .brand-badge { display: none; }

  .badge-text h3 {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 700;
    color: #1e293b;
    white-space: nowrap;
  }

  .badge-text p {
    margin: 5px 0 0 0;
    font-size: 0.88rem;
    color: #64748b;
  }

  /* --- Panel Kanan: Form Putih --- */
  .login-right {
    flex: 1;
    min-width: 420px;
    max-width: 560px;
    background-color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 60px 48px;
    position: relative;
  }

  .login-form-container {
    width: 100%;
    max-width: 400px;
    background: transparent;
    border: none;
    border-radius: 0;
    box-shadow: none;
    overflow: visible;
  }

  /* Form-header (biru) disembunyikan di desktop, digantikan desktop-heading */
  .form-header { display: none; }

  /* Heading khusus desktop */
  .desktop-heading {
    display: block;
    margin-bottom: 36px;
  }

  .desktop-logo {
    margin-bottom: 20px;
  }

  .desktop-logo img {
    width: 135px;
    height: auto;
    display: block;
    margin-left: -14px;
  }

  .desktop-title {
    font-size: 1.9rem;
    font-weight: 800;
    color: #1e293b;
    margin: 0 0 10px 0;
    letter-spacing: normal;
  }

  .desktop-subtitle {
    font-size: 1.10rem;
    color: #64748b;
    margin: 0;
    line-height: 1.5;
    font-weight: 400;
  }

  /* form-header di desktop tidak perlu ditampilkan */
  .mobile-logo { display: none; }

  .form-title {
    font-size: 1.9rem;
    font-weight: 800;
    color: #1e293b;
    margin: 0 0 10px 0;
    text-transform: none;
    letter-spacing: normal;
  }
  .form-subtitle {
    font-size: 0.95rem;
    color: #64748b;
    margin: 0;
    line-height: 1.6;
    font-weight: 400;
  }

  /* Form body desktop */
  .form-content {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 0;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 7px;
    margin-bottom: 0;
  }

  .form-group label {
    font-size: 1rem;
    font-weight: 500;
    color: #475569;
  }

  .input-wrapper i {
    position: absolute;
    left: 16px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
    font-size: 1rem;
    pointer-events: none;
  }

  .input-wrapper input {
    width: 100%;
    padding: 15px 60px 15px 48px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 1.05rem;
    color: #1e293b;
    background: #fff;
    transition: all 0.2s ease;
    box-sizing: border-box;
  }

  .input-wrapper input:focus {
    outline: none;
    border-color: #1977F2;
  }

  .btn-eye {
    right: 14px;
    z-index: 10;
    color: #94a3b8;
    padding: 6px;
    font-size: 0.9rem;
  }
  .btn-eye:hover { color: #1977F2; }

  .form-options {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.88rem;
  }

  .remember-me {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    color: #64748b;
  }
  .remember-me input {
    width: 16px;
    height: 16px;
    accent-color: #1977F2;
    cursor: pointer;
    border-radius: 3px;
    appearance: none;
    -webkit-appearance: none;
    border: 1.5px solid #cbd5e1;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: all 0.15s ease;
  }
  .remember-me input:checked {
    background: #1977F2;
    border-color: #1977F2;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23fff' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' d='M3 8l3.5 3.5L13 5'/%3E%3C/svg%3E");
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
  }
  .remember-me input:focus {
    outline: none;
    box-shadow: 0 0 0 3px rgba(25, 119, 242, 0.15);
  }

  .forgot-link {
    display: none;
  }

  .btn-login {
    width: 100%;
    padding: 15px;
    background-color: #1977F2;
    color: #fff;
    border: none;
    border-radius: 5px;
    font-size: 1rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.25s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    box-shadow: 0 4px 14px rgba(25, 119, 242, 0.25);
  }
  .btn-login:hover {
    background-color: #1565C0;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(25, 119, 242, 0.35);
  }
  .btn-login:active {
    transform: translateY(0);
    box-shadow: 0 4px 14px rgba(25, 119, 242, 0.25);
  }
  .btn-login:disabled {
    background-color: #94a3b8;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }

  .form-footer {
    position: absolute;
    bottom: 30px;
    left: 0;
    right: 0;
    text-align: center;
    display: block;
  }
  .copyright-text {
    font-size: 0.95rem;
    color: #cbd5e1;
  }
}

/* ============================================================
   ANIMATIONS
   ============================================================ */
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes counterSpin { to { transform: rotate(-360deg); } }

@keyframes slideUp {
  from { opacity: 0; transform: translateY(40px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import Swal from 'sweetalert2';
import { useAuthStore } from '@/features/auth/stores/auth.js';
import Card from '@/shared/components/Card.vue';
import Button from '@/shared/components/Button.vue';
import { 
  UserIcon, 
  EnvelopeIcon, 
  KeyIcon, 
  TagIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/vue/24/outline';

const router = useRouter();
const authStore = useAuthStore();

const name = ref('');
const email = ref('');
const password = ref('');
const role = ref('user'); // Default register role
const showPassword = ref(false);
const formError = ref('');

const handleRegister = async () => {
  formError.value = '';

  if (!name.value || !email.value || !password.value) {
    formError.value = 'Please fill in all fields.';
    return;
  }

  // Register with default 'pending' status handled automatically by database default
  const result = await authStore.register(name.value, email.value, password.value, role.value);
  if (result.success) {
    Swal.fire({
      title: 'Registrasi Berhasil!',
      text: 'Pendaftaran Anda berhasil. Akun baru Anda berstatus PENDING dan harus disetujui Admin terlebih dahulu sebelum Anda dapat masuk.',
      icon: 'info',
      confirmButtonText: 'Kembali Ke Halaman Login',
      customClass: {
        confirmButton: 'bg-brand-600 hover:bg-brand-700 text-white font-medium px-4 py-2 rounded-xl text-sm border-0 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer shadow-md'
      },
      buttonsStyling: false
    }).then((res) => {
      if (res.isConfirmed) {
        router.push('/login');
      }
    });
  } else {
    formError.value = result.message;
  }
};
</script>

<template>
  <Card class="w-full">
    <template #header>
      <div class="text-center py-2">
        <h2 class="text-2xl font-bold text-surface-900 tracking-tight">Create Account</h2>
        <p class="text-surface-500 text-sm mt-1">Get started by entering your details</p>
      </div>
    </template>

    <form @submit.prevent="handleRegister" class="space-y-5">
      <!-- Error Message -->
      <div 
        v-if="formError" 
        class="rounded-xl bg-rose-50 border border-rose-100 p-3.5 text-sm text-rose-600 flex items-start gap-2.5"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <span>{{ formError }}</span>
      </div>

      <!-- Name Field -->
      <div>
        <label for="name" class="block text-xs font-bold text-surface-700 uppercase tracking-wider mb-2">Full Name</label>
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
            <UserIcon class="h-5 w-5" />
          </div>
          <input
            id="name"
            v-model="name"
            type="text"
            required
            placeholder="John Doe"
            class="block w-full pl-11 pr-4 py-2.5 bg-white border border-surface-200 focus:border-brand-600 rounded-xl text-surface-800 placeholder-surface-400 focus:outline-none focus:ring-1 focus:ring-brand-600 transition-all duration-150 text-sm"
          />
        </div>
      </div>

      <!-- Email Field -->
      <div>
        <label for="email" class="block text-xs font-bold text-surface-700 uppercase tracking-wider mb-2">Email Address</label>
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
            <EnvelopeIcon class="h-5 w-5" />
          </div>
          <input
            id="email"
            v-model="email"
            type="email"
            required
            placeholder="john@example.com"
            class="block w-full pl-11 pr-4 py-2.5 bg-white border border-surface-200 focus:border-brand-600 rounded-xl text-surface-800 placeholder-surface-400 focus:outline-none focus:ring-1 focus:ring-brand-600 transition-all duration-150 text-sm"
          />
        </div>
      </div>

      <!-- Password Field with Show/Hide Toggle -->
      <div>
        <label for="password" class="block text-xs font-bold text-surface-700 uppercase tracking-wider mb-2">Password</label>
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
            <KeyIcon class="h-5 w-5" />
          </div>
          <input
            id="password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            required
            placeholder="••••••••"
            class="block w-full pl-11 pr-11 py-2.5 bg-white border border-surface-200 focus:border-brand-600 rounded-xl text-surface-800 placeholder-surface-400 focus:outline-none focus:ring-1 focus:ring-brand-600 transition-all duration-150 text-sm"
          />
          <button
            type="button"
            @click="showPassword = !showPassword"
            class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-surface-400 hover:text-surface-600 cursor-pointer"
          >
            <EyeIcon v-if="!showPassword" class="h-5 w-5" />
            <EyeSlashIcon v-else class="h-5 w-5" />
          </button>
        </div>
      </div>

      <!-- Role Selection Field (No Admin Option!) -->
      <div>
        <label for="role" class="block text-xs font-bold text-surface-700 uppercase tracking-wider mb-2">Role Assignment</label>
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
            <TagIcon class="h-5 w-5" />
          </div>
          <select
            id="role"
            v-model="role"
            class="block w-full pl-11 pr-4 py-2.5 bg-white border border-surface-200 focus:border-brand-600 rounded-xl text-surface-800 focus:outline-none focus:ring-1 focus:ring-brand-600 transition-all duration-150 text-sm appearance-none cursor-pointer"
          >
            <option value="user">User (Reader Access)</option>
            <option value="journalist">Journalist (Article Contributor)</option>
          </select>
        </div>
      </div>

      <!-- Submit Button -->
      <Button 
        type="submit" 
        :loading="authStore.loading" 
        class="w-full"
      >
        Sign Up
      </Button>
    </form>

    <template #footer>
      <div class="text-center">
        <p class="text-surface-500 text-sm">
          Already have an account? 
          <router-link to="/login" class="text-brand-600 hover:text-brand-700 font-semibold transition-colors duration-150">
            Sign In
          </router-link>
        </p>
      </div>
    </template>
  </Card>
</template>

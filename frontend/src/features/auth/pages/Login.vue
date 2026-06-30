<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/features/auth/stores/auth.js';
import Card from '@/shared/components/Card.vue';
import Button from '@/shared/components/Button.vue';
import { 
  EnvelopeIcon, 
  KeyIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/vue/24/outline';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const showPassword = ref(false);
const formError = ref('');

const handleLogin = async () => {
  formError.value = '';

  if (!email.value || !password.value) {
    formError.value = 'Please fill in all fields.';
    return;
  }

  const result = await authStore.login(email.value, password.value);
  if (result.success) {
    router.push('/dashboard');
  } else {
    formError.value = result.message;
  }
};
</script>

<template>
  <Card class="w-full">
    <template #header>
      <div class="text-center py-2">
        <h2 class="text-2xl font-bold text-surface-900 tracking-tight">Sign In</h2>
        <p class="text-surface-500 text-sm mt-1">Access the MultiBase Auth platform</p>
      </div>
    </template>

    <form @submit.prevent="handleLogin" class="space-y-5">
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
            placeholder="name@example.com"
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

      <!-- Submit Button -->
      <Button 
        type="submit" 
        :loading="authStore.loading" 
        class="w-full"
      >
        Sign In
      </Button>
    </form>

    <template #footer>
      <div class="text-center">
        <p class="text-surface-500 text-sm">
          Don't have an account? 
          <router-link to="/register" class="text-brand-600 hover:text-brand-700 font-semibold transition-colors duration-150">
            Create Account
          </router-link>
        </p>
      </div>
    </template>
  </Card>
</template>

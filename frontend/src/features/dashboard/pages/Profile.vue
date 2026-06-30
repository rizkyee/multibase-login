<script setup>
import { ref, onMounted } from 'vue';
import Swal from 'sweetalert2';
import { useAuthStore } from '@/features/auth/stores/auth.js';
import Card from '@/shared/components/Card.vue';
import Button from '@/shared/components/Button.vue';
import { UserIcon, EnvelopeIcon, KeyIcon } from '@heroicons/vue/24/outline';

const authStore = useAuthStore();

const name = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');

const loading = ref(false);
const formError = ref('');

onMounted(() => {
  if (authStore.user) {
    name.value = authStore.user.name;
    email.value = authStore.user.email;
  }
});

const handleUpdateProfile = async () => {
  formError.value = '';

  if (!name.value || !email.value) {
    formError.value = 'Name and email are required.';
    return;
  }

  // If password is filled, validate it
  if (password.value) {
    if (password.value !== confirmPassword.value) {
      formError.value = 'Passwords do not match.';
      return;
    }
  }

  loading.value = true;
  const updateData = { name: name.value, email: email.value };
  if (password.value) {
    updateData.password = password.value;
  }

  const result = await authStore.updateProfile(updateData);
  loading.value = false;

  if (result.success) {
    // Clear password fields
    password.value = '';
    confirmPassword.value = '';
    
    Swal.fire({
      title: 'Success!',
      text: 'Profile updated successfully.',
      icon: 'success',
      confirmButtonText: 'Great',
      customClass: {
        confirmButton: 'bg-brand-600 hover:bg-brand-500 text-white font-medium px-4 py-2 rounded-xl text-sm border-0 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer shadow-md'
      },
      buttonsStyling: false
    });
  } else {
    formError.value = result.message;
  }
};
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <div class="space-y-1">
      <h2 class="text-2xl font-bold text-surface-800">My Profile</h2>
      <p class="text-surface-500 text-sm">View and manage your account details and security settings</p>
    </div>

    <Card>
      <form @submit.prevent="handleUpdateProfile" class="space-y-6">
        <!-- Error alert -->
        <div 
          v-if="formError" 
          class="rounded-xl bg-rose-50 border border-rose-100 p-3 text-sm text-rose-600 flex items-start gap-2 animate-in fade-in"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{{ formError }}</span>
        </div>

        <!-- Static information -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 bg-surface-50/50 p-4 rounded-2xl border border-surface-100/60 text-sm">
          <div>
            <p class="text-xs font-semibold text-surface-400 uppercase tracking-wider">Account Role</p>
            <p class="font-bold text-surface-700 mt-1 capitalize">{{ authStore.user?.role }}</p>
          </div>
          <div>
            <p class="text-xs font-semibold text-surface-400 uppercase tracking-wider">Member Since</p>
            <p class="font-bold text-surface-700 mt-1">
              {{ authStore.user?.createdAt ? new Date(authStore.user.createdAt).toLocaleDateString('id-ID') : '-' }}
            </p>
          </div>
        </div>

        <!-- Name Input -->
        <div>
          <label for="name" class="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2">Full Name</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
              <UserIcon class="h-5 w-5" />
            </div>
            <input
              id="name"
              v-model="name"
              type="text"
              required
              class="block w-full pl-11 pr-4 py-2.5 bg-surface-50/30 hover:bg-surface-50/80 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 text-sm"
            />
          </div>
        </div>

        <!-- Email Input -->
        <div>
          <label for="email" class="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2">Email Address</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
              <EnvelopeIcon class="h-5 w-5" />
            </div>
            <input
              id="email"
              v-model="email"
              type="email"
              required
              class="block w-full pl-11 pr-4 py-2.5 bg-surface-50/30 hover:bg-surface-50/80 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 text-sm"
            />
          </div>
        </div>

        <div class="border-t border-surface-100 pt-6 space-y-4">
          <h3 class="text-sm font-bold text-surface-800 uppercase tracking-wide">Change Password</h3>
          <p class="text-xs text-surface-400">Leave fields blank if you do not wish to change your password</p>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Password Input -->
            <div>
              <label for="password" class="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2">New Password</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
                  <KeyIcon class="h-5 w-5" />
                </div>
                <input
                  id="password"
                  v-model="password"
                  type="password"
                  placeholder="••••••••"
                  class="block w-full pl-11 pr-4 py-2.5 bg-surface-50/30 hover:bg-surface-50/80 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 text-sm"
                />
              </div>
            </div>

            <!-- Confirm Password Input -->
            <div>
              <label for="confirmPassword" class="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2">Confirm New Password</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
                  <KeyIcon class="h-5 w-5" />
                </div>
                <input
                  id="confirmPassword"
                  v-model="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  class="block w-full pl-11 pr-4 py-2.5 bg-surface-50/30 hover:bg-surface-50/80 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Submit -->
        <div class="flex justify-end pt-4 border-t border-surface-100">
          <Button type="submit" :loading="loading">
            Save Changes
          </Button>
        </div>
      </form>
    </Card>
  </div>
</template>

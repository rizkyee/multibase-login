<script setup>
import { ShieldExclamationIcon } from '@heroicons/vue/24/outline';
import Button from '@/shared/components/Button.vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const goDashboard = () => {
  router.push('/dashboard');
};
</script>

<template>
  <div class="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 space-y-6">
    <div class="relative">
      <div class="absolute inset-0 bg-rose-500/10 rounded-full blur-2xl animate-pulse"></div>
      <div class="relative p-6 bg-rose-50 text-rose-600 rounded-3xl border border-rose-100 shadow-md">
        <ShieldExclamationIcon class="h-16 w-16" />
      </div>
    </div>

    <div class="space-y-2 max-w-md">
      <h1 class="text-4xl font-extrabold text-surface-800 tracking-tight">403</h1>
      <h2 class="text-xl font-bold text-surface-700">Access Denied / Forbidden</h2>
      <p class="text-sm text-surface-500">
        You do not have the required administrative permissions to view this resource. 
        If you believe this is an error, please contact your administrator.
      </p>
    </div>

    <Button variant="primary" @click="goDashboard">
      Return to Dashboard
    </Button>
  </div>
</template>

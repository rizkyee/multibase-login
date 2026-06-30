<script setup>
import { QuestionMarkCircleIcon } from '@heroicons/vue/24/outline';
import Button from '@/shared/components/Button.vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const goHome = () => {
  router.push('/');
};
</script>

<template>
  <div class="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 space-y-6">
    <div class="relative">
      <div class="absolute inset-0 bg-surface-500/10 rounded-full blur-2xl animate-pulse"></div>
      <div class="relative p-6 bg-surface-50 text-surface-600 rounded-3xl border border-surface-100 shadow-md">
        <QuestionMarkCircleIcon class="h-16 w-16" />
      </div>
    </div>

    <div class="space-y-2 max-w-md">
      <h1 class="text-4xl font-extrabold text-surface-800 tracking-tight">404</h1>
      <h2 class="text-xl font-bold text-surface-700">Page Not Found</h2>
      <p class="text-sm text-surface-500">
        The page you are looking for does not exist or has been moved. 
        Please double check the URL or return home.
      </p>
    </div>

    <Button variant="primary" @click="goHome">
      Return to Homepage
    </Button>
  </div>
</template>

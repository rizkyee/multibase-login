<script setup>
defineProps({
  type: {
    type: String,
    default: 'button',
  },
  variant: {
    type: String,
    default: 'primary', // primary, secondary, danger, warning, success
  },
  loading: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    class="relative flex items-center justify-center px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 shadow-sm"
    :class="{
      'bg-brand-600 hover:bg-brand-700 text-white focus:ring-brand-500 border border-transparent': variant === 'primary',
      'bg-surface-900 hover:bg-surface-800 text-white focus:ring-surface-800 border border-transparent': variant === 'secondary',
      'bg-rose-600 hover:bg-rose-700 text-white focus:ring-rose-500 border border-transparent': variant === 'danger',
      'bg-amber-500 hover:bg-amber-600 text-white focus:ring-amber-500 border border-transparent': variant === 'warning',
      'bg-emerald-600 hover:bg-emerald-700 text-white focus:ring-emerald-500 border border-transparent': variant === 'success',
    }"
  >
    <svg
      v-if="loading"
      class="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        class="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        stroke-width="4"
      ></circle>
      <path
        class="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    </svg>
    <slot></slot>
  </button>
</template>

<script setup>
defineProps({
  glass: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <div
    class="rounded-2xl border transition-all duration-300"
    :class="[
      glass 
        ? 'bg-white/75 backdrop-blur-md border-white/40 shadow-xl' 
        : 'bg-white border-surface-100/80 shadow-sm hover:shadow-md'
    ]"
  >
    <div v-if="$slots.header" class="px-6 py-4 border-b border-surface-100/50">
      <slot name="header"></slot>
    </div>
    <div class="p-6">
      <slot></slot>
    </div>
    <div v-if="$slots.footer" class="px-6 py-4 border-t border-surface-100/50 bg-surface-50/30 rounded-b-2xl">
      <slot name="footer"></slot>
    </div>
  </div>
</template>

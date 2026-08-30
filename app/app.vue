<script setup lang="ts">
const { theme, colorMode } = useTheme()

useHead(() => ({
  bodyAttrs: {
    class: `theme-${theme.value} mode-${colorMode.value}`,
  },
}))
</script>

<template>
  <NuxtPage />
</template>

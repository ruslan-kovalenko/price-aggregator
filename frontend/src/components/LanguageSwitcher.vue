<template>
  <nav class="lang-switcher" aria-label="Language">
    <button
      v-for="code in locales"
      :key="code"
      type="button"
      class="lang-switcher__btn"
      :class="{ 'lang-switcher__btn--active': locale === code }"
      :aria-pressed="locale === code"
      @click="setAppLocale(code)"
    >
      {{ t(`language.${code}`) }}
    </button>
  </nav>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { setAppLocale, type AppLocale } from '@/i18n'

const { locale, t } = useI18n()
const locales: AppLocale[] = ['uk', 'en']
</script>

<style lang="scss" scoped>
.lang-switcher {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 10;
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(10px);
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.06),
    0 4px 14px rgba(0, 0, 0, 0.08);
}

.lang-switcher__btn {
  font-family: 'FixelVariable', system-ui, sans-serif;
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1;
  min-width: 2.5rem;
  padding: 0.45rem 0.65rem;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  color: #5c5c5c;
  background: transparent;
  transition:
    color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease;

  &:hover:not(.lang-switcher__btn--active) {
    color: #1a1a1a;
    background: rgba(0, 0, 0, 0.05);
  }

  &--active {
    color: #fff;
    background: #006cff;
    box-shadow: 0 2px 8px rgba(0, 108, 255, 0.35);
  }
}
</style>
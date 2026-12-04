<!-- Vue 3 — composable + composant -->
<script setup>
import { onBeforeUnmount } from 'vue';
import { createLithaLoader } from '@rovoxo/litha-coffee-loader';

const loader = createLithaLoader({ drink: 'long', locale: 'fr', humor: true });
onBeforeUnmount(() => loader.destroy());

async function load() {
  loader.start();                         // durée indéterminée
  try {
    await fetch('/api/data');
    loader.stop();                        // café prêt
  } catch {
    loader.stop({ success: false });      // message d'erreur
  }
}
</script>

<template>
  <button @click="load">Charger</button>
</template>

<!-- Astuce : pour utiliser <litha-coffee-loader> directement dans un template,
     déclarez-le comme élément personnalisé :
     app.config.compilerOptions.isCustomElement = (tag) => tag === 'litha-coffee-loader' -->

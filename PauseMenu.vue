<script setup>
	import { ref } from 'vue'
	const message = ref('test')
</script>

<template>
  <div class="boite">
    <h1>{{ message }}</h1>
  </div>
</template>

<style scoped>
.boite {
  background-color: #e22222;
  padding: 5px;
  border-radius: 15px;
}
h1 {
color: #42b883;
}
</style>

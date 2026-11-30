<script setup>
const props = defineProps({ modelValue: { type: Number, default: 0 }, editable: Boolean, size: { type: Number, default: 16 } })
const emit = defineEmits(['update:modelValue'])
const plein = (i) => props.modelValue >= i - 0.25
const demi = (i) => !plein(i) && props.modelValue >= i - 0.75
</script>

<template>
  <span class="stars">
    <component :is="editable ? 'button' : 'span'" v-for="i in 5" :key="i" :type="editable ? 'button' : undefined" :style="editable ? 'background:none;border:0;padding:2px;cursor:pointer' : ''" @click="editable && emit('update:modelValue', i)">
      <UiIcon name="star" :size="size" :fill="plein(i) || demi(i)" :style="{ opacity: !plein(i) && !demi(i) ? 0.35 : demi(i) ? 0.55 : 1 }" />
    </component>
  </span>
</template>

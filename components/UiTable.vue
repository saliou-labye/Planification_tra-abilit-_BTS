<script setup>
/** columns : [{ key, label }] ; une cellule se personnalise avec le slot #cell-<key>="{ row, value }". */
defineProps({
  columns: { type: Array, required: true },
  rows: { type: Array, default: () => [] },
  empty: { type: String, default: 'Aucune donnée.' },
})
</script>

<template>
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th v-for="c in columns" :key="c.key">{{ c.label }}</th></tr>
      </thead>
      <tbody>
        <tr v-for="(r, i) in rows" :key="i">
          <td v-for="c in columns" :key="c.key">
            <slot :name="`cell-${c.key}`" :row="r" :value="r[c.key]">{{ r[c.key] ?? '—' }}</slot>
          </td>
        </tr>
        <tr v-if="!rows.length"><td :colspan="columns.length" class="empty">{{ empty }}</td></tr>
      </tbody>
    </table>
  </div>
</template>
<script setup>
/** Illustration : le camion fait le tour de la poubelle recyclable. */
</script>

<template>
  <svg viewBox="0 0 520 520" style="width: 100%; max-width: 520px; height: auto" aria-hidden="true">
    <defs><radialGradient id="lueur" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#4c7a45" /><stop offset="1" stop-color="#1b3a27" /></radialGradient></defs>
    <circle cx="260" cy="290" r="200" fill="#0f1b14" />
    <circle cx="260" cy="290" r="200" fill="none" stroke="#111" stroke-width="2" />
    <circle cx="260" cy="290" r="152" fill="url(#lueur)" />
    <circle cx="260" cy="290" r="176" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="16 16" opacity=".85" />
    <g fill="#FFD449"><path d="M262 128l-20 22h40z" transform="rotate(8 260 290)" /><path d="M58 300l22 -18v36z" /><path d="M462 262l-22 18v-36z" /></g>
    <!-- amas de déchets -->
    <g><path d="M206 262l30-30 26 16 30-12 22 28-22 14-40 4-30-4z" fill="#d9dcd6" /><path d="M222 250l20-16 18 10-14 14z" fill="#b8a98a" /><path d="M268 246l24-8 14 14-22 8z" fill="#8fb5c9" /></g>
    <!-- bac jaune -->
    <path d="M200 270h120l-12 100a8 8 0 01-8 7h-80a8 8 0 01-8-7z" fill="#FFD449" />
    <rect x="194" y="258" width="132" height="16" rx="7" fill="#f0b800" />
    <g stroke="#1F3D2B" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M244 318l14-18 14 18M232 330l-10 16h20M282 346h-18l-10-14M300 332l-12-18"/></g>
    <!-- camion -->
    <g transform="translate(112 56)"><rect x="0" y="22" width="132" height="64" rx="12" fill="#2f7d4a" /><rect x="0" y="62" width="132" height="14" fill="#FFD449" /><path d="M134 36h36l22 26v24h-58z" fill="#e9eee6" /><rect x="150" y="42" width="22" height="18" rx="3" fill="#7fb8cf" />
      <circle cx="30" cy="92" r="14" fill="#1b1b1b" /><circle cx="150" cy="92" r="14" fill="#1b1b1b" /><circle cx="30" cy="92" r="5" fill="#fff" /><circle cx="150" cy="92" r="5" fill="#fff" />
      <g stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"><path d="M56 46l8-10 8 10M52 54l-6 9h12M80 62h-10l-6-8"/></g></g>
    <!-- décors -->
    <rect x="36" y="168" width="26" height="62" rx="9" fill="#cde8f3" transform="rotate(-14 49 199)" /><rect x="438" y="200" width="30" height="58" rx="9" fill="#d84a4a" transform="rotate(18 453 229)" />
    <ellipse cx="404" cy="396" rx="40" ry="18" fill="#6aa04f" transform="rotate(-28 404 396)" /><ellipse cx="108" cy="110" rx="22" ry="9" fill="#5b9a52" transform="rotate(35 108 110)" />
    <path d="M380 452c20-8 44-4 52 6-22 8-44 6-52-6z" fill="#FFD449" /><circle cx="64" cy="402" r="20" fill="#e4e1da" />
  </svg>
</template>

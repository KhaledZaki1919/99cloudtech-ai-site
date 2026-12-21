/* Dark mode for the dashboard: the same choice as the site (localStorage 'theme', set by its moon button or by the
   dashboard's), otherwise the system's. Loaded in <head>, before the styles are used, so the page never flashes white.
   A separate file because the dashboard's security policy allows no inline scripts. */
try { document.documentElement.dataset.theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
catch (e) { document.documentElement.dataset.theme = 'light'; }

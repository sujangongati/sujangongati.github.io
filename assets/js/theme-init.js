(() => {
  const savedMode = localStorage.getItem('sr-mode');
  if (savedMode === 'dark' || savedMode === 'light') {
    document.documentElement.setAttribute('data-mode', savedMode);
  }
})();

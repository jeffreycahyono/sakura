(() => {
  function moveTocToLeftSidebar() {
    const rightToc = document.querySelector('.right-sidebar-panel starlight-toc');
    const activeLink = document.querySelector('#starlight__sidebar a[aria-current="page"]');
    if (!rightToc || !activeLink) return;

    const activeLi = activeLink.closest('li');
    if (!activeLi || activeLi.querySelector('.sidebar-toc-details')) return;

    const details = document.createElement('details');
    details.className = 'sidebar-toc-details';
    details.open = true;

    const summary = document.createElement('summary');
    summary.className = 'sidebar-toc-summary';
    summary.textContent = 'Di halaman ini';

    details.appendChild(summary);
    details.appendChild(rightToc);
    activeLi.appendChild(details);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', moveTocToLeftSidebar);
  } else {
    moveTocToLeftSidebar();
  }
})();

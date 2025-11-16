// Burger menu open/close
const menuIcon = document.getElementById('menu-icon');
const sideDrawer = document.getElementById('side-drawer');
const closeDrawer = document.getElementById('close-drawer');

menuIcon.addEventListener('click', () => {
  sideDrawer.classList.add('active');
});

closeDrawer.addEventListener('click', () => {
  sideDrawer.classList.remove('active');
});

// Smooth scroll to collections section
function scrollToCollections() {
  const section = document.getElementById('collections');
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' });
  }
}

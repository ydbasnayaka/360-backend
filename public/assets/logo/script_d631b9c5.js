const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.textContent = isOpen ? '×' : '☰';
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.textContent = '☰';
}));

// Temporary email-based form handler. Replace with a protected Firebase
// Function / Firestore endpoint before enabling public database submissions.
document.querySelector('#inquiry-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const subject = encodeURIComponent(`360 Management website inquiry - ${form.get('requirement')}`);
  const body = encodeURIComponent(
    `Name: ${form.get('name')}\nCompany: ${form.get('company')}\nEmail: ${form.get('email')}\nRequirement: ${form.get('requirement')}\n\n${form.get('message')}`
  );
  document.querySelector('.form-status').textContent = 'Opening your email app to send this inquiry...';
  window.location.href = `mailto:contact@360management.lk?subject=${subject}&body=${body}`;
});

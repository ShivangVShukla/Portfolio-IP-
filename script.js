
document.getElementById('contactForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const data = {
    name: this.name.value,
    email: this.email.value,
    message: this.message.value
  };
  fetch('http://localhost:5000/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  .then(res => res.text())
  .then(alert)
  .catch(() => alert('Error sending message'));
});

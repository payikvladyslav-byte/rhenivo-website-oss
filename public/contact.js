const contactForm = document.querySelector('#anfrage');
const topicField = document.querySelector('#topic');
const messageField = document.querySelector('#message');
const address = 'info@rhenivo.com';

contactForm.hidden = false;

for (const link of document.querySelectorAll('[data-topic]')) {
  link.addEventListener('click', () => {
    topicField.value = link.dataset.topic;
  });
}

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const message = messageField.value.trim();
  if (!message) {
    messageField.setCustomValidity(contactForm.dataset.messageError);
    messageField.reportValidity();
    return;
  }

  const { greeting, signoff } = contactForm.dataset;
  const subject = encodeURIComponent(`Rhenivo – ${topicField.selectedOptions[0].textContent.trim()}`);
  const body = encodeURIComponent(`${greeting}\r\n\r\n${message.replace(/\r?\n/g, '\r\n')}\r\n\r\n${signoff}\r\n`);
  window.location.href = `mailto:${address}?subject=${subject}&body=${body}`;
});

messageField.addEventListener('input', () => messageField.setCustomValidity(''));
messageField.addEventListener('invalid', () => {
  messageField.setCustomValidity(contactForm.dataset.messageError);
});

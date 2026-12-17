(() => {
  'use strict';
  const form = document.querySelector('.needs-validation');
  const motivation = document.querySelector('#motivation');
  const counter = document.querySelector('#char-count');
  const file = document.querySelector('#lebenslauf');
  const success = document.querySelector('.alert-success');

  motivation.addEventListener('input', () => {
    counter.textContent = `${motivation.value.length} / 50`;
  });
  file.addEventListener('change', () => {
    const label = file.closest('.upload-box').querySelector('strong');
    if (file.files.length) label.textContent = file.files[0].name;
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    event.stopPropagation();
    const selectedFile = file.files[0];
    file.setCustomValidity(selectedFile && (selectedFile.type !== 'application/pdf' || selectedFile.size > 5 * 1024 * 1024) ? 'Ungültige Datei' : '');
    form.classList.add('was-validated');
    if (form.checkValidity()) {
      const submitButton = form.querySelector('[type="submit"]');
      const originalButtonText = submitButton.innerHTML;
      const payload = new FormData();
      form.querySelectorAll('input, select, textarea').forEach((field) => {
        if (!field.id || (field.type === 'checkbox' && !field.checked)) return;
        if (field.type === 'file') {
          if (field.files[0]) payload.append(field.id, field.files[0]);
        } else {
          payload.append(field.id, field.value);
        }
      });
      submitButton.disabled = true;
      submitButton.innerHTML = 'Wird gesendet ... <i class="bi bi-hourglass-split"></i>';
      try {
        const response = await fetch(form.action, {
          method: form.method || 'POST',
          body: payload,
          mode: 'no-cors'
        });
        success.textContent = 'Danke! Deine Bewerbung wurde erfolgreich übermittelt.';
        success.classList.remove('d-none', 'alert-danger', 'alert-warning');
        success.classList.add('alert-success');
        success.scrollIntoView({ behavior: 'smooth', block: 'center' });
        form.reset();
        counter.textContent = '0 / 50';
      } catch (error) {
        success.textContent = 'Die Bewerbung konnte gerade nicht gesendet werden. Bitte versuche es erneut.';
        success.classList.remove('d-none', 'alert-success', 'alert-warning');
        success.classList.add('alert-danger');
        console.error('Webhook submission failed:', error);
      } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = originalButtonText;
      }
    } else {
      success.textContent = 'Bitte fülle alle Pflichtfelder korrekt aus. Prüfe besonders den Lebenslauf (PDF), mindestens 50 Zeichen Motivation und die Datenschutzbestätigung.';
      success.classList.remove('d-none', 'alert-success', 'alert-danger');
      success.classList.add('alert-warning');
      form.querySelector(':invalid').focus();
    }
  });
})();

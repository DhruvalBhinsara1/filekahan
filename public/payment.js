for (const button of document.querySelectorAll('[data-copy]')) {
  button.onclick = async () => {
    const box = button.previousElementSibling;
    try {
      await navigator.clipboard.writeText(box.value);
      button.textContent = 'Copied. Now fill the [brackets]';
    } catch {
      box.select();
      button.textContent = 'Press copy on the selected text';
    }
  };
}

export const toast = $state({ message: '' });
let timer: ReturnType<typeof setTimeout> | undefined;

export function notify(message: string) {
  toast.message = message;
  clearTimeout(timer);
  timer = setTimeout(() => (toast.message = ''), 2800);
}

export function modal(node: HTMLDialogElement) {
  node.showModal();
}

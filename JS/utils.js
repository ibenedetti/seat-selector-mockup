// PRIMERO MOSTRAMOS LA NOTIFICACION AL FONDO
let _toastTimer = null;

export function showToast (message, duration = 2400) {
    const toast = document.querySelector('#toast');

    if(!toast) return;

    toast.textContent = message;
    toast.classList.add('toast--visible');

    if(_toastTimer) clearTimeout(_toastTimer); // SI HAY UN TIMER LO CANCELAMOS

    _toastTimer = setTimeout(() => {
        toast.classList.remove('toast--visible');
    }, duration);
}


// FORMATEAMOS EL PRECIO

export function formatPrice (amount) {
    return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'EUR'        
    }).format(amount)
}

// EL EVENT LOGGER

const MAX_LOG_ENTRIES = 8;

export function addLog(container, message, type = '') {
    if(!container) return;

    const time = new Date().toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });

    const entry = document.createElement('div');
    entry.className = `log__entry${type ? ` log__entry--${type}` : ''}`;
    entry.textContent = `[${time}] ${message}`;
    container.appendChild(entry);

    const entries = container.querySelectorAll('.log__entry');
        if (entries.length > MAX_LOG_ENTRIES) {
            entries[0].remove();
        }
}
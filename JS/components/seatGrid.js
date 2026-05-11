import { store } from "../store.js";

    // RENDER INICIAL PRIVADO
function _render (container, state) {
    container.innerHTML = state.rows.map(row => `
        <div class="seat-row" data-row="${row}">
            <span class="seat-row__label">${row}</span>
            ${_seatsForRow(row, state)}
        </div>
        `).join('');
}

function _seatsForRow(row, state) {
    return Object.values(state.seats)
        .filter(seat => seat.row === row)
        .sort((a,b) => a.col - b.col)
        .map(seat => `
            <div class="seat ${_modifiers(seat, state.selected)}"
                data-seat-id="${seat.id}"
                aria-label="Seat ${seat.id}"
                role="button"
                tabindex="${seat.status === 'taken' ? -1 : 0}">
            </div>                
        `).join('');
}

function _update (container, state) {
    container.querySelectorAll('[data-seat-id]').forEach(el => {
        const id = el.dataset.seatId;
        const seat = state.seats[id];
        const isSelected = state.selected.has(id);

        // CAMBIAMOS LA CLASE DEPENDIENDO DEL CASO
        el.className = `seat ${_modifiers(seat, state.selected)}`.trim();

        el.setAttribute('aria-pressed', isSelected)
    });
}


function _modifiers(seat, selected) {
    if(selected.has(seat.id)) return 'seat--selected';
    if(seat.status === 'taken') return 'seat--taken';

    return '';
}


// INCIALIZADOR PUBLICO CON CONTAINER Y UN OBJETO DE OPCIONES

export function initSeatGrid (container, options = {}) {
    const { onSeatClick } = options; // UN HOOK SIN REACT

    _render(container, store.getState());

    //DELEGAMOS EVENTOS
    container.addEventListener('click', (e) => {
        const seatEl = e.target.closest('[data-seat-id]'); // BUSCAMOS EL ELEMENTO QUE TENGA EL ATRIBUTO DATA-SEAT-ID
        if(!seatEl) return; // SI HACEMOS CLICK EN EL GRID EN UN PUNTO SIN ASIENTOS, NO HACE NADA

        const id = seatEl.dataset.seatId;
        store.toggleSeats(id);
        onSeatClick?.(id); // CALLBACK OPCIONAL PARA CONFIRMAR QUE EXISTE
    });

    // UN SUBSCRIBER PARA EL STORE
    store.subscribe((event, payload) => {
        if (event === 'state:changed') {
            _update(container, payload) // MAS RAPIDO QUE UN RERENDER
        }
    })    

}
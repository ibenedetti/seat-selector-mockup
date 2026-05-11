import { store } from "./store.js";
import { initPanel } from "./components/panel.js";
import { initSeatGrid } from "./components/seatGrid.js";
import { showToast } from "./utils.js";

// INICIALIZAMOS TODO EN UN SOLO ARCHIVO
const gridContainer = document.querySelector('#seat-grid');
const panelContainer = document.querySelector('#panel');

initPanel(panelContainer);
initSeatGrid(gridContainer);

store.subscribe((event, payload) => {
    if(event === 'booking:confirmed') {
        showToast(`Booked: ${payload.seats.join(', ')} ✓`);
    } 
    if(event === 'lock:expired') {
        showToast('Hold expired — seats released');        
    }
});
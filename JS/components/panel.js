import { store } from "../store.js";
import { formatPrice, addLog } from "../utils.js";

export function initPanel (container) {
    _render(container);
    console.log('initPanel received:', container);

    //CACHEAMOS LOS ELEMENTOS UNA SOLA VEZ
    const els = {
        selectedList: container.querySelector('#selected-list'),
        priceLabel:   container.querySelector('#price-label'),
        timerWrap:    container.querySelector('#timer-wrap'),
        timerBar:     container.querySelector('#timer-bar'),
        timerLabel:   container.querySelector('#timer-label'),
        btnConfirm:   container.querySelector('#btn-confirm'),
        btnClear:     container.querySelector('#btn-clear'),
        logContainer: container.querySelector('#log'),
    }

    els.btnConfirm.addEventListener('click', () => store.confirmBooking());
    els.btnClear.addEventListener('click', () => store.clearSelection());


    store.subscribe((event, payload) => {
        const state = store.getState();

        switch (event) {
            case 'state:changed':
                _updateSelection(els, state);
                _updateButtons(els, state);
                break;
             case 'lock:tick':
        _updateTimer(els, state);
        break;
 
        case 'seat:selected':
            addLog(els.logContainer, `Seat ${payload.id} selected — hold timer reset`, 'info');
            break;
    
        case 'seat:deselected':
            addLog(els.logContainer, `Seat ${payload.id} deselected`);
            break;
    
        case 'lock:expired':
            addLog(els.logContainer, 'Hold expired — seats released', 'warn');
            _hideTimer(els);
            break;
    
        case 'lock:cleared':
            addLog(els.logContainer, 'Selection cleared');
            _hideTimer(els);
            break;
    
        case 'booking:confirmed':
            addLog(els.logContainer, `Confirmed: ${payload.seats.join(', ')}`, 'ok');
            _hideTimer(els);
            break;    
       
        case 'loading:start':
            _showLoading(container);
            break;
    
        case 'loading:done':
            _hideLoading(container);
            break;
    
        case 'loading:error':
            _showError(container, payload.message);
            break;
        }
    });
    addLog(els.logContainer, 'App ready', 'ok')
}

// HTML INICIAL PRIVADO
function _render(container) {
    container.innerHTML = `
    <div class="panel">
      <div class="panel__header">
        <span class="panel__title">Your selection</span>
        <span class="panel__price" id="price-label"></span>
      </div>
 
      <div class="panel__selection" id="selected-list">
        <span class="panel__hint">Click a seat to select it</span>
      </div>
 
      <div class="panel__timer-wrap" id="timer-wrap" hidden>
        <div class="panel__timer-bar" id="timer-bar"></div>
      </div>
      <p class="panel__timer-label" id="timer-label"></p>
 
      <div class="panel__actions">
        <button class="btn" id="btn-clear" disabled>Clear</button>
        <button class="btn btn--primary" id="btn-confirm" disabled>
          Confirm booking
        </button>
      </div>
 
      <div class="panel__log" id="log">
        <p class="panel__log-title">Event log</p>
      </div>
    </div>
 
    <div class="panel__loading" id="loading-state" hidden>
      <span>Loading seats…</span>
    </div>
 
    <div class="panel__error" id="error-state" hidden>
      <span id="error-message"></span>
    </div>
  `;
}

// HELPERS PARA EL UPDATE

function _updateSelection(els, state) {
    const seats = [...state.selected].sort();

    if(seats.length === 0) {
        els.selectedList.innerHTML = `<span class="panel__hint>Click a seat to select it</span>`;
        els.priceLabel.textContent = '';
    } else {
        els.selectedList.textContent = seats.join(' , ');
        els.priceLabel.textContent = `Total: ${formatPrice(state.price)}`
    }
}

function _updateButtons(els, state) {
    const hasSelection = state.selected.size > 0;

    els.btnConfirm.disabled = !hasSelection;
    els.btnClear.disabled = !hasSelection;
}

function _updateTimer(els, state) {
    if(state.selected.size === 0) return;

    els.timerWrap.hidden = false; 

    const pct = Math.round((state.lockSeconds / state.lockTotal) * 100);
    els.timerBar.style.width = `${pct}%`;

    els.timerBar.classList.toggle('panel__timer-bar--urgent', pct < 30);

    els.timerLabel.textContent = `Hold expires in ${state.lockSeconds}s`;
}

function _hideTimer(els) {    
  els.timerWrap.hidden   = true;
  els.timerLabel.textContent = '';
  els.timerBar.style.width   = '100%';
  els.timerBar.classList.remove('panel__timer-bar--urgent');
}

// LOS HELPERS ASYNCRONOS
function _showLoading(container) {    
  container.querySelector('#loading-state').hidden = false;
  container.querySelector('#error-state').hidden   = true;
}

function _hideLoading(container) {
  container.querySelector('#loading-state').hidden = true;
}
 
function _showError(container, message) {
  container.querySelector('#loading-state').hidden  = true;
  container.querySelector('#error-state').hidden    = false;
  container.querySelector('#error-message').textContent = message;
}
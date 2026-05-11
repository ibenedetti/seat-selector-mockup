// EMPEZAMOS CREANDO EL STORE PARA MANEJAR EL "ESTADO"

export const store = (function () {
    // AQUI VAN LAS CONST
    const ROWS = ["A", "B", "C", "D", "E"];
    const COLS = 9;
    const PRICE_EACH = 9.50;
    const LOCK_SECS = 30;

    // HARDCODEAMOS LOS ASIENTOS TOMADOS
    const TAKEN_SEATS = ['A2', 'A5', 'B7', 'C1', 'C4', 'D3', 'D8', 'E6'];

    // HACEMOS UN CLOSURE CON EL ESTADO PARA QUE SEA INMUTABLE
    const _state = {
        seats: {},
        selected: new Set(),
        lockTimer: null,
        lockSeconds: 0,
    }

    // HACEMNOS UN SUBSCRIBER PARA FUNCTIONES
    const subscribers = [];

    function subscribe (fn) {
        subscribers.push(fn);
    }

    function _notify (event, payload = {} ) {
        subscribers.forEach(fn => fn(event, payload));
    }

    //HACEMOS UN SNAPSHOT DEL ESTADO
    function getState () {
        return {
            seats: {..._state.seats},
            selected: new Set(_state.selected),
            lockSeconds: _state.lockSeconds,
            lockTotal: LOCK_SECS,
            price: _state.selected.size * PRICE_EACH,
            rows: ROWS,
            cols: COLS,
        }
    }

    //HELPERS
    function _buildSeats() {
        ROWS.forEach(row => {
            for (let col = 1; col <= COLS; col++) {
                const id = `${row}${col}`;
                _state.seats[id] = {
                    id,
                    row,
                    col,
                    status: TAKEN_SEATS.includes(id) ? 'taken' : 'free'
                }
            }
        })
    }

    function _startLockTimer() {
        // PRIMERO ELIMINAMOS TIMERS YA EXISTENTES
        if (_state.lockTimer) clearInterval(_state.lockTimer);

        _state.lockSeconds = LOCK_SECS;
        _notify('lock:started', { seconds: LOCK_SECS });

        // MANDAMOS A setInterval AL TASK QUEUE PARA QUE NO FRENE EL CALL STACK
        _state.lockTimer = setInterval(() => {
            _state.lockSeconds--;
            _notify('lock:tick', { seconds: _state.lockSeconds });

            if (_state.lockSeconds <= 0) {
                clearInterval(_state.lockTimer);
                _state.lockTimer = null;
                _releaseAll();
            }
        }, 1000);
    }

    function _stopLockTimer() {
        if (_state.lockTimer) {
            clearInterval(_state.lockTimer);
            _state.lockTimer = null;
        }
        _state.lockSeconds = 0;
    }

    function _releaseAll() {
        _state.selected.forEach(id => {
            _state.seats[id].status = 'free';
        });
        _state.selected.clear();
        _notify('lock:expired');
        _notify('state:changed', getState())
    }


    // MUTACIONES PUBLICAS QUE PUEDEN SER LLAMADAS POR OTROS COMPONENTES

    function toggleSeats(id) {
        const seat = _state.seats[id];
        if(!seat || seat.status === 'taken') return; // ASI EVITAMOS TOMAR ASIENTOS YA TOMADOS O MANDAR REQUESTS VACIOS

        if(_state.selected.has(id)) {
            _state.selected.delete(id);
            _notify('seat:deselected', { id });
        } else {
            _state.selected.add(id);
            _notify('seat:selected', { id });
        }

        // RESETEAMOS EL TIMER CADA VEZ QUE SELECCIONAMOS UN ASIENTO
        if(_state.selected.size > 0) {
            _startLockTimer();
        } else {
            _stopLockTimer();
            _notify('lock:cleared', {})
        }

        _notify('state:changed', getState());
    }

    function confirmBooking() {
        if (_state.selected.size === 0) return;

        _stopLockTimer();

        const confirmed = [..._state.selected];
        confirmed.forEach(id => {
            _state.seats[id].status = 'taken';
        })

        _state.selected.clear();

        _notify('booking:confirmed', { seats: confirmed });
        _notify('state:changed', getState());
    }

    function clearSelection() {
        _stopLockTimer();
        _state.selected.clear();
        _notify('lock:cleared', {});
        _notify('state:changed', getState());
    }

    //ASYNC (AQUI MANEJARIAMOS UNA API)

    async function loadSeatsFromAPI(url) {
        _notify('loading:started', {});
        try {
            const response = await fetch(url);
            if (!response) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();

            data.seats.forEach(seat => {
                _state.seats[seat.id] = seat;
            });

            _notify('loading:completed', {});
            _notify('state:changed', getState());
        } catch (err) {
            _notify('loading:failed', { message: err.message });
        }
    }


    // INICIALIZAMOS
    _buildSeats();

    return {
        subscribe,
        getState,        
        toggleSeats,
        confirmBooking,
        clearSelection,
        loadSeatsFromAPI,
    }
})()
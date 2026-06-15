class FlipDigit {
    constructor(container, initialValue = '0') {
        this.container = container;
        this.currentValue = initialValue;
        this.createDOM();
        this.setValue(initialValue, true);
    }

    createDOM() {
        // Versión super simple: solo un número completo
        this.container.innerHTML = `
            <div class="flip-digit">
                <div class="digit-card">
                    <span class="digit-number">${this.currentValue}</span>
                </div>
            </div>
        `;
        
        this.digitNumber = this.container.querySelector('.digit-number');
    }

    setValue(value, immediate = false) {
        if (value === this.currentValue && !immediate) return;
        
        this.currentValue = value;
        this.digitNumber.textContent = value;
    }
}

class FlipGroup {
    constructor(container, digitCount = 2) {
        this.container = container;
        this.digits = [];
        this.createDigits(digitCount);
    }

    createDigits(count) {
        this.container.innerHTML = '';
        for (let i = 0; i < count; i++) {
            const digitWrapper = document.createElement('div');
            digitWrapper.className = 'digit-wrapper';
            this.container.appendChild(digitWrapper);
            this.digits.push(new FlipDigit(digitWrapper, '0'));
        }
    }

    setValue(value) {
        const strValue = String(value).padStart(this.digits.length, '0');
        this.digits.forEach((digit, index) => {
            digit.setValue(strValue[index]);
        });
    }
}

class ModeSelector {
    constructor(container, onModeChange) {
        this.container = container;
        this.onModeChange = onModeChange;
        this.currentMode = 'clock';
        this.init();
    }

    init() {
        this.buttons = this.container.querySelectorAll('.mode-btn');
        this.buttons.forEach(btn => {
            btn.addEventListener('click', () => this.setMode(btn.dataset.mode));
        });
    }

    setMode(mode) {
        if (mode === this.currentMode) return;
        
        this.currentMode = mode;
        this.buttons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });
        
        if (this.onModeChange) {
            this.onModeChange(mode);
        }
    }
}

class ClockView {
    constructor(container) {
        this.container = container;
        this.display = container.querySelector('#clock-display');
        this.intervalId = null;
        this.init();
    }

    init() {
        this.createDisplay();
        this.start();
    }

    createDisplay() {
        this.display.innerHTML = `
            <div class="digit-group" id="clock-hours"></div>
            <div class="colon"><span></span><span></span></div>
            <div class="digit-group" id="clock-minutes"></div>
            <div class="colon"><span></span><span></span></div>
            <div class="digit-group" id="clock-seconds"></div>
        `;
        
        this.hoursGroup = new FlipGroup(this.display.querySelector('#clock-hours'), 2);
        this.minutesGroup = new FlipGroup(this.display.querySelector('#clock-minutes'), 2);
        this.secondsGroup = new FlipGroup(this.display.querySelector('#clock-seconds'), 2);
    }

    start() {
        this.updateTime();
        this.intervalId = setInterval(() => this.updateTime(), 1000);
    }

    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    updateTime() {
        const now = new Date();
        this.hoursGroup.setValue(now.getHours());
        this.minutesGroup.setValue(now.getMinutes());
        this.secondsGroup.setValue(now.getSeconds());
    }
}

class StopwatchView {
    constructor(container) {
        this.container = container;
        this.display = container.querySelector('#stopwatch-display');
        this.msDisplay = container.querySelector('#ms-display');
        this.isRunning = false;
        this.elapsedTime = 0;
        this.startTime = 0;
        this.intervalId = null;
        this.init();
    }

    init() {
        this.createDisplay();
        this.bindEvents();
    }

    createDisplay() {
        this.display.innerHTML = `
            <div class="digit-group" id="sw-hours"></div>
            <div class="colon"><span></span><span></span></div>
            <div class="digit-group" id="sw-minutes"></div>
            <div class="colon"><span></span><span></span></div>
            <div class="digit-group" id="sw-seconds"></div>
        `;
        
        this.hoursGroup = new FlipGroup(this.display.querySelector('#sw-hours'), 2);
        this.minutesGroup = new FlipGroup(this.display.querySelector('#sw-minutes'), 2);
        this.secondsGroup = new FlipGroup(this.display.querySelector('#sw-seconds'), 2);
    }

    bindEvents() {
        this.container.querySelector('#sw-start').addEventListener('click', () => this.start());
        this.container.querySelector('#sw-pause').addEventListener('click', () => this.pause());
        this.container.querySelector('#sw-reset').addEventListener('click', () => this.reset());
    }

    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.startTime = Date.now() - this.elapsedTime;
        
        this.intervalId = setInterval(() => {
            this.elapsedTime = Date.now() - this.startTime;
            this.updateDisplay();
        }, 10);
    }

    pause() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    reset() {
        this.pause();
        this.elapsedTime = 0;
        this.updateDisplay(true);
    }

    updateDisplay(immediate = false) {
        const totalSeconds = Math.floor(this.elapsedTime / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        const ms = Math.floor((this.elapsedTime % 1000) / 10);

        this.hoursGroup.setValue(hours);
        this.minutesGroup.setValue(minutes);
        this.secondsGroup.setValue(seconds);
        
        this.msDisplay.textContent = String(ms).padStart(2, '0');
    }
}

class TimerView {
    constructor(container) {
        this.container = container;
        this.setup = container.querySelector('#timer-setup');
        this.display = container.querySelector('#timer-display');
        this.isRunning = false;
        this.remainingTime = 0;
        this.endTime = 0;
        this.intervalId = null;
        this.init();
    }

    init() {
        this.createDisplay();
        this.bindEvents();
        this.reset();
    }

    createDisplay() {
        this.display.innerHTML = `
            <div class="digit-group" id="timer-hours"></div>
            <div class="colon"><span></span><span></span></div>
            <div class="digit-group" id="timer-minutes"></div>
            <div class="colon"><span></span><span></span></div>
            <div class="digit-group" id="timer-seconds"></div>
        `;
        
        this.hoursGroup = new FlipGroup(this.display.querySelector('#timer-hours'), 2);
        this.minutesGroup = new FlipGroup(this.display.querySelector('#timer-minutes'), 2);
        this.secondsGroup = new FlipGroup(this.display.querySelector('#timer-seconds'), 2);
    }

    bindEvents() {
        this.container.querySelector('#timer-start').addEventListener('click', () => this.start());
        this.container.querySelector('#timer-pause').addEventListener('click', () => this.pause());
        this.container.querySelector('#timer-reset').addEventListener('click', () => this.reset());
    }

    getSetupTime() {
        const hours = parseInt(this.container.querySelector('#timer-hours').value) || 0;
        const minutes = parseInt(this.container.querySelector('#timer-minutes').value) || 0;
        const seconds = parseInt(this.container.querySelector('#timer-seconds').value) || 0;
        return (hours * 3600 + minutes * 60 + seconds) * 1000;
    }

    start() {
        if (this.isRunning) return;
        
        const setupTime = this.getSetupTime();
        if (setupTime === 0 && this.remainingTime === 0) return;
        
        if (this.remainingTime === 0) {
            this.remainingTime = setupTime;
        }

        this.isRunning = true;
        this.endTime = Date.now() + this.remainingTime;
        this.setup.style.display = 'none';
        
        this.intervalId = setInterval(() => {
            this.remainingTime = Math.max(0, this.endTime - Date.now());
            
            if (this.remainingTime === 0) {
                this.complete();
            } else {
                this.updateDisplay();
            }
        }, 100);
    }

    pause() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    reset() {
        this.pause();
        this.remainingTime = 0;
        this.setup.style.display = 'flex';
        this.updateDisplay(true);
        this.display.classList.remove('timer-complete');
    }

    complete() {
        this.pause();
        this.display.classList.add('timer-complete');
        this.updateDisplay();
    }

    updateDisplay(immediate = false) {
        const totalSeconds = Math.floor(this.remainingTime / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        this.hoursGroup.setValue(hours);
        this.minutesGroup.setValue(minutes);
        this.secondsGroup.setValue(seconds);
    }
}

class TimeApp {
    constructor() {
        this.currentMode = 'clock';
        this.views = {};
        this.init();
    }

    init() {
        this.modeSelector = new ModeSelector(
            document.querySelector('.mode-selector'),
            (mode) => this.switchMode(mode)
        );

        this.views = {
            clock: new ClockView(document.querySelector('#clock-view')),
            stopwatch: new StopwatchView(document.querySelector('#stopwatch-view')),
            timer: new TimerView(document.querySelector('#timer-view'))
        };

        this.switchMode('clock');
    }

    switchMode(mode) {
        if (this.currentMode === mode) return;
        
        if (this.currentMode === 'clock') this.views.clock.stop();
        if (this.currentMode === 'stopwatch') this.views.stopwatch.pause();
        if (this.currentMode === 'timer') this.views.timer.pause();

        this.currentMode = mode;

        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        document.querySelector(`#${mode}-view`).classList.add('active');

        if (mode === 'clock') {
            this.views.clock.start();
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TimeApp();
});

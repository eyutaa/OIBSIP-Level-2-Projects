
// Get HTML elements
const currentOperand = document.getElementById("current-operand");
const previousOperand = document.getElementById("previous-operand");
const historyList = document.getElementById("history-list");

const buttons = document.querySelectorAll(".key");
const themeToggle = document.getElementById("theme-toggle");
const copyButton = document.getElementById("copy-result");
const clearHistoryButton = document.getElementById("clear-history");

// Calculator variables
let currentValue = "0";
let previousValue = "";
let operator = null;
let shouldResetScreen = false;

// Load saved history
let history = JSON.parse(localStorage.getItem("calculatorHistory")) || [];

// Update calculator display
function updateDisplay() {
    currentOperand.textContent = currentValue;
}

// Add numbers
function appendNumber(number) {

    if (currentValue === "Error") {
        currentValue = "0";
    }

    if (shouldResetScreen) {
        currentValue = "0";
        shouldResetScreen = false;
    }

    if (number === "." && currentValue.includes(".")) {
        return;
    }

    if (number === "." && currentValue === "0") {
        currentValue = "0.";
    } else if (currentValue === "0" && number !== ".") {
        currentValue = number;
    } else {
        currentValue += number;
    }

    updateDisplay();
}

// Choose operator
function chooseOperator(selectedOperator) {

    if (currentValue === "Error") return;

    if (operator !== null && !shouldResetScreen) {
        calculate();
    }

    previousValue = currentValue;
    operator = selectedOperator;

    previousOperand.textContent =
        `${previousValue} ${operator}`;

    shouldResetScreen = true;
}

// Perform calculation
function calculate() {

    if (operator === null || shouldResetScreen) {
        return;
    }

    const first = Number(previousValue);
    const second = Number(currentValue);

    let result;

    switch (operator) {

        case "+":
            result = first + second;
            break;

        case "-":
            result = first - second;
            break;

        case "*":
            result = first * second;
            break;

        case "/":

            if (second === 0) {
                currentValue = "Error";
                updateDisplay();

                previousOperand.textContent =
                    "Cannot divide by zero";

                operator = null;
                previousValue = "";
                shouldResetScreen = true;

                return;
            }

            result = first / second;
            break;
    }

    if (!Number.isFinite(result)) {
        currentValue = "Error";
        updateDisplay();
        operator = null;
        previousValue = "";
        shouldResetScreen = true;
        return;
    }

    // Avoid unnecessary decimal precision
    result = Number(result.toPrecision(12));

    // Save calculation to history
    const calculation =
        `${first} ${operator} ${second} = ${result}`;

    addToHistory(calculation);

    // Update display
    currentValue = String(result);

    previousOperand.textContent =
        `${first} ${operator} ${second} =`;

    operator = null;
    previousValue = "";
    shouldResetScreen = true;

    updateDisplay();
}

// Clear calculator
function clearCalculator() {

    currentValue = "0";
    previousValue = "";
    operator = null;

    previousOperand.textContent = "";

    shouldResetScreen = false;

    updateDisplay();
}

// Delete last digit
function deleteNumber() {

    if (shouldResetScreen || currentValue === "Error") {
        currentValue = "0";
        shouldResetScreen = false;
    } else {
        currentValue =
            currentValue.slice(0, -1) || "0";
    }

    updateDisplay();
}

// Percentage calculation
function calculatePercentage() {

    if (currentValue === "Error") return;

    currentValue = String(
        Number(currentValue) / 100
    );

    updateDisplay();
}

// Add calculation to history
function addToHistory(calculation) {

    history.unshift(calculation);

    // Keep only the latest 10 calculations
    history = history.slice(0, 10);

    localStorage.setItem(
        "calculatorHistory",
        JSON.stringify(history)
    );

    displayHistory();
}

// Display calculation history
function displayHistory() {

    historyList.innerHTML = "";

    if (history.length === 0) {

        const emptyMessage = document.createElement("li");

        emptyMessage.textContent = "No calculations yet";
        emptyMessage.className = "empty-history";

        historyList.appendChild(emptyMessage);

        return;
    }

    history.forEach(item => {

        const listItem = document.createElement("li");

        listItem.textContent = item;

        historyList.appendChild(listItem);
    });
}

// Clear history
function clearHistory() {

    history = [];

    localStorage.removeItem("calculatorHistory");

    displayHistory();
}

// Toggle light and dark themes
themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("light-theme");

    const isLight =
        document.body.classList.contains("light-theme");

    themeToggle.textContent = isLight ? "☾" : "☀";

    localStorage.setItem(
        "calculatorTheme",
        isLight ? "light" : "dark"
    );
});

// Load saved theme
const savedTheme = localStorage.getItem("calculatorTheme");

if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    themeToggle.textContent = "☾";
}

// Copy result
copyButton.addEventListener("click", async () => {

    if (currentValue === "Error") return;

    try {
        await navigator.clipboard.writeText(currentValue);

        copyButton.textContent = "Copied!";

        setTimeout(() => {
            copyButton.textContent = "Copy Result";
        }, 1500);

    } catch (error) {
        copyButton.textContent = "Copy unavailable";
    }
});

// Clear history button
clearHistoryButton.addEventListener("click", clearHistory);

// Calculator button events
buttons.forEach(button => {

    button.addEventListener("click", () => {

        const number = button.dataset.number;
        const selectedOperator = button.dataset.operator;
        const action = button.dataset.action;

        if (number !== undefined) {

            if (currentValue === "Error") {
                clearCalculator();
            }

            appendNumber(number);
        }

        if (selectedOperator) {
            chooseOperator(selectedOperator);
        }

        if (action === "clear") {
            clearCalculator();
        }

        if (action === "delete") {
            deleteNumber();
        }

        if (action === "percent") {
            calculatePercentage();
        }

        if (action === "calculate") {
            calculate();
        }
    });
});

// Keyboard support
document.addEventListener("keydown", (event) => {

    const key = event.key;

    if (key >= "0" && key <= "9" || key === ".") {

        if (currentValue === "Error") {
            clearCalculator();
        }

        appendNumber(key);
    }

    else if (["+", "-", "*", "/"].includes(key)) {

        if (currentValue !== "Error") {
            chooseOperator(key);
        }
    }

    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    }

    else if (key === "Backspace" || key === "Delete") {
        event.preventDefault();
        deleteNumber();
    }

    else if (key === "Escape") {
        clearCalculator();
    }

    else if (key === "%") {
        calculatePercentage();
    }
});

// Initial setup
updateDisplay();
displayHistory();


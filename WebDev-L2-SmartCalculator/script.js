
/* =========================================
   ADVANCED SCIENTIFIC CALCULATOR
   SMART MATH SUITE
========================================= */

// =========================================
// 1. HTML ELEMENTS
// =========================================

const currentOperand = document.getElementById("current-operand");
const previousOperand = document.getElementById("previous-operand");
const historyList = document.getElementById("history-list");

const buttons = document.querySelectorAll(".key");

const themeToggle = document.getElementById("theme-toggle");
const copyButton = document.getElementById("copy-result");
const clearHistoryButton = document.getElementById("clear-history");

const angleToggle = document.getElementById("angle-toggle");
const angleIndicator = document.getElementById("angle-indicator");

const accessibilityToggle = document.getElementById("accessibility-toggle");
const largeTextToggle = document.getElementById("large-text-toggle");

// =========================================
// 2. CALCULATOR VARIABLES
// =========================================

let currentValue = "0";
let shouldResetScreen = false;

let angleMode = "DEG";
let memoryValue = 0;

let history = [];

try {
    history = JSON.parse(
        localStorage.getItem("calculatorHistory")
    ) || [];

    if (!Array.isArray(history)) {
        history = [];
    }
} catch {
    history = [];
}

// =========================================
// 3. DISPLAY
// =========================================

function updateDisplay() {
    currentOperand.textContent = currentValue;
}

function formatNumber(number) {

    if (!Number.isFinite(number)) {
        throw new Error("Invalid mathematical result");
    }

    return String(Number(number.toPrecision(12)));
}

// =========================================
// 4. MATHEMATICAL EXPRESSION TOKENIZER
// =========================================

function tokenize(expression) {

    const tokens = [];

    const pattern =
        /\s*(?:(\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|([a-zA-Z]+)|([()+\-*/^!,]))/gy;

    let position = 0;

    while (position < expression.length) {

        pattern.lastIndex = position;

        const match = pattern.exec(expression);

        if (!match) {
            throw new Error("Invalid expression");
        }

        position = pattern.lastIndex;

        if (match[1] !== undefined) {

            tokens.push({
                type: "number",
                value: Number(match[0].trim())
            });

        } else if (match[2] !== undefined) {

            tokens.push({
                type: "identifier",
                value: match[2].toLowerCase()
            });

        } else {

            tokens.push({
                type: "symbol",
                value: match[3]
            });
        }
    }

    return tokens;
}

// =========================================
// 5. SCIENTIFIC MATHEMATICAL FUNCTIONS
// =========================================

function factorial(number) {

    if (
        !Number.isInteger(number) ||
        number < 0 ||
        number > 170
    ) {
        throw new Error(
            "Factorial requires an integer from 0 to 170"
        );
    }

    let result = 1;

    for (let i = 2; i <= number; i++) {
        result *= i;
    }

    return result;
}

function degreesToRadians(number) {
    return number * Math.PI / 180;
}

function radiansToDegrees(number) {
    return number * 180 / Math.PI;
}

function applyScientificFunction(name, value) {

    let result;

    switch (name) {

        case "sin":
            result = Math.sin(
                angleMode === "DEG"
                    ? degreesToRadians(value)
                    : value
            );
            break;

        case "cos":
            result = Math.cos(
                angleMode === "DEG"
                    ? degreesToRadians(value)
                    : value
            );
            break;

        case "tan": {

            const angle = angleMode === "DEG"
                ? degreesToRadians(value)
                : value;

            if (Math.abs(Math.cos(angle)) < 1e-12) {
                throw new Error(
                    "Tangent is undefined at this angle"
                );
            }

            result = Math.tan(angle);
            break;
        }

        case "asin":

            if (value < -1 || value > 1) {
                throw new Error(
                    "asin accepts values from -1 to 1"
                );
            }

            result = Math.asin(value);

            if (angleMode === "DEG") {
                result = radiansToDegrees(result);
            }

            break;

        case "acos":

            if (value < -1 || value > 1) {
                throw new Error(
                    "acos accepts values from -1 to 1"
                );
            }

            result = Math.acos(value);

            if (angleMode === "DEG") {
                result = radiansToDegrees(result);
            }

            break;

        case "atan":

            result = Math.atan(value);

            if (angleMode === "DEG") {
                result = radiansToDegrees(result);
            }

            break;

        case "sqrt":

            if (value < 0) {
                throw new Error(
                    "Cannot calculate square root of a negative number"
                );
            }

            result = Math.sqrt(value);
            break;

        case "log":

            if (value <= 0) {
                throw new Error(
                    "Logarithm requires a positive number"
                );
            }

            result = Math.log10(value);
            break;

        case "ln":

            if (value <= 0) {
                throw new Error(
                    "Natural logarithm requires a positive number"
                );
            }

            result = Math.log(value);
            break;

        case "abs":
            result = Math.abs(value);
            break;

        case "square":
            result = value ** 2;
            break;

        case "reciprocal":

            if (value === 0) {
                throw new Error("Cannot divide by zero");
            }

            result = 1 / value;
            break;

        case "exp":
            result = Math.exp(value);
            break;

        case "ten-power":
            result = 10 ** value;
            break;

        case "factorial":
            result = factorial(value);
            break;

        default:
            throw new Error("Unknown mathematical function");
    }

    if (!Number.isFinite(result)) {
        throw new Error(
            "Result is outside the supported range"
        );
    }

    return result;
}

// =========================================
// 6. SAFE EXPRESSION PARSER
// =========================================

function evaluateExpression(expression) {

    const tokens = tokenize(expression);

    let position = 0;

    function peek() {
        return tokens[position];
    }

    function consume() {
        return tokens[position++];
    }

    function match(value) {

        if (peek()?.value === value) {
            consume();
            return true;
        }

        return false;
    }

    function parsePrimary() {

        const token = consume();

        if (!token) {
            throw new Error("Incomplete expression");
        }

        if (token.type === "number") {
            return token.value;
        }

        if (token.value === "(") {

            const result = parseExpression();

            if (!match(")")) {
                throw new Error(
                    "Missing closing parenthesis"
                );
            }

            return result;
        }

        if (token.type === "identifier") {

            const name = token.value;

            if (name === "pi") {
                return Math.PI;
            }

            if (name === "e") {
                return Math.E;
            }

            if (!match("(")) {
                throw new Error(
                    "Function requires parentheses"
                );
            }

            const argument = parseExpression();

            if (!match(")")) {
                throw new Error(
                    "Missing closing parenthesis"
                );
            }

            return applyScientificFunction(
                name,
                argument
            );
        }

        throw new Error(
            "Invalid mathematical expression"
        );
    }

    function parsePostfix() {

        let value = parsePrimary();

        while (match("!")) {
            value = factorial(value);
        }

        return value;
    }

    function parsePower() {

        let value = parsePostfix();

        if (match("^")) {

            const exponent = parseUnary();

            value = value ** exponent;
        }

        return value;
    }

    function parseUnary() {

        if (match("+")) {
            return parseUnary();
        }

        if (match("-")) {
            return -parseUnary();
        }

        return parsePower();
    }

    function parseTerm() {

        let value = parseUnary();

        while (true) {

            if (match("*")) {
                value *= parseUnary();
            }

            else if (match("/")) {

                const divisor = parseUnary();

                if (divisor === 0) {
                    throw new Error(
                        "Cannot divide by zero"
                    );
                }

                value /= divisor;
            }

            else {
                break;
            }
        }

        return value;
    }

    function parseExpression() {

        let value = parseTerm();

        while (true) {

            if (match("+")) {
                value += parseTerm();
            }

            else if (match("-")) {
                value -= parseTerm();
            }

            else {
                break;
            }
        }

        return value;
    }

    if (tokens.length === 0) {
        throw new Error(
            "Enter a calculation first"
        );
    }

    const result = parseExpression();

    if (position !== tokens.length) {
        throw new Error(
            "Invalid or incomplete expression"
        );
    }

    if (!Number.isFinite(result)) {
        throw new Error(
            "Invalid mathematical result"
        );
    }

    return result;
}

// =========================================
// 7. INPUT HELPERS
// =========================================

function prepareNewInput() {

    if (currentValue === "Error") {
        currentValue = "0";
    }

    if (shouldResetScreen) {

        currentValue = "0";
        shouldResetScreen = false;
        previousOperand.textContent = "";
    }
}

function appendNumber(number) {

    prepareNewInput();

    const lastCharacter = currentValue.slice(-1);

    if (
        lastCharacter === ")" ||
        /[a-zA-Z]/.test(lastCharacter)
    ) {
        currentValue += "*";
    }

    if (number === ".") {

        const lastNumber = currentValue.match(
            /(?:^|[+\-*/^(])(\d*\.?\d*)$/
        );

        if (
            lastNumber &&
            lastNumber[1].includes(".")
        ) {
            return;
        }

        if (
            currentValue === "0" ||
            /[+\-*/^(]$/.test(currentValue)
        ) {
            currentValue += "0";
        }

        currentValue += ".";

    } else if (currentValue === "0") {

        currentValue = number;

    } else {

        currentValue += number;
    }

    updateDisplay();
}

function appendOperator(selectedOperator) {

    if (currentValue === "Error") return;

    if (shouldResetScreen) {
        shouldResetScreen = false;
    }

    if (/[+\-*/^]$/.test(currentValue)) {

        if (
            selectedOperator === "-" &&
            currentValue.slice(-1) !== "-"
        ) {
            currentValue += selectedOperator;

        } else {

            currentValue =
                currentValue.slice(0, -1) +
                selectedOperator;
        }

    } else if (/[.(]$/.test(currentValue)) {

        if (selectedOperator === "-") {
            currentValue += selectedOperator;
        } else {
            return;
        }

    } else {

        currentValue += selectedOperator;
    }

    updateDisplay();
}

function appendInsert(value) {

    prepareNewInput();

    if (value === "(") {

        if (
            /\d$/.test(currentValue) ||
            currentValue.endsWith(")") ||
            /[a-zA-Z]$/.test(currentValue)
        ) {
            currentValue += "*";
        }
    }

    if (value === ")") {

        const openCount =
            (currentValue.match(/\(/g) || []).length;

        const closeCount =
            (currentValue.match(/\)/g) || []).length;

        if (openCount <= closeCount) {
            return;
        }

        if (/[+\-*/^(]$/.test(currentValue)) {
            return;
        }
    }

    currentValue += value;

    updateDisplay();
}

function appendConstant(name) {

    prepareNewInput();

    if (
        /\d$/.test(currentValue) ||
        currentValue.endsWith(")") ||
        /[a-zA-Z]$/.test(currentValue)
    ) {
        currentValue += "*";
    }

    currentValue += name;

    updateDisplay();
}

// =========================================
// 8. SCIENTIFIC BUTTON ACTIONS
// =========================================

function applyScientificButton(name) {

    if (currentValue === "Error") return;

    const supportedFunctions = [
        "sin", "cos", "tan",
        "asin", "acos", "atan",
        "sqrt", "log", "ln",
        "factorial", "abs"
    ];

    if (
        !supportedFunctions.includes(name) &&
        ![
            "square",
            "reciprocal",
            "exp",
            "ten-power"
        ].includes(name)
    ) {
        return;
    }

    if (name === "factorial") {

        if (shouldResetScreen) {
            shouldResetScreen = false;
        }

        if (/[+\-*/^(]$/.test(currentValue)) return;

        currentValue += "!";

    } else if (name === "square") {

        if (shouldResetScreen) {
            shouldResetScreen = false;
        }

        if (/[+\-*/^(]$/.test(currentValue)) return;

        currentValue += "^2";

    } else if (name === "reciprocal") {

        currentValue = `1/(${currentValue})`;
        shouldResetScreen = false;

    } else if (name === "exp") {

        currentValue = `e^(${currentValue})`;
        shouldResetScreen = false;

    } else if (name === "ten-power") {

        currentValue = `10^(${currentValue})`;
        shouldResetScreen = false;

    } else {

        if (
            shouldResetScreen ||
            currentValue === "0"
        ) {

            currentValue = `${name}(`;
            shouldResetScreen = false;

        } else {

            if (
                /\d$/.test(currentValue) ||
                currentValue.endsWith(")") ||
                /[a-zA-Z]$/.test(currentValue)
            ) {
                currentValue += "*";
            }

            currentValue += `${name}(`;
            shouldResetScreen = false;
        }
    }

    updateDisplay();
}

// =========================================
// 9. CALCULATE
// =========================================

function calculate() {

    if (currentValue === "Error") return;

    const expression = currentValue;

    try {

        const result = evaluateExpression(expression);

        const formattedResult = formatNumber(result);

        addToHistory(
            `${expression} = ${formattedResult}`
        );

        previousOperand.textContent =
            `${expression} =`;

        currentValue = formattedResult;

        shouldResetScreen = true;

        updateDisplay();

    } catch (error) {

        currentValue = "Error";

        previousOperand.textContent =
            error.message || "Invalid calculation";

        shouldResetScreen = true;

        updateDisplay();
    }
}

// =========================================
// 10. CLEAR AND DELETE
// =========================================

function clearCalculator() {

    currentValue = "0";

    shouldResetScreen = false;

    previousOperand.textContent = "";

    updateDisplay();
}

function deleteNumber() {

    if (
        shouldResetScreen ||
        currentValue === "Error"
    ) {
        clearCalculator();
        return;
    }

    currentValue =
        currentValue.slice(0, -1) || "0";

    updateDisplay();
}

// =========================================
// 11. PERCENTAGE
// =========================================

function calculatePercentage() {

    if (currentValue === "Error") return;

    try {

        const result =
            evaluateExpression(currentValue) / 100;

        currentValue = formatNumber(result);

        previousOperand.textContent =
            "Percentage result";

        shouldResetScreen = true;

        updateDisplay();

    } catch (error) {

        previousOperand.textContent =
            error.message;
    }
}

// =========================================
// 12. MEMORY FUNCTIONS
// =========================================

function getCurrentResult() {

    if (currentValue === "Error") {
        throw new Error(
            "No valid result available"
        );
    }

    return evaluateExpression(currentValue);
}

function handleMemory(action) {

    try {

        switch (action) {

            case "clear":
                memoryValue = 0;
                break;

            case "recall":

                currentValue = formatNumber(memoryValue);

                shouldResetScreen = true;

                updateDisplay();
                break;

            case "add":

                memoryValue += getCurrentResult();
                break;

            case "subtract":

                memoryValue -= getCurrentResult();
                break;
        }

    } catch (error) {

        previousOperand.textContent =
            error.message;
    }
}

// =========================================
// 13. HISTORY
// =========================================

function addToHistory(calculation) {

    history.unshift(calculation);

    history = history.slice(0, 20);

    try {

        localStorage.setItem(
            "calculatorHistory",
            JSON.stringify(history)
        );

    } catch (error) {

        console.warn(
            "Could not save history",
            error
        );
    }

    displayHistory();
}

function displayHistory() {

    historyList.innerHTML = "";

    if (history.length === 0) {

        const emptyMessage =
            document.createElement("li");

        emptyMessage.textContent =
            "No calculations yet";

        emptyMessage.className =
            "empty-history";

        historyList.appendChild(emptyMessage);

        return;
    }

    history.forEach(item => {

        const listItem =
            document.createElement("li");

        listItem.textContent = item;

        listItem.tabIndex = 0;

        listItem.setAttribute(
            "role",
            "button"
        );

        listItem.setAttribute(
            "aria-label",
            `Reuse calculation: ${item}`
        );

        listItem.title =
            "Click to reuse this calculation";

        function reuseCalculation() {

            const parts = item.split(" = ");

            currentValue = parts[0];

            shouldResetScreen = false;

            updateDisplay();

            previousOperand.textContent =
                "Reused calculation";
        }

        listItem.addEventListener(
            "click",
            reuseCalculation
        );

        listItem.addEventListener(
            "keydown",
            event => {

                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {
                    event.preventDefault();
                    reuseCalculation();
                }
            }
        );

        historyList.appendChild(listItem);
    });
}

function clearHistory() {

    history = [];

    localStorage.removeItem(
        "calculatorHistory"
    );

    displayHistory();
}

// =========================================
// 14. THEME
// =========================================

function updateThemeIcon() {

    const isLight =
        document.body.classList.contains(
            "light-theme"
        );

    themeToggle.textContent =
        isLight ? "☾" : "☀";
}

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle(
        "light-theme"
    );

    const isLight =
        document.body.classList.contains(
            "light-theme"
        );

    localStorage.setItem(
        "calculatorTheme",
        isLight ? "light" : "dark"
    );

    updateThemeIcon();
});

const savedTheme =
    localStorage.getItem("calculatorTheme");

if (savedTheme === "light") {
    document.body.classList.add("light-theme");
}

updateThemeIcon();

// =========================================
// 15. ANGLE MODE
// =========================================

function updateAngleMode() {

    angleToggle.textContent = angleMode;

    angleIndicator.textContent = angleMode;

    angleToggle.setAttribute(
        "aria-label",
        `Current angle mode ${angleMode}. Switch angle mode`
    );
}

angleToggle.addEventListener("click", () => {

    angleMode =
        angleMode === "DEG" ? "RAD" : "DEG";

    updateAngleMode();
});

updateAngleMode();

// =========================================
// 16. ACCESSIBILITY
// =========================================

accessibilityToggle.addEventListener(
    "click",
    () => {

        document.body.classList.toggle(
            "high-contrast"
        );

        const enabled =
            document.body.classList.contains(
                "high-contrast"
            );

        accessibilityToggle.setAttribute(
            "aria-pressed",
            String(enabled)
        );
    }
);

largeTextToggle.addEventListener(
    "click",
    () => {

        document.body.classList.toggle(
            "large-text"
        );

        const enabled =
            document.body.classList.contains(
                "large-text"
            );

        largeTextToggle.setAttribute(
            "aria-pressed",
            String(enabled)
        );
    }
);

// =========================================
// 17. COPY RESULT
// =========================================

copyButton.addEventListener(
    "click",
    async () => {

        if (currentValue === "Error") return;

        try {

            await navigator.clipboard.writeText(
                currentValue
            );

            copyButton.textContent = "Copied!";

            setTimeout(() => {

                copyButton.textContent =
                    "Copy Result";

            }, 1500);

        } catch {

            copyButton.textContent =
                "Copy unavailable";
        }
    }
);

// =========================================
// 18. BUTTON EVENTS
// =========================================

buttons.forEach(button => {

    button.addEventListener("click", () => {

        const number = button.dataset.number;
        const selectedOperator =
            button.dataset.operator;

        const action = button.dataset.action;

        const insert = button.dataset.insert;
        const constant = button.dataset.constant;

        const scientificFunction =
            button.dataset.function;

        const memoryAction =
            button.dataset.memory;

        if (number !== undefined) {
            appendNumber(number);
        }

        if (selectedOperator) {
            appendOperator(selectedOperator);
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

        if (insert) {
            appendInsert(insert);
        }

        if (constant) {
            appendConstant(constant);
        }

        if (scientificFunction) {
            applyScientificButton(scientificFunction);
        }

        if (memoryAction) {
            handleMemory(memoryAction);
        }
    });
});

// =========================================
// 19. CLEAR HISTORY BUTTON
// =========================================

clearHistoryButton.addEventListener(
    "click",
    clearHistory
);

// =========================================
// 20. KEYBOARD SUPPORT
// =========================================

document.addEventListener("keydown", event => {

    const key = event.key;

    if (/^[0-9.]$/.test(key)) {

        event.preventDefault();

        appendNumber(key);

    } else if (
        ["+", "-", "*", "/", "^"].includes(key)
    ) {

        event.preventDefault();

        appendOperator(key);

    } else if (
        key === "Enter" ||
        key === "="
    ) {

        event.preventDefault();

        calculate();

    } else if (key === "Backspace") {

        event.preventDefault();

        deleteNumber();

    } else if (key === "Escape") {

        clearCalculator();

    } else if (key === "%") {

        event.preventDefault();

        calculatePercentage();

    } else if (
        key === "(" ||
        key === ")"
    ) {

        appendInsert(key);

    } else if (key === "!") {

        applyScientificButton("factorial");
    }
});

// =========================================
// 21. INITIAL SETUP
// =========================================

updateDisplay();

displayHistory();

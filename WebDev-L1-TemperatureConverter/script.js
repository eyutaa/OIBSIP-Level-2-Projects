```javascript
// Temperature Converter

const temperature = document.getElementById("temperature");
const fromUnit = document.getElementById("fromUnit");
const toUnit = document.getElementById("toUnit");

const resultBox = document.getElementById("resultBox");
const resultValue = document.getElementById("resultValue");
const resultDescription = document.getElementById("resultDescription");
const errorMessage = document.getElementById("errorMessage");

const convertButton = document.querySelector(".convert-button");
const swapButton = document.getElementById("swapBtn");
const resetButton = document.getElementById("resetBtn");

// Convert temperature
function convertTemperature() {

    const value = parseFloat(temperature.value);

    errorMessage.textContent = "";
    resultBox.hidden = true;

    if (temperature.value.trim() === "" || isNaN(value)) {
        errorMessage.textContent = "Please enter a temperature.";
        return;
    }

    let celsius;

    // Convert input to Celsius
    if (fromUnit.value === "C") {
        celsius = value;
    } else if (fromUnit.value === "F") {
        celsius = (value - 32) * 5 / 9;
    } else if (fromUnit.value === "K") {
        celsius = value - 273.15;
    }

    if (celsius < -273.15) {
        errorMessage.textContent = "Temperature cannot be below absolute zero.";
        return;
    }

    let answer;

    // Convert Celsius to selected unit
    if (toUnit.value === "C") {
        answer = celsius;
    } else if (toUnit.value === "F") {
        answer = (celsius * 9 / 5) + 32;
    } else if (toUnit.value === "K") {
        answer = celsius + 273.15;
    }

    const symbols = {
        C: "°C",
        F: "°F",
        K: "K"
    };

    answer = Number(answer.toFixed(2));

    resultValue.textContent = answer + " " + symbols[toUnit.value];

    resultDescription.textContent =
        value + " " + symbols[fromUnit.value] +
        " converted to " + symbols[toUnit.value];

    resultBox.hidden = false;
}

// Convert button
convertButton.addEventListener("click", function(event) {
    event.preventDefault();
    convertTemperature();
});

// Swap units
swapButton.addEventListener("click", function() {

    let temporary = fromUnit.value;

    fromUnit.value = toUnit.value;
    toUnit.value = temporary;

    if (temperature.value.trim() !== "") {
        convertTemperature();
    }
});

// Reset button
resetButton.addEventListener("click", function() {

    temperature.value = "";
    fromUnit.value = "C";
    toUnit.value = "F";

    resultBox.hidden = true;
    errorMessage.textContent = "";

});
```
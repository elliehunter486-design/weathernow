
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const weatherCard = document.getElementById("weather-card");
const message = document.getElementById("message");
const searchButton = searchForm.querySelector("button");

// Weather descriptions based on Open-Meteo weather codes
function getWeatherInfo(code) {
    const weatherTypes = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Rain Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    return weatherTypes[code] || ["Unknown Weather", "🌍"];
}

// Search for a city
searchForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        showMessage("Please enter a city name.", true);
        return;
    }

    try {
        searchButton.disabled = true;
        searchButton.textContent = "Searching...";
        weatherCard.hidden = true;
        showMessage("Getting weather information...");

        // Step 1: Find city coordinates
        const geoUrl = new URL(
            "https://geocoding-api.open-meteo.com/v1/search"
        );

        geoUrl.search = new URLSearchParams({
            name: city,
            count: 1,
            language: "en",
            format: "json"
        });

        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for this city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Try another city.");
        }

        const location = geoData.results[0];

        // Step 2: Get weather using city coordinates
        const weatherUrl = new URL(
            "https://api.open-meteo.com/v1/forecast"
        );

        weatherUrl.search = new URLSearchParams({
            latitude: location.latitude,
            longitude: location.longitude,
            current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
            timezone: "auto"
        });

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather information.");
        }

        const weatherData = await weatherResponse.json();

        // Step 3: Display weather information
        displayWeather(location, weatherData);

        showMessage("Weather updated successfully!");

    } catch (error) {
        weatherCard.hidden = true;
        showMessage(error.message || "Something went wrong.", true);

    } finally {
        searchButton.disabled = false;
        searchButton.textContent = "Search";
    }
});

// Display weather information
function displayWeather(location, data) {
    const current = data.current;

    const [description, icon] = getWeatherInfo(
        current.weather_code
    );

    document.getElementById("city-name").textContent =
        location.name + ", " + location.country;

    const weatherIcon = document.getElementById("weather-icon");
    weatherIcon.textContent = icon;
    weatherIcon.setAttribute("aria-label", description);

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m) + "°C";

    document.getElementById("description").textContent =
        description;

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("wind").textContent =
        current.wind_speed_10m + " km/h";

    weatherCard.hidden = false;
}

// Display messages
function showMessage(text, isError = false) {
    message.textContent = text;
    message.className = isError ? "error" : "";
}

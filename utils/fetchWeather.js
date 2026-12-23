
const axios = require("axios");

async function fetchWeather() {
    try {

        // Send request to Open-Meteo API
        const response = await axios.get(
            "https://api.open-meteo.com/v1/forecast",
            {
                params: {
                    latitude: 36.75,
                    longitude: 3.06,
                    current: "temperature_2m,relative_humidity_2m",
                    timezone: "GMT"
                },
                timeout: 15000
            }
        );

        // Extract current weather data
        const current = response.data.current;

        if (
            !current ||
            typeof current.temperature_2m !== "number" ||
            typeof current.relative_humidity_2m !== "number"
        ) {
            throw new Error("Invalid weather data received");
        }

        // Convert API timestamp to JavaScript Date
        const timestamp = new Date(current.time + "Z");

        if (Number.isNaN(timestamp.getTime())) {
            throw new Error("Invalid weather timestamp");
        }

        // Return weather information
        return {
            temperature: current.temperature_2m,
            humidity: current.relative_humidity_2m,
            timestamp: timestamp
        };

    } catch (error) {

        // Display detailed API error information
        if (error.response) {

            console.error("Weather API Error:", {
                status: error.response.status,
                data: error.response.data,
                retryAfter: error.response.headers["retry-after"]
            });

        } else {

            console.error("Weather API Error:", error.message);

        }

        throw error;
    }
}

module.exports = fetchWeather;

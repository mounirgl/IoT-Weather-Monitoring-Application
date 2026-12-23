
// ==========================================
// 1. Import Modules
// ==========================================

require("dotenv").config();

const express = require("express");

const mongoose = require("mongoose");

const path = require("path");

const Reading = require("./models/Reading");

const fetchWeather = require("./utils/fetchWeather");

const readingRoutes = require("./routes/readingRoutes");


// ==========================================
// 2. Initialize Express
// ==========================================

const app = express();


// ==========================================
// 3. Middleware
// ==========================================

app.use(express.json());


// ==========================================
// 4. Serve Frontend
// ==========================================

app.use(
    express.static(path.join(__dirname, "public"))
);


// ==========================================
// 5. Mount API Routes
// ==========================================

app.use("/api", readingRoutes);


// ==========================================
// 6. Automatic Collection Function
// ==========================================

async function fetchAndStore() {

    try {

        // Fetch weather data from Open-Meteo
        const weatherData = await fetchWeather();

        // Store data in MongoDB
        const reading = await Reading.create(weatherData);

        console.log(
            "Automatic reading stored:",
            reading
        );

    } catch (error) {

        console.error(
            "Automatic collection error:",
            error.message
        );

    }

}


// ==========================================
// 7. Start Server and Connect MongoDB
// ==========================================

async function startServer() {

    try {

        // Check MongoDB URI
        if (!process.env.MONGO_URI) {

            throw new Error(
                "MONGO_URI is missing from .env file"
            );

        }

        // Connect to MongoDB Atlas
        await mongoose.connect(
            process.env.MONGO_URI,
            {
                dbName: "WeatherDB",
                serverSelectionTimeoutMS: 10000
            }
        );

        console.log(
            "MongoDB connected successfully"
        );


        // Get Port
        const PORT = process.env.PORT || 3000;


        // Start Express Server
        app.listen(PORT, "0.0.0.0", () => {

            console.log(
                `Server running on port ${PORT}`
            );


            // First automatic collection
            fetchAndStore();


            // Collect data every hour
            setInterval(
                fetchAndStore,
                60 * 60 * 1000
            );

        });

    } catch (error) {

        console.error(
            "MongoDB connection error:",
            error
        );

        process.exit(1);

    }

}


// ==========================================
// 8. Run Application
// ==========================================

startServer();

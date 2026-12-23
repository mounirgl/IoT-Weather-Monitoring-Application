
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const Reading = require("../models/Reading");

const fetchWeather = require("../utils/fetchWeather");


// ==========================================
// 1. POST /api/readings/fetch-now
// Fetch and store a new reading
// ==========================================

router.post("/readings/fetch-now", async (req, res) => {

    try {

        const weatherData = await fetchWeather();

        const reading = await Reading.create(weatherData);

        res.status(201).json({

            message: "New reading stored successfully",

            reading: reading

        });

    } catch (error) {

        console.error("Fetch Now Error:", error.message);

        res.status(500).json({

            message: "Failed to fetch and store weather data",

            error: error.message

        });

    }

});


// ==========================================
// 2. GET /api/readings/current
// Get the latest reading
// ==========================================

router.get("/readings/current", async (req, res) => {

    try {

        const reading = await Reading.findOne()
            .sort({ timestamp: -1 });

        if (!reading) {

            return res.status(404).json({

                message: "No readings found"

            });

        }

        res.json(reading);

    } catch (error) {

        res.status(500).json({

            message: "Failed to get current reading",

            error: error.message

        });

    }

});


// ==========================================
// 3. GET /api/readings/last24
// Get readings from the last 24 hours
// ==========================================

router.get("/readings/last24", async (req, res) => {

    try {

        const last24Hours = new Date(
            Date.now() - 24 * 60 * 60 * 1000
        );

        const readings = await Reading.find({

            timestamp: {

                $gte: last24Hours,

                $lte: new Date()

            }

        }).sort({ timestamp: -1 });

        res.json(readings);

    } catch (error) {

        res.status(500).json({

            message: "Failed to get last 24 hours readings",

            error: error.message

        });

    }

});


// ==========================================
// 4. GET /api/readings
// Get all stored readings
// ==========================================

router.get("/readings", async (req, res) => {

    try {

        const readings = await Reading.find()
            .sort({ timestamp: -1 });

        res.json(readings);

    } catch (error) {

        res.status(500).json({

            message: "Failed to get all readings",

            error: error.message

        });

    }

});


// ==========================================
// 5. DELETE /api/readings/:id
// Delete one reading by ID
// ==========================================

router.delete("/readings/:id", async (req, res) => {

    try {

        const id = req.params.id;

        // Validate MongoDB ID
        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                message: "Invalid reading ID"

            });

        }

        const reading = await Reading.findByIdAndDelete(id);

        if (!reading) {

            return res.status(404).json({

                message: "Reading not found"

            });

        }

        res.json({

            message: "Reading deleted successfully"

        });

    } catch (error) {

        res.status(500).json({

            message: "Failed to delete reading",

            error: error.message

        });

    }

});


// Export Router
module.exports = router;

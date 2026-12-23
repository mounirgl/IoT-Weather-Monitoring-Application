
// ==========================================
// 1. HTML ELEMENTS
// ==========================================

const temperatureElement =
    document.getElementById("temperature");

const humidityElement =
    document.getElementById("humidity");

const readingsTable =
    document.getElementById("readingsTable");

const fetchBtn =
    document.getElementById("fetchBtn");

const message =
    document.getElementById("message");


// API Base URL

const API_URL = "/api/readings";


// ==========================================
// 2. DISPLAY MESSAGES
// ==========================================

function showMessage(text) {

    message.textContent = text;

}


// ==========================================
// 3. API REQUEST HELPER
// ==========================================

async function apiRequest(url, options = {}) {

    const response = await fetch(url, options);

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {

        const error = new Error(
            data.message || data.error || "Request failed"
        );

        error.status = response.status;

        throw error;

    }

    return data;

}


// ==========================================
// 4. GET CURRENT READING
// ==========================================

async function loadCurrent() {

    try {

        const data = await apiRequest(
            `${API_URL}/current`
        );

        temperatureElement.textContent =
            data.temperature + " °C";

        humidityElement.textContent =
            data.humidity + " %";

    } catch (error) {

        temperatureElement.textContent = "-- °C";

        humidityElement.textContent = "-- %";

        if (error.status === 404) {

            showMessage(
                "No readings available. Click Fetch Now."
            );

        } else {

            showMessage(
                "Error loading current reading: " + error.message
            );

        }

    }

}


// ==========================================
// 5. GET LAST 24 HOURS READINGS
// ==========================================

async function loadReadings() {

    try {

        const readings = await apiRequest(
            `${API_URL}/last24`
        );

        // Clear previous table content

        readingsTable.innerHTML = "";


        // Check if readings exist

        if (readings.length === 0) {

            const row = document.createElement("tr");

            const cell = document.createElement("td");

            cell.colSpan = 4;

            cell.textContent = "No readings available.";

            row.appendChild(cell);

            readingsTable.appendChild(row);

            return;

        }


        // Display each reading

        readings.forEach(reading => {

            const row = document.createElement("tr");


            // Temperature

            const temperatureCell =
                document.createElement("td");

            temperatureCell.textContent =
                reading.temperature + " °C";


            // Humidity

            const humidityCell =
                document.createElement("td");

            humidityCell.textContent =
                reading.humidity + " %";


            // Timestamp

            const timestampCell =
                document.createElement("td");

            timestampCell.textContent =
                new Date(reading.timestamp)
                    .toLocaleString("fr-FR");


            // Action

            const actionCell =
                document.createElement("td");

            const deleteButton =
                document.createElement("button");

            deleteButton.textContent = "Delete";

            deleteButton.className = "deleteBtn";

            deleteButton.addEventListener("click", () => {

                deleteReading(reading._id);

            });


            // Add button to cell

            actionCell.appendChild(deleteButton);


            // Add cells to row

            row.appendChild(temperatureCell);

            row.appendChild(humidityCell);

            row.appendChild(timestampCell);

            row.appendChild(actionCell);


            // Add row to table

            readingsTable.appendChild(row);

        });

    } catch (error) {

        showMessage(
            "Error loading readings: " + error.message
        );

    }

}


// ==========================================
// 6. FETCH NOW BUTTON
// ==========================================

fetchBtn.addEventListener("click", async () => {

    try {

        fetchBtn.disabled = true;

        showMessage("Collecting new weather data...");


        const result = await apiRequest(
            `${API_URL}/fetch-now`,
            {
                method: "POST"
            }
        );


        showMessage(result.message);


        // Refresh dashboard

        await refreshDashboard();

    } catch (error) {

        showMessage(
            "Fetch error: " + error.message
        );

    } finally {

        fetchBtn.disabled = false;

    }

});


// ==========================================
// 7. DELETE READING
// ==========================================

async function deleteReading(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this reading?"
    );

    if (!confirmed) {

        return;

    }

    try {

        const result = await apiRequest(
            `${API_URL}/${id}`,
            {
                method: "DELETE"
            }
        );

        showMessage(result.message);

        // Refresh dashboard after deletion

        await refreshDashboard();

    } catch (error) {

        showMessage(
            "Delete error: " + error.message
        );

    }

}


// ==========================================
// 8. REFRESH DASHBOARD
// ==========================================

async function refreshDashboard() {

    await Promise.all([

        loadCurrent(),

        loadReadings()

    ]);

}


// ==========================================
// 9. INITIAL LOADING
// ==========================================

refreshDashboard();

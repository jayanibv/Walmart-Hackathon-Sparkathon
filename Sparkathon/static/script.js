// static/script.js

// Get references to elements from the HTML
const runAnalysisBtn = document.getElementById('runAnalysisBtn');
const numStoresInput = document.getElementById('numStores');
const numSkusInput = document.getElementById('numSkus');
const eventStoreSelect = document.getElementById('eventStore');
const eventSkuSelect = document.getElementById('eventSku');
const triggerLocalEventCheckbox = document.getElementById('triggerLocalEvent');
const triggerRainCheckbox = document.getElementById('triggerRain');
const socialBuzzInput = document.getElementById('socialBuzz');
const socialBuzzValueSpan = document.getElementById('socialBuzzValue');

const recommendationsTableBody = document.querySelector('#recommendationsTable tbody');
const analysisMessage = document.getElementById('analysisMessage');
const noRecommendationsMessage = document.getElementById('noRecommendationsMessage');
const spoilageChartCanvas = document.getElementById('spoilageChart');
const demandChartCanvas = document.getElementById('demandChart');

// References to the summary metric elements
const spoilageSavedSpan = document.getElementById('spoilageSaved');
const revenueBoostSpan = document.getElementById('revenueBoost');
const skusOptimizedSpan = document.getElementById('skusOptimized');
const lifespanIncreaseSpan = document.getElementById('lifespanIncrease');

// Reference to the dashboard content wrapper
const dashboardContentWrapper = document.getElementById('dashboardContentWrapper');


// Global Chart.js instances - Declared ONCE and initialized to null
let spoilageChartInstance = null;
let demandChartInstance = null;

// Function to initialize/reset the dashboard display
function resetDashboardDisplay() {
    // Hide the entire dashboard content area
    dashboardContentWrapper.style.display = 'none';

    // Clear and reset message banner
    analysisMessage.textContent = ''; // Clear any existing message
    analysisMessage.className = 'message-banner'; // Reset to default styling

    // Clear table and hide "no recommendations" message
    recommendationsTableBody.innerHTML = '';
    noRecommendationsMessage.style.display = 'none';

    // Reset metric values to 0/default
    spoilageSavedSpan.textContent = `₹0.00`;
    revenueBoostSpan.textContent = `₹0.00`;
    skusOptimizedSpan.textContent = `0`;
    lifespanIncreaseSpan.textContent = `0 days`;

    // Destroy existing chart instances and hide canvases, show placeholders
    if (spoilageChartInstance) {
        spoilageChartInstance.destroy();
        spoilageChartInstance = null;
    }
    if (demandChartInstance) {
        demandChartInstance.destroy();
        demandChartInstance = null;
    }
    spoilageChartCanvas.style.display = 'none';
    demandChartCanvas.style.display = 'none';
    // Ensure placeholders are visible when charts are hidden (using flex for centering)
    spoilageChartCanvas.parentElement.querySelector('.chart-placeholder').style.display = 'flex';
    demandChartCanvas.parentElement.querySelector('.chart-placeholder').style.display = 'flex';

    // Reset input fields
    numStoresInput.value = '';
    numSkusInput.value = '';

    // Reset dropdowns to default "Select" option
    // It's crucial to clear and re-add the default option
    eventStoreSelect.innerHTML = '<option value="">Select Store</option>';
    eventSkuSelect.innerHTML = '<option value="">Select SKU</option>';

    // Reset social buzz slider and its displayed value
    socialBuzzInput.value = '0.5';
    socialBuzzValueSpan.textContent = '0.5';

    // Uncheck manual event checkboxes
    triggerLocalEventCheckbox.checked = false;
    triggerRainCheckbox.checked = false;
}

// Function to populate dropdowns with store and SKU names
function populateDropdowns(stores, skus) {
    const currentSelectedStore = eventStoreSelect.value;
    const currentSelectedSku = eventSkuSelect.value;

    // Clear existing options, but keep the default "Select Store" / "Select SKU"
    eventStoreSelect.innerHTML = '<option value="">Select Store</option>';
    eventSkuSelect.innerHTML = '<option value="">Select SKU</option>';

    // Populate stores dropdown
    stores.forEach(store => {
        const option = document.createElement('option');
        option.value = store;
        option.textContent = store;
        eventStoreSelect.appendChild(option);
    });

    // Attempt to re-select the previously selected store if it still exists
    if (stores.includes(currentSelectedStore)) {
        eventStoreSelect.value = currentSelectedStore;
    } else {
        eventStoreSelect.value = ''; // Reset if old store is no longer available
    }

    // Populate SKUs dropdown
    skus.forEach(sku => {
        const option = document.createElement('option');
        option.value = sku;
        option.textContent = sku;
        eventSkuSelect.appendChild(option);
    });

    // Attempt to re-select the previously selected SKU if its store is still selected and the SKU exists
    // This logic ensures SKU is only re-selected if relevant to the currently selected store (if any)
    if (eventStoreSelect.value && skus.includes(currentSelectedSku)) {
        eventSkuSelect.value = currentSelectedSku;
    } else {
        eventSkuSelect.value = ''; // Reset if old SKU or its associated store is no longer available
    }
}


// Function to fetch data from the Flask API
async function fetchFreshSyncData() {
    const numStores = parseInt(numStoresInput.value);
    const numSkus = parseInt(numSkusInput.value);

    // Input validation: Ensure number of stores and SKUs are entered
    if (isNaN(numStores) || numStores <= 0 || isNaN(numSkus) || numSkus <= 0) {
        analysisMessage.textContent = 'Please enter valid positive numbers for Stores and SKUs.';
        analysisMessage.className = 'message-banner error';
        dashboardContentWrapper.style.display = 'block'; // Show wrapper just to display the error message
        return; // Stop execution if inputs are invalid
    }

    const manualEvents = {};
    const selectedStore = eventStoreSelect.value;
    const selectedSku = eventSkuSelect.value;

    // Only include manual event data if both a store and SKU are selected
    if (selectedStore && selectedSku) {
        if (!manualEvents[selectedStore]) {
            manualEvents[selectedStore] = {};
        }
        if (!manualEvents[selectedStore][selectedSku]) {
            manualEvents[selectedStore][selectedSku] = {};
        }

        manualEvents[selectedStore][selectedSku]['social_media_buzz'] = parseFloat(socialBuzzInput.value);

        if (triggerLocalEventCheckbox.checked) {
            manualEvents[selectedStore][selectedSku]['is_local_event'] = true;
        }
        if (triggerRainCheckbox.checked) {
            manualEvents[selectedStore][selectedSku]['is_rainy'] = true;
        }
    }
    
    const requestBody = {
        numStores: numStores,
        numSkus: numSkus,
        manualEvents: manualEvents
    };

    // Show a loading message and ensure dashboard wrapper is visible for it
    analysisMessage.textContent = 'Running FreshSync analysis... Please wait.';
    analysisMessage.className = 'message-banner info';
    dashboardContentWrapper.style.display = 'block';


    try {
        const response = await fetch('/api/run_analysis', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const responseData = await response.json();
        console.log('API Response:', responseData);
        
        // CRITICAL: Call populateDropdowns with the arrays of stores and skus from the API response
        // Added a check for the existence of availableEntities and its properties to prevent errors.
        if (responseData.availableEntities && Array.isArray(responseData.availableEntities.stores) && Array.isArray(responseData.availableEntities.skus)) {
            populateDropdowns(responseData.availableEntities.stores, responseData.availableEntities.skus);
        } else {
            console.warn("API response missing or malformed 'availableEntities.stores' or 'availableEntities.skus'. Dropdowns may not populate. Check Flask backend response structure.");
            // Optionally, clear dropdowns here if you want them empty on this specific warning
            eventStoreSelect.innerHTML = '<option value="">Select Store</option>';
            eventSkuSelect.innerHTML = '<option value="">Select SKU</option>';
        }


        // Update the rest of the dashboard with the received data
        updateDashboard(responseData.recommendations, responseData.summaryMetrics);
        
        // Ensure the entire dashboard content is visible
        dashboardContentWrapper.style.display = 'block';

    } catch (error) {
        console.error('Error fetching FreshSync data:', error);
        analysisMessage.textContent = 'Error: Could not retrieve analysis. Please check console for details.';
        analysisMessage.className = 'message-banner error';
        // Keep dashboardContentWrapper visible to show the error message
    }
}

// Function to update the HTML dashboard with new data (table and messages)
function updateDashboard(recommendations, summaryMetrics) {
    recommendationsTableBody.innerHTML = ''; // Clear previous table rows
    let hasUrgentActions = false;

    // Filter for recommendations that require action
    const actionableRecommendations = recommendations.filter(rec => rec['Action Required'] === 'Yes');

    if (actionableRecommendations.length > 0) {
        hasUrgentActions = true;
        noRecommendationsMessage.style.display = 'none'; // Hide "no recommendations" message
        
        // Sort actionable recommendations by spoilage risk (descending)
        actionableRecommendations.sort((a, b) => b['Spoilage Risk (%)'] - a['Spoilage Risk (%)']);

        // Populate the table
        actionableRecommendations.forEach(rec => {
            const row = recommendationsTableBody.insertRow();
            
            let rowClass = '';
            if (rec['FreshSync Recommendation'].includes('URGENT')) {
                rowClass = 'action-urgent';
            } else if (rec['FreshSync Recommendation'].includes('ATTENTION')) {
                rowClass = 'action-attention';
            } else if (rec['FreshSync Recommendation'].includes('DEMAND SURGE')) {
                rowClass = 'action-demand-surge';
            } else if (rec['FreshSync Recommendation'].includes('DEMAND DIP')) {
                rowClass = 'action-demand-dip';
            }
            row.className = rowClass; // Apply styling based on recommendation type

            row.insertCell().textContent = rec['Store_SKU'];
            row.insertCell().textContent = rec['Current Inventory'];
            row.insertCell().textContent = `${rec['Spoilage Risk (%)']}%`;
            row.insertCell().textContent = `${rec['Demand Change (%)']}%`;
            row.insertCell().textContent = `${rec['Suggested Discount (%)']}%`;
            row.insertCell().textContent = rec['Action Required'];
            row.insertCell().textContent = rec['FreshSync Recommendation'];
        });
    } else {
        noRecommendationsMessage.style.display = 'block'; // Show "no recommendations" message
    }

    // Update the main analysis message based on whether urgent actions were found
    if (hasUrgentActions) {
        analysisMessage.textContent = 'FreshSync has identified critical actions for Zero-Waste Optimization!';
        analysisMessage.className = 'message-banner warning'; // Apply warning styling
    } else {
        analysisMessage.textContent = 'FreshSync continues to monitor in real-time. Currently, all stores and SKUs appear optimally managed for freshness and demand.';
        analysisMessage.className = 'message-banner success'; // Apply success styling
    }

    // Update summary metrics, formatted for Indian Rupees and decimals
    spoilageSavedSpan.textContent = `₹${summaryMetrics.estimated_spoilage_saved_today.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    revenueBoostSpan.textContent = `₹${summaryMetrics.dynamic_pricing_revenue_boost.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    skusOptimizedSpan.textContent = summaryMetrics.total_skus_optimized;
    lifespanIncreaseSpan.textContent = `${summaryMetrics.predicted_inventory_lifespan_increase} days`;

    // Update the charts
    updateCharts(recommendations);
}

// Function to create or update the Chart.js graphs
function updateCharts(recommendations) {
    // Destroy existing chart instances before creating new ones
    if (spoilageChartInstance) {
        spoilageChartInstance.destroy();
    }
    if (demandChartInstance) {
        demandChartInstance.destroy();
    }

    const spoilageCtx = spoilageChartCanvas.getContext('2d');
    const demandCtx = demandChartCanvas.getContext('2d');

    // Prepare data for Spoilage Chart (top 10 spoilage risks)
    const sortedSpoilage = [...recommendations].sort((a, b) => b['Spoilage Risk (%)'] - a['Spoilage Risk (%)']).slice(0, 10);
    const spoilageLabels = sortedSpoilage.map(rec => rec['Store_SKU']);
    const spoilageValues = sortedSpoilage.map(rec => rec['Spoilage Risk (%)']);
    const spoilageBackgroundColors = sortedSpoilage.map(rec => {
        if (rec['Action Required'] === 'Yes') {
            return rec['FreshSync Recommendation'].includes('URGENT') ? 'rgba(255, 99, 132, 0.9)' : 'rgba(255, 206, 86, 0.9)'; // Red for urgent, Yellow for attention
        }
        return 'rgba(75, 192, 192, 0.7)'; // Teal for no action required
    });
    const spoilageBorderColors = spoilageBackgroundColors.map(color => color.replace('0.7', '1').replace('0.9', '1'));


    // Prepare data for Demand Chart (top 10 demand changes by absolute value)
    const sortedDemand = [...recommendations].sort((a, b) => {
        return Math.abs(b['Demand Change (%)']) - Math.abs(a['Demand Change (%)']);
    });
    const topDemandChanges = sortedDemand.slice(0, 10);
    const demandLabels = topDemandChanges.map(rec => rec['Store_SKU']);
    const demandValues = topDemandChanges.map(rec => rec['Demand Change (%)']);
    const demandBackgroundColors = topDemandChanges.map(rec => {
        if (rec['Action Required'] === 'Yes') {
            if (rec['FreshSync Recommendation'].includes('DEMAND SURGE')) return 'rgba(40, 167, 69, 0.9)'; // Dark green for surge
            if (rec['FreshSync Recommendation'].includes('DEMAND DIP')) return 'rgba(23, 162, 184, 0.9)'; // Dark blue for dip
        }
        return rec['Demand Change (%)'] > 0 ? 'rgba(40, 167, 69, 0.7)' : 'rgba(23, 162, 184, 0.7)'; // Lighter green for general surge, lighter blue for general dip
    });
    const demandBorderColors = demandBackgroundColors.map(color => color.replace('0.7', '1').replace('0.9', '1'));

    // Control visibility of chart canvases and their placeholders
    if (recommendations.length === 0 || (spoilageValues.length === 0 && demandValues.length === 0)) {
        spoilageChartCanvas.style.display = 'none';
        demandChartCanvas.style.display = 'none';
        spoilageChartCanvas.parentElement.querySelector('.chart-placeholder').style.display = 'flex';
        demandChartCanvas.parentElement.querySelector('.chart-placeholder').style.display = 'flex';
        return;
    } else {
        spoilageChartCanvas.style.display = 'block';
        demandChartCanvas.style.display = 'block';
        spoilageChartCanvas.parentElement.querySelector('.chart-placeholder').style.display = 'none';
        demandChartCanvas.parentElement.querySelector('.chart-placeholder').style.display = 'none';
    }

    // Create new spoilage chart instance
    spoilageChartInstance = new Chart(spoilageCtx, {
        type: 'bar',
        data: {
            labels: spoilageLabels,
            datasets: [{
                label: 'Spoilage Risk (%)',
                data: spoilageValues,
                backgroundColor: spoilageBackgroundColors,
                borderColor: spoilageBorderColors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Spoilage Risk (%)',
                        font: { size: 14, weight: 'bold' }
                    },
                    grid: { color: 'rgba(0,0,0,0.05)' }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Store - SKU',
                        font: { size: 14, weight: 'bold' }
                    },
                    ticks: {
                        autoSkip: false,
                        maxRotation: 45,
                        minRotation: 45
                    },
                    grid: { display: false }
                }
            },
            plugins: {
                legend: { display: false },
                title: {
                    display: true,
                    text: 'Top Spoilage Risks (Overall)',
                    font: { size: 18, weight: 'bold', family: 'Montserrat' },
                    color: '#333'
                },
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    titleFont: { size: 16, weight: 'bold' },
                    bodyFont: { size: 14 },
                    padding: 10,
                    cornerRadius: 5
                }
            }
        }
    });

    // Create new demand chart instance
    demandChartInstance = new Chart(demandCtx, {
        type: 'bar',
        data: {
            labels: demandLabels,
            datasets: [{
                label: 'Demand Change (%)',
                data: demandValues,
                backgroundColor: demandBackgroundColors,
                borderColor: demandBorderColors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            },
            scales: {
                y: {
                    beginAtZero: false, // Can go negative for dips
                    title: {
                        display: true,
                        text: 'Demand Change (%)',
                        font: { size: 14, weight: 'bold' }
                    },
                    grid: { color: 'rgba(0,0,0,0.05)' }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Store - SKU',
                        font: { size: 14, weight: 'bold' }
                    },
                    ticks: {
                        autoSkip: false,
                        maxRotation: 45,
                        minRotation: 45
                    },
                    grid: { display: false }
                }
            },
            plugins: {
                legend: { display: false },
                title: {
                    display: true,
                    text: 'Top Demand Surges & Dips (Overall)',
                    font: { size: 18, weight: 'bold', family: 'Montserrat' },
                    color: '#333'
                },
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    titleFont: { size: 16, weight: 'bold' },
                    bodyFont: { size: 14 },
                    padding: 10,
                    cornerRadius: 5
                }
            }
        }
    });
}

// Event Listener for the "Run FreshSync Analysis" button
runAnalysisBtn.addEventListener('click', fetchFreshSyncData);

// Event Listener for the socialBuzzInput slider to update its displayed value
socialBuzzInput.addEventListener('input', () => {
    socialBuzzValueSpan.textContent = parseFloat(socialBuzzInput.value).toFixed(1); // Format to one decimal place
});


// Initial setup when the page loads: Reset and hide dashboard content
document.addEventListener('DOMContentLoaded', () => {
    resetDashboardDisplay(); // Call the reset function on page load
});
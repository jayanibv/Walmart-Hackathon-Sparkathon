# app.py

from flask import Flask, render_template, request, jsonify
from freshsync_core import generate_simulated_data, calculate_summary_metrics, get_available_entities # Import new function

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/run_analysis', methods=['POST'])
def run_analysis():
    data = request.json
    num_stores = data.get('numStores', 5)
    num_skus = data.get('numSkus', 5)
    manual_events = data.get('manualEvents', {})

    recommendations = generate_simulated_data(num_stores, num_skus, manual_events)
    
    # Calculate summary metrics
    summary_metrics = calculate_summary_metrics(recommendations)

    # Get available stores and SKUs for dropdowns
    available_entities = get_available_entities() # Call the new function

    # Return recommendations, summary metrics, AND available entities
    return jsonify({
        'recommendations': recommendations,
        'summaryMetrics': summary_metrics,
        'availableEntities': available_entities # Include the new data
    })

if __name__ == '__main__':
    app.run(debug=True)
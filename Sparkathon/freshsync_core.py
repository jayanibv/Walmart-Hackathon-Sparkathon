# freshsync_core.py

import random
from datetime import datetime, timedelta

# --- Configuration ---
# These are the master lists of names
SKU_NAMES = ["Apples_Fuji", "Bananas_Cavendish", "Oranges_Valencia", "Lettuce_Romaine", "Strawberries_Fresh",
             "Grapes_Green", "Potatoes_Russet", "Tomatoes_Roma", "Milk_Whole", "Eggs_Large"] # Added more SKUs for variety
STORE_NAMES = [f"Store_{i+1}" for i in range(20)] # Increased to 20 stores for more options


# Base values for simulation (you can fine-tune these)
BASE_DAILY_SALES_PER_SKU = 50 # Units
AVG_SHELF_LIFE_DAYS = 7
INVENTORY_VARIATION_FACTOR = 0.5 # How much inventory can vary from expected sales
SPOILAGE_DISCOUNT_THRESHOLD = 0.25 # If spoilage risk is above this, apply discount
RAIN_SENSITIVE_SKUS = ["Lettuce_Romaine", "Strawberries_Fresh"]

# --- New Configuration for Financial Metrics ---
AVERAGE_SKU_VALUE = 2.00  # Average price per unit for a SKU (e.g., $2.00 per apple, per banana)
BASE_DAILY_OPERATIONAL_COST_PER_SKU = 0.10 # Cost to hold one SKU unit for one day (for spoilage calculation)
DYNAMIC_PRICING_BOOST_FACTOR = 0.05 # How much dynamic pricing *might* boost revenue on discounted items
ASSUMED_NO_FRESHSYNC_SPOILAGE_RATE = 0.35 # Assumed spoilage rate without FreshSync (35% of initial stock)


def generate_simulated_data(num_stores, num_skus, manual_events={}):
    simulated_data = []
    
    # Randomly select a subset of SKUs and stores for the *simulation run*
    # This ensures consistency even if you ask for fewer stores/SKUs than available
    # These selected lists are for the *data generation* itself, not the full dropdown lists
    sim_selected_skus = random.sample(SKU_NAMES, min(num_skus, len(SKU_NAMES)))
    sim_selected_stores = random.sample(STORE_NAMES, min(num_stores, len(STORE_NAMES)))

    for store_name in sim_selected_stores:
        for sku_name in sim_selected_skus:
            # Generate random base data
            sim_current_inventory_units = random.randint(int(BASE_DAILY_SALES_PER_SKU * (1 - INVENTORY_VARIATION_FACTOR)),
                                                        int(BASE_DAILY_SALES_PER_SKU * (1 + INVENTORY_VARIATION_FACTOR)) * 3) # Inventory for multiple days
            sim_shelf_life_remaining_days = random.randint(1, AVG_SHELF_LIFE_DAYS + 3) # Some items last longer
            sim_historical_avg_daily_sales = BASE_DAILY_SALES_PER_SKU + random.randint(-10, 10)
            sim_demand_anomaly_factor = random.uniform(-0.2, 0.2) # Random natural demand fluctuation
            sim_social_media_buzz_score = random.uniform(0.0, 1.0)
            sim_is_local_event = random.choice([True, False])
            sim_is_rainy = random.choice([True, False])

            # Apply manual event overrides
            if store_name in manual_events and sku_name in manual_events[store_name]:
                event_data = manual_events[store_name][sku_name]
                if 'is_local_event' in event_data:
                    sim_is_local_event = event_data['is_local_event']
                if 'is_rainy' in event_data:
                    sim_is_rainy = event_data['is_rainy']
                if 'social_media_buzz' in event_data:
                    sim_social_media_buzz_score = event_data['social_media_buzz']

            # Calculate metrics
            spoilage_risk_percent = calculate_spoilage_risk(
                sim_current_inventory_units,
                sim_shelf_life_remaining_days,
                sim_historical_avg_daily_sales,
                sim_is_rainy if sku_name in RAIN_SENSITIVE_SKUS else False # Only rain-sensitive SKUs affected by rain
            )

            demand_change_percent = calculate_demand_change(
                sim_demand_anomaly_factor,
                sim_social_media_buzz_score,
                sim_is_local_event,
                sim_is_rainy # Rain can generally impact demand too
            )

            # Determine FreshSync Recommendation
            recommendation, action_required, suggested_discount_percent = get_freshsync_recommendation(
                spoilage_risk_percent,
                demand_change_percent,
                sim_current_inventory_units,
                sim_historical_avg_daily_sales
            )

            simulated_data.append({
                'Store_SKU': f"{store_name} - {sku_name}",
                'Store': store_name,
                'SKU': sku_name,
                'Current Inventory': sim_current_inventory_units,
                'Spoilage Risk (%)': round(spoilage_risk_percent * 100),
                'Demand Change (%)': round(demand_change_percent * 100),
                'Suggested Discount (%)': round(suggested_discount_percent * 100),
                'Action Required': 'Yes' if action_required else 'No',
                'FreshSync Recommendation': recommendation,
                'sim_shelf_life_remaining_days': sim_shelf_life_remaining_days,
                'sim_historical_avg_daily_sales': sim_historical_avg_daily_sales
            })
    return simulated_data

def calculate_spoilage_risk(inventory, shelf_life_days, daily_sales, is_rainy_sensitive_sku):
    # Simplified spoilage risk calculation
    # High inventory + low shelf life = high risk
    # Rain increases risk for sensitive SKUs

    if daily_sales <= 0:
        return 1.0 if inventory > 0 else 0.0

    days_of_supply = inventory / daily_sales

    risk = 0.0
    if days_of_supply > shelf_life_days:
        risk = (days_of_supply - shelf_life_days) / days_of_supply
    
    if shelf_life_days <= 2 and days_of_supply > 0.5:
        risk = max(risk, 0.4)

    if is_rainy_sensitive_sku and is_rainy_sensitive_sku:
        risk += 0.2

    return min(max(risk, 0.0), 1.0)

def calculate_demand_change(anomaly_factor, social_media_buzz, is_local_event, is_rainy):
    # Simplified demand change calculation
    # Positive anomaly, buzz, local event increase demand
    # Rain slightly decreases general demand

    demand_boost = anomaly_factor
    
    if social_media_buzz > 0.7:
        demand_boost += 0.15
    elif social_media_buzz < 0.3:
        demand_boost -= 0.05

    if is_local_event:
        demand_boost += 0.25

    if is_rainy:
        demand_boost -= 0.10

    return min(max(demand_boost, -0.5), 0.5)

def get_freshsync_recommendation(spoilage_risk_percent, demand_change_percent, current_inventory, historical_avg_daily_sales):
    action_required = False
    recommendation = "Inventory balanced. Continue monitoring."
    suggested_discount_percent = 0.0

    spoilage_threshold_attention = 0.30
    spoilage_threshold_urgent = 0.60
    demand_surge_threshold = 0.20
    demand_dip_threshold = -0.10

    if spoilage_risk_percent >= spoilage_threshold_urgent:
        action_required = True
        suggested_discount_percent = 0.30
        recommendation = f"URGENT: High spoilage risk ({round(spoilage_risk_percent*100)}%). Initiate 30% dynamic price markdown immediately. Action critical for Zero-Waste Optimization."
    elif spoilage_risk_percent >= spoilage_threshold_attention:
        action_required = True
        suggested_discount_percent = 0.15
        recommendation = f"ATTENTION: Moderate spoilage risk ({round(spoilage_risk_percent*100)}%). Initiate 15% dynamic price markdown immediately. Action critical for Zero-Waste Optimization."
    
    if demand_change_percent >= demand_surge_threshold:
        action_required = True
        if "URGENT" in recommendation or "ATTENTION" in recommendation:
            recommendation += f" DEMAND SURGE expected (+{round(demand_change_percent*100)}% forecast). Consider restocking or prominent display."
        else:
            recommendation = f"DEMAND SURGE expected (+{round(demand_change_percent*100)}% forecast). Consider restocking immediately or prominent display to meet demand."
            
    elif demand_change_percent <= demand_dip_threshold:
        action_required = True
        if "URGENT" in recommendation or "ATTENTION" in recommendation:
            recommendation += f" DEMAND DIP expected ({round(demand_change_percent*100)}% forecast). Accelerate markdown / reduce future orders."
        else:
            recommendation = f"DEMAND DIP expected ({round(demand_change_percent*100)}% forecast). Consider early markdown or reducing future orders to prevent spoilage."

    if not action_required:
        recommendation = "Inventory balanced. Continue monitoring."
        suggested_discount_percent = 0.0

    return recommendation, action_required, suggested_discount_percent


def calculate_summary_metrics(recommendations_data):
    total_spoilage_saved = 0
    total_dynamic_pricing_revenue_boost = 0
    total_skus_optimized = 0
    total_predicted_lifespan_increase_days = 0

    for rec in recommendations_data:
        if rec['Action Required'] == 'Yes':
            total_skus_optimized += 1
            
            initial_spoilage_value = (rec['Current Inventory'] * rec['Spoilage Risk (%)'] / 100) * AVERAGE_SKU_VALUE
            total_spoilage_saved += initial_spoilage_value * 0.7 
            
            if rec['Suggested Discount (%)'] > 0:
                estimated_sales_after_discount = min(rec['Current Inventory'], rec['sim_historical_avg_daily_sales'] * (1 + rec['Suggested Discount (%)'] / 100 * 0.5))
                total_dynamic_pricing_revenue_boost += (estimated_sales_after_discount * AVERAGE_SKU_VALUE * DYNAMIC_PRICING_BOOST_FACTOR)

            total_predicted_lifespan_increase_days += 0.1 

    avg_lifespan_increase = total_predicted_lifespan_increase_days / total_skus_optimized if total_skus_optimized > 0 else 0

    return {
        'estimated_spoilage_saved_today': round(total_spoilage_saved, 2),
        'dynamic_pricing_revenue_boost': round(total_dynamic_pricing_revenue_boost, 2),
        'total_skus_optimized': total_skus_optimized,
        'predicted_inventory_lifespan_increase': round(avg_lifespan_increase, 1)
    }

# NEW FUNCTION: To get the full list of available stores and SKUs for dropdowns
def get_available_entities():
    return {
        'stores': STORE_NAMES,
        'skus': SKU_NAMES
    }

# Example usage (for testing freshsync_core.py directly)
if __name__ == '__main__':
    # Test data generation and analysis
    sample_data = generate_simulated_data(num_stores=3, num_skus=2)
    for item in sample_data:
        print(item)
    
    # Test summary metrics calculation
    summary_metrics = calculate_summary_metrics(sample_data)
    print("\nSummary Metrics:")
    print(summary_metrics)

    # Test getting available entities
    entities = get_available_entities()
    print("\nAvailable Entities:")
    print(entities)
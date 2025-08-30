# AI Analytics Service - Python FastAPI service for ML/AI operations
# This shows the AI service structure for financial analytics and insights

from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, date
import pandas as pd
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
import joblib
import asyncio
import aioredis
from sqlalchemy import create_engine
import os

app = FastAPI(
    title="FinTracker AI Analytics Service",
    description="AI-powered financial analytics and insights",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify actual origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models for API requests/responses
class TransactionData(BaseModel):
    id: str
    user_id: str
    amount: float
    type: str  # 'income' or 'expense'
    category: str
    description: str
    transaction_date: date
    metadata: Optional[Dict[str, Any]] = None

class SpendingAnalysisRequest(BaseModel):
    user_id: str
    start_date: date
    end_date: date
    categories: Optional[List[str]] = None

class SpendingInsight(BaseModel):
    insight_type: str
    title: str
    description: str
    confidence: float
    category: Optional[str] = None
    amount_impact: Optional[float] = None
    recommendations: List[str] = []
    metadata: Dict[str, Any] = {}

class BudgetPrediction(BaseModel):
    category: str
    predicted_spending: float
    confidence_interval: tuple[float, float]
    trend: str  # 'increasing', 'decreasing', 'stable'
    factors: List[str] = []

class AnomalyDetection(BaseModel):
    transaction_id: str
    anomaly_score: float
    anomaly_type: str
    explanation: str
    severity: str  # 'low', 'medium', 'high'

# AI Service Classes
class SpendingPatternAnalyzer:
    """Analyzes user spending patterns and generates insights"""
    
    def __init__(self):
        self.scaler = StandardScaler()
        self.clustering_model = None
        self.load_models()
    
    def load_models(self):
        """Load pre-trained ML models"""
        try:
            # In production, these would be loaded from S3 or model registry
            self.clustering_model = joblib.load('/models/spending_clusters.pkl')
            self.scaler = joblib.load('/models/spending_scaler.pkl')
        except FileNotFoundError:
            print("Models not found, will train new ones")
            self.clustering_model = KMeans(n_clusters=5, random_state=42)
    
    async def analyze_spending_patterns(self, transactions: List[TransactionData]) -> List[SpendingInsight]:
        """Analyze spending patterns and generate insights"""
        
        if not transactions:
            return []
        
        # Convert to DataFrame for analysis
        df = pd.DataFrame([t.dict() for t in transactions])
        df['transaction_date'] = pd.to_datetime(df['transaction_date'])
        
        insights = []
        
        # 1. Category spending analysis
        category_insights = await self._analyze_category_spending(df)
        insights.extend(category_insights)
        
        # 2. Trend analysis
        trend_insights = await self._analyze_spending_trends(df)
        insights.extend(trend_insights)
        
        # 3. Seasonal patterns
        seasonal_insights = await self._analyze_seasonal_patterns(df)
        insights.extend(seasonal_insights)
        
        # 4. Unusual spending detection
        anomaly_insights = await self._detect_spending_anomalies(df)
        insights.extend(anomaly_insights)
        
        return insights
    
    async def _analyze_category_spending(self, df: pd.DataFrame) -> List[SpendingInsight]:
        """Analyze spending by category"""
        insights = []
        
        # Group by category and calculate metrics
        category_stats = df.groupby('category').agg({
            'amount': ['sum', 'mean', 'count'],
            'transaction_date': ['min', 'max']
        }).round(2)
        
        total_spending = df['amount'].sum()
        
        for category, stats in category_stats.iterrows():
            category_total = stats[('amount', 'sum')]
            category_avg = stats[('amount', 'mean')]
            category_count = stats[('amount', 'count')]
            percentage = (category_total / total_spending) * 100
            
            # Generate insights based on spending patterns
            if percentage > 30:
                insights.append(SpendingInsight(
                    insight_type="high_category_spending",
                    title=f"High spending in {category}",
                    description=f"You spent ${category_total:.2f} ({percentage:.1f}%) on {category}. This represents a significant portion of your budget.",
                    confidence=0.9,
                    category=category,
                    amount_impact=category_total,
                    recommendations=[
                        f"Consider setting a budget limit for {category}",
                        f"Look for ways to reduce {category} expenses",
                        "Track your spending more closely in this category"
                    ]
                ))
            
            if category_count > 20 and category_avg < 10:
                insights.append(SpendingInsight(
                    insight_type="frequent_small_purchases",
                    title=f"Frequent small purchases in {category}",
                    description=f"You made {category_count} small purchases averaging ${category_avg:.2f} in {category}.",
                    confidence=0.8,
                    category=category,
                    recommendations=[
                        "Consider consolidating small purchases",
                        "Set up automatic savings for small amounts",
                        "Be mindful of impulse purchases"
                    ]
                ))
        
        return insights
    
    async def _analyze_spending_trends(self, df: pd.DataFrame) -> List[SpendingInsight]:
        """Analyze spending trends over time"""
        insights = []
        
        # Daily spending trends
        df['day'] = df['transaction_date'].dt.day
        df['week'] = df['transaction_date'].dt.week
        df['month'] = df['transaction_date'].dt.month
        
        # Weekly spending pattern
        weekly_spending = df.groupby('week')['amount'].sum()
        
        if len(weekly_spending) >= 4:
            # Calculate trend
            weeks = np.arange(len(weekly_spending))
            trend = np.polyfit(weeks, weekly_spending.values, 1)[0]
            
            if trend > 0:
                insights.append(SpendingInsight(
                    insight_type="increasing_trend",
                    title="Spending is increasing over time",
                    description=f"Your weekly spending has been increasing by an average of ${trend:.2f} per week.",
                    confidence=0.85,
                    recommendations=[
                        "Review and adjust your budget",
                        "Identify areas where you can cut costs",
                        "Set up spending alerts"
                    ]
                ))
            elif trend < -10:
                insights.append(SpendingInsight(
                    insight_type="decreasing_trend",
                    title="Great job reducing spending",
                    description=f"Your weekly spending has been decreasing by an average of ${abs(trend):.2f} per week.",
                    confidence=0.85,
                    recommendations=[
                        "Keep up the good work!",
                        "Consider redirecting savings to investments",
                        "Reward yourself for meeting budget goals"
                    ]
                ))
        
        return insights
    
    async def _analyze_seasonal_patterns(self, df: pd.DataFrame) -> List[SpendingInsight]:
        """Analyze seasonal spending patterns"""
        insights = []
        
        # Weekend vs weekday spending
        df['is_weekend'] = df['transaction_date'].dt.weekday >= 5
        weekend_avg = df[df['is_weekend']]['amount'].mean()
        weekday_avg = df[~df['is_weekend']]['amount'].mean()
        
        if weekend_avg > weekday_avg * 1.5:
            insights.append(SpendingInsight(
                insight_type="weekend_spending",
                title="Higher weekend spending detected",
                description=f"You spend ${weekend_avg:.2f} on average during weekends vs ${weekday_avg:.2f} on weekdays.",
                confidence=0.8,
                recommendations=[
                    "Plan weekend activities within budget",
                    "Consider free or low-cost weekend activities",
                    "Set a weekend spending limit"
                ]
            ))
        
        return insights
    
    async def _detect_spending_anomalies(self, df: pd.DataFrame) -> List[SpendingInsight]:
        """Detect unusual spending patterns"""
        insights = []
        
        # Statistical anomaly detection
        spending_mean = df['amount'].mean()
        spending_std = df['amount'].std()
        threshold = spending_mean + (2 * spending_std)
        
        large_transactions = df[df['amount'] > threshold]
        
        if len(large_transactions) > 0:
            total_anomalous = large_transactions['amount'].sum()
            insights.append(SpendingInsight(
                insight_type="large_transactions",
                title="Large transactions detected",
                description=f"Found {len(large_transactions)} unusually large transactions totaling ${total_anomalous:.2f}.",
                confidence=0.9,
                amount_impact=total_anomalous,
                recommendations=[
                    "Review large transactions for accuracy",
                    "Consider if these were planned expenses",
                    "Set up alerts for large transactions"
                ]
            ))
        
        return insights

class BudgetPredictor:
    """Predicts future spending and budget requirements"""
    
    def __init__(self):
        self.models = {}
    
    async def predict_category_spending(self, user_id: str, category: str, days_ahead: int = 30) -> BudgetPrediction:
        """Predict spending for a specific category"""
        
        # This would fetch historical data and use ML models
        # For now, using simplified logic
        
        # Mock prediction logic
        historical_avg = 500.0  # Would be calculated from real data
        trend_factor = 1.05  # 5% increase trend
        confidence = 0.8
        
        predicted_spending = historical_avg * trend_factor * (days_ahead / 30)
        
        # Calculate confidence interval
        margin = predicted_spending * 0.15  # 15% margin
        confidence_interval = (predicted_spending - margin, predicted_spending + margin)
        
        return BudgetPrediction(
            category=category,
            predicted_spending=predicted_spending,
            confidence_interval=confidence_interval,
            trend="increasing",
            factors=[
                "Historical spending patterns",
                "Seasonal adjustments",
                "Recent transaction trends"
            ]
        )

# API Routes
@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ai-analytics", "timestamp": datetime.now()}

@app.post("/analytics/spending-insights", response_model=List[SpendingInsight])
async def get_spending_insights(request: SpendingAnalysisRequest):
    """Generate AI-powered spending insights for a user"""
    
    try:
        # This would fetch real transaction data from the database
        # For now, using mock data structure
        
        analyzer = SpendingPatternAnalyzer()
        
        # Mock transaction data - in reality, this would come from the database
        mock_transactions = [
            TransactionData(
                id="1", user_id=request.user_id, amount=50.0, 
                type="expense", category="Food", description="Grocery shopping",
                transaction_date=date.today()
            )
            # ... more transactions would be fetched from DB
        ]
        
        insights = await analyzer.analyze_spending_patterns(mock_transactions)
        return insights
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating insights: {str(e)}")

@app.post("/analytics/budget-prediction", response_model=BudgetPrediction)
async def predict_budget(user_id: str, category: str, days_ahead: int = 30):
    """Predict future spending for budget planning"""
    
    try:
        predictor = BudgetPredictor()
        prediction = await predictor.predict_category_spending(user_id, category, days_ahead)
        return prediction
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error predicting budget: {str(e)}")

@app.post("/analytics/categorize-transaction")
async def categorize_transaction(description: str, amount: float, merchant: Optional[str] = None):
    """Use AI to automatically categorize a transaction"""
    
    # This would use NLP models to categorize transactions
    # For now, using rule-based logic
    
    description_lower = description.lower()
    
    category_mapping = {
        'grocery': 'Food & Dining',
        'restaurant': 'Food & Dining',
        'gas': 'Transportation',
        'uber': 'Transportation',
        'netflix': 'Entertainment',
        'spotify': 'Entertainment',
        'gym': 'Health & Fitness',
        'pharmacy': 'Health & Fitness',
        'amazon': 'Shopping',
        'target': 'Shopping',
    }
    
    predicted_category = "Other"
    confidence = 0.5
    
    for keyword, category in category_mapping.items():
        if keyword in description_lower:
            predicted_category = category
            confidence = 0.9
            break
    
    return {
        "predicted_category": predicted_category,
        "confidence": confidence,
        "suggestions": [predicted_category, "Other", "Shopping"]
    }

@app.post("/analytics/detect-anomalies", response_model=List[AnomalyDetection])
async def detect_anomalies(transactions: List[TransactionData]):
    """Detect anomalous transactions using AI"""
    
    anomalies = []
    
    if not transactions:
        return anomalies
    
    amounts = [t.amount for t in transactions]
    mean_amount = np.mean(amounts)
    std_amount = np.std(amounts)
    
    for transaction in transactions:
        # Simple statistical anomaly detection
        z_score = abs(transaction.amount - mean_amount) / std_amount if std_amount > 0 else 0
        
        if z_score > 2:  # More than 2 standard deviations
            severity = "high" if z_score > 3 else "medium"
            anomalies.append(AnomalyDetection(
                transaction_id=transaction.id,
                anomaly_score=z_score,
                anomaly_type="statistical_outlier",
                explanation=f"Transaction amount ${transaction.amount} is {z_score:.1f} standard deviations from the mean",
                severity=severity
            ))
    
    return anomalies

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)

"""
Dependencies (requirements.txt):

fastapi==0.104.1
uvicorn==0.24.0
pandas==2.1.3
numpy==1.25.2
scikit-learn==1.3.2
joblib==1.3.2
aioredis==2.0.1
sqlalchemy==2.0.23
psycopg2-binary==2.9.9
pydantic==2.5.0
python-multipart==0.0.6

Additional AI/ML packages that could be added:
- tensorflow==2.15.0
- torch==2.1.0
- transformers==4.36.0
- openai==1.3.7
- langchain==0.0.340
"""
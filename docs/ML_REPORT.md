# Rento ML Report

## Data statement

All four ML components use SYNTHETIC data created by scripts in `ml/training/`. No real customer, booking or review data was used. Reported metrics demonstrate that the pipelines work. They do not represent real-world performance. The data generators use fixed random seeds, so every dataset and model is reproducible.

Reproduce everything with: `python scripts/train_all.py`

## 1. Review sentiment

- Task: classify a review as positive, neutral or negative and produce a score in [-1, 1].
- Data: `generate_reviews.py` builds 2,100 template-generated reviews (700 per class) with 3 percent random label noise.
- Model: TF-IDF (unigrams and bigrams, min_df 2, sublinear TF) followed by Logistic Regression (C = 2.0).
- Evaluation: stratified 80/20 split, per-class precision, recall and F1 from `train_sentiment.py`.
- Score: P(positive) minus P(negative).
- Serving: `backend/app/ml/sentiment.py` loads `ml/models/sentiment.joblib`. If the file is missing, a negation-aware lexicon is used instead.
- Limitation: template text has far less variety than real reviews, so real accuracy will be lower.

## 2. Hybrid vehicle recommendation

- This is fixed-weight scoring. It is NOT a trained model.
- Content similarity (0 to 1): category 0.45, log-price closeness 0.30, condition 0.15, brand match 0.10.
- Popularity (0 to 1): log-scaled count of confirmed and completed bookings, relative to the most booked vehicle.
- Hybrid score: 0.65 x content similarity to the user's booked vehicles + 0.35 x popularity.
- Cold start (no booking history): popularity only. Ties are broken by vehicle condition.
- Code: `backend/app/services/recommender.py`. Weights are constants at the top of the file.
- Limitation: weights are hand-chosen. With real data they could be tuned against booking conversions.

## 3. Demand forecasting

- Task: expected daily bookings per vehicle category for the next 14 days.
- Data: `generate_demand.py` simulates 2023-01-01 to 2025-12-31 for five categories from base demand, monthly seasonality, weekday factors and holiday uplift, with Poisson noise.
- Features: month, day of week, weekend flag, holiday flag, one-hot category.
- Model: Gradient Boosting Regressor (300 trees, learning rate 0.05, depth 3, subsample 0.8).
- Evaluation: time-based holdout of the last 90 days, compared with a category-mean baseline using MAE.
- Serving: `backend/app/ml/demand.py` loads `ml/models/demand.joblib`. If it is missing or its feature list differs, seasonal rules are used.
- Limitation: the model learns patterns that the simulator itself put into the data. Output is a relative demand index, not a real booking count.

## 4. Suspicious booking detection

- Task: flag unusual bookings for admin review.
- Data: `generate_bookings.py` creates 4,000 synthetic bookings with 4 percent injected anomalies (booking bursts, high-value night bookings, extreme durations).
- Features: lead time in hours, duration in hours, amount, hour of day (IST), bookings by the same user in the previous 24 hours.
- Model: Isolation Forest (200 trees, contamination 0.04). Labels are used only to measure held-out precision and recall.
- Serving: `backend/app/ml/anomaly.py` loads `ml/models/anomaly.joblib`. If it is missing, simple rules are used.
- Limitation: the model flags statistical outliers, not confirmed fraud. A flag is a lead for manual review.

## 5. Shop ranking

- Bayesian average rating: (m x C + n x R) / (m + n), where R is the shop's average, n its review count, m = 10 and C the review-weighted mean rating of all shops.
- Rating part: (Bayesian average - 1) / 4, clamped to [0, 1].
- Sentiment part: (mean review sentiment + 1) / 2.
- Reliability part: 1 minus the smoothed cancellation rate, where rate = cancelled / (total + 5).
- Score: 100 x (0.60 x rating part + 0.25 x sentiment part + 0.15 x reliability part).
- Code: `backend/app/services/ranking.py`, served at `GET /ranking/shops`.

## Results to record

After running `python scripts/train_all.py`, paste the printed metrics for each model here:

- Sentiment classification report: (to be filled)
- Demand forecast MAE vs baseline: (to be filled)
- Anomaly detector precision and recall: (to be filled)

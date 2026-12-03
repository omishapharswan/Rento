from app.services.recommender import VehicleFeatures, popularity_score, recommend, similarity


def v(id, category="scooter", price=400.0, condition="good", brand=None, available=True):
    return VehicleFeatures(
        id=id, category=category, price_per_day=price, condition=condition, brand=brand, is_available=available
    )


def test_identical_vehicles_have_similarity_one():
    a = v("a", brand="Honda")
    assert similarity(a, a) == 1.0


def test_same_category_is_more_similar_than_different():
    a, same, other = v("a"), v("b", price=450), v("c", category="car")
    assert similarity(a, same) > similarity(a, other)


def test_closer_price_is_more_similar():
    a, near, far = v("a"), v("b", price=450), v("c", price=3000)
    assert similarity(a, near) > similarity(a, far)


def test_brand_match_adds_similarity():
    a, same_brand, other_brand = v("a", brand="Honda"), v("b", brand="honda"), v("c", brand="TVS")
    assert similarity(a, same_brand) > similarity(a, other_brand)


def test_popularity_is_zero_without_bookings():
    assert popularity_score(0, 10) == 0.0
    assert popularity_score(5, 0) == 0.0


def test_popularity_of_the_most_booked_vehicle_is_one():
    assert popularity_score(10, 10) == 1.0


def test_popularity_grows_with_bookings():
    assert popularity_score(3, 10) < popularity_score(6, 10)


def test_cold_start_ranks_by_popularity():
    recs = recommend([v("a"), v("b"), v("c")], {"a": 1, "b": 9, "c": 4}, seeds=[])
    assert [r.vehicle_id for r in recs] == ["b", "c", "a"]
    assert all(r.method == "popularity" for r in recs)


def test_cold_start_tie_prefers_better_condition():
    recs = recommend([v("a", condition="fair"), v("b", condition="excellent")], {}, seeds=[])
    assert [r.vehicle_id for r in recs] == ["b", "a"]


def test_hybrid_prefers_a_similar_vehicle_over_a_popular_unrelated_one():
    seed = v("seed")
    similar_vehicle = v("x", price=420)
    popular_unrelated = v("y", category="car", price=3000)
    recs = recommend([similar_vehicle, popular_unrelated], {"y": 10}, seeds=[seed], limit=2)
    assert [r.vehicle_id for r in recs] == ["x", "y"]
    assert all(r.method == "hybrid" for r in recs)


def test_popularity_breaks_ties_between_equally_similar_vehicles():
    seed = v("seed")
    recs = recommend([v("x", price=420), v("y", price=420)], {"y": 10}, seeds=[seed], limit=2)
    assert [r.vehicle_id for r in recs] == ["y", "x"]


def test_unavailable_and_excluded_vehicles_are_skipped():
    candidates = [v("a", available=False), v("b"), v("c")]
    recs = recommend(candidates, {}, seeds=[], exclude_ids={"b"})
    assert [r.vehicle_id for r in recs] == ["c"]


def test_limit_is_respected():
    candidates = [v(str(i)) for i in range(5)]
    assert len(recommend(candidates, {}, seeds=[], limit=3)) == 3


def test_scores_stay_between_0_and_1():
    seed = v("seed", brand="Honda")
    candidates = [v("a", brand="Honda"), v("b", category="suv", price=9000), v("c", price=1)]
    recs = recommend(candidates, {"a": 50, "b": 1}, seeds=[seed], limit=10)
    assert all(0.0 <= r.score <= 1.0 for r in recs)


def test_no_candidates_returns_empty_list():
    assert recommend([], {}, seeds=[v("seed")]) == []

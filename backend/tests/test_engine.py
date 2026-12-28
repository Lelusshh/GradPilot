from fastapi.testclient import TestClient

from main import app
from services.demo_data import DEMO_DEFAULT_PARAMS, DEMO_OFFERS
from services.simulator_engine import simulate_offer_sync


def test_simulator_engine_contrasting_offers():
    apex = simulate_offer_sync(DEMO_OFFERS[0], DEMO_DEFAULT_PARAMS)
    pacific = simulate_offer_sync(DEMO_OFFERS[1], DEMO_DEFAULT_PARAMS)
    delft = simulate_offer_sync(DEMO_OFFERS[2], DEMO_DEFAULT_PARAMS)

    assert len(apex.trajectory) == 10
    assert len(pacific.trajectory) == 10
    assert len(delft.trajectory) == 10

    # Private US carries significantly higher debt than Public In-State
    assert apex.total_debt_at_graduation > pacific.total_debt_at_graduation
    # European international offer registers meaningful hidden costs
    assert delft.four_year_hidden_costs > 18000
    # Resilience score bounded cleanly
    for res in (apex, pacific, delft):
        assert 0 <= res.resilience_score <= 100


def test_api_end_to_end():
    with TestClient(app) as client:
        health = client.get("/api/health")
        assert health.status_code == 200
        assert health.json()["status"] == "ok"

        demo = client.post("/api/demo/reset")
        assert demo.status_code == 200
        demo_data = demo.json()
        assert len(demo_data["offers"]) == 3

        offers = demo_data["offers"]
        params = demo_data["default_params"]

        # Compare endpoint
        comp = client.post("/api/simulate/compare", json={"offers": offers, "params": params})
        assert comp.status_code == 200
        assert len(comp.json()["results"]) == len(offers)

        # Stress test endpoint
        stress = client.post(
            "/api/simulate/stress-test",
            json={
                "offers": offers,
                "params": params,
                "shocks": {
                    "lose_merit_year_2": True,
                    "salary_drop_15": True,
                    "col_increase_10": True,
                    "fx_drop_12": True,
                },
            },
        )
        assert stress.status_code == 200
        stress_json = stress.json()
        assert len(stress_json["active_shocks"]) == 4
        # Losing merit + shocks must raise debt on Apex Private
        apex_report = next(r for r in stress_json["reports"] if r["offer_id"] == "offer-apex-private")
        assert apex_report["extra_debt"] > 80000

        # X-Ray sample endpoint
        samples = client.get("/api/xray/samples")
        assert samples.status_code == 200
        assert len(samples.json()) == 2

        sample_xray = client.post("/api/xray/samples/sample-vanguard-private")
        assert sample_xray.status_code == 200
        assert sample_xray.json()["disguised_debt_pct"] > 40.0

        # Gap-Closer Knapsack endpoint
        opt = client.post(
            "/api/optimize/gap-closer",
            json={
                "offer": offers[0],
                "params": params,
                "max_effort_budget": 12,
            },
        )
        assert opt.status_code == 200
        opt_json = opt.json()
        assert opt_json["debt_reduction"] > 20000
        assert opt_json["total_effort_used"] <= 12
        assert opt_json["knapsack_dp_states"] > 0

        # X-Ray multipart upload fallback test + Offer persistence round-trip
        sample_txt = (
            b"Summit Private College Award Letter\n"
            b"Tuition: $58,000\n"
            b"Housing: $17,000\n"
            b"Merit Scholarship: $22,000\n"
            b"Federal Work-Study: $3,000\n"
            b"Subsidized Loan: $3,500\n"
            b"Parent PLUS Loan: $18,000\n"
        )
        upload = client.post(
            "/api/xray/analyze",
            files={"file": ("summit_offer.txt", sample_txt, "text/plain")},
        )
        assert upload.status_code == 200
        upload_json = upload.json()
        assert upload_json["free_money_total"] == 22000.0
        assert upload_json["disguised_debt_total"] == 21500.0
        assert upload_json["disguised_debt_pct"] > 40.0

        # Persist recommended offer to SQLite and clean up
        created = client.post("/api/offers", json=upload_json["recommended_offer"])
        assert created.status_code == 201
        created_id = created.json()["id"]
        deleted = client.delete(f"/api/offers/{created_id}")
        assert deleted.status_code == 204

        # Update student profile and verify persistence
        updated_profile = client.put(
            "/api/demo/profile",
            json={
                "name": "Alex Petrov",
                "high_school": "STEM Lyceum",
                "gpa": 3.95,
                "intended_major": "Data Science & AI",
            },
        )
        assert updated_profile.status_code == 200
        assert updated_profile.json()["name"] == "Alex Petrov"
        # Reset back to clean demo state
        reset = client.post("/api/demo/reset")
        assert reset.status_code == 200

        # Baseline security checks: headers & upload validation
        assert health.headers.get("x-content-type-options") == "nosniff"
        assert health.headers.get("x-frame-options") == "DENY"

        bad_ext = client.post(
            "/api/xray/analyze",
            files={"file": ("malware.exe", b"MZ\x90\x00", "application/octet-stream")},
        )
        assert bad_ext.status_code == 400

        spoofed_png = client.post(
            "/api/xray/analyze",
            files={"file": ("fake.png", b"not-a-real-png", "image/png")},
        )
        assert spoofed_png.status_code == 400


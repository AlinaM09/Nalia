"""Synthetic tests only. No actual participants, no actual answer keys."""
import sys, unittest, statistics
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
from nalia_professional_scoring import analyze, kr20, bootstrap_precision, structure_readiness
from nalia_expert_cvi import summarize, FIELDS
from nalia_expert_adjudication import prepare
class Psychometrics(unittest.TestCase):
    def fixture(self, matrix):
        items=[{"id":f"I{j}"} for j in range(len(matrix[0]))]
        key={i["id"]:"A" for i in items}
        sessions=[{"records":[{"item_id":i["id"],"response":"A" if bit else "B","confidence_pct":80} for i,bit in zip(items,row)]} for row in matrix]
        return items,key,sessions
    def test_numeric_reference(self):
        matrix=[[1,1,1,1],[1,1,1,0],[1,0,1,0],[0,1,0,1],[0,0,0,0],[0,0,1,0]]
        items,key,sessions=self.fixture(matrix)
        sc=analyze("synthetic",sessions,key,items)
        # Independent sample-variance form of Cronbach alpha, equivalent to KR-20 for binary scores.
        def reference(m):
            k=len(m[0])
            return k/(k-1)*(1-sum(statistics.variance(c) for c in zip(*m))/statistics.variance([sum(r) for r in m]))
        self.assertAlmostEqual(sc["kr20_exploratory"],reference(matrix))
        self.assertAlmostEqual(sc["score_floor_fraction"],1/6)
        self.assertAlmostEqual(sc["score_ceiling_fraction"],1/6)
        for j,i in enumerate(sc["item_statistics"]):
            self.assertAlmostEqual(i["kr20_if_deleted"],reference([r[:j]+r[j+1:] for r in matrix]))
            self.assertAlmostEqual(i["corrected_item_total_r"],statistics.correlation([r[j] for r in matrix],[sum(r)-r[j] for r in matrix]))
        self.assertEqual(sc["brier_n_responses"],24)
        self.assertAlmostEqual(sc["brier_descriptive"],sum((.8-x)**2 for row in matrix for x in row)/24)
        for p in sessions:p["records"].reverse()
        self.assertEqual(sc,analyze("synthetic",sessions,key,items))
    def test_degenerate_cases(self):
        items,key,sessions=self.fixture([[1,1,1],[1,1,1]])
        sc=analyze("synthetic",sessions,key,items)
        self.assertIsNone(sc["kr20_exploratory"])
        self.assertEqual(sc["score_ceiling_fraction"],1)
        self.assertIn("high_proportion_correct",sc["item_statistics"][0]["review_flags"])
        self.assertIn("discrimination_not_estimable",sc["item_statistics"][0]["review_flags"])
        empty=analyze("synthetic",[],key,items)
        self.assertIsNone(empty["score_floor_fraction"])
        self.assertIsNone(empty["kr20_exploratory"])
        self.assertIsNone(empty["item_statistics"][0]["wilson_95"])
    def test_negative_discrimination(self):
        items,key,sessions=self.fixture([[0,1,1],[0,1,1],[1,0,0],[1,0,0]])
        sc=analyze("synthetic",sessions,key,items)
        self.assertIn("negative_discrimination",sc["item_statistics"][0]["review_flags"])
        self.assertLess(sc["kr20_exploratory"],0)
    def test_invalid_records(self):
        items,key,sessions=self.fixture([[1,0,1],[0,1,0]])
        sessions[0]["records"][1]["item_id"]=items[0]["id"]
        with self.assertRaises(ValueError):analyze("synthetic",sessions,key,items)
        items,key,sessions=self.fixture([[1,0,1]])
        sessions[0]["records"][0]["confidence_pct"]=101
        with self.assertRaises(ValueError):analyze("synthetic",sessions,key,items)
        with self.assertRaises(ValueError):analyze("synthetic",sessions,{},items)
    def test_bootstrap(self):
        matrix=[[int(x) for x in f"{i:04b}"] for i in range(16)]*3
        first=bootstrap_precision(matrix,replicates=200)
        self.assertEqual(first,bootstrap_precision(matrix,replicates=200))
        self.assertEqual(first["kr20"]["valid_replicates"],200)
        self.assertLessEqual(first["kr20"]["ci95"][0],0)
        self.assertGreaterEqual(first["kr20"]["ci95"][1],0)
        self.assertEqual(len(first["corrected_item_total"]),4)
        self.assertTrue(all(x["ci95"] is not None for x in first["corrected_item_total"]))
        bad=bootstrap_precision([[1,1],[1,1],[1,1]],replicates=20)
        self.assertEqual(bad["kr20"]["valid_replicates"],0)
        self.assertIsNone(bad["kr20"]["ci95"])
        self.assertIsNone(bootstrap_precision([[0,0],[1,1]],replicates=20)["kr20"]["ci95"])
        with self.assertRaises(ValueError):bootstrap_precision([[0,2],[1,1]])
    def test_structure_screen(self):
        matrix=[[int(x) for x in f"{i:04b}"] for i in range(16)]*8
        self.assertEqual(structure_readiness(matrix)["status"],"numerical_screen_passed_not_approved")
        bad=structure_readiness([[1,0,1],[1,1,1]])
        self.assertIn("constant_items",bad["screening_flags"])
        self.assertIn("small_sample_screen",bad["screening_flags"])
        self.assertIn("zero_bivariate_cells",bad["screening_flags"])
        self.assertEqual(bad["status"],"review_required")
    def test_expert_cvi(self):
        rows=[]
        for i in ("I1","I2"):
            for e in range(4):
                row={"specializare":"DEMO","versiune":"v1","source_blob":"synthetic","item_id":i,"cod_evaluator":str(e),"observatii":"","relevanta_1_4":"2" if i=="I2" and e==0 else "4","claritate_1_4":"3","corectitudine_1_4":"4","adecvare_vizuala_1_4":"NA"}
                row["observatii"]="No visual"
                rows.append(row)
        def run(r):return summarize(r,"DEMO","v1","synthetic",["I1","I2"])
        result=run(rows)
        self.assertAlmostEqual(result["s_cvi_ave"],.875)
        self.assertAlmostEqual(result["s_cvi_ua"],.5)
        self.assertAlmostEqual(result["items"][1]["ratings"][FIELDS[0]]["modified_kappa"],2/3)
        self.assertIsNone(result["items"][0]["ratings"][FIELDS[3]]["proportion"])
        self.assertIsNone(run(rows[:-1])["s_cvi_ave"])
        self.assertIsNone(run([r for r in rows if r["cod_evaluator"]=="0"])["s_cvi_ave"])
        with self.assertRaises(ValueError):run(rows+[rows[0]])
        with self.assertRaises(ValueError):run([dict(rows[0],versiune="wrong")])
        with self.assertRaises(ValueError):run([dict(rows[0],observatii="")])
    def test_adjudication_never_auto_approves(self):
        rows=[]
        for i in ("I1","I2"):
            for e in range(3):
                rows.append(dict(specializare="DEMO",versiune="v1",source_blob="synthetic",item_id=i,cod_evaluator=str(e),relevanta_1_4="4",claritate_1_4="4",corectitudine_1_4="4",adecvare_vizuala_1_4="NA",observatii="No visual",raspuns_corect_A_D="B" if i=="I2" and e==0 else "A",justificare="Synthetic rationale",sursa="Synthetic source"))
        def run(r):return prepare(r,"DEMO","v1","synthetic",["I1","I2"])
        report=run(rows)
        self.assertEqual(report["items"][0]["review_signal"],"unanimous_candidate_requires_signoff")
        self.assertEqual(report["items"][1]["review_signal"],"adjudication_required")
        self.assertTrue(all(i["final_answer"] is None and i["approval"] is None for i in report["items"]))
        self.assertEqual(run(rows[:-1])["items"][1]["review_signal"],"adjudication_required")
        with self.assertRaises(ValueError):run(rows+[rows[0]])
        with self.assertRaises(ValueError):run([dict(rows[0],raspuns_corect_A_D="")])
        with self.assertRaises(ValueError):run([dict(rows[0],justificare="")])
if __name__=="__main__":unittest.main(verbosity=2)
